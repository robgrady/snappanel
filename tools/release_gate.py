"""Verify the exact SnapPanel publication candidate. Never generates an approval."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys

from memory_sync import topics

ROOT = Path(__file__).resolve().parents[1]
RECORD = 'quality/review.json'


def git(*args):
    return subprocess.check_output(['git', *args],cwd=ROOT)


def fingerprint(tree):
    # Include names, modes and object IDs. The scheduled handoff has its own validator.
    rows = git('ls-tree','-rz',tree).split(b'\0')
    rows = [r for r in rows if r and r.split(b'\t',1)[1] not in (RECORD.encode(),b'AI_MEMORY.md')]
    return hashlib.sha256(b'\0'.join(rows)).hexdigest()


def validate(record, digest):
    if record.get('tree') != digest:
        raise ValueError('Candidate changed since review. Check the diff and update evidence before release.')
    if record.get('decision')!='publish' or record.get('blockers')!=[]:
        raise ValueError('Unresolved blockers or no release decision')
    for key in ('scope','reviewer','sources','digital','visual','limitations','rollback'):
        note=record.get(key)
        if not isinstance(note,str) or len(note.strip())<8 or note.strip().lower().startswith(('pending','todo','unknown','placeholder')):
            raise ValueError('Missing review evidence for '+key)


def verify(tree):
    validate(json.loads(git('show',tree+':'+RECORD)),fingerprint(tree))
    topics(git('show',tree+':AI_MEMORY.md').decode())
    print('Passed publication review for',tree)


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--staged',action='store_true')
    p.add_argument('--fingerprint',action='store_true')
    p.add_argument('--dispatch',action='store_true')
    p.add_argument('--pre-push',action='store_true')
    opt=p.parse_args()
    if opt.pre_push:
        for line in sys.stdin:
            _,commit,ref,_=line.split()
            if commit.strip('0') and ref.startswith(('refs/heads/','refs/tags/')):
                verify(commit)
    else:
        tree=git('write-tree').decode().strip() if opt.staged else 'HEAD'
        if opt.fingerprint:
            print(fingerprint(tree))
        else:
            if opt.dispatch:
                head=git('rev-parse','HEAD').decode().strip()
                if os.environ.get('REVIEWED_SHA')!=head or os.environ.get('GITHUB_REF')!='refs/heads/main':
                    raise ValueError('Only the exact reviewed main commit can be deployed')
            verify(tree)
