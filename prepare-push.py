#!/usr/bin/env python3
"""Build ASCII-safe push_files payloads for migraine-diary-bd.

Reads the build files, emits one JSON file per chunk under
builds/migraine-diary-bd/push-chunks/ with ensure_ascii=True (Bengali ->
unicode escapes), each under 90KB. Prints per-chunk sizes.
Does NOT push anything itself. Screenshots (tests/*.png) are deliberately
NOT shipped: the push API cannot carry binaries.
"""
import json, os

BUILD = os.path.expanduser('~/workspace/muse-project-factory/builds/migraine-diary-bd')
OUT = os.path.join(BUILD, 'push-chunks')
FILES = [
    'index.html',
    'css/style.css',
    'js/logic.js',
    'js/i18n.js',
    'js/app.js',
    'tests/test.js',
    'tests/smoke.mjs',
    'README.md',
    'TEST_RESULTS.md',
    '.gitignore',
]

def read(p):
    with open(os.path.join(BUILD, p), 'r', encoding='utf-8') as f:
        return f.read()

def main():
    os.makedirs(OUT, exist_ok=True)
    entries = []
    for p in FILES:
        content = read(p)
        entries.append({'path': p, 'content': content})
        print(f'{p}: {len(content.encode("utf-8"))} bytes utf-8')

    chunks = [
        ('chunk-a', entries[:3], 'migraine-diary-bd factory run #473 (1/4): shell + css + logic'),
        ('chunk-b', entries[3:5], 'migraine-diary-bd factory run #473 (2/4): i18n + app'),
        ('chunk-c', entries[5:7], 'migraine-diary-bd factory run #473 (3/4): tests'),
        ('chunk-d', entries[7:], 'migraine-diary-bd factory run #473 (4/4): README + results + gitignore'),
    ]
    for name, chunk_files, message in chunks:
        payload = {
            'owner': 'fahad3235',
            'repo': 'migraine-diary-bd',
            'branch': 'main',
            'message': message,
            'files': chunk_files,
        }
        text = json.dumps(payload, ensure_ascii=True)
        assert all(ord(c) < 128 for c in text), 'non-ASCII in payload!'
        assert len(text.encode('ascii')) < 90 * 1024, f'{name} too big: {len(text)}'
        with open(os.path.join(OUT, name + '.json'), 'w', encoding='ascii') as f:
            f.write(text)
        print(f'{name}.json: {len(text.encode("ascii"))} bytes ascii')

if __name__ == '__main__':
    main()
