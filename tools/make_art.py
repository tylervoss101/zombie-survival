"""Draws the sprites in Aseprite, through the pixel-plugin MCP server, and exports them to art/.

    python3 tools/make_art.py /path/to/pixel-plugin/bin/pixel-mcp

Only needed if you change the pixel grids in this folder. You can also open the .aseprite
files in art/ and export the PNG sheets by hand."""
import json, os, subprocess, sys
from icons import ITEMS, UI, PAL as IPAL
import zombie_parts as Z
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
    if px: s.call('draw_pixels', sprite_path=path, layer_name=layer, frame_number=frame, use_palette=False, pixels=[{'x': x, 'y': y, 'color': c} for (x, y), c in sorted(px.items())])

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
