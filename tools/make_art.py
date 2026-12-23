"""Draws the sprites in Aseprite, through the pixel-plugin MCP server, and exports them to art/.

    python3 tools/make_art.py /path/to/pixel-plugin/bin/pixel-mcp

Only needed if you change the pixel grids in this folder. You can also open the .aseprite
files in art/ and export the PNG sheets by hand."""
import json, os, subprocess, sys
from icons import ITEMS, UI, PAL as IPAL
import zombie_parts as Z, people, world
ART = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'art')
INK = '#160f1c'

class Server:
    def __init__(self, path):
        self.p = subprocess.Popen([path], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True); self.n = 0
        self.ask('initialize', {'protocolVersion': '2024-11-05', 'capabilities': {}, 'clientInfo': {'name': 'make-art', 'version': '1'}})
        self.send({'jsonrpc': '2.0', 'method': 'notifications/initialized'})
    def send(self, o): self.p.stdin.write(json.dumps(o) + '\n'); self.p.stdin.flush()
    def ask(self, method, params):
        self.n += 1; self.send({'jsonrpc': '2.0', 'id': self.n, 'method': method, 'params': params})
        for line in self.p.stdout:
            o = json.loads(line)
            if o.get('id') == self.n: return o
        sys.exit('pixel-mcp stopped. Try: pixel-mcp --health')
    def call(self, tool, **a):
        o = self.ask('tools/call', {'name': tool, 'arguments': a})
        if 'error' in o or o['result'].get('isError'): sys.exit(f'{tool} failed: {json.dumps(o)[:600]}')
        return o['result'].get('structuredContent') or json.loads(o['result']['content'][0]['text'])

def icon(rows, size=16):
    w = max(map(len, rows)); x0, y0 = (size - w) // 2, (size - len(rows)) // 2
    px = {(x0 + x, y0 + y): IPAL[c] for y, r in enumerate(rows) for x, c in enumerate(r) if c != '.'}
    assert all(1 <= x < size - 1 and 1 <= y < size - 1 for x, y in px), 'no room for the outline'
    for x, y in list(px):
        for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)): px.setdefault(q, INK)
    return px

def draw(s, path, layer, frame, px):
    pts = [{'x': x, 'y': y, 'color': c} for (x, y), c in sorted(px.items(), key=lambda q: (q[0][1], q[0][0]))]
    for i in range(0, len(pts), 20000): s.call('draw_pixels', sprite_path=path, layer_name=layer, frame_number=frame, use_palette=False, pixels=pts[i:i + 20000])

TAGS = {'zombie': [('Walk', 1, 4), ('Reach', 5, 5), ('Bite', 6, 6), ('Hurt', 7, 7), ('Fall', 8, 9), ('Sleep', 10, 11)],
        'player': [('Idle', 1, 2), ('Walk', 3, 8), ('Crouch', 9, 10), ('Punch', 11, 12), ('Machete', 13, 15), ('Shotgun', 16, 17), ('Hurt', 18, 18), ('Down', 19, 19), ('Blink', 20, 20)], 'person': [('Idle', 1, 2), ('Walk', 3, 8), ('Down', 9, 9), ('Attack', 10, 10)], 'rabbit': [('Hop', 1, 4)]}

def sheet(s, name, w, h, frames):
    """One character: an animated Aseprite file, and a horizontal sheet of its frames."""
    path = s.call('create_canvas', width=w, height=h, color_mode='rgb')['file_path']
    for _ in frames[1:]: s.call('add_frame', sprite_path=path, duration_ms=120)
    for i, f in enumerate(frames): draw(s, path, 'Layer 1', i + 1, {(x, y): c for (x, y), c in f.items() if 0 <= x < w and 0 <= y < h})
    for t, a, b in TAGS.get(name, TAGS['zombie'] if len(frames) == 11 else TAGS['person'] if len(frames) == 10 else []): s.call('create_tag', sprite_path=path, tag_name=t, from_frame=a, to_frame=b, direction='forward')
    out = os.path.join(ART, name); s.call('export_spritesheet', sprite_path=path, output_path=out + '.png', layout='horizontal', padding=0, include_json=False); s.call('save_as', sprite_path=path, output_path=out + '.aseprite'); print(name, len(frames), 'frames')

def atlas(s, name, sprites, width):
    """Many still sprites packed on one canvas. Returns where each frame landed."""
    cells, x, y, row, where, px = [], 0, 0, 0, {}, {}
    for key, frames in sprites.items():
        pts = [q for f in frames for q in f]; x0, y0 = min(p[0] for p in pts), min(p[1] for p in pts); cells.append((max(p[1] for p in pts) - y0 + 1, max(p[0] for p in pts) - x0 + 1, x0, y0, key, frames))
    for h, w, x0, y0, key, frames in sorted(cells, key=lambda c: (-c[0], c[4])):
        for i, f in enumerate(frames):
            if x + w > width: x, y, row = 0, y + row + 1, 0
            where.setdefault(key, []).append([x, y, w, h]); px.update({(x + a - x0, y + b - y0): c for (a, b), c in f.items()}); x += w + 1; row = max(row, h)
    path = s.call('create_canvas', width=width, height=y + row, color_mode='rgb')['file_path']; draw(s, path, 'Layer 1', 1, px); out = os.path.join(ART, name)
    s.call('export_sprite', sprite_path=path, output_path=out + '.png', format='png', frame_number=1); s.call('save_as', sprite_path=path, output_path=out + '.aseprite'); print(name, len(sprites), 'sprites on', width, 'x', y + row); return where

def build(s, name, size, frames, ms, tags, gif=False):
    """frames is a list of {layer name: {(x, y): colour}}"""
    r = s.call('create_canvas', width=size, height=size, color_mode='rgb'); path = r.get('file_path') or r.get('sprite_path'); 
    colours = sorted({c for f in frames for l in f.values() for c in l.values()}); s.call('set_palette', sprite_path=path, colors=colours)
    for l in frames[0]: s.call('add_layer', sprite_path=path, layer_name=l)
    for _ in frames[1:]: s.call('add_frame', sprite_path=path, duration_ms=ms)
    s.call('set_frame_duration', sprite_path=path, frame_number=1, duration_ms=ms); s.call('delete_layer', sprite_path=path, layer_name='Layer 1')
    for i, f in enumerate(frames):
        for l, px in f.items(): draw(s, path, l, i + 1, px)
    for t, a, b in tags: s.call('create_tag', sprite_path=path, tag_name=t, from_frame=a, to_frame=b, direction='forward')
    out = os.path.join(ART, name); s.call('export_spritesheet', sprite_path=path, output_path=out + '.png', layout='horizontal', padding=0, include_json=False)
    if gif: s.call('export_sprite', sprite_path=path, output_path=out + '.gif', format='gif', frame_number=0)
    s.call('save_as', sprite_path=path, output_path=out + '.aseprite'); print(name, len(frames), 'frames')

if __name__ == '__main__':
    s = Server(sys.argv[1]); os.makedirs(ART, exist_ok=True)
    for name, group in (('items', ITEMS), ('ui', UI)): build(s, name, 16, [{'Icon': icon(r)} for r in group.values()], 200, [(k, i + 1, i + 1) for i, k in enumerate(group)])
    build(s, 'zombie', 48, [Z.frame(i) for i in range(4)], 180, [('Shamble', 1, 4)], gif=True)

    cast = people.people(); [sheet(s, n, *v) for n, v in cast.items()]
    at = {'props': atlas(s, 'props', world.props(), 1024), 'land': atlas(s, 'land', {k: [v[2]] for k, v in world.layers().items()}, 1024), 'people': {n: [v[0], v[1], len(v[2]), {24: 12, 72: 32, 80: 36}.get(v[0], 28), {56: 54, 24: 24}.get(v[1], max(y for _, y in v[2][0]))] for n, v in cast.items()}}
    open(os.path.join(ART, 'atlas.js'), 'w').write('/* Written by tools/make_art.py: where each sprite sits on its sheet, as [x, y, width, height] per frame. */\nvar ATLAS = ' + json.dumps(at, separators=(',', ':')) + ';\n')
    for f in os.listdir(ART):
        if f.endswith('.json'): os.remove(os.path.join(ART, f)) # the exporter leaves these behind
