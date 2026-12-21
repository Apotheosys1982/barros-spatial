"""Install a local BARROS main-branch preflight without replacing existing hooks."""
import os
from pathlib import Path
import shlex
import subprocess
import sys

def git(repo,*args):
    return subprocess.check_output(['git','-C',str(repo),*args],text=True).strip()

def install(repo):
    project=Path(repo).resolve()
    if Path(git(project,'rev-parse','--show-toplevel')).resolve()!=project:
        raise SystemExit('Pass the Git root of the selected BARROS project')
    custom=subprocess.run(['git','-C',str(project),'config','--get','core.hooksPath'],capture_output=True)
    if custom.returncode!=1:
        raise SystemExit('Custom hooks path in use. Integrate the preflight into the existing hook.')
    hook=Path(git(project,'rev-parse','--path-format=absolute','--git-path','hooks/pre-push'))
    checker=Path(__file__).resolve().with_name('shieldcn.py')
    if not checker.is_file():raise SystemExit('Missing ShieldCN checker')
    relative=os.path.relpath(checker,project)
    template="""#!/bin/sh
# BARROS ShieldCN preflight. Git runs a non-bare pre-push hook at the worktree root.
set -eu
while read -r local_ref local_oid remote_ref remote_oid; do
  [ "$remote_ref" = refs/heads/main ] || continue
  [ "$local_ref" != "(delete)" ] || continue
  python3 -B CHECKER . --ref "$local_oid" </dev/null || exit 1
done
""".replace('CHECKER',shlex.quote(relative))
    if hook.is_symlink() or (hook.exists() and hook.read_text()!=template):
        raise SystemExit(f'Existing hook preserved at {hook}. Chain the checker manually.')
    if not hook.exists():
        hook.parent.mkdir(exist_ok=True)
        with hook.open('x') as out:out.write(template)
        hook.chmod(0o755)
    print('ShieldCN preflight ready',project.name)

if __name__=='__main__':
    for project in sys.argv[1:] or ['.']:install(project)
