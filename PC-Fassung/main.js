// Siles Empire – PC-Fassung (Electron)
// Spieldaten liegen in Packdateien (Data\*.pak). Dateien im Ordner Mods\ haben Vorrang (eigene Modelle, Bilder …).
// Original-3D-Modelle 1:1 aus HD_Models.pak. Werden Spieldateien verändert oder Mods benutzt, bleibt nur Online gesperrt.
const { app, BrowserWindow, Menu } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json', '.css':'text/css',
  '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.svg':'image/svg+xml', '.glb':'model/gltf-binary',
  '.mp3':'audio/mpeg', '.ogg':'audio/ogg', '.wav':'audio/wav', '.txt':'text/plain; charset=utf-8', '.ico':'image/x-icon', '.woff2':'font/woff2', '.webmanifest':'application/manifest+json' };

const BASE = app.isPackaged ? path.dirname(process.execPath) : __dirname;
const DATA = path.join(BASE, 'Data'), MODS = path.join(BASE, 'Mods'), DEV = path.join(__dirname, 'game');

// Packdateien öffnen: Inhaltsverzeichnis lesen, Dateien werden später direkt aus der .pak gestreamt
const INDEX = new Map();
function openPaks(){ if (!fs.existsSync(DATA)) return;
  for (const f of fs.readdirSync(DATA).filter(f => f.endsWith('.pak')).sort()) { const p = path.join(DATA, f), fd = fs.openSync(p, 'r'), pre = Buffer.alloc(10);
    fs.readSync(fd, pre, 0, 10, 0); if (pre.toString('ascii', 0, 6) !== 'SEPAK1') { fs.closeSync(fd); continue; }
    const n = pre.readUInt32LE(6), head = Buffer.alloc(n); fs.readSync(fd, head, 0, n, 10); fs.closeSync(fd);
    const start = 10 + n; for (const [k, [o, l]] of Object.entries(JSON.parse(head.toString()))) INDEX.set(k, { p, o: start + o, l }); } }

function modsUsed(){ try { const walk = d => fs.readdirSync(d, { withFileTypes: true }).some(e => e.isDirectory() ? walk(path.join(d, e.name)) : true); return fs.existsSync(MODS) && walk(MODS); } catch (e) { return false; } }
function isModded(){ if (!app.isPackaged) return false; if (modsUsed()) return true;
  try { const man = JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest.json'), 'utf8'));
    for (const [f, h] of Object.entries(man)) if (crypto.createHash('sha256').update(fs.readFileSync(path.join(DATA, f))).digest('hex') !== h) return true;
    return false; } catch (e) { return true; } }

function send(resp, rel, size, stream){ resp.writeHead(200, { 'Content-Type': TYPES[path.extname(rel).toLowerCase()] || 'application/octet-stream', 'Content-Length': size }); stream.pipe(resp); }
function startServer(){ return new Promise(res => {
  const srv = http.createServer((req, resp) => {
    let rel = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\/+/, ''); if (!rel || rel.endsWith('/')) rel += 'index.html';
    if (rel.includes('..')) { resp.writeHead(403); return resp.end(); }
    const mod = path.join(MODS, rel);                       // 1. Mods haben Vorrang
    if (fs.existsSync(mod) && fs.statSync(mod).isFile()) return send(resp, rel, fs.statSync(mod).size, fs.createReadStream(mod));
    const e = INDEX.get(rel);                               // 2. aus den Packdateien
    if (e) return send(resp, rel, e.l, e.l ? fs.createReadStream(e.p, { start: e.o, end: e.o + e.l - 1 }) : require('stream').Readable.from([]));
    const dev = path.join(DEV, rel);                        // 3. beim Entwickeln: lose Dateien
    if (!app.isPackaged && fs.existsSync(dev) && fs.statSync(dev).isFile()) return send(resp, rel, fs.statSync(dev).size, fs.createReadStream(dev));
    resp.writeHead(404); resp.end();
  });
  srv.listen(0, '127.0.0.1', () => res(srv.address().port));
}); }

app.whenReady().then(async () => {
  Menu.setApplicationMenu(null);
  openPaks();
  const port = await startServer();
  const win = new BrowserWindow({ width: 1600, height: 900, fullscreen: true, backgroundColor: '#0b1130', title: 'Siles Empire',
    icon: path.join(__dirname, 'installer', 'icon.ico'),
    webPreferences: { contextIsolation: true, backgroundThrottling: false, preload: path.join(__dirname, 'preload.js'),
      additionalArguments: isModded() ? ['--se-modded=1'] : [] } });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') win.setFullScreen(!win.isFullScreen()); });
  let lang = ''; try { const m = fs.readFileSync(path.join(BASE, 'settings.ini'), 'utf8').match(/lang\s*=\s*(de|en|tr|zh|ru|fr|pl|es|pt|ja)/); if (m) lang = '&instlang=' + m[1]; } catch (e) {}   // Sprache aus der Installation
  win.loadURL('http://127.0.0.1:' + port + '/index.html?hd=1' + lang);
});
app.on('window-all-closed', () => app.quit());
