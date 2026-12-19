#!/usr/bin/env python3
"""Generate both palettes and scoped UI asset rules from the original icon sources.
Usage: python3 public/new/icons/build-themes.py /path/to/generate-icons
"""
import json
import pathlib
import shutil
import subprocess
import sys
import tempfile

root = pathlib.Path(__file__).resolve().parent
skill = pathlib.Path(sys.argv[1]).resolve()
def run(script, *args):
    subprocess.run([sys.executable, str(skill / 'scripts' / script), *map(str, args)], check=True)

run('validate.py', root / 'icons.json')
run('build.py', root / 'icons.json', '--out', root, '--framework', 'svg')
run('validate.py', root / 'icons.json', '--built', root)
source = json.loads((root / 'icons.json').read_text())
style = json.loads((root / 'icon-style.json').read_text())
style['palette']['light'] = style['palette']['dark']
with tempfile.TemporaryDirectory() as tmp:
    tmp = pathlib.Path(tmp)
    (tmp / 'icons.json').write_text(json.dumps(source))
    (tmp / 'icon-style.json').write_text(json.dumps(style))
    run('build.py', tmp / 'icons.json', '--out', tmp, '--framework', 'svg')
    run('validate.py', tmp / 'icons.json', '--built', tmp)
    dark = root / 'svg-dark'
    if dark.exists():
        shutil.rmtree(dark)
    shutil.copytree(tmp / 'svg', dark)

# CSS variables choose assets without inline styles or script-time theme logic (strict CSP).
rules = ['/* Generated from icons.json. New Media Hub only. */']
for icon in source['icons']:
    name = icon['name']
    rules.append(f'.mh-new [data-mh-icon="{name}"]{{--mh-icon-light:url("svg/{name}.svg");--mh-icon-dark:url("svg-dark/{name}.svg")}}')
(root / 'assets.css').write_text('\n'.join(rules) + '\n')
