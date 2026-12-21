#!/usr/bin/env python3
"""Offline preflight for BARROS GitHub README artwork. Pass --ref for the exact push tree."""
import argparse
import re
import subprocess
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree as ET


def require(value, message):
    if not value:
        raise ValueError(message)


class Artwork(HTMLParser):
    def __init__(self):
        super().__init__()
        self.href = None
        self.images = {}

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'a':
            self.href = attrs.get('href')
        if tag == 'source':
            src = attrs.get('srcset', '').removeprefix('./')
            if src.startswith('docs/badges/'):
                self.images[src] = None
        if tag == 'img':
            src = attrs.get('src', '').removeprefix('./')
            if src.startswith('docs/badges/'):
                require((attrs.get('alt') or '').strip(), 'Missing alt text on ' + src)
                self.images[src] = self.href

    def handle_endtag(self, tag):
        if tag == 'a':
            self.href = None


def verify(root, ref=None):
    root = Path(root).resolve()
    def read(path):
        require(path and not path.startswith('/') and '..' not in PurePosixPath(path).parts, 'Unsafe path ' + path)
        if ref:
            return subprocess.check_output(['git', '-C', str(root), 'show', f'{ref}:{path}'])
        f = root / path
        require(f.resolve().is_relative_to(root) and not f.is_symlink(), 'Invalid local asset ' + path)
        return f.read_bytes()

    dom = Artwork()
    dom.feed(read('README.md').decode())
    inventory = {}
    for line in read('docs/badges/sources.txt').decode().splitlines():
        if not line.strip() or line.startswith('ShieldCN '):
            continue
        name, source = line.split()
        u = urlsplit(source)
        require(u.scheme == 'https' and u.netloc == 'shieldcn.dev' and
                re.fullmatch(r'/(badge|header)/[^/]+[.]svg', u.path), 'Use a ShieldCN source for ' + name)
        path = 'docs/badges/' + name
        require(path not in inventory and re.fullmatch(r'[a-zA-Z0-9_-]+[.]svg', name), 'Invalid asset ' + name)
        inventory[path] = u.path.startswith('/badge/')
    require(dom.images.keys() == inventory.keys(), 'README artwork and sources.txt differ')
    targets = set()
    for path, badge in inventory.items():
        data = read(path)
        require(data.startswith(b'<svg') and b'<!' not in data and len(data)<750000, 'Invalid SVG ' + path)
        svg = ET.fromstring(data)
        require(svg.tag == '{http://www.w3.org/2000/svg}svg' and svg.get('viewBox'), 'Missing SVG viewport')
        require(any(t.tag.endswith('}path') for t in svg.iter()), 'Empty artwork ' + path)
        for t in svg.iter():
            require(t.tag.split('}')[-1] in {'svg','path','rect','g','defs','clipPath','pattern','text','circle','line','linearGradient','stop','polyline'}, 'Unexpected SVG element ' + path)
            for k,v in t.attrib.items():
                attr = k.split('}')[-1].lower()
                require(not attr.startswith('on') and attr not in ('href','style','src','base')
                        and not re.search(r'javascript:|url\s*\((?!#)',v,re.I), 'Active SVG content ' + path)
        if badge:
            href = dom.images[path]
            require(href, 'Unlinked badge ' + path)
            dest = urlsplit(href)
            if dest.scheme or dest.netloc:
                require(dest.scheme=='https' and dest.hostname and not dest.username, 'Bad destination ' + href)
            else:
                require(read(unquote(dest.path)), 'Empty link target ' + href)
            targets.add(href)
    require(len(targets)>=3, 'Provide three distinct clickable ShieldCN actions')
    return f'{root.name} · {len(targets)} actions · {len(inventory)} ShieldCN assets'


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('repo', nargs='?', default='.')
    cli.add_argument('--ref')
    args = cli.parse_args()
    try:
        print(verify(args.repo,args.ref))
    except (OSError,ValueError,ET.ParseError,subprocess.CalledProcessError) as e:
        cli.exit(1, f'ShieldCN preflight failed in {args.repo}: {e}\n')
