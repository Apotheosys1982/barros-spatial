"""Local, read-only operation lookup before discovery, development or acquisition."""
import argparse, hashlib, json
from pathlib import Path
home = Path(__file__).resolve().parent
root = home.parents[2]
def read(path):
    return json.loads(path.read_text())

def verify(records, base=root):
    base = base.resolve()
    checked = set()
    for name, row in records.items():
        for field in ('availability', 'access', 'observed', 'limits', 'cost', 'evidence'):
            if not row.get(field):
                raise ValueError(f'{name} missing {field}')
        for file, expected in row['evidence'].items():
            p = (base/file).resolve()
            if not p.is_relative_to(base) or not p.is_file():
                raise ValueError(f'Missing or outside inventory {file}')
            if (file, expected) not in checked:
                if hashlib.sha256(p.read_bytes()).hexdigest() != expected:
                    raise ValueError(f'Review drift in {file}')
                checked.add((file, expected))
    return len(checked)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('terms', nargs='*', help='Case insensitive keywords, all required')
    parser.add_argument('--check', action='store_true', help='Check pinned animation evidence offline')
    args = parser.parse_args()
    atlas = read(home/'animation-inventory.json')
    ops = atlas['operations']
    if args.check:
        print('Validated',verify(ops),'local evidence files for',len(ops),'operations. Live access may change.')
        if not args.terms:
            return
    print('Operation snapshot',atlas['asOf'], '·',atlas['workspace'])
    count = 0
    for kind, rows in [('operation',ops), ('candidate',read(home/'registry.json')),
                       ('capability',read(root/'03_Registries/capabilities.json')['capabilities'])]:
        for name,row in rows.items():
            fields = [name]+[v for k,v in row.items() if isinstance(v,str) and k!='evidence']
            if not all(t.casefold() in ' '.join(fields).casefold() for t in args.terms):
                continue
            count += 1
            print(f'[{kind}] {name}')
            if kind=='operation':
                for k,v in row.items():
                    print(' ',k,'·',', '.join(v) if k=='evidence' else v)
            else:
                print(' ',row.get('verified_scope',row.get('role','')), '·',row.get('receipt',row.get('evidence','review source')))
    if not count:
        print('No match. Try related terms, inspect installed tools and record the specific gap before acquisition.')
if __name__=='__main__':
    main()
