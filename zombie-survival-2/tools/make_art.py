"""Draws every sprite of Zombie Survival 2 in Aseprite, through the pixel-plugin MCP server, and exports it to art/.

    python3 tools/make_art.py /path/to/pixel-plugin/bin/pixel-mcp [people|props|land]

It uses the first game's drawing kit in ../tools. The .aseprite files can also be opened and edited by hand."""
import os, sys, json, importlib.util
import cast, scenery
HERE = os.path.dirname(os.path.abspath(__file__)); spec = importlib.util.spec_from_file_location('kit', os.path.join(HERE, '..', '..', 'tools', 'make_art.py')); kit = importlib.util.module_from_spec(spec); spec.loader.exec_module(kit)
kit.ART = os.path.join(HERE, '..', 'art')
if __name__ == '__main__':
    s = kit.Server(sys.argv[1]); what = sys.argv[2:] or ['people', 'props', 'land']; os.makedirs(kit.ART, exist_ok=True); path = os.path.join(kit.ART, 'atlas.js')
    at = json.loads(open(path).read().split('ATLAS = ')[1].rstrip(';\n')) if os.path.exists(path) else {}
    if 'people' in what:
        c = cast.cast(); [kit.sheet(s, n, *v) for n, v in c.items()]; at['people'] = {n: [v[0], v[1], len(v[2]), 32 if v[0] == 72 else 28, max(y for _, y in v[2][0])] for n, v in c.items()}
    if 'props' in what: at['props'] = kit.atlas(s, 'props', scenery.props(), 1024)
    if 'land' in what: at['land'] = kit.atlas(s, 'land', {k: [v] for k, v in scenery.layers().items()}, 1024)
    open(path, 'w').write('/* Written by tools/make_art.py: where each sprite sits on its sheet, as [x, y, width, height] per frame. */\nvar ATLAS = ' + json.dumps(at, separators=(',', ':')) + ';\n')
    for f in os.listdir(kit.ART):
        if f.endswith('.json'): os.remove(os.path.join(kit.ART, f))
