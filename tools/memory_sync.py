"""Plan a three-way merge of the public bullets in two SnapPanel memories.

Read JSON with base, github and notion document strings on stdin. Only return
public bullets and change flags. No network, filesystem writes or credentials.
"""
import json
import re
import sys

HEADER = '## Shared project memory'
TOPIC = re.compile(r'- ([A-Za-z0-9][A-Za-z0-9 /().-]{0,47}) — (\S.*)')
# A guardrail, not a substitute for reviewing publication intent.
UNSAFE = re.compile(
    r'https?://|www\.|notion\.(com|so)|mailto:|@|/Users/|/home/|/private/|'
    r'[a-z]:\\|\b(?:password|api[ _-]?key|secret|bearer|access[ _-]?token)\b|'
    r'github_pat_|gh[pousr]_|ntn_|sk-[a-z0-9_-]{12,}|-----BEGIN|'
    r'[`<>\[\]{}\\]|[\x00-\x1f\x7f]|[\u200b-\u200f\u202a-\u202e\u2066-\u2069]',
    re.I,
)


class ReviewNeeded(ValueError):
    pass


def topics(document):
    lines = document.splitlines()
    if lines.count(HEADER) != 1:
        raise ReviewNeeded('Expected exactly one shared heading')
    start = lines.index(HEADER) + 1
    result = {}
    for line in lines[start:]:
        if line in ('## Start a new session', '## Sync checkpoint'):
            break
        if not line.strip():
            continue
        match = TOPIC.fullmatch(line.rstrip())
        if not match or len(line) > 600 or UNSAFE.search(line):
            raise ReviewNeeded('Check shared bullet format and public suitability')
        name, value = match.groups()
        if name.casefold() in {k.casefold() for k in result}:
            raise ReviewNeeded('Duplicate topic')
        result[name] = value
    else:
        raise ReviewNeeded('Missing end of shared section')
    if not result or len(result) > 20:
        raise ReviewNeeded('Check the number of shared topics')
    return result


def plan(base, github, notion):
    old, public, notes = (topics(doc) for doc in (base, github, notion))
    if set(old) - (public.keys() & notes.keys()):
        raise ReviewNeeded('Topic removed or renamed on one or both sides')
    merged = {}
    for key in dict.fromkeys([*public, *notes]):
        a, b, c = old.get(key), public.get(key), notes.get(key)
        if b == c or c == a:
            merged[key] = b
        elif b == a:
            merged[key] = c
        else:
            raise ReviewNeeded('Divergent edits to the same topic')
    block = HEADER + '\n\n' + '\n'.join(f'- {k} — {v}' for k, v in merged.items())
    # Also catch duplicates that differ only by case across sources.
    topics(block + '\n\n## Sync checkpoint')
    return {'block': block, 'update_github': public != merged,
            'update_notion': list(notes.items()) != list(merged.items())}


if __name__ == '__main__':
    try:
        print(json.dumps(plan(**json.load(sys.stdin)), ensure_ascii=False))
    except (ValueError, TypeError, AttributeError) as error:
        print(str(error) if isinstance(error, ReviewNeeded) else 'Invalid sync input',
              file=sys.stderr)
        sys.exit(2)
