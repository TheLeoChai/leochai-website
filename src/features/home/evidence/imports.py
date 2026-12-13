"""Regenerates imports.json: how often each AI Society module imports another.

python src/features/home/evidence/imports.py <folder that holds the modules>
"""
import ast
import json
import pathlib
import sys
from collections import Counter

root = pathlib.Path(sys.argv[1])
modules = {p.name for p in root.iterdir() if p.is_dir() and p.name != "__pycache__"}
counts = {m: Counter() for m in sorted(modules)}
for file in root.glob("*/**/*.py"):
    parts = file.relative_to(root).parts
    package = [root.name, *parts[:-1]]
    for node in ast.walk(ast.parse(file.read_text(encoding="utf-8"))):
        if isinstance(node, ast.Import):
            names = [a.name for a in node.names]
        elif isinstance(node, ast.ImportFrom):
            base = package[: len(package) - node.level + 1] if node.level else []
            name = ".".join([*base, *([node.module] if node.module else [])])
            names = [f"{name}.{a.name}" for a in node.names] if name == root.name else [name]
        else:
            continue
        for name in names:
            target = name.split(".")[1:2]
            if name.startswith(root.name + ".") and target[0] in modules and target[0] != parts[0]:
                counts[parts[0]][target[0]] += 1
out = pathlib.Path(__file__).with_name("imports.json")
out.write_text(json.dumps({m: dict(sorted(c.items())) for m, c in counts.items()}, indent=2) + "\n", encoding="utf-8")
