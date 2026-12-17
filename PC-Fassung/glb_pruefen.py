# Siles Empire – prüft jede GLB-Datei intern (Kopf, Länge, JSON, Puffer, Zugriffe, Texturbild)
# und ob der Lader im Spiel (parseGLB in game.js) sie vollständig richtig anzeigen kann.
# Aufruf: python glb_pruefen.py ORDNER_ODER_DATEI [...]   → Rückgabe 1, wenn eine Datei kaputt ist.
import sys, os, struct, json

KOMP = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
ANZ = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def bildgroesse(b):
    if b[:8] == b'\x89PNG\r\n\x1a\n':
        return 'png', struct.unpack('>II', b[16:24])
    if b[:2] == b'\xff\xd8':
        if not b.rstrip(b'\x00').endswith(b'\xff\xd9'):
            raise ValueError('JPEG-Bild abgeschnitten (kein Ende)')
        i = 2
        while i < len(b) - 9:
            if b[i] != 0xFF:
                i += 1; continue
            m = b[i + 1]
            if m in (0xC0, 0xC1, 0xC2):
                h, w = struct.unpack('>HH', b[i + 5:i + 9]); return 'jpeg', (w, h)
            if m in (0xD8, 0x01) or 0xD0 <= m <= 0xD7:
                i += 2; continue
            i += 2 + struct.unpack('>H', b[i + 2:i + 4])[0]
        raise ValueError('JPEG-Bild ohne Größenangabe')
    if b[:4] == b'RIFF' and b[8:12] == b'WEBP':
        return 'webp', (0, 0)
    raise ValueError('unbekanntes Bildformat')


def pruefe(pfad):
    fehler, hinweise = [], []
    d = open(pfad, 'rb').read()
    if len(d) < 28: return ['Datei zu klein'], [], ''
    magic, ver, laenge = struct.unpack('<4sII', d[:12])
    if magic != b'glTF': return ['kein GLB (Kopf fehlt)'], [], ''
    if ver != 2: fehler.append(f'GLB-Version {ver} statt 2')
    if laenge != len(d): fehler.append(f'Länge im Kopf {laenge} ≠ Dateigröße {len(d)} (abgeschnitten/falsch zusammengesetzt)')
    jl, jt = struct.unpack('<II', d[12:20])
    if jt != 0x4E4F534A: return fehler + ['erster Block ist kein JSON'], [], ''
    try: j = json.loads(d[20:20 + jl])
    except Exception as e: return fehler + [f'JSON kaputt: {e}'], [], ''
    bo = 20 + jl
    if bo + 8 > len(d): return fehler + ['BIN-Block fehlt'], [], ''
    bl, bt = struct.unpack('<II', d[bo:bo + 8])
    if bt != 0x004E4942: fehler.append('zweiter Block ist kein BIN')
    binstart = bo + 8
    if binstart + bl > len(d): fehler.append('BIN-Block länger als die Datei')
    bufs = j.get('buffers', [])
    if len(bufs) != 1: fehler.append(f'{len(bufs)} Puffer (erwartet 1)')
    elif bufs[0].get('uri'): fehler.append('Puffer zeigt auf externe Datei')
    elif bufs[0].get('byteLength', 0) > bl: fehler.append('Puffer größer als BIN-Block')
    req = j.get('extensionsRequired') or []
    if req: fehler.append('braucht Erweiterungen: ' + ', '.join(req))
    bvs, accs = j.get('bufferViews', []), j.get('accessors', [])
    for i, bv in enumerate(bvs):
        if (bv.get('byteOffset', 0) + bv['byteLength']) > bl: fehler.append(f'bufferView {i} außerhalb der Daten')
    for i, a in enumerate(accs):
        if 'bufferView' not in a: continue
        bv = bvs[a['bufferView']]; el = KOMP.get(a['componentType'], 0) * ANZ.get(a['type'], 0)
        st = bv.get('byteStride') or el
        end = a.get('byteOffset', 0) + (a['count'] - 1) * st + el
        if end > bv['byteLength']: fehler.append(f'Zugriff {i} liest über seinen bufferView hinaus')
    # Was der Lader im Spiel braucht
    ms = j.get('meshes', [])
    if not ms: return fehler + ['kein Mesh'], hinweise, ''
    prims = sum(len(m.get('primitives', [])) for m in ms)
    if len(ms) > 1 or prims > 1: fehler.append(f'{len(ms)} Meshes/{prims} Teile – das Spiel zeigt nur das erste')
    pr = ms[0]['primitives'][0]; at = pr.get('attributes', {})
    if pr.get('mode', 4) != 4: fehler.append('keine Dreiecke')
    if 'POSITION' not in at: fehler.append('keine Eckpunkte (POSITION)')
    if pr.get('indices') is None: fehler.append('keine Indizes – das Spiel braucht sie')
    for name in ['POSITION', 'NORMAL', 'TEXCOORD_0', 'COLOR_0', 'indices']:
        k = pr.get('indices') if name == 'indices' else at.get(name)
        if k is None: continue
        a = accs[k]; bv = bvs[a['bufferView']]
        erl = (5125, 5123) if name == 'indices' else ((5126,) if name != 'COLOR_0' else (5126,))
        if a['componentType'] not in erl: fehler.append(f'{name}: Zahlentyp {a["componentType"]} kann das Spiel nicht lesen')
        if a.get('byteOffset', 0): fehler.append(f'{name}: Versatz im bufferView – das Spiel liest falsch')
        if bv.get('byteStride') and bv['byteStride'] != KOMP.get(a['componentType'], 4) * ANZ[a['type']]: fehler.append(f'{name}: verschränkte Daten – das Spiel liest falsch')
        if name == 'COLOR_0' and a['type'] != 'VEC3': fehler.append('COLOR_0 ist nicht VEC3')
    if 'POSITION' in at:
        n = accs[at['POSITION']]['count']
        if pr.get('indices') is not None:
            ia = accs[pr['indices']]; bv = bvs[ia['bufferView']]
            C = {5125: 'I', 5123: 'H'}.get(ia['componentType'])
            if C:
                o = binstart + bv.get('byteOffset', 0); sz = struct.calcsize(C)
                idx = memoryview(d)[o:o + ia['count'] * sz].cast(C)
                if len(idx) and max(idx) >= n: fehler.append('Indizes zeigen auf nicht vorhandene Eckpunkte')
    info = f'{len(d)/1048576:.1f} MB, {accs[at["POSITION"]]["count"] if "POSITION" in at else 0} Ecken'
    imgs = j.get('images', [])
    if imgs:
        im = imgs[0]
        if 'bufferView' not in im: fehler.append('Bild liegt nicht in der Datei')
        else:
            bv = bvs[im['bufferView']]; o = binstart + bv.get('byteOffset', 0)
            try:
                art, (w, h) = bildgroesse(d[o:o + bv['byteLength']]); info += f', Textur {art} {w}×{h}'
                if art == 'webp': hinweise.append('WebP-Textur')
            except Exception as e: fehler.append(f'Textur: {e}')
        if len(imgs) > 1: hinweise.append(f'{len(imgs)} Bilder – das Spiel nutzt nur das erste (Farbe)')
    elif 'COLOR_0' not in at: hinweise.append('weder Textur noch Farben')
    return fehler, hinweise, info


def main():
    dateien = []
    for a in sys.argv[1:]:
        if os.path.isdir(a):
            for w, _, fs in os.walk(a):
                dateien += [os.path.join(w, f) for f in fs if f.lower().endswith('.glb')]
        else: dateien.append(a)
    kaputt = 0
    for p in sorted(dateien):
        try: f, h, info = pruefe(p)
        except Exception as e: f, h, info = [f'Prüfung abgebrochen: {e}'], [], ''
        if f: kaputt += 1
        print(('FEHLER ' if f else 'OK     ') + p + (f'  ({info})' if info else ''))
        for x in f: print('       ✗ ' + x)
        for x in h: print('       · ' + x)
    print(f'\n{len(dateien)} GLB-Dateien geprüft, {len(dateien) - kaputt} in Ordnung, {kaputt} mit Fehlern.')
    sys.exit(1 if kaputt else 0)


if __name__ == '__main__':
    main()
