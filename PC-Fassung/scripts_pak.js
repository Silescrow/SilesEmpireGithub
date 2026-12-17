// Beim Bauen: Spieldateien in Packdateien (.pak) bündeln – wie bei großen Studios.
// Format: "SEPAK1" + 4 Byte Länge des Inhaltsverzeichnisses + JSON {pfad:[start,länge]} + Daten
// Quellen: game/ (das Spiel aus diesem Repo, ohne PC-Fassung/) und HD_EXTRA (alle Original-Modelle aus dem Backup, von hd_holen.py geholt)
//          und HD_EXTRA (Original-Modelle aus dem Backup, von hd_holen.py geholt) – alle 1:1, nichts verkleinert.
// Ausgabe: PAK_OUT (sonst ./pak). Je Epoche eine .pak: Core, StoneAge, Antiquity, HD_StoneAge, HD_Antiquity.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, 'game');
const out = process.env.PAK_OUT || path.join(__dirname, 'pak');
fs.mkdirSync(out, { recursive: true });
function walk(d, base = '') { let r = []; if (!fs.existsSync(d)) return r;
  for (const f of fs.readdirSync(d)) { const p = path.join(d, f), rel = base ? base + '/' + f : f;
    if (fs.statSync(p).isDirectory()) r = r.concat(walk(p, rel)); else r.push(rel); } return r; }

const src = new Map();   // Pfad im Spiel → Datei auf der Festplatte
for (const f of walk(root).filter(f => !f.startsWith('.git') && !f.startsWith('models_hd/'))) src.set(f, path.join(root, f));
for (const f of walk(path.join(__dirname, 'models_hd'))) src.set('models_hd/' + f, path.join(__dirname, 'models_hd', f));
if (process.env.HD_EXTRA) for (const f of walk(process.env.HD_EXTRA)) src.set('models_hd/' + f, path.join(process.env.HD_EXTRA, f));

const group = f => f.startsWith('models_hd/antike/') ? 'HD_Antiquity' : f.startsWith('models_hd/') ? 'HD_StoneAge'
  : f.startsWith('models/antike/') ? 'Antiquity' : (f.startsWith('models/') || f.startsWith('ui/')) ? 'StoneAge' : 'Core';
const packs = {}; for (const f of [...src.keys()].sort()) (packs[group(f)] = packs[group(f)] || []).push(f);
const man = {};
for (const [name, files] of Object.entries(packs)) {
  const idx = {}; let off = 0; for (const f of files) { const n = fs.statSync(src.get(f)).size; idx[f] = [off, n]; off += n; }
  const head = Buffer.from(JSON.stringify(idx)), pre = Buffer.alloc(10); pre.write('SEPAK1', 0, 'ascii'); pre.writeUInt32LE(head.length, 6);
  const file = path.join(out, name + '.pak'), fd = fs.openSync(file, 'w'); fs.writeSync(fd, pre); fs.writeSync(fd, head);
  for (const f of files) fs.writeSync(fd, fs.readFileSync(src.get(f)));
  fs.closeSync(fd);
  console.log(name + '.pak', files.length, 'Dateien', (fs.statSync(file).size / 1048576).toFixed(0), 'MB');
  if (name === 'Core') man['Core.pak'] = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');   // Echtheits-Prüfung
}
const hd = [...src.keys()].filter(f => f.startsWith('models_hd/')).length;
console.log('Original-Modelle (HD) gesamt:', hd);
fs.writeFileSync(path.join(__dirname, 'manifest.json'), JSON.stringify(man));
