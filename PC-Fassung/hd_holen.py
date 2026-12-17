# Beim Bauen: holt die Original-3D-Modelle 1:1 aus dem Backup (Silescrow/Siles-Empire, „03. 3D Modelle“),
# die nicht schon in models_hd/ liegen. Geteilte Dateien (… .glb.teil1von3 usw.) werden wieder zusammengesetzt.
# Welche Datei zu welchem Spiel-Modell gehört, steht in hd_map.txt (alle Originale – seit 17.12.2026 kommen ALLE aus dem Backup):  Spielname|Pfad im Backup ohne .glb|Anzahl Teile
# Aufruf: python hd_holen.py ZIELORDNER     → legt ZIELORDNER/<Spielname>.glb an (z. B. antike/hafen.glb)
import sys, os, struct, time, urllib.request, urllib.parse

ROH = 'https://raw.githubusercontent.com/Silescrow/Siles-Empire/main/03.%203D%20Modelle/'
ziel = sys.argv[1]


def holen(url):
    for versuch in range(5):
        try:
            with urllib.request.urlopen(url, timeout=300) as r:
                return r.read()
        except Exception as e:
            print('  nochmal (' + str(e) + ')', flush=True); time.sleep(5 * (versuch + 1))
    raise SystemExit('Konnte nicht laden: ' + url)


gesamt = 0
for zeile in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hd_map.txt'), encoding='utf-8'):
    zeile = zeile.strip()
    if not zeile or zeile.startswith('#'): continue
    name, pfad, teile = zeile.split('|'); teile = int(teile)
    basis = ROH + urllib.parse.quote(pfad + '.glb')
    urls = [basis] if teile == 1 else [basis + f'.teil{i}von{teile}' for i in range(1, teile + 1)]
    daten = b''.join(holen(u) for u in urls)
    if daten[:4] != b'glTF' or struct.unpack('<I', daten[8:12])[0] != len(daten):
        raise SystemExit(f'{name}: Datei kaputt oder falsch zusammengesetzt')
    out = os.path.join(ziel, name + '.glb'); os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'wb').write(daten); gesamt += len(daten)
    print(f'{name}.glb  {len(daten) / 1048576:.0f} MB  ({teile} Teil{"e" if teile > 1 else ""})', flush=True)
print(f'Fertig: {gesamt / 1073741824:.2f} GB Original-Modelle aus dem Backup')
