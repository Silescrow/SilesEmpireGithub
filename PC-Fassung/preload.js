// Gibt dem Spiel Bescheid: PC-Fassung, und ob Spieldateien verändert wurden (dann kein Online-Spiel)
const { contextBridge } = require('electron');
const modded = process.argv.includes('--se-modded=1');
contextBridge.exposeInMainWorld('SE_DESKTOP', { pc: true, modded });
