/* ============================================================
   SILES EMPIRE – Spiel (Steinzeit)
   Three.js (r160, three.min.js), eine Szene, Touch-Steuerung
   ============================================================ */
(function(){
'use strict';
// V2.79: echte Ländergrenzen und -namen für die Weltkarte (Natural Earth, gemeinfrei): Linien in Zehntelgrad, Länder mit Namen, Mittelpunkt, Fläche und Messpunkten
const WB_LINES=[], WB_CTRY=[];   // V2.81: heutige Länder nicht mehr auf der Karte (Daten entfernt)
const EE = window.EE;
const T = window.THREE;

/* ---------- kleine Helfer ---------- */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clamp = (v,a,b) => v<a?a:v>b?b:v;
const lerp = (a,b,t) => a+(b-a)*t;
function rng(seed){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function hash2(x,y,s){ let h=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453; return h-Math.floor(h); }
function vnoise(x,y,s){ return vnoise2(x,y); }   // V3.27: wurde seit V2.78 durch eine gleichnamige Funktion ersetzt – genau so belassen, damit die Landschaft gleich bleibt
function ridged(x,y,s){ let f=0,a=.55,fr=1,w=1; for(let i=0;i<5;i++){ let n=1-Math.abs(vnoise(x*fr,y*fr,s+i*13)*2-1); n*=n; n*=w; w=clamp(n*1.7,0,1); f+=n*a; a*=.5; fr*=2.07; } return f; }
function fbm(x,y,s){ let f=0,a=.5,fr=1; for(let i=0;i<4;i++){ f+=a*vnoise(x*fr,y*fr,s+i*13); fr*=2; a*=.5; } return f; }

/* ---------- Daten ---------- */
const CIV_COLOR = { 'Türkei':0xd0182c, 'Italien':0x7a1030, 'Griechenland':0x2a6fd6, 'Ägypten':0xe3b23c, 'Irak':0x17b3c4, 'Deutschland':0x2e7d32,
  'Großbritannien':0x1a2a80, 'Frankreich':0x7e57c2, 'Norwegen':0xd9d9d9, 'Mongolei':0x6ec6ff, 'China':0xff7a1a, 'Japan':0xff8fb1, 'Südkorea':0x2b2b2b,
  'Mexiko':0x138a7d, 'Peru':0xffd400, 'Guatemala':0x7cc242, 'Russland':0xa0522d, 'Südafrika':0xc9a46a,
  'Iran':0x0b5d1e, 'Saudi-Arabien':0x556b2f, 'Indien':0x9c27b0, 'Mali':0xb8860b, 'Spanien':0x8b0000, 'Portugal':0x00695c,
  'Irland':0xa5d6a7, 'Niederlande':0xe65100, 'Polen':0xf5f5f5, 'USA':0x3c3b6e, 'Australien':0xffcc80, 'Brasilien':0x00c853,
  'Nigeria':0x0f9d58, 'Äthiopien':0x6d8b1f, 'Marokko':0xb5651d, 'Algerien':0x4caf50, 'Kenia':0x8d6e63, 'Pakistan':0x1b5e20, 'Israel':0x90caf9, 'Thailand':0xc2185b, 'Vietnam':0xffeb3b, 'Indonesien':0xef5350, 'Kasachstan':0x00acc1, 'Kanada':0xff1744, 'Kolumbien':0xfdd835, 'Argentinien':0x81d4fa, 'Chile':0x3949ab, 'Neuseeland':0x37474f, 'Schweden':0x1565c0, 'Ukraine':0xffd740, 'Ungarn':0x5d4037, 'Bulgarien':0x26a69a,
  'Albanien':0xa63030, 'Andorra':0x30a652, 'Belgien':0x7430a6, 'Bosnien und Herzegowina':0xa69730, 'Dänemark':0x3092a6, 'Estland':0xa6306f, 'Finnland':0x4da630, 'Island':0x3530a6, 'Kosovo':0xa65730, 'Kroatien':0x30a679, 'Lettland':0x9c30a6, 'Liechtenstein':0x8da630, 'Litauen':0x306aa6, 'Luxemburg':0xa63048, 'Malta':0x30a63a, 'Moldau':0x5c30a6, 'Monaco':0xa67e30, 'Montenegro':0x30a6a1, 'Nordmazedonien':0xa63088, 'Österreich':0x65a630, 'Rumänien':0x3043a6, 'San Marino':0xa63f30, 'Schweiz':0x30a661, 'Serbien':0x8430a6, 'Slowakei':0xa5a630, 'Slowenien':0x3083a6, 'Tschechien':0xa63060, 'Vatikan':0x3ea630, 'Belarus':0x4430a6, 'Zypern':0xa66630, 'Afghanistan':0x30a689, 'Armenien':0xa630a0, 'Aserbaidschan':0x7ea630, 'Bahrain':0x305ba6, 'Bangladesch':0xa63039, 'Bhutan':0x30a649, 'Brunei':0x6b30a6, 'Georgien':0xa68e30, 'Jemen':0x309ba6, 'Jordanien':0xa63079, 'Kambodscha':0x56a630, 'Katar':0x3034a6, 'Kirgisistan':0xa64e30, 'Kuwait':0x30a670, 'Laos':0x9330a6, 'Libanon':0x96a630, 'Malaysia':0x3074a6, 'Malediven':0xa63051, 'Myanmar':0x30a630, 'Nepal':0x5330a6, 'Nordkorea':0xa67530, 'Oman':0x30a698, 'Osttimor':0xa63091, 'Palästina':0x6fa630, 'Philippinen':0x304ca6, 'Singapur':0xa63530, 'Sri Lanka':0x30a658, 'Syrien':0x7a30a6, 'Tadschikistan':0xa69d30, 'Taiwan':0x308ca6, 'Turkmenistan':0xa6306a, 'Usbekistan':0x47a630, 'Vereinigte Arabische Emirate':0x3a30a6, 'Angola':0xa65d30, 'Äquatorialguinea':0x30a67f, 'Benin':0xa230a6, 'Botswana':0x87a630, 'Burkina Faso':0x3065a6, 'Burundi':0xa63042, 'Dschibuti':0x30a640, 'Elfenbeinküste':0x6230a6, 'Eritrea':0xa68430, 'Eswatini':0x30a4a6, 'Gabun':0xa63082, 'Gambia':0x60a630, 'Ghana':0x303da6, 'Guinea':0xa64530, 'Guinea-Bissau':0x30a667, 'Kamerun':0x8930a6, 'Kap Verde':0x9fa630, 'Komoren':0x307da6, 'DR Kongo':0xa6305b, 'Republik Kongo':0x38a630, 'Lesotho':0x4a30a6, 'Liberia':0xa66c30, 'Libyen':0x30a68e, 'Madagaskar':0xa6309a, 'Malawi':0x78a630, 'Mauretanien':0x3056a6, 'Mauritius':0xa63033, 'Mosambik':0x30a64f, 'Namibia':0x7130a6, 'Niger':0xa69330, 'Ruanda':0x3095a6, 'Sambia':0xa63073, 'São Tomé und Príncipe':0x51a630, 'Senegal':0x3130a6, 'Seychellen':0xa65430, 'Sierra Leone':0x30a676, 'Simbabwe':0x9830a6, 'Somalia':0x90a630, 'Sudan':0x306ea6, 'Südsudan':0xa6304c, 'Tansania':0x30a636, 'Togo':0x5930a6, 'Tschad':0xa67b30, 'Tunesien':0x30a69d, 'Uganda':0xa6308b, 'Zentralafrikanische Republik':0x69a630, 'Antigua und Barbuda':0x3047a6, 'Bahamas':0xa63b30, 'Barbados':0x30a65e, 'Belize':0x8030a6, 'Costa Rica':0xa6a230, 'Dominica':0x3086a6, 'Dominikanische Republik':0xa63064, 'El Salvador':0x42a630, 'Grenada':0x4030a6, 'Haiti':0xa66330, 'Honduras':0x30a685, 'Jamaika':0xa630a4, 'Kuba':0x81a630, 'Nicaragua':0x305fa6, 'Panama':0xa6303c, 'St. Kitts und Nevis':0x30a645, 'St. Lucia':0x6830a6, 'St. Vincent und die Grenadinen':0xa68a30, 'Trinidad und Tobago':0x309fa6, 'Bolivien':0xa6307c, 'Ecuador':0x5aa630, 'Guyana':0x3037a6, 'Paraguay':0xa64a30, 'Suriname':0x30a66d, 'Uruguay':0x8f30a6, 'Venezuela':0x9aa630, 'Fidschi':0x3077a6, 'Kiribati':0xa63055, 'Marshallinseln':0x32a630, 'Mikronesien':0x4f30a6, 'Nauru':0xa67230, 'Palau':0x30a694, 'Papua-Neuguinea':0xa63095, 'Salomonen':0x72a630, 'Samoa':0x3050a6, 'Tonga':0xa63230, 'Tuvalu':0x30a654, 'Vanuatu':0x7730a6 };
// Ländernamen im Satz: die Türkei, der Irak, die USA, Deutschland (k: 0 wer/was, 1 wem, 2 wen)
const CIV_ART = { f:['die','der','die'], m:['der','dem','den'], p:['die','den','die'] };
// Name in der aktuellen Epoche (Steinzeit: Çatalhöyük, Bandkeramiker …; ab Neuzeit das heutige Land)
function eraOf(c){ c=c&&c.civ||c; const e0=(G&&G.era)|0, e=e0<=2?e0:e0===3?2:3, l=c[6]; const t=(l&&l[Math.min(e,l.length-1)]||c[0]+'|'+(c[4]||'')).split('|'); return [t[0], t[1]||'']; }
function NM(c){ return eraOf(c)[0]; }
function cn(c,k){ const [n,g]=eraOf(c), a=CIV_ART[g]; return (a?a[k|0]+' ':'')+n; }
// Dativ mit richtiger Endung: „bei den Fosna-Jägern“, „mit der Türkei“
function cnD(c){ const [n,g]=eraOf(c), a=CIV_ART[g]; return (a?a[1]+' ':'')+n+(g==='p' && !/[ns]$/.test(n) ? 'n' : ''); }
function CN(c,k){ const t=cn(c,k); return t[0].toUpperCase()+t.slice(1); }
function cv(c,sg,pl){ return eraOf(c)[1]==='p'?pl:sg; }
const BASE_COLORS = [0x2f7bff,0xe23b3b,0xf2c230,0x3fbf5a,0x9b59ff,0xff8a1f,0x1fd1d1,0xff5fb0,0x8a5a2b,0xffffff,0x2b2b2b,0x7dff4a,0x1f4fa8,0xa8203a,0xc9a227,0x2e8b57,0x6a3d9a,0xff6f61,0x4a148c,0x00bfa5,0xffab91,0x795548,0xcddc39,0x5c6bc0,0xec407a,0x26c6da,0xbf360c,0x9e9d24,0x546e7a,0xffe082];
const COLORS = [0x2f7bff,0xe23b3b,0xf2c230,0x3fbf5a,0x9b59ff,0xff8a1f,0x1fd1d1,0xff5fb0,0x8a5a2b,0xffffff,0x2b2b2b,0x7dff4a,0x1f4fa8,0xa8203a,0xc9a227,0x2e8b57,0x6a3d9a,0xff6f61];
const COLNAMES = ['Blau','Rot','Gelb','Grün','Lila','Orange','Türkis','Pink','Braun','Weiß','Schwarz','Hellgrün','Dunkelblau','Weinrot','Ocker','Waldgrün','Violett','Koralle'];
const RES = ['food','wood','stone','gold','metal'];   // V1.2: Eisen (intern 'metal') als 5. Rohstoff – bleibt bis zur Zukunft
const RES_DE = {food:'Nahrung',wood:'Holz',stone:'Stein',gold:'Gold',metal:'Eisen',oil:'Öl'};
const BUILD = {
  tc:    {name:'Stadtzentrum', size:6, cost:{wood:300, stone:200, food:150}, time:90, hp:3000, drop:['food','wood','stone','gold','metal'], pop:10},
  house: {name:'Hütte', size:3, cost:{wood:25, stone:10}, time:14, hp:400, pop:5},   // 5 Bewohner je Hütte, mit Feuer hüten +1 = max. 6 (Nutzer 12.12.: höchstens 6)
  wall:  {name:'Mauer', size:1, cost:{wood:4}, time:3, hp:300},
  gate:  {name:'Tor', size:1, cost:{wood:15}, time:8, hp:1000},
  store: {name:'Lager', size:3, cost:{wood:40}, time:18, hp:700, drop:['wood','stone','gold','food','metal']},
  road:  {name:'Weg', size:1, cost:{}, time:2.2, hp:100},
  barracks:{name:'Kriegerhütte', size:4, cost:{wood:150}, time:45, hp:1500},
  tower: {name:'Wachturm', size:3, cost:{wood:140}, time:40, hp:1200},
  market:{name:'Marktplatz', size:4, cost:{wood:180}, time:40, hp:800},
  elder: {name:'Forschungshütte', size:4, cost:{wood:150}, time:45, hp:900},
  forester:{name:'Försterhaus', size:3, cost:{wood:60}, time:20, hp:500},                          // bildet Förster aus – die pflanzen Bäume
  mason: {name:'Steinmetz', size:3, cost:{wood:60}, time:22, hp:600, drop:['stone']},              // bildet Steinhauer aus, verarbeitet Stein: +20 %
  quarry:{name:'Steinbruch', size:4, cost:{wood:120}, time:30, hp:900},      // V2.56: nur auf leerer Steinader – unendlich Stein, höchstens 20 Steinhauer
  goldmine:{name:'Goldmine', size:4, cost:{wood:120, stone:60}, time:35, hp:900},
  ironmine:{name:'Eisenmine', size:4, cost:{wood:120, stone:60}, time:35, hp:900},    // V1.2: nur auf Eisenerz – Steinhauer bauen Eisen ab    // V2.56: nur auf leerer Goldader – unendlich Gold, höchstens 20 Goldsucher
  lumber:{name:'Holzfällerhütte', size:3, cost:{wood:40}, time:18, hp:500, drop:['wood']},         // V2.48: bildet Holzfäller aus
  goldhut:{name:'Goldsucherhütte', size:3, cost:{wood:70}, time:22, hp:550, drop:['gold']},// V2.48: bildet Goldsucher aus
  hunter:{name:'Jägerhütte', size:3, cost:{wood:40}, time:18, hp:500, drop:['food']},             // Sammelstelle für Fleisch und Beeren: +15 % Nahrung beim Abliefern
  fisher:{name:'Fischerhütte', size:3, cost:{wood:60}, time:18, hp:450, drop:['food']},           // Sammelstelle am Wasser für Fisch
  pen:   {name:'Viehgehege', size:4, cost:{wood:80, food:50}, time:25, hp:500},                    // gezähmte Tiere: liefert ständig etwas Nahrung
  shrine:{name:'Heiligtum', size:4, cost:{wood:20, stone:150}, time:50, hp:900},                   // Ort zum Beten: Schamane (Glaubensfigur), macht froher
  torch: {name:'Fackel', size:1, cost:{wood:10}, time:5, hp:80},                                     // V2.58: Kronenstab mit Flamme – nachts ein warmer Lichtkreis
};
/* ---------- Forschung (wie Empire Earth 2): drei Bereiche, je 4 Forschungen pro Epoche.
   Das Forschungshaus erzeugt Wissen; Greise (und Bürger) darin forschen schneller. Mit genug Forschungen steigt das Volk in die nächste Epoche auf. ---------- */
const TECH_TREES = [['mil','Militär'],['eco','Wirtschaft'],['emp','Reich']];
const TECH = {
  flint:{t:'mil', n:'Feuersteinklingen', d:'🔓 Axtkrieger', cost:{wood:80, stone:60}, time:40},
  sling:{t:'mil', n:'Bogenbau',          d:'🔓 Bogenschützen', cost:{wood:100, food:60}, time:45},
  poison:{t:'mil', n:'Heilkräuter',       d:'🔓 Kräuterheiler in der Kriegerhütte – heilt Krieger', cost:{food:80, wood:40}, time:45},
  paint:{t:'mil', n:'Kriegsbemalung',    d:'🔓 Kriegshäuptling – Anführer, Krieger in seiner Nähe kämpfen stärker', cost:{food:120, gold:40}, time:55},
  axe:    {t:'eco', n:'Steinaxt',          d:'Holz +20 % schneller · 🔓 Försterhaus', cost:{wood:60, stone:40}, time:35},
  trap:   {t:'eco', n:'Fallen',            d:'Nahrung +20 % schneller · 🔓 Fischerhütte', cost:{wood:80}, time:35},
  pick:   {t:'eco', n:'Hartsteinhacke',    d:'Stein und Gold +20 % schneller · 🔓 Goldsucherhütte', cost:{wood:60, stone:60}, time:40},
  basket: {t:'eco', n:'Tragekörbe',        d:'Alle Arbeiter tragen 30 statt 10', cost:{wood:120, food:60}, time:50},
  fire:   {t:'emp', n:'Feuer hüten',       d:'Jede Hütte +1 Platz · 🔓 Wachturm', cost:{wood:100}, time:40},
  cave:   {t:'emp', n:'Höhlenmalerei',     d:'Forschung +30 % schneller · 🔓 Heiligtum mit Schamane', cost:{food:80, stone:40}, time:35},
  council:{t:'emp', n:'Stammesrat',        d:'Bürger 20 % billiger · 🔓 Marktplatz', cost:{food:150, wood:80}, time:50},   // V2.60: ohne Gold – sonst Sackgasse (erst der Markt bringt Gold)
  tame:   {t:'emp', n:'Tierzähmung',       d:'🔓 Viehgehege – dort Ochsen züchten', cost:{food:100, wood:60}, time:45},
};
const AGE_NEED = 6;
/* V4.31: Jede Epoche hat ihre eigenen Icons – Bilder der Steinzeit werden automatisch gegen die der aktuellen Epoche getauscht */
const EP_IMG = { 1:{ 'ui/res_nahrung.png':'ui/an_nahrung.png', 'ui/res_holz.png':'ui/an_holz.png', 'ui/res_stein.png':'ui/an_stein.png', 'ui/ic_barren.png':'ui/an_gold.png',
  'ui/res_bevoelkerung.png':'ui/an_bevoelkerung.png', 'ui/ic_bauer.png':'ui/an_bauer.png', 'ui/ic_krieger.png':'ui/an_soldat.png', 'ui/ic_kind.png':'ui/an_kind.png' } };
const epMap = () => { const e=(G&&G.era)|0; let m=null; for(const k in EP_IMG) if(+k<=e) m=EP_IMG[k]; return m; };
function epFix(root){ const m=epMap(); if(!m || !root || !root.querySelectorAll) return;
  const fx=(el,at)=>{ const v=el.getAttribute(at); if(v && m[v]) el.setAttribute(at,m[v]); };
  if(root.tagName==='IMG') fx(root,'src'); for(const el of root.querySelectorAll('img[src^="ui/"]')) fx(el,'src'); for(const el of root.querySelectorAll('image[href^="ui/"]')) fx(el,'href'); }
new MutationObserver(ms=>{ if(!G || !((G.era|0)>0)) return; for(const mu of ms) for(const n of mu.addedNodes) if(n.nodeType===1) epFix(n); }).observe(document.documentElement,{childList:true,subtree:true});
// Welche Epochen sind schon spielbar? (0 = Steinzeit) – die Antike wird erst freigeschaltet, wenn alle Modelle da sind
const ERA_OPEN = [true, false, false, false, false, false, false, false, false, false];
const ERA_NAMES = ['Steinzeit','Antike','Mittelalter','Neuzeit','Industriezeit','Erster Weltkrieg','Zweiter Weltkrieg','Kalter Krieg','Moderne','Zukunft'];
const AGE_COST = e => ({food:800*e, wood:600*e, stone:400*e, gold:200*e});
const AGE_TIME = 60;
function setEra(e){ G.era=e; G.age=e+1; G.epoch=e; if(e>=1) antSwap();
  for(let i=1;i<=10;i++){ $('#game').classList.remove('ep'+i); document.documentElement.classList.remove('ep'+i); } $('#game').classList.add('ep'+(e+1),'epx'); document.documentElement.classList.add('ep'+Math.min(10,e+1));
  const et=document.getElementById('eraT'); if(et) et.textContent=ERA_NAMES[e]; epFix(document.body); try{ updateHUD(); drawPanel(); }catch(_){} }
   // so viele Forschungen der Epoche braucht man zum Aufsteigen
// V2.49: Forschung schaltet Gebäude frei (später genauso: z. B. Verbrennungsmotor → Panzerfabrik). Ohne Eintrag = von Anfang an da.
const MINE_CAP = 50;   // V1.02: 50 Arbeiter je Steinbruch / Goldmine (vorher 20)
const UNLOCK = { goldmine:'pick', ironmine:'pick', fisher:'trap', forester:'axe', goldhut:'pick', pen:'tame', tower:'fire', shrine:'cave', market:'council' };
// V2.66: manche Gebäude brauchen erst ein anderes (Goldmine → Goldsucherhütte, Steinbruch → Steinmetz)
const REQB = { goldmine:'goldhut', quarry:'mason', ironmine:'mason' };
const MINE_TYPE = {quarry:'stone', goldmine:'gold', ironmine:'metal'}, isMineK = k => !!MINE_TYPE[k], MINE_OF = {stone:'quarry', gold:'goldmine', metal:'ironmine'};
const DEPW = { stone:{n:'Steinfelsen', der:'Der nächste Steinfelsen', ein:'einen Steinfelsen', m:'Steinbruch', em:'einen Steinbruch', leer:'der Steinbruch ist leer', ic:'🪨', col:0xcfcfcf},
  gold:{n:'Golderz', der:'Das nächste Golderz', ein:'Golderz', m:'Goldmine', em:'eine Goldmine', leer:'die Goldmine ist leer', ic:'⛏', col:0xffd24a},
  metal:{n:'Eisenerz', der:'Das nächste Eisenerz', ein:'Eisenerz', m:'Eisenmine', em:'eine Eisenmine', leer:'die Eisenmine ist leer', ic:'⚒', col:0xd8dde4} };   // V1.2
const hasB = (o,k) => G.builds.some(b=>b.owner===o && b.kind===k && !b.dead);
const isUnlocked = (o,kind) => (!UNLOCK[kind] || hasTech(o, UNLOCK[kind])) && (!REQB[kind] || hasB(o,REQB[kind]));
const lockWhy = k => UNLOCK[k] && !hasTech(0,UNLOCK[k]) ? TECH[UNLOCK[k]].n : REQB[k] && !hasB(0,REQB[k]) ? 'erst '+BUILD[REQB[k]].name : '';
// V2.66 (wie Anno): jedes weitere Gebäude dieser Art kostet etwas mehr – so baut man nicht einfach alles zu
const GROW = { house:[.06,3], barracks:[.3,0], tc:[.6,1], tower:[.15,0], market:[.35,0], elder:[.5,0], shrine:[.4,0], goldmine:[.2,0], ironmine:[.2,0], quarry:[.2,0], store:[.15,1] };
function bcost(o,k){ const c=BUILD[k].cost||{}, g=GROW[k]; if(!g || !G) return c;
  const n=G.builds.filter(b=>b.owner===o && b.kind===k && !b.dead).length, m=1+g[0]*Math.max(0,n-g[1]); if(m===1) return c;
  const out={}; for(const r in c) out[r]=Math.round(c[r]*m/5)*5; return out; }
const unlocksOf = k => Object.keys(UNLOCK).filter(b=>UNLOCK[b]===k);
// V1.01: Militär-Forschungen schalten Krieger frei (keine Prozent-Boni mehr) – Speerträger gibt es von Anfang an
const UNIT_UNLOCK = { club:'flint', bow:'sling', healer:'poison', chief:'paint' };   // Glaubensfigur: kommt mit dem Heiligtum (Höhlenmalerei)
const unitOK = (o,k) => !UNIT_UNLOCK[k] || hasTech(o,UNIT_UNLOCK[k]);
const unitUnlocksOf = k => Object.keys(UNIT_UNLOCK).filter(u=>UNIT_UNLOCK[u]===k);
// Empfohlene Reihenfolge der Forschung (Wirtschaft zuerst, Gold an 3. Stelle, Militär zum Schluss)
const TECH_REC = ['basket','axe','pick','trap','cave','council','fire','tame','flint','sling','paint','poison'];
const nextRec = o => TECH_REC.find(k=>!hasTech(o,k));
const hasTech = (o,k) => { const p=G&&G.players[o]; return !!(p && p.tech && p.tech[k]); };
const techCount = o => { const p=G.players[o]; return p&&p.tech ? Object.keys(p.tech).length : 0; };
const workerCost = o => hasTech(o,'council') ? {food:48} : WORKER_COST;
const unitCost = (o,k) => UNIT[k].cost;
// V2.34 wie in Empire Earth II: die Erntemenge gilt für ALLE Völker; die Schwierigkeit regelt nur das Tempo der KI
const HARV = [1, 1.5, 2.5];                 // Erntemenge: Normal / Viel / Sehr viel (pro Schlag, Tragen und Vorrat)
const harvK = () => HARV[clamp((G && G.harv)|0,0,2)];
const carryCap = u => hasTech(u.owner,'basket') ? 30 : CARRY;   // V2.3: fest – Mensch 10, mit Korb 30 (Erntemenge ändert nur Rohstoffmenge und Tempo)
const popOf = b => (BUILD[b.kind].pop||0) + (b.kind==='house' && hasTech(b.owner,'fire') ? 1 : 0);
const atkMul = u => (u.aura>G.t?1.25:1) * (u.fear>G.t?.8:1);   // V1.01: Häuptling in der Nähe stärkt, sein Tod schwächt kurz
const gatherMul = (o,kind) => ((kind==='wood'&&hasTech(o,'axe') || kind==='food'&&hasTech(o,'trap') || (kind==='stone'||kind==='gold')&&hasTech(o,'pick')) ? 1.2 : 1) * happyMul(o);
const elders = b => G.units.filter(u=>u.inside===b && !u.dead);
const ELDER_MAX = 4;
function researchRate(b){ return (hasTech(b.owner,'cave')?1.3:1) *   // V1.1: keine Ältesten mehr – nur Höhlenmalerei und Kriegs-Schub machen schneller
    (G.players[b.owner]&&G.players[b.owner].warBoost?WAR_BOOST:1); }
// V1.1: Kriegs-Schub – wer zum ersten Mal ein Volk komplett erobert, forscht für immer 30 % schneller (gilt auch für die KI)
const WAR_BOOST = 1.3;
function finishTech(o,k){
  const p=G.players[o]; p.tech=p.tech||{}; if(p.tech[k]) return; p.tech[k]=1;
  if(k==='fire') for(const b of G.builds) if(b.owner===o && b.kind==='house' && b.built>=1 && !b.dead) p.popCap++;
  if(o===0){ const nu=unlocksOf(k).map(b=>BUILD[b].name).concat(unitUnlocksOf(k).map(u=>UNIT[u].name)); EE.toast('📜 Erforscht: '+TECH[k].n+(nu.length?' · 🔓 Neu: '+nu.join(', '):' – '+TECH[k].d)); EE.sfx('done',.8); EE.vib(25); updateHUD(); if(G.buildMenu) drawPanel();
    if(techCount(0)===AGE_NEED) setTimeout(()=>EE.toast('Genug geforscht – im Stadtzentrum kannst du aufsteigen'),2600); }
}
function updateResearch(b,dt){
  if(!b.rk || b.built<1) return;
  b.rp=(b.rp||0)+dt*researchRate(b);
  if(b.rp>=TECH[b.rk].time){ const k=b.rk; b.rk=null; b.rp=0; finishTech(b.owner,k); }
  if(G.selB===b) drawPanelSoon();
}
// Computer-Gegner forschen nebenbei (ohne Hütte), je nach Schwierigkeit
function aiResearch(p,dt){
  p.techT=(p.techT??(30+G.rand()*20))-dt*(.6+.4*(p.diff|0)); if(p.techT>0) return; p.techT=150+G.rand()*90;
  const open=Object.keys(TECH).filter(k=>!(p.tech&&p.tech[k])), prio=(aiIsland(p)?['trap','pick','council','axe','fire','tame','cave']:['pick','trap','council','axe','fire','tame','cave']).filter(k=>open.includes(k));   // V1.1: Inselländer zuerst Fallen (Fischerhütte) if(prio.length) finishTech(p.id, prio[0]); else if(open.length) finishTech(p.id, open[(G.rand()*open.length)|0]);   // V1.05: zuerst Fallen (Fischerhütte) und Rat (Marktplatz) – Handel so früh wie möglich Gold
}
const WORKER_COST = {food:60};
const WORKER_TIME = 10;   // V3.92: alles 10 Sekunden
const CARRY = 10;
// V2.48: Startrohstoffe wählbar (Spielen-Fenster): Wenig / Normal / Viel – die KI bekommt dasselbe
const START_SETS = [ {food:100, wood:60, stone:0, gold:0, metal:0}, {food:200, wood:250, stone:100, gold:50, metal:0}, {food:600, wood:600, stone:400, gold:250, metal:0} ];   // V1.02: Niedrig / Standard / Hoch
const START_RES = START_SETS[1];

/* ---------- Zustand ---------- */
let G = null; // aktives Spiel

/* ============================================================
   START / STOPP
   ============================================================ */
async function start(sv){
  if(G) stop();
  EE.toast('Die Welt wird geladen …');
  await Promise.all([loadModels(EE.S.gfx|0), loadWorldMask(), ((sv ? sv.era : EE.S.epoch)|0)>=1 ? loadAntike() : 0]);
  EE.hideMenu();
  const S = EE.S;
  const mapI = sv ? (sv.map!=null ? sv.map : 1) : S.map|0;   // V3.37: Kartengröße wird jetzt richtig gespeichert
  const NX = sv ? (sv.nx || [3840,5760,8320,12800][mapI] || 5760) : ([3840,5760,8320,12800][Math.min(3,mapI)] || 5760),   // V3.62: Karten doppelt so groß wie in V3.61 (alte Spielstände behalten ihre Größe)
       HS = NX<=6000?8:16, NZ = Math.round(NX*(LAT0-LAT1)/360/TILE)*TILE;
  const byName = n => EE.civBy(n);
  const civ = sv ? byName(sv.civs[0]) : (EE.CIVS[S.civ] || EE.CIVS[0]);
  const nPk = Object.keys(S.picks||{}).filter(k=>+k!==(S.civ|0)).length;
  const foes = sv ? sv.civs.length-1 : (S.only && nPk) ? clamp(nPk, 1, EE.AI_MAX||14) : clamp(S.ai||3, 1, EE.AI_MAX||14);   // V2.69: „nur meine Auswahl“
  // Gegner möglichst weit weg wählen (bei wenigen Gegnern nie Nachbarn)
  const dist = (a,b)=>{ const p=CIV_POS[a[0]]||[0,0], q=CIV_POS[b[0]]||[0,0]; let dl=Math.abs(p[0]-q[0]); return Math.hypot(dl, (p[1]-q[1])*1.3); };
  const chosen=[civ], pool=EE.CIVS.filter(c=>c!==civ), PK = sv ? {} : (S.picks||{}), pickOf = {};
  // V2.35: angetippte Völker zuerst (1–3 = Stärke, 'a' = Verbündeter), der Rest zufällig
  for(const k in PK){ const c=EE.CIVS[+k]; if(!c || c===civ || chosen.length>foes) continue; chosen.push(c); pool.splice(pool.indexOf(c),1); pickOf[c[0]]=PK[k]; }
  while(chosen.length<=foes && pool.length){
    const sc = pool.map(c=>[c, Math.min(...chosen.map(o=>dist(c,o)))]).sort((a,b)=>b[1]-a[1]);
    const pick = pool[(Math.random()*pool.length)|0];
    chosen.push(pick); pool.splice(pool.indexOf(pick),1);
  }
  const others = sv ? sv.civs.slice(1).map(byName) : chosen.slice(1);
  const gfx = S.gfx|0;
  G = { mapI, tt5: !sv, jrest: sv && sv.jrest ? sv.jrest : undefined, jw: sv && sv.jw ? sv.jw : undefined, cen: sv ? (sv.online||sv.cen ? 1 : 0) : 1, hexR: sv ? (sv.hexR|0) : 1, cR: sv ? (sv.cR|0) : 1, NX, NZ, HS, foes, civ, gfx, era:sv?(sv.era|0):(S.epoch|0), tut:sv?(sv.tv===2?(sv.tut??99):99):(S.tut===false||S.tut===0?99:0), eraEnd:sv?(sv.eraEnd??9):(S.epochEnd??9), seed:sv?sv.seed:(Math.random()*1e9)|0, map:mapI, harv:sv?(sv.harv|0):(S.harv|0), t:0, resMod:sv?sv.res:null, units:[], builds:[], res:[], deer:[],
        players:[], sel:[], selB:null, place:null, running:true, raf:0, msgT:0 };
  G.rand = rng(G.seed);
  [civ, ...others.slice(0,foes)].forEach((c,i)=>{ const pk=sv?null:pickOf[c[0]], dS=S.diff|0;
    const diff = i===0 ? 1 : sv ? ((sv.pd&&sv.pd[i])??Math.min(2,dS)) : (pk && pk!=='a' && pk!=='f' && pk!=='n') ? pk-1 : dS===3 ? (Math.random()*3|0) : pk==='a' ? 1 : Math.min(2,dS);
    G.players.push({id:i, civ:c, res:{...START_SETS[clamp((EE.S.sres??1)|0,0,2)]}, pop:0, popCap:0, tc:null, color:COLORS[i], diff, ally0:pk==='a', foe0:!!pk && pk!=='a' && pk!=='n'}); });
  // V3.51: alle starten neutral (außer als Feind/Verbündeter gewählt); sind alle Verbündete, wird der letzte neutral
  if(G.players.length>1 && G.players.slice(1).every(p=>p.ally0)) G.players[G.players.length-1].ally0=false;
  // Teamfarbe = Hauptfarbe der eigenen Flagge (Türkei rot …); ist sie einem anderen Volk zu ähnlich, eine gut unterscheidbare Ersatzfarbe
  { const rgb=h=>[h>>16&255,h>>8&255,h&255], dist=(a,b)=>{ const A=rgb(a),B=rgb(b); return Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]); }, used=[];
    const okL = c=>{ const L=rgb(c).reduce((a,b)=>a+b,0)/765; return L>.1 && L<.85; };
    G.players.forEach((p,i)=>{
      const fl=[...String(p.civ[2]).matchAll(/fill="(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})"/g)].map(m=>new T.Color(m[1]).getHex()).filter(okL);
      // zuerst die Hauptfarbe der Flagge, dann die anderen Flaggenfarben, erst zuletzt eine Ersatzfarbe
      // feste, gut unterscheidbare Farbe je Zivilisation – passend zur Flagge
      let c = CIV_COLOR[p.civ[0]]; if(c!=null && used.some(u=>dist(u,c)<40)) c=null;
      if(c==null) c = fl.find(f=>!used.some(u=>dist(u,f)<70));
      if(c==null) c = BASE_COLORS.filter(okL).filter(b=>!used.some(u=>dist(u,b)<70))[0] ?? BASE_COLORS[i];
      used.push(c); COLORS[i]=c; p.color=c; flagCache[p.civ[0]]=c; }); }
  initDip();
  // Online: Teams aus dem Raum – gleiches Team = verbündet, sonst Krieg; Namen der Mitspieler
  if(sv && sv.online){ G.online=sv; G.players.forEach((p,i)=>{ const sl=sv.slots[i]; p.netName=sl.name; p.human=sl.kind==='human'; p.team=sl.team;
      if(i>0 && G.dip[i]){ G.dip[i].state = sl.team===sv.slots[0].team ? 'ally' : 'enemy'; G.dip[i].mood = sl.team===sv.slots[0].team ? 80 : 0; } }); }
  buildUI();
  initRenderer();
  genWorld();
  if(sv && !sv.online) applySave(sv);
  buildOverview();
  for(const b of G.builds) if(b.kind==='tc' && b.built>=1) claimRegion(b);
  buildBorders();
  G.saveT = 20;
  setTimeout(()=>{ if(G) drawMinimap(); }, 50);
  initInput();
  updateHUD(); drawPanel();
  if(G.loadCam){ Object.assign(G.camS,{x:G.loadCam.x, z:G.loadCam.z, dist:G.loadCam.d, yaw:G.loadCam.y}); EE.toast('Spielstand geladen'); }
  else if(G.players[0].tc) centerCamOn(G.players[0].tc.x, G.players[0].tc.z);
  updateCam(); updateTiles(true);
  $('#game').classList.remove('hidden');
  // Fenster-Design der Epoche (ep1 = Steinzeit … ep10 = Zukunft)
  for(let i=1;i<=10;i++){ $('#game').classList.remove('ep'+i); document.documentElement.classList.remove('ep'+i); } G.age=(G.era|0)+1; G.epoch=G.era|0; $('#game').classList.add('ep'+G.age,'epx'); document.documentElement.classList.add('ep'+Math.min(10,G.age)); if(G.era>0){ setTimeout(()=>epFix(document.body),0); antSwap(); }   // V4.10: Fenster-Design für alle 10 Epochen
  let last = performance.now();
  const loop = now => {
    if(!G || !G.running) return;
    if(G.inMenu){ last = now; G.raf = requestAnimationFrame(loop); return; }
    const dt = clamp((now-last)/1000, 0, .05); fpsTick(now); last = now; G.pfDeadline = performance.now() + 4; G.pfLeft = 2;   // V1.01: 4 ms Wegsuche pro Bild (mehr FPS)   // pro Bild: 6 ms Wegsuche, aber immer mindestens 4 Wege – sonst bleiben bei vielen Leuten welche stehen (V2.29)
    G.raf = requestAnimationFrame(loop);   // V3.25: nächstes Bild immer zuerst anmelden – ein Fehler darf das Spiel nicht einfrieren (0 FPS, schwarzes Bild)
    const t0=performance.now(); try{ if(!G.paused) update(dt); }catch(e){ loopErr(e,'update'); }
    const t1=performance.now(); try{ render(); }catch(e){ loopErr(e,'render'); }
    const t2=performance.now(); G.msU=(G.msU||0)*.9+(t1-t0)*.1; G.msR=(G.msR||0)*.9+(t2-t1)*.1;   // V3.30: Messung für die FPS-Anzeige
  };
  function loopErr(e,w){ const msg=(e&&e.message||e)+' @'+w+' '+((e&&e.stack||'').split('\n')[1]||'').trim().slice(0,90);
    console.error(e); if(G.errMsg===msg) return; G.errMsg=msg; try{ localStorage.setItem('ee_lasterr', new Date().toISOString()+' V'+(EE.VER||'')+' '+msg); }catch(_){} try{ EE.toast('⚠️ Fehler: '+msg.slice(0,120)); }catch(_){} }
  G.raf = requestAnimationFrame(loop);
  EE.toast(CN(civ)+' '+cv(civ,'erwacht','erwachen')+' in der '+(ERA_NAMES[G.era|0]||'Steinzeit'));
  EE.music('calm');
}

/* ============================================================
   SPIELSTAND: wird automatisch gespeichert (alle 30 s, beim Menü und beim Schließen der App).
   Die Welt selbst entsteht aus dem Seed neu, gespeichert werden nur die Änderungen.
   ============================================================ */
const SAVE_KEY = 'ee_save_v1';
const resKey = (x,z) => Math.round(x*4)+','+Math.round(z*4);
const r1 = v => Math.round(v*100)/100;
function saveGame(split){
  if(!G || G.over || !G.players[0].tc && !G.builds.some(b=>b.owner===0)) return;
  try{
    const res = Object.assign({}, G.resMod||{});
    for(const r of G.res) if(!r.deer && !r.mine && (r.amt<r.max || !r.alive)) res[resKey(r.x,r.z)] = r.alive ? Math.round(r.amt) : 0;
    const liveB = G.builds.filter(b=>!b.dead);
    const sv = { v:1, date:Date.now(), map:G.mapI, nx:G.NX, hexR:G.hexR|0, cR:G.cR|0, harv:G.harv, pd:G.players.map(p=>p.diff|0), seed:G.seed, t:Math.round(G.t), civs:G.players.map(p=>p.civ[0]), era:G.era, eraEnd:G.eraEnd, tut:G.tut, tv:2, cen:G.cen?1:undefined, jw:G.jw||undefined, volkSeen:G.volkSeen?1:undefined, jrest:G.jrest||undefined, rg:G.reg&&G.reg.owner.size?[...G.reg.owner]:undefined, tt5:G.tt5?1:undefined,
      res, players:G.players.map(p=>({res:p.res, ...(p.expT!=null?{expT:p.expT}:{}), ...(p.tech?{tech:p.tech}:{}), tax:p.tax, ...(p.warBoost?{warBoost:1}:{}), happy:p.happy!=null?Math.round(p.happy):undefined})),
      adip:G.adip||undefined, aw:G.allWar?1:undefined, of:G.offers&&G.offers.length?G.offers.map(f=>({...f,t0:Math.round(f.t0-G.t)})):undefined, bd:G.bids&&G.bids.length?G.bids.map(b=>({...b,t:Math.round(b.t-G.t)})):undefined, dip:Object.fromEntries(Object.entries(G.dip).map(([k,d])=>[k,{state:d.state, mood:Math.round(d.mood), ask:Math.round(d.ask||0), gr:d.grudge>G.t?Math.round(d.grudge-G.t):undefined, bt:d.betray||undefined}])),
      builds:liveB.map(b=>({k:b.kind, o:b.owner, x:r1(b.x), z:r1(b.z), b:r1(b.built), hp:Math.round(b.hp), s:b.slow?1:0, r:b.recv||undefined,
        q:(b.queue||[]).length?b.queue.slice():undefined, qt:(b.queue||[]).length?r1(b.qT||0):undefined, pd:b.pend&&Object.keys(b.pend).length?{...b.pend}:undefined, rk:b.rk||undefined, rp:b.rk?r1(b.rp||0):undefined, w:b.wallId||undefined, seg:b.seg||undefined, bt:boatsOf(b)||undefined, ml:b.mineR&&b.mineR.alive?Math.round(b.mineR.amt):undefined, mq:b.mineQ!=null?+b.mineQ.toFixed(3):undefined, mx:b.mineMax||undefined})),
      sp:(G.spawned||[]).filter(s=>G.res.some(r=>r.alive && r.x===s.x && r.z===s.z)), rs:G.respawn&&G.respawn.length?G.respawn.map(e=>({type:e.type,x:r1(e.x),z:r1(e.z),t:Math.round(e.t)})):undefined,
      d0:G.dep0||undefined, kn:G.res.filter(r=>isDep(r)&&r.kn0).map(r=>resKey(r.x,r.z)), fm:1, fm2:1,
      bt:(G.boats||[]).filter(bt=>!bt.dead && bt.hut && liveB.indexOf(bt.hut)>=0).map(bt=>({h:liveB.indexOf(bt.hut), hp:Math.round(bt.hp), ty:bt.type, cr:bt.crew||undefined})),   // V1.05: Flöße speichern
      rf:(G.boats||[]).filter(bt=>bt.tr).flatMap(bt=>{ const L=bt.tr, out=[], g=(L.restG||0)+((L.ph==='toA'||L.ph==='out')?(L.cg||0):0), b=(L.restB||0)+((L.ph==='toA'||L.ph==='out')?(L.cb||0):0);   // laufende Floß-Lieferungen: Ware zurück
        if(g>0) out.push({o:L.from,r:L.give.r,a:g}); if(L.back && b>0) out.push({o:L.to,r:L.back.r,a:b}); if(L.ph==='back' && L.cb>0 && L.back) out.push({o:L.from,r:L.back.r,a:L.cb}); return out; }),
      units:G.units.filter(u=>!u.dead).map(u=>({j:u.job||(u.train&&u.train.job)||undefined, i:u.inside&&!u.inside.dead?liveB.indexOf(u.inside):undefined, sl:u.inside?u.slot:undefined, k:u.kind, nm:u.name||undefined, o:u.owner, x:r1(u.x), z:r1(u.z), hp:Math.round(u.hp), c:u.carry&&u.carry.amt?[u.carry.type,u.carry.amt]:undefined, sx:u.sex, au:u.auto?1:undefined, sk:u.seek?1:undefined, ht:u.inHut?Math.round(u.hutT):undefined, ag:u.age!=null?Math.round(u.age):undefined, dz:u.dieAt!=null?Math.round(u.dieAt):undefined, pn:u.pin?1:undefined, hd:u.hold?1:undefined, ps:u.post?[r1(u.post.x),r1(u.post.z)]:undefined, lt:u.lastType||undefined, g:u.kind==='kid'?[u.stage,Math.round(u.grow)]:undefined})),
      cam:{x:r1(G.camS.x), z:r1(G.camS.z), d:r1(G.camS.dist), y:r1(G.camS.yaw)} };
    if(split && typeof requestAnimationFrame==='function'){   // V1.1 Leistung: automatisches Speichern auf 3 Bilder verteilt (sammeln · umwandeln · ablegen) – kein Ruckler mehr
      requestAnimationFrame(()=>{ let js; try{ js=JSON.stringify(sv); }catch(e){ return; } requestAnimationFrame(()=>{ try{ localStorage.setItem(SAVE_KEY, js); }catch(e){ console.warn('Speichern fehlgeschlagen', e); } }); }); return; }
    localStorage.setItem(SAVE_KEY, JSON.stringify(sv));
  }catch(e){ console.warn('Speichern fehlgeschlagen', e); }
}
function readSave(){ try{ const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null'); return s && s.v===1 ? s : null; }catch(e){ return null; } }
function applySave(sv){
  G.quiet = true;
  // Startaufbau entfernen, dann den gespeicherten Stand aufbauen
  for(const b of G.builds){ G.scene.remove(b.mesh); G.scene.remove(b.ring); for(const k of b.cells||[]) if(k>=0) G.grid[k]=0; }
  for(const u of G.units){ G.scene.remove(u.mesh); G.scene.remove(u.ring); if(u.bar) G.scene.remove(u.bar); }
  G.builds.length=0; G.units.length=0; G.reg.owner.clear();
  G.players.forEach((p,i)=>{ p.pop=0; p.popCap=0; p.tc=null; Object.assign(p, sv.players[i]||{}); p.res={...p.res}; if(p.res.metal==null) p.res.metal=0; });   // V1.2: alte Spielstände ohne Eisen
  if(sv.adip) G.adip={...sv.adip}; G.allWar=!!sv.aw;
  G.offers=(sv.of||[]).map(f=>({...f,t0:G.t+f.t0})); G.ofId=G.offers.reduce((m,f)=>Math.max(m,f.id),0); G.bids=(sv.bd||[]).map(b=>({...b,t:G.t+b.t})); G.bidId=G.bids.reduce((m,b)=>Math.max(m,b.id),0);
  for(const [k,d] of Object.entries(sv.dip||{})) if(G.dip[k]){ Object.assign(G.dip[k], d); if(d.gr) G.dip[k].grudge=G.t+d.gr; if(d.bt) G.dip[k].betray=d.bt; }
  if(sv.sp){ G.spawned=[]; for(const s of sv.sp){ if(freeCell(s.x,s.z)){ addRes(s.t,s.x,s.z); G.spawned.push(s); } } }   // V2.65: neu aufgetauchte Vorkommen
  if(sv.rs) G.respawn=sv.rs.map(e=>({...e}));
  let maxW = 0; const made=[];
  for(const s of sv.builds){
    let b;
    if(s.seg && s.k==='tower'){ b = addWallTower(s.o, s.seg, s.w, s.b>=1); maxW=Math.max(maxW,s.w|0); if(s.b<1) b.built=s.b; }
    else if(s.seg){ b = addWall(s.o, s.seg, s.seg.ang, s.w, s.k==='road'); maxW=Math.max(maxW,s.w|0); if(s.b>=1) finishBuilding(b); else b.built=s.b; }
    else { b = addBuilding(s.k, s.o, s.x, s.z, s.b>=1); if(s.b<1){ b.built=s.b; b.mesh.scale.y=.25+.75*s.b; } if(b.kind==='tc' && b.built>=1){ claimRegion(b); const p=G.players[b.owner]; if(!p.tc) p.tc=b; } }
    made.push(b); b.hp = s.hp; b.slow = !!s.s; if(s.r) b.recv=s.r; if(s.q) b.queue = s.q.slice(); if(s.qt) b.qT=s.qt; if(s.pd) b.pend={...s.pd};   /* V4.04: Ausbildung läuft nach dem Laden weiter (Fortschritt + Vorgemerktes) */ if(s.rk && TECH[s.rk]){ b.rk=s.rk; b.rp=s.rp||0; } if(s.ml!=null) b.mineLeft=s.ml; if(s.mq!=null) b.mineQ=s.mq; if(s.mx) b.mineMax=s.mx; if(!sv.bt) for(let i=0;i<(s.bt|0);i++) spawnBoat(b);   /* V1.0: neue Spielstände speichern Flöße mit Art und Paddler (sv.bt) */
  }
  WALL_ID = Math.max(WALL_ID, maxW+1);
  if(sv.bt) for(const s of sv.bt){ const h=made[s.h]; if(h && !h.dead && h.built>=1){ const bt=spawnBoat(h, s.ty||'fish', s.cr||null); if(bt && s.hp) bt.hp=s.hp; } }   // V1.05
  if(sv.rf) for(const e of sv.rf){ const p=G.players[e.o]; if(p && e.r in p.res) p.res[e.r]+=e.a; }
  G.tt5=!!sv.tt5; if(!G.tt5){ thinRoadTorches(); G.tt5=true; }   // V3.08: alte Spielstände – Fackeln am Weg auf alle 5 Kacheln ausdünnen (einmalig)
  if(sv.rg) for(const [id,o] of sv.rg) if(!G.reg.owner.has(id) && G.players[o] && !G.players[o].out) G.reg.owner.set(id,o);   // V2.95: geschenkte/eroberte Gebiete
  for(const s of sv.units){ G.nextSex = s.sx; G.nextName = s.nm||null; const u = spawnWorker(s.o, s.x, s.z, s.k); u.hp = s.hp; if(s.j){ u.job=s.j; if(s.j==='jagd') attachWeapon(u.mesh,'bow'); } if(s.au && s.o!==0) u.auto=true;   /* eigene Bürger laden ohne Automatik */ if(s.sk) u.seek=true; if(s.lt) u.lastType=s.lt; if(s.g){ u.grow=s.g[1]; setStage(u,s.g[0]); } if(s.c) u.carry = {type:s.c[0], amt:s.c[1]}; if(s.i!=null && s.i>=0 && made[s.i] && made[s.i].kind!=='barracks'){ u.inside=made[s.i]; u.slot=s.sl|0; if(s.ht){ u.inHut=true; u.hutT=s.ht; } } if(s.ag!=null){ u.age=s.ag; if(s.dz!=null) u.dieAt=s.dz; if(u.kind==='worker'){ if(u.age>AGE_VOLD) setAgeStage(u,'greis'); else if(u.age>AGE_OLD) setAgeStage(u,'alt'); } } if(s.hd) u.hold=true; if(s.ps) u.post={x:s.ps[0],z:s.ps[1]}; if(s.pn) setPin(u,true); }
  G.t = sv.t||0;
  if(!sv.fm2) relocFishers();
  if(!sv.fm) aiFishersNow();
  for(const u of G.units) if(u.owner===0 && u.job==='fisch'){ u.job=null; }   // V1.05: Fischer zu Fuß gibt es nicht mehr – wieder Bürger   // V1.05 (nur einmal für alte Spielstände): alte Spielstände – Verbündete und Neutrale haben sofort eine Fischerhütte mit Floß
  if(sv.d0) G.dep0=sv.d0;
  if(sv.kn){ const K=new Set(sv.kn); for(const r of G.res) if(isDep(r) && K.has(resKey(r.x,r.z))) r.kn0=true; }
  if(sv.cam) G.loadCam = sv.cam;
  G.quiet = false;
}
// Geschenke vom Admin (Silescrow ID): sofort im laufenden Spiel, sonst beim nächsten Spiel
function gift(res){
  const add=r=>{ const p=G.players[0]; for(const k in r) if(k in p.res) p.res[k]+=Math.max(0,r[k]|0); EE.toast('🎁 Geschenk erhalten: '+Object.entries(r).map(([k,v])=>v+' '+({food:'Nahrung',wood:'Holz',stone:'Stein',gold:'Gold'}[k]||k)).join(', ')); };
  if(G && !G.over && G.players[0] && !G.inMenu){ add(res); return; }
  try{ const l=JSON.parse(localStorage.getItem('ee_geschenk')||'[]'); l.push(res); localStorage.setItem('ee_geschenk', JSON.stringify(l)); }catch(e){}
  EE.toast('🎁 Geschenk kommt in deine nächste Partie');
}
function giftPending(){ try{ const l=JSON.parse(localStorage.getItem('ee_geschenk')||'[]'); localStorage.removeItem('ee_geschenk'); const sum={}; for(const r of l) for(const k in r) sum[k]=(sum[k]||0)+r[k]; if(Object.keys(sum).length) gift(sum); }catch(e){} }
function loadGame(){ const sv=readSave(); if(!sv){ EE.toast('Kein Spielstand gefunden'); return; } start(sv); }
addEventListener('pagehide', ()=>saveGame());
document.addEventListener('visibilitychange', ()=>{ if(document.hidden) saveGame(); });

function toMenu(){
  if(!G) return;
  G.inMenu=true; G.paused=true; $('#pause').classList.add('hidden'); saveGame();
  $('#game').classList.add('hidden'); EE.ambient({wind:.3,waves:0,birds:0,fire:0}); EE.music('theme'); EE.showMenu(true);
}
function resume(){
  if(!G) return;
  EE.hideMenu(); $('#game').classList.remove('hidden'); G.inMenu=false; G.paused=false; onResize(); EE.music('calm'); EE.toast('Weiter geht’s');
}
function stop(){
  if(!G) return;
  G.running = false;
  cancelAnimationFrame(G.raf);
  window.removeEventListener('resize', onResize);
  try{ G.renderer.dispose(); G.renderer.forceContextLoss(); }catch(e){}
  $('#game').innerHTML = '';
  $('#game').classList.add('hidden');
  G = null;
  EE.ambient({wind:.3,waves:0,birds:0,fire:0});
  EE.music('theme');
  EE.showMenu();
}

/* ============================================================
   OBERFLÄCHE (HUD)
   ============================================================ */
// Gemalte Rohstoff-Icons liegen in ui/res_*.png (Beeren, Fleisch, Fisch, Getreide, Holz, Stein, Gold, Metall, Eisen, Kohle, Öl, Uran, Energie, Münzen, Wolle, Faser, Leder, Knochen, Honig/Salz, Bevölkerung, Munition, Schießpulver, Salpeter, Zinn/Kupfer, Stahl, Treibstoff, Ersatzteile, Sanität, Gummi, Glas, Aluminium, Mikrochip)
const ICON = {
  food:'<svg viewBox="0 0 24 24"><image href="ui/res_nahrung.png" x="-2" y="-2" width="28" height="28"/></svg>',   // V2.63: Fleisch + Fisch + Beeren (alles zählt als Nahrung)
  wood:'<svg viewBox="0 0 24 24"><image href="ui/res_holz.png" x="-1.5" y="-1.5" width="27" height="27"/></svg>',   // gemaltes Icon (V2.20)
  stone:'<svg viewBox="0 0 24 24"><image href="ui/res_stein.png" x="-1.5" y="-1.5" width="27" height="27"/></svg>',   // gemaltes Icon (V2.20)
  gold:'<svg viewBox="0 0 24 24"><image href="ui/ic_barren.png" x="-1.5" y="-1.5" width="27" height="27"/></svg>',
  metal:'<svg viewBox="0 0 24 24"><image href="ui/res_eisen.png" x="-1.5" y="-1.5" width="27" height="27"/></svg>',   // V1.2: Eisen   // V2.62: Goldbarren (Wunsch), vorher Klumpen
  pop:'<svg viewBox="0 0 24 24"><image href="ui/res_bevoelkerung.png" x="-1.5" y="-1.5" width="27" height="27"/></svg>',
};

function buildUI(){
  const g = $('#game');
  g.innerHTML = `
  <canvas id="gc"></canvas>
  <div id="sel-box"></div>
  <div id="topbar">
    <div class="rs" id="r-food">${ICON.food}<span class="rv"><b>0</b><small>Nahrung</small></span></div>
    <div class="rs" id="r-wood">${ICON.wood}<span class="rv"><b>0</b><small>Holz</small></span></div>
    <div class="rs" id="r-stone">${ICON.stone}<span class="rv"><b>0</b><small>Stein</small></span></div>
    <div class="rs" id="r-gold">${ICON.gold}<span class="rv"><b>0</b><small>Gold</small></span></div>
    <div class="rs" id="r-metal">${ICON.metal}<span class="rv"><b>0</b><small>Eisen</small></span></div>
    <div class="rs" id="r-pop">${ICON.pop}<span class="rv"><b>0/0</b><small>Bevölkerung</small></span></div>
    <div class="tright"><div class="hrow">
    <button class="hb sosb hidden" id="bSOS" aria-label="Notruf an Verbündete"><img class="ic" src="ui/ic_sos.png" alt=""></button>
    <button class="hb" id="bTech" aria-label="Forschung"><img class="ic" src="ui/ic_forschung.png" alt=""><b class="tbadge" id="bTechN">0/12</b></button>
    <button class="hb" id="bDip" aria-label="Diplomatie"><img class="ic" src="ui/ic_diplomatie.png" alt=""></button>
    <button class="hb" id="bPause" aria-label="Einstellungen"><img class="ic" src="ui/ic_einstellungen.png" alt=""></button>
    </div>
    <div class="age"><div><span>${NM(G.civ)}</span> · <i id="eraT">${ERA_NAMES[G.era|0]||'Steinzeit'}</i></div><div class="wxi" id="wx"></div></div>
    </div>
  </div>
  <canvas id="mini" width="150" height="150"></canvas><button id="alarmJump" class="hidden" aria-label="Zum Angriff springen">⚠️</button>
  <div id="kinds"></div>
  <button class="hb" id="bHome" aria-label="Zur Basis"><img class="ic" src="ui/ic_heim.png" alt=""></button>
  <div id="tpHud"><b id="tpName"></b><div class="tpbar"><i id="tpHp"></i></div><div class="tpbar c"><i id="tpCarry"></i></div><small id="tpCarryT"></small></div>
  <div id="tpPrompt"></div>
  <button id="bTake">🎮 Übernehmen</button>
  <div id="joy" aria-label="Laufen"><i></i></div>
  <button id="bAct" aria-label="Aktion"><span id="bActI">✋</span><small id="bActL">Arbeiten</small></button>
  <button id="bRun" aria-label="Rennen">🏃</button>
  <button id="bFollowOff" aria-label="Kamera zurück"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>Zurück</button>
  <button class="hb" id="bNorth" aria-label="Kameradrehung zurücksetzen"><img class="ic" src="ui/ic_norden.png" alt=""></button>
  <div id="panel"></div>
  <div id="placebar" class="hidden"><span id="pCost"></span><span id="pTxt">Gebäude mit dem Finger platzieren</span><button class="pb gate hidden" id="pGate">+ Tore</button><button class="pb gate hidden" id="pFree" aria-label="Weg gerade oder freihändig">Gerade</button><button class="pb gate hidden" id="pMulti" aria-label="Mehrere hintereinander bauen">Mehrere bauen</button><button class="pb undo hidden" id="pUndo" aria-label="Letzten Schritt zurück">↶</button><button class="pb no" id="pNo">✕</button><button class="pb ok" id="pOk">✓</button></div>
  <div id="fps" class="hidden"></div>
  <div id="sos" class="hidden"></div>
  <div id="offer" class="hidden"></div>
  <div id="mkw" class="hidden"></div><div id="rsw" class="hidden"></div><div id="dip" class="hidden"><div class="dcard"><div class="dhead"><button class="dtab" data-t="rel"><span>🤝</span>Beziehungen</button><button class="dtab" data-t="trib"><span>🎁</span>Schenken</button><button class="dtab" data-t="war"><span>⚔️</span>Krieg</button><button class="dx winx" id="dClose" aria-label="Schließen">✕</button></div><div id="dipBody"></div></div></div>
  <div id="rotate"><div>Bitte das Handy quer halten</div></div>
  <div id="pause" class="hidden"><div class="pcard"><button class="winx" id="pX" aria-label="Schließen">✕</button><h2>Menü</h2>
    <button class="btn small" id="pSet">Einstellungen</button>
    <button class="btn small" id="pMenu">Zum Hauptmenü</button>
    <span class="hidden"><button id="pWeiter"></button><button id="pKap"></button><button id="pNeu"></button></span></div></div>`;
  $('#bSOS').onclick = () => sosOpen();
  $('#bTech').onclick = () => { EE.click(); const tc=G.players[0].tc; let e=null, bd=1e9; for(const b of G.builds) if(b.owner===0 && b.kind==='elder' && !b.dead){ const d=tc?Math.hypot(b.x-tc.x,b.z-tc.z):0; if(d<bd){ bd=d; e=b; } }
    if(!e){ EE.toast('📜 Forschung gibt es in der Forschungshütte – bau zuerst eine (Bürger → Bauen)'); return; }
    if(e.built<1){ EE.toast('📜 Die Forschungshütte wird noch gebaut'); }
    G.sel=[]; G.buildMenu=false; select([],e); drawPanel(); if(e.built>=1) openRes(); };   // V1.1: Fenster öffnet direkt – die Kamera bleibt, wo sie ist
  $('#bDip').onclick = () => { EE.click(); openDip(G.dipUI && G.dipUI.tab || 'rel'); };
  $('#r-pop').onclick = () => { EE.click(); openVolk(); };   // V2.66: Zufriedenheit & Steuern
  $('#bPause').onclick = () => { EE.click(); G.paused = true; const k=$('#pKap'); k.classList.add('hidden'); /* V3.11: Kapitulieren geht jederzeit (mit Sicherheitsfrage) */ k.textContent='Kapitulieren'; k.dataset.arm=''; $('#pause').classList.remove('hidden'); };
  $('#pKap').onclick = () => { EE.click(); const k=$('#pKap'); if(!k.dataset.arm){ k.dataset.arm='1'; k.textContent='Wirklich kapitulieren?'; return; } G.paused=false; $('#pause').classList.add('hidden'); surrender(0); };
  $('#pWeiter').onclick = $('#pX').onclick = () => { EE.click(); G.paused = false; $('#pause').classList.add('hidden'); };
  // Hauptmenü: Spiel bleibt im Hintergrund erhalten – dort „Weiterspielen“ oder ein neues Spiel
  $('#pMenu').onclick = () => { EE.click(); toMenu(); };
  $('#pNeu').onclick = () => { EE.click(); start(); };
  // Einstellungen auch im Spiel (Grafik, Musik, FPS-Anzeige …)
  $('#pSet').onclick = () => { EE.click(); const d=document.getElementById('dSet'); d.style.zIndex=20; d.style.position='fixed'; document.body.appendChild(d); d.classList.remove('hidden');
    const done = () => { if(!d.classList.contains('hidden')) return; mo.disconnect(); if(G && (EE.S.gfx|0)!==G.gfx) applyGfx(EE.S.gfx|0); };
    const mo = new MutationObserver(done); mo.observe(d,{attributes:true, attributeFilter:['class']}); };
  $('#kinds').onclick = e => { const b=e.target.closest('[data-k]'); if(b) selectKind(b.dataset.k); };
  $('#bFollowOff').onclick = () => stopFollow();
  initTP();
  $('#bNorth').onclick = () => { EE.click(); G.camReset = true; };
  $('#bHome').onclick = () => { EE.click(); const tc=nextHomeTC(); if(tc){ centerCamOn(tc.x,tc.z); } };
  /* V3.14: Haus-Symbol mehrmals drücken → reihum zum nächsten eigenen Hauptgebäude (erstes Drücken nach Pause: immer das erste) */
  function nextHomeTC(){
    const main=G.players[0].tc, L=G.builds.filter(b=>b.owner===0 && b.kind==='tc' && b.built>=1 && !(b.hp<=0));
    if(main && L.includes(main)){ L.splice(L.indexOf(main),1); L.unshift(main); }
    if(!L.length) return main;
    const now=performance.now();
    if(!G.homeT || now-G.homeT>8000 || !L.includes(G.homeB)) G.homeB=L[0];
    else G.homeB=L[(L.indexOf(G.homeB)+1)%L.length];
    G.homeT=now; return G.homeB;
  }
  window.__nextHomeTC=nextHomeTC;
  $('#pOk').onclick = confirmPlace;
  $('#pGate').onclick = ()=>{ if(G.place&&G.place.kind==='wall'){ G.place.gate=!G.place.gate; $('#pGate').classList.toggle('on',G.place.gate); EE.click(); } };
  $('#pNo').onclick = cancelPlace;
  $('#pFree').onclick = ()=>{ EE.S.roadFree = EE.S.roadFree ? 0 : 1; EE.save(); const f=!!EE.S.roadFree; $('#pFree').textContent=f?'Freihand':'Gerade'; $('#pFree').classList.toggle('on',f); EE.click();
    const pl=G.place; EE.toast(pl&&!pl.line ? (f?'Freihand: Reihe wie mit dem Stift malen':'Gerade: Linie ziehen = Reihe') : (f?'Freihand: wie mit dem Stift malen':'Gerade: ziehen = gerade Linie – Strecke antippen und zur Seite ziehen = Kurve')); if(pl&&!pl.line){ rowClear(pl); updateGhost(); } if(pl&&pl.line&&f){ pl.trail=null; pl.tapped=false; pl.bx=pl.ax; pl.bz=pl.az; updateWallGhost(); } };
  $('#pMulti').onclick = ()=>{ G.multiB=!G.multiB; $('#pMulti').classList.toggle('on',!!G.multiB); EE.click(); EE.toast(G.multiB?'Mehrere bauen: nach ✓ gleich das nächste setzen – ✕ beendet':'Nur ein Gebäude'); };   /* V3.15 */
  $('#pUndo').onclick = undoPlace;
  $('#dClose').onclick = closeDip;
  $$('#dip .dtab').forEach(b=>b.onclick=()=>{ EE.click(); G.dipUI.tab=b.dataset.t; renderDip(); });
  $('#dip').addEventListener('click', e=>{ if(e.target.id==='dip') closeDip(); });
}

/* V1.1: Baumenü scrollt nach unten – eigener, immer sichtbarer Balken rechts (Handys blenden normale Balken aus), Position bleibt beim Neuzeichnen */
function bmScrollInit(el){ const sc=el.querySelector('.bmscroll'), bar=el.querySelector('.sbar'); if(!sc||!bar) return;
  const row=(sc.querySelector('.ab')||{}).offsetHeight||110;
  if(G.bmTop!=null) sc.scrollTop=G.bmTop; else if(G.bmTo){ sc.scrollTop=G.bmTo*(row+5); } G.bmTo=0;
  const upd=()=>{ const max=sc.scrollHeight-sc.clientHeight, on=max>2; bar.classList.toggle('off',!on); sc.classList.toggle('more',on && sc.scrollTop<max-2);
    const t=bar.querySelector('.sbt'), th=t.firstChild; if(on){ const H=t.clientHeight, hh=Math.max(18,H*sc.clientHeight/sc.scrollHeight); th.style.height=hh+'px'; th.style.top=((H-hh)*sc.scrollTop/max)+'px'; }
    bar.querySelector('.sbu').disabled=sc.scrollTop<2; bar.querySelector('.sbd').disabled=sc.scrollTop>max-2; };
  sc.addEventListener('scroll',()=>{ G.bmTop=sc.scrollTop; G.bmScT=performance.now(); upd(); },{passive:true});
  sc.addEventListener('touchstart',()=>{ G.bmTouch=1; },{passive:true}); for(const e of ['touchend','touchcancel']) sc.addEventListener(e,()=>{ G.bmTouch=0; },{passive:true}); upd(); }
function updateHUD(){
  { const n=$('#bTechN'); if(n){ const t=techCount(0)+'/'+Object.keys(TECH).length; if(n.textContent!==t) n.textContent=t; } }   // V1.1: Forschungsstand direkt am Knopf
  const p = G.players[0];
  { const cap=storeCap(0); for(const r of RES){ const el=$('#r-'+r); if(!el) continue; el.querySelector('b').textContent = Math.floor(p.res[r]);
      const full=p.res[r]>=cap-.5, rv=resv(0,r), lock=rv>0 && avail(0,r)<1, sm=el.querySelector('small'); el.classList.toggle('full',full); el.classList.toggle('lock',lock);
      let fr=null;   // V1.0: keine „/min“-Anzeige mehr unter Nahrung (Wunsch) – nur Menge und Name
      el.classList.toggle('fneg', fr!=null && fr<0 && !full && !lock); el.classList.toggle('fpos', fr!=null && fr>=0 && !full && !lock);
      if(sm){ const t=full?'Lager voll':lock?'Rest am Markt':fr!=null?(fr>=0?'+':'−')+Math.abs(fr)+'/min':(RES_DE[r]||sm.textContent); if(sm.textContent!==t) sm.textContent=t; } } }
  $('#r-pop b').textContent = p.pop+'/'+p.popCap;
  $('#r-pop').classList.toggle('full', p.pop>=p.popCap);
  { const z=$('#r-pop .zfb'), f='ui/'+happyFace(p.happy)+'.png'; if(z && !z.src.endsWith(f)) z.src=f; }
  const idle = G.units.filter(u=>u.owner===0 && u.state==='idle' && u.kind!=='kid' && !u.inside).length;
  // Knopf für untätige Bürger entfernt (V1.61)
  updateKinds();
}
// Sorten-Leiste oben links: je Einheiten-Sorte ein Knopf mit Anzahl – antippen wählt alle dieser Sorte aus
// (später auch für Reiter, Schiffe, Panzer, Flugzeuge, Hubschrauber …)
// V2.61: Spezialisten haben eigene Knöpfe (Holzfäller, Steinhauer …) – „Bürger“ wählt nur die einfachen Bürger.
// Wird ein Spezialist zurück zum Bürger umgeschult, zählt er sofort wieder bei „Bürger“.
const KIND_ORDER = ['worker','worker.holz','worker.stein','worker.gold','worker.jagd','worker.fisch','worker.forst','chief','club','spear','bow','healer','shaman'];
const kindKey = u => u.kind==='worker' && u.job ? 'worker.'+u.job : u.kind;
const kindName = k => k==='army' ? 'Krieger' : k==='allpeople' ? 'Leute' : k==='worker' ? 'freie Bürger' : k.startsWith('worker.') ? JOBS[k.slice(7)].pl : (UNIT_DE[k]||k);
// V2.65: Forschungsfenster darf nie über Minikarte, Haus- und Kompass-Knopf reichen – bei wenig Platz Karten 2 × 2
// V2.66: Fenster nie über Leiste, Minikarte oder Knöpfe: erst neben Home/Kompass; reicht die Höhe nicht, wird das Fenster breiter
// und Minikarte/Home/Kompass werden so lange ausgeblendet (statt überdeckt). Reicht es dann noch nicht: kompakte Knöpfe.
function qRowWrap(el){ if(!el||el.id!=='panel') return; const q=el.querySelector(':scope > .qset:has(> .rows), :scope > .qset.rows'); if(!q) return;   // V4.04: Zeilen + Knöpfe in einer festen Reihe – nichts rutscht mehr darunter
  const r=document.createElement('div'); r.className='qrow'; el.insertBefore(r,q); r.appendChild(q); for(const b of [...el.querySelectorAll(':scope > .ab')]) r.appendChild(b); }
function fitPanel(el){ qRowWrap(el); fitPanel0(el); panelGuard(el); if(window.EE_TOAST_FLUSH) EE_TOAST_FLUSH(); }
// V4.03: Spielfenster dürfen die Karte nicht zudecken – sind sie zu hoch, werden sie gleichmäßig verkleinert (nie scrollen)
function panelGuard(el){ if(!el) return; el.style.zoom=''; el.style.transform=''; if(el.classList.contains('hidden') || !el.firstChild) return;
  const bmn=el.id==='panel' && el.querySelector('.bm1');   // V1.5: Baumenü nutzt den ganzen freien Platz rechts neben Karte/Knöpfen (nichts wird verkleinert)
  if(bmn){ const mx0=Math.max(0,...['#mini','#bHome','#bNorth'].map(q=>{ const e=document.querySelector(q); return e&&e.offsetParent&&getComputedStyle(e).visibility!=='hidden'?e.getBoundingClientRect().right+8:0; })); el.style.width=Math.max(300,Math.min(760,Math.floor(innerWidth*.98-mx0)))+'px'; el.style.maxWidth='none'; }
  const r=el.getBoundingClientRect(), lim=Math.max(170, innerHeight*(bmn?.78:.6)), mx=el.id==='panel'?Math.max(0,...['#mini','#bHome','#bNorth'].map(q=>{ const e=document.querySelector(q); return e&&e.offsetParent&&getComputedStyle(e).visibility!=='hidden'?e.getBoundingClientRect().right+8:0; })):0, wl=innerWidth*.98-mx; const z=Math.min(1, lim/r.height, wl/r.width); if(z<1){ el.style.transformOrigin='100% 100%'; el.style.transform='scale('+Math.max(.5, z).toFixed(3)+')'; } }
function fitPanel0(el){ const g=$('#game'); if(!g) return; if(window.EE_I18N && EE_I18N.lang!=='de') EE_I18N.now(el); g.classList.remove('pfull','pfull2'); el.classList.remove('pcomp','rtight'); el.style.maxWidth=''; el.style.width='';
  if(el.className==='tiphint'){ const bb=$('#bNorth'), r=bb&&bb.offsetParent?bb.getBoundingClientRect():null; if(r && el.getBoundingClientRect().left < r.right+8) el.style.visibility='hidden'; else el.style.visibility=''; return; }   // V2.94: kleiner Tipp nie über dem Bauen-Knopf
  el.style.visibility='';
  if(el.classList.contains('hidden') || !el.firstChild) return;
  const w=el.querySelector('.rwin'), n=$('#bNorth'), r=n&&n.offsetParent?n.getBoundingClientRect():null;
  const limOf=qs=>{ let l=0; for(const q of qs){ const e=$(q); if(e && e.offsetParent){ const b=e.getBoundingClientRect(); if(b.height>0 && getComputedStyle(e).visibility!=='hidden') l=Math.max(l,b.bottom); } } return l+6; };
  const bt=el.querySelector('.btabs'), one=()=>{ if(!bt) return true; const k=[...bt.children]; return k.every(c=>Math.abs(c.offsetTop-k[0].offsetTop)<4); };   // V2.94: Reiter immer in einer Zeile
  const ok=lim=>el.getBoundingClientRect().top >= lim && one();
  // V2.95: Gebäudefenster nur so breit wie ihr Inhalt (Kopfzeile und Vorrat-Zeile ziehen es nicht mehr auf volle Breite)
  const fitW=room=>{ if(!el.classList.contains('bwin')) return; el.style.width=''; const hid=[...el.children].filter(e=>e.classList.contains('bhd')||e.classList.contains('store')); hid.forEach(e=>e.style.display='none');
    const bw=el.getBoundingClientRect().width; hid.forEach(e=>e.style.display=''); el.style.width=Math.min(room, el.querySelector('.mk2')?590:Math.max(400, Math.ceil(bw)+2))+'px'; };
  const set=room=>{ el.style.maxWidth=room+'px'; if(w) w.classList.remove('narrow'); fitW(room); };   // V1.0: Forschung immer im großen Fenster (das kleine war fehlerhaft)
  if(!w){ set(innerWidth-(r?r.right+10:10)-10);
    if(ok(limOf(['#topbar','#kinds','#wx']))) return; }
  g.classList.add('pfull'); set(innerWidth-20);
  if(ok(limOf(['#topbar','#kinds','#wx']))) return;
  g.classList.add('pfull2');   // die Sorten-Leiste (Bürger/Krieger) kurz ausblenden
  if(ok(limOf(['#topbar','#wx']))) return;
  if(w){ el.classList.add('rtight'); return; }   // V1.1: Forschung bleibt immer groß – nur Beschreibungen ausblenden, nie das kleine Fenster
  el.classList.add('pcomp'); }
function fitRwin(el){ const w=el.querySelector('.rwin'); el.style.maxWidth='';
  const n=document.getElementById('bNorth'), r=n&&n.offsetParent?n.getBoundingClientRect():null, lz=r?r.right+10:10, room=innerWidth-lz-10;
  el.style.maxWidth=room+'px'; if(w) w.classList.toggle('narrow', room<720); }
function updateKinds(){
  // V2.64 (wie Siedler/Anno): oben nur „freie Bürger“ und „Krieger“. Spezialisten wählt man über ihre Hütte aus.
  const el=$('#kinds'); if(!el) return;
  let free=0, sol=0; const types=new Set();
  for(const u of G.units){ if(u.owner!==0 || u.dead || u.inside || u.kind==='kid') continue;
    if(u.kind==='worker' && !u.job) free++; else if(isSoldier(u)){ sol++; types.add(u.kind); } }
  let h='';
  if(free) h+=`<button class="kb" data-k="worker" aria-label="Alle freien Bürger"><img class="kic" src="ui/ic_bauer.png" alt=""><b>${free}</b></button>`;
  if(sol) h+=`<button class="kb all" data-k="army" aria-label="Alle Krieger"><img class="kic" src="ui/ic_krieger.png" alt=""><b>${sol}</b></button>`;
  if(el._h!==h){ el._h=h; el.innerHTML=h; }
}
function selectKind(k){
  G.kOpen=null;
  const us=G.units.filter(u=>u.owner===0 && !u.dead && !u.inside && u.kind!=='kid' && (k==='army'?isSoldier(u):k==='allpeople'?u.kind==='worker':kindKey(u)===k));
  if(!us.length) return;
  EE.click(); select(us,null); G.selAll = k==='worker';
  EE.toast(us.length+' '+kindName(k)+' ausgewählt');
}

// Kosten auf Knöpfen: grün = genug im Lager, rot = fehlt noch
function costText(c){ const p=G&&G.players&&G.players[0]; return Object.keys(c).map(k=>`<span class="c ${p&&p.res[k]!=null?(avail(p.id,k)>=c[k]?'ok':'miss'):''}">${ICON[k]}${c[k]}</span>`).join(''); }
// Kosten in der Bauleiste wie in Empire Earth 2: Symbol + Menge, rot wenn es noch fehlt
function setCost(c){ const p=G.players[0], h=Object.keys(c).filter(k=>c[k]>0).map(k=>`<span class="c${avail(p.id,k)<c[k]?' miss':''}">${ICON[k]}${c[k]}</span>`).join(''); if(G.costH!==h){ G.costH=h; $('#pCost').innerHTML=h; } }
// V1.1: am Markt angebotene Ware ist gesperrt – sie zählt im Lager mit, darf aber nicht ausgegeben werden
function resv(o,r){ let a=0; for(const f of (G.offers||[])) if(f.from===o && f.r===r && !f.busy) a+=f.a; return a; }
function avail(o,r){ const p=G.players[o]; return (p.res[r]||0)-resv(o,r); }
function canPay(p,c){ return Object.keys(c).every(k=>avail(p.id,k)>=c[k]); }
const missingTxt = (p,c) => { const K=Object.keys(c).filter(k=>avail(p.id,k)<c[k]), mk=K.filter(k=>resv(p.id,k)>0);   // V1.06: zählt wie canPay – Ware im Marktangebot ist gesperrt
  return 'Es fehlen noch '+K.map(k=>Math.ceil(c[k]-avail(p.id,k))+' '+RES_DE[k]).join(', ')+(mk.length?' – '+mk.map(k=>resv(p.id,k)+' '+RES_DE[k]).join(', ')+' '+(mk.length>1||resv(p.id,mk[0])!==1?'sind':'ist')+' auf dem Markt angeboten':''); };
function pay(p,c){ for(const k in c) p.res[k]-=c[k]; }

function drawPanel(){
  if(G.buildMenu && (G.bmTouch || performance.now()-(G.bmScT||0)<350) && document.querySelector('#panel .bmscroll')){ panelT=.3; return; }   // V1.1: nicht neu zeichnen, während der Finger im Baumenü scrollt
  if(G.rsOpen) renderRes();
  const el = $('#panel'); if(!el) return;
  const p = G.players[0];
  if(G.place){ el.innerHTML=''; el.className='hidden'; return; }
  if(G.selBoats && G.selBoats.length>1 && !G.sel.length){ const L=selBoatList(); G.selBoats=L; if(L.length===1) G.selBoat=L[0];
    if(L.length>1){ el.innerHTML=boatsPanelHTML(L); el.className='unitp'; fitPanel(el); bindPanelBtns(el); el.querySelectorAll('.sx').forEach(b=>b.onclick=()=>{ EE.click(); select([],null); drawPanel(); }); return; } }
  if(G.selBoat){ const bt=G.selBoat; if(bt.dead || (G.boats||[]).indexOf(bt)<0) G.selBoat=null;
    else { el.innerHTML=boatPanelHTML(bt); el.className='unitp'; fitPanel(el); bindPanelBtns(el); el.querySelectorAll('.sx').forEach(b=>b.onclick=()=>{ EE.click(); select([],null); drawPanel(); }); return; } }
  if(G.jpop==='sol' && G.selB && G.selB===G.jpopB && G.selB.kind==='barracks' && G.selB.owner===0){ el.innerHTML=solPopHTML(); el.className='bwin'; fitPanel(el); bindPanelBtns(el); return; }
  if(G.jpop && G.selB && G.selB===G.jpopB && JOB_OF_B[G.selB.kind]===G.jpop && G.selB.owner===0){ el.innerHTML=jobPopHTML(G.jpop); el.className='bwin'; fitPanel(el); bindPanelBtns(el); return; }
  if(G.selB && G.selBs && G.selBs.length>1){
    const bs=G.selBs.filter(o=>!o.dead), back={}; for(const o of bs){ const r=refundOf(o); for(const k in r) back[k]=(back[k]||0)+r[k]; }
    const isRoad=G.selB.kind==='road', pl=isRoad?[]:wallTowerPlan(G.selB), tot={}; for(const r in WT_COST) tot[r]=WT_COST[r]*pl.length;
    const nW=bs.filter(o=>o.kind==='wall').length, nT=bs.filter(o=>o.kind==='tower').length, nG=bs.filter(o=>o.kind==='gate').length;
    const armed=G.multiDel && G.t-G.multiDel<3;
    let h=isRoad ? `<div class="info"><b>Weg · ${bs.length} Stücke</b><small>ca. ${Math.round(bs.reduce((a,o)=>a+(o.seg.len||1),0))} m</small></div>` : `<div class="info"><b>${bs.length} Mauerteile</b><small>${nW} Mauerstücke${nT?' · '+nT+' Türme':''}${nG?' · '+nG+' Tor'+(nG>1?'e':''):''}</small></div>`;
    if(isRoad){ const lp=roadLightPlan(G.selB); h+=`<button class="ab${lp.length?'':' lock'}" data-a="roadlights"><span class="ai"><img class="ic" src="ui/ic_fackel.png" alt=""></span>${lp.length?'Beleuchtung':'Beleuchtet'}<span class="ac">${lp.length?lp.length+' Fackeln · '+costText({wood:BUILD.torch.cost.wood*lp.length}):'alle '+LIGHT_GAP+' m ein Licht'}</span></button>`; }
    if(pl.length) h+=`<button class="ab" data-a="wtowers"><span class="ai">${towerSVG()}</span>${pl.length} Türme einbauen<span class="ac">${costText(tot)}</span></button>`;
    { const un=bs.filter(o=>o.built<1).length; if(un) h+=`<button class="ab" data-a="finishNet"><span class="ai"><img class="ic" src="ui/ic_fertigbauen.png" alt=""></span>Fertig bauen<span class="ac">${un} unfertig</span></button>`; }
    h+=`<button class="ab del${armed?' armed':''}" data-a="demolishAll"><span class="ai"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" stroke="#ff7a6a" stroke-width="2" fill="none" stroke-linejoin="round"/></svg></span>${armed?'Wirklich alle?':'Alle abreißen'}<span class="ac">${armed?'nochmal tippen':(Object.values(back).some(v=>v>0)?'+'+costText(back).replace(/"c (ok|miss)"/g,'"c ok"'):'ganze Strecke')}</span></button>`;
    el.innerHTML=h; el.className='';
    el.querySelectorAll('.ab').forEach(b=>b.onclick=()=>action(b.dataset.a));
    return;
  }
  if(G.selB && G.selB.owner===0 && G.selB.queue && G.selB.queue.length && !G.volk && !G.buildMenu){ G.qx=G.selB; } else G.qx=null;
  if(G.selB && G.volk && G.selB.kind==='tc' && G.selB.owner===0){ el.innerHTML = volkPanel(); el.className='volkp'; }
  else if(G.selB){ G.volk=false;
    const b = G.selB, d = BUILD[b.kind];
    // V2.95: Kopfzeile über die ganze Breite – Name links, Leben und Bewohner daneben (kompakt, nichts leer)
    const kI=b.kind==='tc'&&G.players[b.owner]?kingImg(G.players[b.owner]):'';   // V2.5: König des Landes im Stadtzentrum
    const capS = b.owner===0 && b.built>=1 && d.drop ? (()=>{ const P0=G.players[0], C=storeCap(0), K=RES.filter(r=>d.drop.includes(r)), f=Math.min(1,Math.max(...K.map(r=>(P0.res[r]||0)/C))), col=f>=.99?'#e0503a':f>=.8?'#e8a23a':'#7fbf5e';   // V1.5: jedes Gebäude mit Rohstoffen: Kapazität + Inhalt
      return `<span class="capg${K.length>=4?' many':''}"><small class="capw" data-a="capinfo">Kapazität<i><b style="width:${Math.round(f*100)}%;background:${col}"></b></i></small><small class="inh">${K.map(r=>`<span>${ICON[r]||''}${Math.floor(P0.res[r]||0)}</span>`).join('')}</small></span>`; })() : '';
    const hp = `<small>${b.owner===0?(b.built<1?'Wird gebaut … '+Math.floor(b.built*100)+' %':'Gebäudezustand '+Math.ceil(b.hp)+'/'+d.hp):NM(G.players[b.owner])+' · Gebäudezustand '+Math.ceil(b.hp)+'/'+d.hp}</small>${b.owner!==0?atkTxt(b):''}`;
    const more = `${b.owner===0 && homeCap(b)?`<small>${residentsTxt(b)}</small>`:''}${b.owner===0 && b.kind==='barracks' && b.built>=1?`<small>Krieger ${milNow(0)}/${milCap(0)}</small>`:''}${b.owner===0 && b.kind==='elder' && b.built>=1?`<small class="rhd">📜 ${techCount(0)}/12 erforscht · ${techCount(0)>=AGE_NEED?'Antike bereit':'Antike ab '+AGE_NEED}</small>`:''}`;
    // V1.2: mit Königsbild zwei saubere Zeilen neben dem Bild (nichts rutscht unter das Bild)
    let h = `<button class="pclose sx" aria-label="Schließen">✕</button>` + (kI
      ? `<div class="info bhd hk"><img class="bk" src="${kI}" alt=""><div class="bhx"><div class="r1"><b>${d.name}</b><small class="kn">👑 König · ${NM(G.players[b.owner])}</small>${hp}</div><div class="r2">${more}</div>${capS?`<div class="r2">${capS}</div>`:''}</div></div>`
      : `<div class="info bhd"><b>${b.wallT?'Mauerturm':d.name}</b>${hp}${more}${capS}</div>`);
    { const I=SPECIAL_INFO[b.kind]; if(I && b.owner===0) h += `<div class="info fn"><small>${I.long}</small>${b.built>=1?`<small class="st">✦ ${I.stat(b)}</small>`:''}</div>`; }
    if(isMineK(b.kind) && b.owner===0 && b.built>=1){ const j=b.kind==='goldmine'?'gold':'stein', fr=G.units.filter(u=>u.owner===0&&!u.dead&&u.job===j&&u.target!==b.mineR).length;
      h += `<button class="ab${fr?'':' off'}" data-a="mineFill"><span class="ai"><img class="ic" src="ui/ic_${JOB_IC[j]}.png" alt=""></span>Hierher<span class="ac">${fr} frei</span></button>`;
      /* V1.0: Mine/Steinbruch bilden nicht aus – nur Arbeitsplatz; ausgebildet wird in Goldsucherhütte/Steinmetz */ }
    if(b.kind==='fisher' && b.owner===0 && b.built>=1){ const D=boatDock(b), q=b.queue.length;   // V1.0: Fischerhütte – nur Fischerfloß und Handelsfloß
      h += D ? qCards(b, qItemsFor(b), 'qall').html : `<button class="ab off" data-a="boat"><span class="ai"><img class="ic" src="ui/ic_einbaum.png" alt=""></span>Floß<span class="fx">kein Wasser nah</span></button>`;
      if(q){ const qk=b.queue[0]; h += `<div class="bar"><div style="width:${(b.qT/(isBoatK(qk)?BOAT.time:WORKER_TIME)*100)|0}%"></div></div>`; } }
    { const j=b.kind==='fisher'?null:JOB_OF_B[b.kind]; if(j && b.owner===0 && b.built>=1){ const J=JOBS[j], have=G.units.filter(u=>u.owner===0 && !u.dead && u.kind==='worker' && u.job===j).length, q=b.queue.length;
      const tr=G.units.filter(u=>u.owner===0 && !u.dead && u.train && u.train.b===b).length, free=freeFarmers(0).length;
      // V2.70: genaue Zahl einstellen – − gibt einen zurück zum Bürger, + bildet genau einen aus (kein versehentliches +10 mehr)
      h += qCards(b, qItemsFor(b), 'qall').html;
      h += `<button class="ab tool" data-a="jpop-${j}"><span class="ai"><img class="ic" src="ui/ic_${JOB_IC[j]}.png" alt=""></span>${J.pl}<span class="ac">${have}${jobRest(j)?' · ruhen':''}</span></button>`;   // V3.11: vorhandene Leute → Untermenü
      if(b.kind==='fisher'){ const D=boatDock(b), nb=boatsOf(b), qb=b.queue.filter(k=>k==='boat').length; h += D ? '' : `<button class="ab off" data-a="boat"><span class="ai"><img class="ic" src="ui/ic_einbaum.png" alt=""></span>Floß<span class="fx">kein Wasser nah</span></button>`; }
      if(q){ const qk=b.queue[0]; h += `<div class="bar"><div style="width:${(b.qT/(isBoatK(qk)?BOAT.time:WORKER_TIME)*100)|0}%"></div></div>`; } } }
    if(b.owner===0 && b.built>=1 && d.drop){ const R=b.recv||{}, keys=d.drop.filter(k=>k in RES_DE);
      const chip=(o)=>keys.map(k=>`<span class="c">${ICON[k]||''}${Math.floor(o[k]||0)}</span>`).join('');
      }   // V1.5: „Hier abgegeben“ ersetzt durch Kapazität + Inhalt oben   // V4.03: Vorrat steht schon oben – Fenster kleiner
    if(b.owner===0 && b.built>=1 && b.kind==='tc'){
      const q = b.queue.length, hn=helpers(b).length, tm=Math.round((trainMul(b)-1)*100);
      { const Q=qCards(b, qItemsFor(b), 'qall'); h += Q.html; }   // V2.84: Ausbilden überall zuerst und gleich aufgebaut
      h += `<button class="ab" data-a="volk"><span class="ai"><img class="ic" src="ui/${happyFace(G.players[0].happy)}.png" alt=""></span>Volk & Steuern<span class="ac">${Math.round(G.players[0].happy??60)} 🙂</span></button>`;
      // V3.63: „Helfer rein“ entfernt (nicht gebraucht); vorhandene Helfer kann man noch herausholen
      if(hn) h += `<button class="ab" data-a="helpout"><span class="ai">${ICON.pop}</span>Helfer raus<span class="ac">${hn}</span></button>`;
      // Diplomatie: jetzt über das Symbol oben in der Leiste (V2.42)
      { const n=techCount(0), ok=n>=AGE_NEED; h += `<button class="ab${ok?'':' lock'}" data-a="age"><span class="ai"><svg viewBox="0 0 24 24"><path d="M12 3l8 9h-5v9H9v-9H4z" fill="#e8b64a"/></svg></span>Antike<span class="ac">${ok?costText({food:500,wood:300}):'📜 '+n+'/'+AGE_NEED}</span></button>`; }   /* V1.0: kurz, sonst Trennung „For-schung“ */
      if(q) h += `<div class="bar"><div style="width:${(b.qT/WORKER_TIME*100)|0}%"></div></div>`;
    }
    if(b.owner===0 && b.built>=1 && b.kind==='road' && b.seg){ const lp=roadLightPlan(b); h += `<button class="ab${lp.length?'':' lock'}" data-a="roadlights"><span class="ai"><img class="ic" src="ui/ic_fackel.png" alt=""></span>${lp.length?'Beleuchtung':'Beleuchtet'}<span class="ac">${lp.length?lp.length+' Fackeln · '+costText({wood:BUILD.torch.cost.wood*lp.length}):'alle '+LIGHT_GAP+' m ein Licht'}</span></button>`; }
    if(b.owner===0 && b.built>=1 && b.kind==='wall' && b.seg){ const pl=wallTowerPlan(b); const tot={}; for(const r in WT_COST) tot[r]=WT_COST[r]*pl.length; h += `<button class="ab${pl.length?'':' lock'}" data-a="wtowers"><span class="ai">${towerSVG()}</span>${pl.length?pl.length+' Türme einbauen':'Türme fertig'}<span class="ac">${pl.length?costText(tot):'alle 10 m ein Turm'}</span></button>`;
      h += `<button class="ab" data-a="wtower1"><span class="ai">${towerSVG()}</span>1 Turm hier<span class="ac">${costText(WT_COST)}</span></button>`; }
    if(b.owner===0 && b.built>=1 && b.kind==='wall' && b.seg) h += `<button class="ab" data-a="togate"><span class="ai"><svg viewBox="0 0 24 24"><path d="M4 21V8l8-5 8 5v13h-5v-7H9v7z" fill="#a8743e"/></svg></span>Zu Tor machen<span class="ac">${costText(bcost(0,'gate'))}</span></button>`;
    if(b.owner===0 && b.built>=1 && b.kind==='tower'){ const c=crew(b).length;
      h += `<div class="info"><small>Besatzung ${c}/${TOWER_MAX} · Krieger oben sind geschützt und schießen weiter</small></div>`;
      h += `<button class="ab" data-a="crewin"><span class="ai">${swordSVG()}</span>Krieger rein<span class="ac">${c}/${TOWER_MAX}</span></button>`;
      if(c) h += `<button class="ab" data-a="crewout"><span class="ai">${ICON.pop}</span>Alle raus<span class="ac">${c}</span></button>`;
      h += `<div class="info hint"><small>Tipp: Krieger auswählen und auf den Turm tippen</small></div>`; }
    if(b.owner===0 && b.built>=1 && b.kind==='pen'){ const Q=qCards(b, qItemsFor(b), 'qall'); h += Q.html; }
    if(b.owner===0 && b.built>=1 && b.kind==='shrine'){ const Q=qCards(b, qItemsFor(b), 'qall'); h += Q.html; }   // V1.01: Heiler ausbilden   // V2.1: Ochsen züchten
    if(b.owner===0 && b.built>=1 && b.kind==='barracks'){
      const q=b.queue.length;
      { const Q=qCards(b, qItemsFor(b), 'qall'); h += Q.html; }
      if(unitOK(0,'chief')){ const ch=G.units.find(u=>u.owner===0&&!u.dead&&u.kind==='chief'), inQ=b.queue.includes('chief')||G.builds.some(o=>o.owner===0&&o!==b&&o.queue&&o.queue.includes('chief')), wait=Math.ceil((G.players[0].chiefT||0)-G.t);   // V1.01: Anführer als eigene Kachel
        h += `<button class="ab tool hero${ch||inQ||wait>0?' off':''}" data-a="trainchief"><img class="hp" src="ui/einheiten/fuehrer_${String((G.era|0)+1).padStart(2,'0')}.png" alt=""><span class="hn">${UNIT.chief.name}</span><span class="ac">${ch?'👑 im Feld':inQ?'⏳ in Ausbildung':wait>0?'⏳ '+Math.floor(wait/60)+':'+String(wait%60).padStart(2,'0'):costText(UNIT.chief.cost)}</span></button>`; }
      if(!unitOK(0,'chief')){ const ns=milNow(0); h += `<button class="ab tool" data-a="spop"><span class="ai"><img class="ic" src="ui/ic_krieger.png" alt=""></span>Krieger<span class="ac">${ns}</span></button>`; }   // V5.x: im Notfall Krieger wieder zu Bürgern
      if(q){ const qt=(b.queue[0]==='worker'||b.queue[0].startsWith('j-'))?WORKER_TIME:UNIT[b.queue[0]].time; h += `<div class="bar"><div style="width:${(b.qT/qt*100)|0}%"></div></div>`; }
    }
    { const inn=G.units.filter(u=>u.inside===b && u.inHut && !u.dead); if(b.owner===0 && inn.length) h += `<button class="ab tool" data-a="hutout"><span class="ai"><svg viewBox="0 0 24 24"><path d="M4 21V9l8-6 8 6v12z" fill="none" stroke="#e8b64a" stroke-width="2" stroke-linejoin="round"/><path d="M10 21v-6h4v6" fill="#e8b64a"/></svg></span>Raus (${inn.length})<span class="ac">sind drinnen</span></button>`; }
    if(b.owner===0 && b.built>=1 && b.kind==='elder'){ const P=G.players[0], nr=nextRec(0), tab=G.resTab||(nr?TECH[nr].t:'eco'), n=elders(b).length, rate=researchRate(b), tc=techCount(0);
      // V1.02: Forschung als großes Fenster in der Mitte (wie der Marktplatz) – hier nur der Knopf zum Öffnen
      const pc=b.rk?Math.min(99,Math.floor((b.rp||0)/TECH[b.rk].time*100)):0;
      h += `<div class="mksum"><button class="mkopen" data-a="rsopen"><img src="ui/ic_forschung.png" alt=""><span><b>Forschung öffnen</b><small>${b.rk?TECH[b.rk].n+' · '+pc+' %':(nr?'Nächste: '+TECH[nr].n:'Alles erforscht')}</small></span></button></div>`; }
    if(b.owner===0 && b.built>=1 && b.kind==='market') h += mktSummary();   // V1.0: Markt öffnet als großes Fenster
    // Einzelne Bauteile abreißen (Palisadenstück, Turm, Tor, Gebäude) – zweimal tippen zur Sicherheit
    if(b.owner===0){ const armed=b.delArm && G.t-b.delArm<3;
      { const net=isWallPart(b)?wallNet(b).flat().filter(o=>!o.dead):[b], un=net.filter(o=>o.built<1).length; if(un) h += `<button class="ab" data-a="finishNet"><span class="ai"><img class="ic" src="ui/ic_fertigbauen.png" alt=""></span>Fertig bauen<span class="ac">${un>1?un+' Stücke':'Bürger schicken'}</span></button>`; }
      h += `<button class="ab del${armed?' armed':''}" data-a="demolish"><span class="ai"><img class="ic" src="ui/ic_abreissen.png" alt=""></span>${armed?'Wirklich?':'Abreißen'}<span class="ac">${armed?'nochmal tippen':(Object.values(refundOf(b)).some(v=>v>0)?'+'+costText(refundOf(b)).replace(/"c (ok|miss)"/g,'"c ok"'):'nur dieses Stück')}</span></button>`; }
    if(G.qx===b){ const P0=G.players[0], popQ=b.queue.some(k=>!isBoatK(k)&&!k.startsWith('j-'));
      if(popQ){ const qAll=G.builds.filter(o=>o.owner===0&&!o.dead&&o.queue).reduce((a,o)=>a+o.queue.filter(k=>!isBoatK(k)&&!k.startsWith('j-')).length,0), lack=qAll-Math.max(0,P0.popCap-P0.pop), perHut=BUILD.house.pop+(hasTech(0,'fire')?1:0);
        if(lack>0){ const hh=Math.ceil(lack/perHut); h += `<div class="info"><small>⚠ Noch nötig: ${hh} ${hh===1?'Hütte':'Hütten'} für ${lack} ${lack===1?'Platz':'Plätze'} – sonst wartet die Schlange</small></div>`; } }
      h += `<button class="ab rep" data-a="qx"><span class="ai"><img class="ic" src="${btI('nein')}" alt=""></span>Abbrechen<span class="ac">${b.queue.length}</span></button>`; }
    el.innerHTML = h; el.className='bwin'+(isMineK(b.kind)&&b.owner===0?' mine':'');   // V1.0: Mine ohne Ausbilden → Text breiter
  } else if(G.sel.length){
    const ws = G.sel.slice();
    const carry = ws.length===1 && ws[0].carry.amt>=1 ? ' · trägt '+Math.floor(ws[0].carry.amt)+' '+RES_DE[ws[0].carry.type] : '';
    const job = ws.length===1 ? ({idle:'Wartet',move:'Läuft',gather:'Sammelt',drop:'Bringt Ressourcen',build:'Baut',hunt:'Jagt',trade:'Trägt Ware zum Markt',plant:'Pflanzt Bäume'})[ws[0].state] : '';
    // Auswahl-Leiste wie in Age of Empires: kleine Figuren je Sorte, Anzahl und X zum Abwählen
    const MAXP = 16, groups = {};
    const gk=u=>u.kind==='worker'&&u.job?'worker.'+u.job:u.kind;
    ws.forEach((u,i)=>{ const k=gk(u); (groups[k]||(groups[k]={n:0,list:[]})).n++; groups[k].list.push(i); });
    // Kompakt: je Sorte nur EIN Bild mit der Anzahl darauf (z. B. 20 Bürger = ein Bild mit „20“)
    let h = `<div class="selx kompakt"><div class="grp">`;
    for(const k in groups){ const g=groups[k], u0=ws[g.list[0]], hp=g.list.reduce((a,i)=>a+ws[i].hp/ws[i].maxHp,0)/g.n;
      h += `<button class="gpic${u0.owner!==0?' foe':''}" data-g="${k}" aria-label="${g.n} ${k.startsWith('worker.')?JOBS[k.slice(7)].pl:(UNIT_DE[k]||k)}">${unitPic(u0)}<b>${g.n}</b>${ws.length===1&&u0.name?'<span class="gnm'+(u0.name.length>7?' lg':'')+'">'+u0.name+'</span>':''}<i style="width:${Math.round(hp*100)}%;background:${hp>.5?'#62e06a':hp>.25?'#f2c230':'#e23b3b'}"></i></button>`; }
    if(!G.buildMenu && !G.formMenu) h += `<button class="pclose sx" aria-label="Auswahl aufheben">✕</button>`;
    { const foeAtk = ws[0].owner!==0 ? ws.reduce((a,u)=>a+myAttackers(u),0) : 0; if(foeAtk) h += `<small class="atkl">⚔️ Wird angegriffen – von ${foeAtk} deiner Leute</small>`; }
    h += `</div>${ws.length===1?`<small>${ws[0].name?'<b class="unm">'+ws[0].name+'</b> – ':''}${jobName(ws[0])} · ${ws[0].ageSt==='greis'?'spielt mit den Kindern':job}${carry}${ws[0].kind==='worker'&&ws[0].age!=null?' · '+ageYears(ws[0])+' Jahre'+(ws[0].ageSt==='greis'?' (zu alt zum Arbeiten)':ws[0].ageSt==='alt'?' (alt)':''):''}</small>`:''}</div>`;
    if(ws.length===1 && !G.buildMenu && !ws[0].dead){
      h += `<button class="ab tool" data-a="follow"><span class="ai"><img class="ic" src="ui/ic_folgen.png" alt=""></span>Folgen</button>`;
      const s0=ws[0]; if(s0.kind==='shaman' && s0.owner===0){ const cc=Math.ceil((s0.convCD||0)-G.t), bc=Math.ceil((s0.blessCD||0)-G.t);
        h += `<button class="ab${s0.conv||cc>0?' lock':''}" data-a="fconv"><span class="ai"><img class="ic" src="ui/ic_bekehren.png" alt=""></span>Bekehren<span class="ac">${s0.conv?'betet':cc>0?cc+' s':'bereit'}</span></button>`;
        h += `<button class="ab${bc>0?' lock':''}" data-a="fbless"><span class="ai"><img class="ic" src="ui/ic_segen.png" alt=""></span>Segen<span class="ac">${s0.blessOn>G.t?'✨ '+Math.ceil(s0.blessOn-G.t)+' s':bc>0?bc+' s':'bereit'}</span></button>`; }
    }
    // „Hier bleiben“ entfernt: wie in Empire Earth 2 bleiben Einheiten ohnehin dort, wo man sie hinschickt
    if(ws[0].owner===0 && ws.some(u=>isSoldier(u)) && !G.buildMenu){ const f=FORMS.find(x=>x[0]===(G.form||'block'));
      if(G.formMenu){ h += `<button class="pclose" data-a="form" aria-label="Formationen schließen">✕</button>`;
        for(const [k,n] of FORMS) h += `<button class="ab tool${k===(G.form||'block')?' on':''}" data-a="fs-${k}"><span class="ai"><svg viewBox="0 0 24 24">${FORM_SVG[k]}</svg></span>${n}</button>`; }
      else h += `<button class="ab tool" data-a="form"><span class="ai"><img class="ic" src="ui/ic_formation.png" alt=""></span>Formation: ${f[1]}</button>`;
    }
    if(ws[0].owner===0 && !G.buildMenu && ws.some(u=>u.kind!=='ox' && u.ageSt!=='greis')){ const on=ws.every(u=>u.state==='explore');
      h += `<button class="ab tool${on?' on':''}" data-a="explore"><span class="ai"><img class="ic" src="ui/ic_erkunden.png" alt=""></span>${on?'Erkundet …':'Erkunden'}</button>`; }
    if(ws[0].owner===0 && ws.some(u=>isSoldier(u)) && !G.buildMenu){
      h += `<button class="ab tool" data-a="seek"><span class="ai"><svg viewBox="0 0 24 24"><path d="M4 4l11 11M20 4L9 15" stroke="#e8b64a" stroke-width="2.2" stroke-linecap="round"/><path d="M13 17l4 4M11 17l-4 4M15 15l2-2M9 15l-2-2" stroke="#ff7a6a" stroke-width="2.2" stroke-linecap="round"/></svg></span>Gegner suchen</button>`;
    }
    if(ws[0].owner===0 && ws.some(u=>u.kind==='worker') && !G.buildMenu){
      h += `<button class="ab tool" data-a="autowork"><span class="ai"><img class="ic" src="ui/ic_arbeitsuchen.png" alt=""></span>Arbeit suchen</button>`;
      if(ws.some(u=>u.kind==='worker' && !u.job)) h += `<button class="ab tool" data-a="bmenu"><span class="ai"><img class="ic" src="ui/ic_bauen.png" alt=""></span>Bauen</button>`;   // nur Bürger bauen
    }
    if(ws[0].owner===0 && ws.some(u=>u.kind==='worker') && G.buildMenu) h += buildMenuBody();
    el.innerHTML = h; el.className=G.buildMenu?'':'unitp';   // V3.98 (V4.02: Baumenü nicht zusammendrücken): Einheiten-Fenster kompakt, damit die Karte frei bleibt
  } else if(G.buildMenu){
    el.innerHTML = buildMenuBody(true); el.className='';
  } else {
    // Kleiner Tipp nur in den ersten 30 Sekunden, danach ist unten frei
    if(G.t<30){ el.innerHTML = `<div class="tipmini">☝ Ziehen: auswählen · ✌ Zwei Finger: bewegen & zoomen</div>`; el.className='tiphint'; }
    else { el.innerHTML=''; el.className='hidden'; }
  }
  fitPanel(el);
  { const g=el.querySelector('.bm1'); if(g){ const per=Math.max(3,Math.min(6,Math.floor((g.clientWidth+5)/90)));   /* V1.2: so viele Karten je Seite, wie sauber nebeneinander passen (mind. ~95 px je Karte) */
      if(per!==(G.bmPer||6) && !G.bmRedo){ G.bmPer=per; G.bmRedo=1; G.bPageTab=null; drawPanel(); G.bmRedo=0; return; }
      fitTxt(el.querySelectorAll('.bm1 .bnm, .bm1 .ac.lk, .btabs .btab')); bmScrollInit(el); } }
  bindPanelBtns(el);   // V2.72: jeder Tipp zählt genau 1 · V3.15: gedrückt halten = 10er-Schritte
  el.querySelectorAll('.sx').forEach(b=>b.onclick=()=>{ EE.click(); select([],null); });
  if(G.sel.length){ const ws=G.sel.slice(); el.querySelectorAll('.pic').forEach(b=>b.onclick=()=>{ EE.click(); const u=ws[+b.dataset.u]; if(u){ select([u],null); } }); el.querySelectorAll('.gpic').forEach(b=>b.onclick=()=>{ EE.click(); const us=ws.filter(u=>(u.kind==='worker'&&u.job?'worker.'+u.job:u.kind)===b.dataset.g); if(us.length && us.length<ws.length) select(us,null); }); }
}
/* V2.94: Baumenü mit 4 Reitern – auch ohne Auswahl über den Bauen-Knopf (Hammer) unten links */
const BTABS=[['wohnen','Wohnen','ui/bd_wohnen.png'],['wirt','Wirtschaft','ui/tab_eco.png'],['mil','Militär','ui/tab_mil.png'],['weg','Wege & Licht','ui/ic_fackel.png']];
const BTAB_OF={tc:'wohnen',house:'wohnen',store:'wohnen',shrine:'wohnen',lumber:'wirt',hunter:'wirt',fisher:'wirt',forester:'wirt',pen:'wirt',market:'wirt',mason:'wirt',quarry:'wirt',goldhut:'wirt',goldmine:'wirt',ironmine:'wirt',elder:'wirt',   /* V1.2: 4 Reiter; Wirtschaft blättert (6 je Seite) */barracks:'mil',tower:'mil',wall:'mil',road:'weg',torch:'weg'};
function tutTab(){ const S=(G.tut|0)<TUT.length && TUT[G.tut|0]; return S && S.hi ? BTAB_OF[S.hi] : null; }
function buildMenuBody(free){ let h=''; const tab=G.bTab||'wohnen', tt=tutTab();
  h += `<button class="pclose" data-a="bback" aria-label="Baumenü schließen">✕</button>`;
  h += `<div class="btabs">`+BTABS.map(([k,n,ic])=>`<button class="btab${k===tab?' on':''}${tt===k&&k!==tab?' tuthi':''}" data-a="btab-${k}"><img src="${ic}" alt="">${n}</button>`).join('')+(free?`<span class="bfree" title="Freie Bürger"><img src="ui/ic_bauer.png" alt="">${freeFarmers(0).length} frei</span>`:'')+`</div>`;
  h += `<!--BG-->`;   // V4.02: Baukarten als Raster, 6 pro Reihe
  const B={
    tc:()=>`<button class="ab" data-a="b-tc"><span class="ai"><img class="ic" src="ui/bm_tc.png" alt=""></span>Stadtzentrum<span class="ac">${costText(bcost(0,'tc'))}</span></button>`,
    house:()=>`<button class="ab" data-a="b-house"><span class="ai"><img class="ic" src="ui/bm_house.png" alt=""></span>Hütte<span class="ac">${costText(bcost(0,'house'))}</span></button>`,
    store:()=>`<button class="ab" data-a="b-store"><span class="ai"><img class="ic" src="ui/bm_store.png" alt=""></span>Lager<span class="ac">${costText(bcost(0,'store'))}</span></button>`,
    shrine:()=>`<button class="ab" data-a="b-shrine"><span class="ai"><img class="ic" src="ui/bm_shrine.png" alt=""></span>Heiligtum<span class="fx">${SPECIAL_INFO.shrine.short}</span><span class="ac">${costText(bcost(0,'shrine'))}</span></button>`,
    lumber:()=>`<button class="ab" data-a="b-lumber"><span class="ai"><img class="ic" src="ui/bm_lumber.png" alt=""></span>Holzfäller<span class="fx">${SPECIAL_INFO.lumber.short}</span><span class="ac">${costText(bcost(0,'lumber'))}</span></button>`,
    mason:()=>`<button class="ab" data-a="b-mason"><span class="ai"><img class="ic" src="ui/bm_mason.png" alt=""></span>Steinmetz<span class="fx">${SPECIAL_INFO.mason.short}</span><span class="ac">${costText(bcost(0,'mason'))}</span></button>`,
    quarry:()=>`<button class="ab" data-a="b-quarry"><span class="ai"><img class="ic" src="ui/bm_quarry.png" alt=""></span>Steinbruch<span class="fx">auf Steinfelsen · ${mineAmt('quarry')} Stein</span><span class="ac">${costText(bcost(0,'quarry'))}</span></button>`,
    hunter:()=>`<button class="ab" data-a="b-hunter"><span class="ai"><img class="ic" src="ui/bm_hunter.png" alt=""></span>Jägerhütte<span class="fx">${SPECIAL_INFO.hunter.short}</span><span class="ac">${costText(bcost(0,'hunter'))}</span></button>`,
    fisher:()=>`<button class="ab" data-a="b-fisher"><span class="ai"><img class="ic" src="ui/bm_fisher.png" alt=""></span>Fischerhütte<span class="fx">${SPECIAL_INFO.fisher.short}</span><span class="ac">${costText(bcost(0,'fisher'))}</span></button>`,
    forester:()=>`<button class="ab" data-a="b-forester"><span class="ai"><img class="ic" src="ui/bm_forester.png" alt=""></span>Försterhaus<span class="fx">${SPECIAL_INFO.forester.short}</span><span class="ac">${costText(bcost(0,'forester'))}</span></button>`,
    goldhut:()=>`<button class="ab" data-a="b-goldhut"><span class="ai"><img class="ic" src="ui/bm_goldhut.png" alt=""></span>Goldsucher<span class="fx">${SPECIAL_INFO.goldhut.short}</span><span class="ac">${costText(bcost(0,'goldhut'))}</span></button>`,
    goldmine:()=>`<button class="ab" data-a="b-goldmine"><span class="ai"><img class="ic" src="ui/bm_goldmine.png" alt=""></span>Goldmine<span class="fx">auf Golderz · ${mineAmt('goldmine')} Gold</span><span class="ac">${costText(bcost(0,'goldmine'))}</span></button>`,
    ironmine:()=>`<button class="ab" data-a="b-ironmine"><span class="ai"><img class="ic" src="ui/bm_ironmine.png" alt=""></span>Eisenmine<span class="fx">auf Eisenerz · ${mineAmt('ironmine')} Eisen</span><span class="ac">${costText(bcost(0,'ironmine'))}</span></button>`,
    pen:()=>`<button class="ab" data-a="b-pen"><span class="ai"><img class="ic" src="ui/bm_pen.png" alt=""></span>Viehgehege<span class="fx">${SPECIAL_INFO.pen.short}</span><span class="ac">${costText(bcost(0,'pen'))}</span></button>`,
    market:()=>`<button class="ab" data-a="b-market"><span class="ai"><img class="ic" src="ui/bm_market.png" alt=""></span>Marktplatz<span class="ac">${costText(bcost(0,'market'))}</span></button>`,
    elder:()=>`<button class="ab" data-a="b-elder"><span class="ai"><img class="ic" src="ui/bm_elder.png" alt=""></span>Forschungshütte<span class="ac">${costText(bcost(0,'elder'))}</span></button>`,
    barracks:()=>`<button class="ab" data-a="b-barracks"><span class="ai"><img class="ic" src="ui/bm_barracks.png" alt=""></span>Kriegerhütte<span class="ac">${costText(bcost(0,'barracks'))}</span></button>`,
    tower:()=>`<button class="ab" data-a="b-tower"><span class="ai"><img class="ic" src="ui/bm_tower.png" alt=""></span>Wachturm<span class="ac">${costText(bcost(0,'tower'))}</span></button>`,
    wall:()=>`<button class="ab" data-a="b-wall"><span class="ai"><img class="ic" src="ui/bm_wall.png" alt=""></span>Mauer<span class="ac">${costText(bcost(0,'wall'))}/Stück</span></button>`,
    road:()=>`<button class="ab" data-a="b-road"><span class="ai"><img class="ic" src="ui/bm_road.png" alt=""></span>Weg<span class="ac"><span class="c ok">${ICON.stone}1</span>/3 m</span></button>`,
    torch:()=>`<button class="ab" data-a="b-torch"><span class="ai"><img class="ic" src="ui/bm_torch.png" alt=""></span>Fackel<span class="fx">${SPECIAL_INFO.torch.short}</span><span class="ac">${costText(bcost(0,'torch'))}</span></button>`,
  };
  // V4.02: feste, sinnvolle Reihenfolge (Wichtigstes zuerst), Gesperrtes ans Ende
  /* V1.1: Reihenfolge wie im Spielverlauf – zuerst was man von Anfang an braucht (Holzfäller …), dann was die Forschung freischaltet, in Reihenfolge der Forschungen. Bleibt fest (nichts rutscht beim Freischalten). */
  const ORD=['house','store','tc', 'lumber','hunter','mason','quarry','elder', 'barracks','wall', 'road','torch',
    'forester', 'goldhut','goldmine','ironmine', 'fisher', 'shrine', 'market', 'tower', 'pen'];   // Steinaxt → Hartsteinhacke → Fallen → Höhlenmalerei → Stammesrat → Feuer hüten → Tierzähmung
  const ks=ORD.filter(k=>B[k] && BTAB_OF[k]===tab), ok=k=>isUnlocked(0,k) && !tutLocked(k);
  /* V2.13: Wirtschaft in Seiten zu 6 Karten (eine Reihe), ‹ › links und rechts; andere Reiter wie bisher */
  const list=ks.map(k=>B[k]());
  /* V1.2: höchstens 6 Karten je Seite – alle Fenster gleich groß; Wirtschaft blättert mit ‹ › oben rechts. Steht das Tutorial-Gebäude auf Seite 2, springt das Menü dorthin. */
  const ord=ks, PER=G.bmPer||6;
  /* V1.1: kein Blättern mehr – alle Karten untereinander, das Fenster scrollt nach unten (mit sichtbarem Balken rechts). Steht das Tutorial-Gebäude weiter unten, scrollt es dorthin. */
  if(G.bPageTab!==tab){ G.bPageTab=tab; G.bmTo=Math.floor(Math.max(0,ord.findIndex(k=>tutHi(k)))/PER); G.bmTop=null; }
  h += list.join('');
  h = h.replace(/<button class="ab" data-a="b-([a-z]+)">([\s\S]*?)<\/button>/g, (m,k)=> (isUnlocked(0,k) && !tutLocked(k)) ? (tutHi(k) ? m.replace('class="ab"','class="ab tuthi"') : m) : '<button class="ab lock" data-a="b-'+k+'">'+m.slice(m.indexOf('>')+1).replace(/<span class="fx">[^<]*<\/span>/,'').replace(/<span class="ac">[\s\S]*<\/button>$/, '<span class="ac lk"><img class="icl" src="ui/ic_gesperrt.png" alt="">'+(tutLocked(k)?tutLockTxt(k):lockWhy(k))+'</span></button>'));
  { const nb=nextBuildRec(); if(nb){ const n=BUILD_REC.indexOf(nb)+1; h=h.replace(new RegExp('<button class="ab( tuthi)?" data-a="b-'+nb+'">'), (m,t)=>'<button class="ab brec'+(t||'')+'" data-a="b-'+nb+'"><i class="bnum">'+'①②③④⑤⑥⑦⑧⑨⑩⑪'[n-1]+'</i>');
      h=h.replace('data-a="btab-'+BTAB_OF[nb]+'"', 'data-a="btab-'+BTAB_OF[nb]+'" data-rec="1"'); } }   // V1.01: nächstes sinnvolles Gebäude leuchtet
  h = h.replace(/(<span class="ai">(?:(?!<\/span>)[\s\S])*<\/span>)([^<]+)(<span)/g, '$1<span class="bnm">$2</span>$3');   /* V1.2: Name in eigenem Feld – wird verkleinert statt umgebrochen */
  { const i=h.indexOf('<!--BG-->');
    h=h.slice(0,i)+'<div class="bmwrap"><div class="bmscroll"><div class="bgrid bm1" style="grid-template-columns:repeat('+PER+',minmax(0,1fr))">'+h.slice(i+9)+'</div></div><div class="sbar"><button class="sbu" data-a="bsc-up" aria-label="nach oben">▲</button><div class="sbt"><b></b></div><button class="sbd" data-a="bsc-dn" aria-label="nach unten">▼</button></div></div>'; }
  return h; }

const UNIT_DE = {worker:'Bürger'};
/* ---------- Kleine Bilder (Icons) aus den echten 3D-Modellen ---------- */
const THUMB = {}; let thumbRT = null;
function renderThumb(obj, portrait){
  const S=512, r=G.renderer;   // hohe Auflösung (auch für PC)
  if(!thumbRT){ thumbRT=new T.WebGLRenderTarget(S,S,{samples:4}); thumbRT.texture.colorSpace=T.SRGBColorSpace; }
  const sc=new T.Scene(); sc.add(new T.HemisphereLight(0xfff6e8,0x5a4a38,1.7)); const d=new T.DirectionalLight(0xffffff,2.3); d.position.set(3,6,5); sc.add(d);
  if(obj.rig) poseRig(obj,'idle',0);
  sc.add(obj); obj.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(obj), c=box.getCenter(new T.Vector3()), sz=box.getSize(new T.Vector3());
  let rad; if(portrait){ c.y=box.max.y-sz.y*.24; rad=sz.y*.3; } else if(obj.rig){ const H=1.55*HUMAN; c.set(0,H*.52,0); rad=H*.62; } else rad=Math.max(sz.x,sz.y,sz.z)*.6;
  const cam=new T.PerspectiveCamera(30,1,.02,500);
  cam.position.set(c.x+rad*1.1, c.y+rad*(portrait||obj.rig?.35:1.05), c.z+rad*2.4); cam.lookAt(c);
  const old=r.getRenderTarget(), oc=r.getClearColor(new T.Color()), oa=r.getClearAlpha(), sh=r.shadowMap.enabled;
  r.shadowMap.enabled=false; r.setRenderTarget(thumbRT); r.setClearColor(0x000000,0); r.clear(); r.render(sc,cam);
  const px=new Uint8Array(S*S*4); r.readRenderTargetPixels(thumbRT,0,0,S,S,px);
  r.setRenderTarget(old); r.setClearColor(oc,oa); r.shadowMap.enabled=sh;
  const cv=document.createElement('canvas'); cv.width=cv.height=S; const x=cv.getContext('2d'), im=x.createImageData(S,S);
  for(let j=0;j<S;j++) im.data.set(px.subarray((S-1-j)*S*4,(S-j)*S*4), j*S*4);
  x.putImageData(im,0,0); sc.remove(obj); return cv.toDataURL();
}
function thumb(key, make, portrait){
  if(key in THUMB) return THUMB[key];
  try{ const o=make(); THUMB[key] = o ? renderThumb(o, portrait) : null; }catch(e){ console.warn('Icon', key, e); THUMB[key]=null; }
  return THUMB[key];
}
const img = src => `<img class="th" src="${src}" alt="">`;
// Gebäude-Icon aus dem echten Modell, sonst das alte Zeichen
function buildPic(kind, fallback){
  const col=COLORS[0];
  const src = thumb('b:'+kind, ()=> kind==='tc'?makeTC(col, G.players[0].civ, 0) : kind==='house'?makeHouse(col,0) : kind==='store'?makeStore(col,0) :
    kind==='barracks'?makeBarracks(col,0) : kind==='tower'?makeTower(col,0) : kind==='market'?makeMarket(col,0) : kind==='elder'?makeElder(col,0) : kind==='lumber'?makeLumber(col,0) : kind==='goldhut'?makeGoldhut(col,0) : kind==='forester'?makeForester(col,0) : kind==='mason'?makeMason(col,0) : kind==='hunter'?makeHunter(col,0) : kind==='fisher'?makeFisher(col,0) : kind==='pen'?makePen(col,0) : kind==='shrine'?makeShrine(col,0) : kind==='torch'?makeTorch() : kind==='wall'?makeWallPiece(col,false,2.4) : null);
  return src ? img(src) : fallback;
}
function unitPic(u){
  if(u.kind==='ox') return OX_SVG;
  if(u.kind==='kid') return `<img class="th" src="ui/ic_kind.png" alt="">`;
  if(u.kind==='shaman') return `<img class="th hero" src="ui/einheiten/glaube_${faithPic(u.owner)}.png" alt="">`;   // Glaubensfigur je Epoche und Glauben
  if(u.kind==='chief'||u.kind==='healer') return `<img class="th hero" src="ui/einheiten/${u.kind==='chief'?'fuehrer':'heiler'}_${String(((G&&G.era)|0)+1).padStart(2,'0')}.png" alt="">`;   // V1.01: gemalte Porträts je Epoche   // V2.61: gemaltes Kinder-Icon
  const ks = u.kind==='worker' ? (u.sex==='f'?'f':'m') : u.kind;
  if(UNIT[u.kind] && u.kind!=='kid' && G && G.renderer){
    const col=COLORS[u.owner];
    const src = thumb('u2:'+ks+':'+u.owner, ()=>{ if(u.kind==='worker'){ G.nextSex=ks; return makeWorker(col); } const g=makeSoldier(u.kind, col); if(u.kind==='bow' && g.weapon) setBowSlot(g,true); return g; }, false);   /* V3.23: Bogenschütze im Bild mit Bogen in der Hand (auf dem Rücken sah man ihn nicht) */
    if(src) return img(src);
  }
  return unitPicSVG(u);
}
function unitPicSVG(u){
  const col='#'+COLORS[u.owner].toString(16).padStart(6,'0'), f=u.sex==='f';
  return `<svg viewBox="0 0 24 28"><path d="M5 27q0-11 7-11t7 11z" fill="#8a5a2b"/><path d="M6 21l12-3v3l-12 3z" fill="${col}"/>`+
    (f?`<path d="M6.5 11q0-7 5.5-7t5.5 7v5h-2v-4h-7v4h-2z" fill="#3a2414"/>`:'')+
    `<circle cx="12" cy="10" r="4.6" fill="#e0b088"/><path d="M7.4 9q.5-5.5 4.6-5.5t4.6 5.5q-2-2.6-4.6-2.6t-4.6 2.6z" fill="#3a2414"/>`+
    `<circle cx="10.3" cy="10.3" r=".7" fill="#2a1a10"/><circle cx="13.7" cy="10.3" r=".7" fill="#2a1a10"/>`+
    (u.kind==='spear'?'<path d="M20 26L21 3" stroke="#7a5230" stroke-width="1.4"/><path d="M21 1l-1.6 3.4h3.2z" fill="#9aa3ad"/>':u.kind==='club'?'<path d="M19 26l2-12" stroke="#7a5230" stroke-width="1.8"/><path d="M18 11l5 1.5-1 3-5-1.5z" fill="#8a8f96"/>':u.kind==='bow'?'<path d="M3 6q-3 9 0 18" stroke="#7a5230" stroke-width="1.5" fill="none"/><path d="M3 6v18" stroke="#ddd" stroke-width=".5"/>':'')+`</svg><i style="width:${Math.round(20*(u.hp==null?1:u.hp/(u.maxHp||1)))}px"></i>`;
}
/* ============================================================
   VOLK: Familien, Kinder und Hütten
   Leute wohnen in Hütten (4 Plätze) oder im Stadtzentrum (5). Wo Platz ist und Nahrung da ist,
   kommen Babys zur Welt. Babys werden zu Kindern, Kinder zu Arbeitern – die müssen dann
   in eine eigene Hütte ziehen. Ohne Platz in einer Hütte arbeiten sie nicht.
   ============================================================ */
const BABY_T = 180, CHILD_T = 420, BIRTH_T = 600, BIRTH_FOOD = 70;   // V4.21: Geburt alle 10 Min., je Hütte nur ein Kind gleichzeitig   // V4.17: Kinder wachsen langsamer (10 Min. bis erwachsen, Geburt alle 3 Min.) – Bürger muss man auch ausbilden   // V3.16: Familien wachsen langsamer (vorher Geburt alle 35 s je Hütte)
const homeCap = b => (b && !b.dead && b.built>=1 && (b.kind==='house'||b.kind==='tc')) ? popOf(b) : 0;
function occupancy(){ const m=new Map(); for(const u of G.units) if(u.home && !u.dead) m.set(u.home,(m.get(u.home)||0)+1); return m; }
function findHome(u, occ, avoid){
  let best=null, bd=1e9;
  for(const b of G.builds){ if(b.owner!==u.owner || b===avoid) continue; const c=homeCap(b); if(!c || (occ.get(b)||0)>=c) continue;
    const d=Math.hypot(b.x-u.x,b.z-u.z); if(d<bd){ bd=d; best=b; } }
  return best;
}
function residentsTxt(b){
  let a=0,k=0,y=0; for(const u of G.units) if(u.home===b && !u.dead){ if(u.kind!=='kid') a++; else if(u.stage==='baby') y++; else k++; }
  return `Bewohner: ${a} Erwachsene${a===1?"r":""}`+(k?`, ${k} Kind${k>1?'er':''}`:'')+(y?`, ${y} Baby${y>1?'s':''}`:'')+` (${a+k+y}/${homeCap(b)})`;
}
function setStage(u, st){
  u.stage=st; const s = st==='baby' ? .42 : st==='child' ? .68 : 1;
  u.mesh.scale.setScalar(s); u.speed = st==='baby' ? 1.1*WALK_K : st==='child' ? 2.3*WALK_K : UNIT.worker.speed;
}
function bornAt(b){
  const p=G.players[b.owner]; p.res.food -= BIRTH_FOOD;
  const a=G.rand()*6.28, r=b.size*.5+1;
  G.nextSex = G.rand()<.5 ? 'm' : 'f';
  const u = spawnWorker(b.owner, b.x+Math.cos(a)*r, b.z+Math.sin(a)*r, 'kid');
  u.home=b; u.grow=0; setStage(u,'baby');
  if(b.owner===0){ EE.toast(u.sex==='f' ? '👶 '+u.name+' ist geboren – ein Mädchen!' : '👶 '+u.name+' ist geboren – ein Junge!'); EE.sfx('trained',.5); updateHUD(); }
}
/* ---------- ALTER: Bürger werden älter (1 Spielminute ≈ 0,85 Jahre). Ab ca. 50 Jahren „alt“ (langsamer),
   ab ca. 67 „Greis“: arbeitet nicht mehr, spielt mit den Kindern; mit 75–85 Jahren stirbt er friedlich. ---------- */
const AGE_OLD = 40*60, AGE_VOLD = 60*60, AGE_DIE = 70*60;
const ageYears = u => Math.floor(16 + (u.age||0)/60*.85);
function setAgeStage(u, st){
  u.ageSt=st; u.stoop = st==='greis' ? .5 : st==='alt' ? .22 : 0;
  u.speed = UNIT.worker.speed * (st==='greis' ? .6 : st==='alt' ? .82 : 1);
  if(st==='greis'){ if(['gather','build','hunt','drop'].includes(u.state)){ u.state='idle'; u.target=null; u.site=null; u.path=null; } u.auto=false; u.carry.amt=0; }
}
function updateAge(u,dt){
  u.age=(u.age||0)+dt;
  if(!u.ageSt && u.age>AGE_OLD){ setAgeStage(u,'alt'); }
  else if(u.ageSt==='alt' && u.age>AGE_VOLD){ setAgeStage(u,'greis'); if(u.owner===0) EE.toast('Ein Bürger ist jetzt zu alt zum Arbeiten – er kümmert sich um die Kinder'); }
  if(u.ageSt==='greis'){
    if(u.dieAt==null) u.dieAt = AGE_DIE + G.rand()*12*60;
    if(u.age>u.dieAt){ if(u.owner===0){ EE.toast('Ein alter Mensch ist mit '+ageYears(u)+' Jahren friedlich gestorben'); } killUnit(u,true); return true; }
    // spielt mit den Kindern: geht zu einem Kind in der Nähe, sonst ein paar Schritte ums Haus
    if(u.state==='idle' && !u.inside){ u.playT=(u.playT||0)-dt; if(u.playT<=0){ u.playT=5+G.rand()*7;
      const kids=G.units.filter(k=>k.kind==='kid' && k.owner===u.owner && !k.inside && Math.hypot(k.x-u.x,k.z-u.z)<35);
      if(kids.length){ const k=kids[(G.rand()*kids.length)|0], a=G.rand()*6.28; u.state='move'; u.goal={x:k.x+Math.cos(a)*1.2, z:k.z+Math.sin(a)*1.2, tries:30}; moveTo(u,u.goal.x,u.goal.z); }
      else idleLife(u); } }
  }
  return false;
}
function growUp(u){
  u.kind='worker'; u.age=0; u.hp=u.maxHp=UNIT.worker.hp; setStage(u,null); u.stage=null;
  const old=u.home; u.home=null; u.moveOut=true; u.oldHome=old;
  const nh = findHome(u, occupancy(), old);
  if(nh){ u.home=nh; cmdMove(u, nh.x+(G.rand()-.5)*3, nh.z+nh.size*.5+1.2); }
  if(u.owner===0){ EE.toast(nh ? 'Ein Kind ist erwachsen und zieht als Bürger in eine eigene Hütte' : 'Ein Kind ist erwachsen – es braucht eine eigene Hütte!'); drawPanelSoon(); }
}
function updateKid(u,dt){
  u.grow += dt;
  if(u.stage==='baby' && u.grow>=BABY_T) setStage(u,'child');
  if(u.grow>=BABY_T+CHILD_T){ growUp(u); return; }
  if(u.state!=='idle' && u.state!=='move') u.state='idle';
  u.wanderT=(u.wanderT||0)-dt;
  if(u.state==='idle' && u.wanderT<=0 && u.stage==='child' && G.rand()<.4){ const g=G.units.find(o=>o.ageSt==='greis' && o.owner===u.owner && !o.inside && Math.hypot(o.x-u.x,o.z-u.z)<25);
    if(g){ u.wanderT=4+G.rand()*5; const a=G.rand()*6.28; cmdMove(u, g.x+Math.cos(a)*1.3, g.z+Math.sin(a)*1.3); } }
  if(u.state==='idle' && u.wanderT<=0){ u.wanderT = 4+G.rand()*6; const h=u.home||G.players[u.owner].tc; if(h){ const a=G.rand()*6.28, r=h.size*.5+1.5+G.rand()*(u.stage==='baby'?1.5:5); cmdMove(u, h.x+Math.cos(a)*r, h.z+Math.sin(a)*r); } }
}
// Tempo im Stadtzentrum: Hütten im selben Gebiet (+5 % je Hütte, höchstens 6) und Helfer drinnen (+10 % je Helfer, höchstens 3)
const HELP_MAX = 3;
// V3.89: Restsekunden der laufenden Ausbildung (Spielzeit)
const isBoatK = k => k==='boat' || k==='tboat';   // V1.05: Fischerfloß / Handelsfloß
const qTime = k => isBoatK(k) ? BOAT.time : (k==='worker'||k.startsWith('j-')) ? WORKER_TIME : UNIT[k] ? UNIT[k].time : WORKER_TIME;
const qLeft = b => { const k=b.queue&&b.queue[0]; if(!k) return 0; return Math.max(0, Math.ceil((qTime(k)-(b.qT||0)) / (isBoatK(k)?1:trainMul(b)))); };
function trainMul(b){
  const ak = b.owner!==0 && G.players[b.owner] ? (aiD(G.players[b.owner]).train||1) : 1;   // V4.23: KI auf Mittel/Schwer bildet schneller aus
  if(b.kind!=='tc') return ak;
  const id=regionAt(b.x,b.z); let h=0; for(const o of G.builds) if(o.kind==='house' && o.owner===b.owner && o.built>=1 && regionAt(o.x,o.z)===id) h++;
  return (1 + .05*Math.min(6,h) + .1*helpers(b).length)*ak;
}
const helpers = b => G.units.filter(u=>u.inside===b && !u.dead);
function helperIn(b){
  if(helpers(b).length>=HELP_MAX){ EE.toast('Höchstens '+HELP_MAX+' Helfer'); return; }
  const w = G.units.filter(u=>u.owner===b.owner && u.kind==='worker' && !u.job && !u.train && !u.inside && !u.dead).sort((p,q)=>Math.hypot(p.x-b.x,p.z-b.z)-Math.hypot(q.x-b.x,q.z-b.z))[0];
  if(!w){ EE.toast('Kein Bürger frei'); return; }
  if(G.sel.includes(w)) G.sel=G.sel.filter(x=>x!==w);
  w.inside=b; w.state='idle'; w.path=null; w.site=null; w.target=null; w.ring.visible=false; if(w.bar) w.bar.visible=false;
}
// Älteste in das Forschungshaus: zuerst Greise (die sonst nur mit Kindern spielen), dann Bürger
function elderIn(b){
  if(elders(b).length>=ELDER_MAX){ EE.toast('Höchstens '+ELDER_MAX+' Älteste'); return; }
  const free=G.units.filter(u=>u.owner===b.owner && u.kind==='worker' && !u.inside && !u.dead), d=u=>Math.hypot(u.x-b.x,u.z-b.z);
  const w = free.filter(u=>u.ageSt==='greis').sort((p,q)=>d(p)-d(q))[0] || free.sort((p,q)=>d(p)-d(q))[0];
  if(!w){ EE.toast('Niemand frei'); return; }
  if(G.sel.includes(w)) G.sel=G.sel.filter(x=>x!==w);
  w.inside=b; w.state='idle'; w.path=null; w.site=null; w.target=null; w.ring.visible=false; if(w.bar) w.bar.visible=false;
  if(w.ageSt==='greis') EE.toast('Ein Greis gibt jetzt sein Wissen weiter');
}
const TOWER_MAX = 4;
const crew = b => G.units.filter(u=>u.inside===b && !u.dead);
function cmdGarrison(u,b){ u.state='garrison'; u.site=b; u.target=null; u.repath=0; moveTo(u,b.x,b.z); }
function enterTower(u,b){
  const c=crew(b); if(c.length>=TOWER_MAX){ if(u.owner===0) EE.toast('Der Wachturm ist voll'); u.state='idle'; u.site=null; return; }
  const used=new Set(c.map(o=>o.slot)); let sl=0; while(used.has(sl)) sl++;
  if(G.sel.includes(u)){ G.sel=G.sel.filter(x=>x!==u); u.ring.visible=false; drawPanelSoon(); }
  u.inside=b; u.slot=sl; u.state='idle'; u.path=null; u.site=null; u.target=null; u.cd=0; u.ring.visible=false;
  if(u.owner===0){ EE.sfx('place',.4); if(G.selB===b) drawPanelSoon(); }
}
function crewOut(b){ crew(b).forEach((u,i)=>{ u.inside=null; const a=i*1.57+.8; u.x=b.x+Math.cos(a)*(b.size*.5+1); u.z=b.z+Math.sin(a)*(b.size*.5+1); u.state='idle'; }); }
// Krieger oben auf dem Turm: stehen auf der Plattform, zielen und schießen (Bogen) oder werfen (Speer, Axt)
function updateTowerCrew(u,dt){
  const b=u.inside, m=u.mesh, U=UNIT[u.kind];
  if(b.dead){ u.inside=null; u.hp=Math.max(1,u.hp*.5); u.state='idle'; return; }
  const k=b.mesh, sx=(u.slot&1?1:-1)*(k.slotX||.55), sz=(u.slot&2?1:-1)*(k.slotZ||.55);
  u.x=b.x+sx; u.z=b.z+sz;
  m.position.set(u.x, k.position.y+(k.platY||4.9)*k.scale.y, u.z);
  const R = U.ranged ? 14 : 10;
  u.scanT=(u.scanT||0)-dt; if(u.scanT<=0){ u.scanT=.5; if(!alive(u.target) || Math.hypot(u.target.x-u.x,u.target.z-u.z)>R+(u.target.size?u.target.size*.5:0)) u.target=nearestFoe(u,R); }
  const t=u.target; u.working=false;
  if(b.built>=1 && alive(t)){ u.working=true; u.face=Math.atan2(t.x-u.x,t.z-u.z); u.cd-=dt;
    if(u.cd<=0){ u.cd=U.cd*(U.ranged?1:1.4); const dmg=(t.size?U.atk*Math.max(U.bld,.3):U.atk)*(U.ranged?1.3:.75)*(.85+G.rand()*.3); shootArrow(u,t,dmg,m.position.y+1.3); } }
  let df=u.face-m.rotation.y; df=Math.atan2(Math.sin(df),Math.cos(df)); m.rotation.y+=df*Math.min(1,dt*8);
  u.phase+=dt*(u.working?6:2);
  if(m.isRigged){ const shoot=u.working && U.ranged; if(m.bowK) setBowSlot(m, shoot); if(!G.farView && m.visible) poseRig(m, shoot?'shoot':u.working?'work':'idle', shoot?1-clamp(u.cd/U.cd,0,1):u.phase); }
  if(m.load) m.load.visible=false;
}
function helpersOut(b){ for(const u of helpers(b)){ u.inside=null; const a=G.rand()*6.28; u.x=b.x+Math.cos(a)*(b.size*.5+1); u.z=b.z+Math.sin(a)*(b.size*.5+1); autoJob(u); } }
function updatePopulation(dt){
  G.popT=(G.popT||0)-dt; if(G.popT>0) return; G.popT=1;
  const occ=occupancy();
  // ohne Zuhause: Hütte suchen
  let homeless=0;
  for(const u of G.units){ if(u.dead) continue;
    if(isSoldier(u)) continue;   // V3.25: Krieger wohnen in der Kriegerhütte, nicht in Wohnhütten
    if(u.home && (u.home.dead || !homeCap(u.home))) u.home=null;
    if(!u.home){ const h=findHome(u, occ, u.oldHome && !u.oldHome.dead ? u.oldHome : null); if(h){ u.home=h; occ.set(h,(occ.get(h)||0)+1); if(u.homeless){ u.homeless=false; if(u.kind==='worker' && u.state==='idle') autoJob(u); } } else { u.homeless=true; if(u.owner===0) homeless++; } }
    if(u.moveOut && u.state==='idle'){ u.moveOut=false; if(u.home) autoJob(u); }
  }
  if(homeless){ G.hlT=(G.hlT||0)-1; if(G.hlT<=0){ G.hlT=25; EE.toast(homeless+(homeless>1?' Leute haben':' Person hat')+' keine Hütte und '+(homeless>1?'arbeiten':'arbeitet')+' nicht – baue Hütten!'); } }
  // Neue leere Hütte: ein Paar aus einem vollen Haus zieht ein
  for(const h of G.builds){
    if(h.kind!=='house' || !homeCap(h) || (occ.get(h)||0)>0) continue;
    const adult=(u,b,sx)=>u.home===b && u.sex===sx && u.kind==='worker' && !u.dead;   // V3.25: nur lebende Bürger (Krieger/Tote ließen das Spiel einfrieren)
    const src=G.builds.find(b=>b.owner===h.owner && b!==h && (occ.get(b)||0)>=3 && G.units.some(u=>adult(u,b,'m')) && G.units.some(u=>adult(u,b,'f')));
    if(!src) continue;
    const pair=[G.units.find(u=>adult(u,src,'m')), G.units.find(u=>adult(u,src,'f'))];
    if(!pair[0] || !pair[1]) continue;
    for(const u of pair){ u.home=h; }
    occ.set(src,(occ.get(src)||0)-2); occ.set(h,2);
    if(h.owner===0) EE.toast('Ein Paar ist in die neue Hütte gezogen');
  }
  // Geburten
  for(const b of G.builds){
    const c=homeCap(b); if(!c) continue;
    b.birthT = (b.birthT==null ? BIRTH_T*(.5+G.rand()) : b.birthT) - birthK(b.owner);
    if(b.birthT>0) continue; b.birthT = BIRTH_T*(.8+G.rand()*.4);
    const p=G.players[b.owner]; if((occ.get(b)||0)>=c || p.res.food<BIRTH_FOOD+20 || p.pop>=p.popCap || worldFull()){ if(b.owner===0 && worldFull() && G.t>(G.wfT||0)){ G.wfT=G.t+120; EE.toast('🌍 Die Welt ist voll ('+worldMax()+' Menschen) – mehr Leute nur, wenn du Land eroberst'); } continue; }
    let m=0,f=0, here=0; for(const u of G.units) if(u.owner===b.owner && u.kind!=='kid' && !u.dead){ if(u.sex==='f') f++; else m++; if(u.home===b) here++; }
    if(!m || !f || !here) continue;
    if(G.units.some(u=>u.home===b && u.kind==='kid' && !u.dead)) continue;   // V4.20: erst wenn das Kind erwachsen ist, kommt das nächste
    bornAt(b); occ.set(b,(occ.get(b)||0)+1);
  }
}
/* ============================================================
   KRIEGER & KAMPF (Steinzeit): Krieger sind Höhlenmenschen mit Waffen
   ============================================================ */
const UNIT = {
  worker:{name:'Bürger', hp:40, atk:2, range:.9, cd:1.3, speed:3.1, bld:.2},
  club:  {name:'Axtkrieger', hp:95, atk:9, range:1.1, cd:1.15, speed:3.0, bld:.6, cost:{food:50,wood:20,gold:10}, time:10, weapon:'w_axe', wlen:.5},
  spear: {name:'Speerträger', hp:85, atk:7, range:1.7, cd:1.0, speed:3.2, bld:.4, cost:{food:45,wood:30,gold:15}, time:10, weapon:'w_spear', wlen:1.35},
  bow:   {name:'Bogenschütze', hp:55, atk:6, range:25, cd:1.7, speed:3.0, bld:.25, cost:{food:40,wood:45,gold:20}, time:10, weapon:'w_bow', wlen:1.0, ranged:true},
};
UNIT_DE.club='Axtkrieger'; UNIT_DE.spear='Speerträger'; UNIT_DE.bow='Bogenschützen';
// V1.01: Anführer und Heiler – Name wechselt mit der Epoche
const LEADER_N=['Kriegshäuptling','Feldherr','Heerführer','Feldmarschall','General','General','General','General','Kommandeur','Kommandant'];
const HEAL_N=['Kräuterheiler','Arzt','Wundarzt','Feldscher','Sanitäter','Sanitäter','Sanitäter','Sanitäter','Notfallsanitäter','Medibot'];
/* V1.1x: Glaube je Land (heutiger Hauptglaube). Steinzeit: Schamane, Antike: Tempelpriester (für alle gleich), ab Mittelalter je Glauben */
const REL_M=new Set(['Afghanistan','Albanien','Algerien','Aserbaidschan','Bahrain','Bangladesch','Bosnien und Herzegowina','Brunei','Burkina Faso','Dschibuti','Gambia','Guinea','Guinea-Bissau','Indonesien','Iran','Irak','Jemen','Jordanien','Kasachstan','Katar','Kirgisistan','Komoren','Kuwait','Libanon','Libyen','Malaysia','Malediven','Mali','Marokko','Mauretanien','Niger','Nigeria','Oman','Pakistan','Palästina','Saudi-Arabien','Senegal','Sierra Leone','Somalia','Sudan','Syrien','Tadschikistan','Tschad','Tunesien','Türkei','Turkmenistan','Usbekistan','Vereinigte Arabische Emirate','Ägypten']);
const REL_B=new Set(['Bhutan','Kambodscha','Laos','Myanmar','Sri Lanka','Thailand','Mongolei','Japan','China','Vietnam','Nordkorea','Südkorea','Singapur']);
const REL_H=new Set(['Indien','Nepal','Mauritius']);
const faithOf = o => { const c=G&&G.players&&G.players[o]?G.players[o].civ[0]:''; return c==='Israel'?'j' : REL_M.has(c)?'m' : REL_B.has(c)?'b' : REL_H.has(c)?'h' : 'c'; };
const FAITH = { m:['Imam','imam'], c:['Priester','priester'], j:['Rabbiner','rabbiner'], b:['Mönch','moench'], h:['Guru','guru'] };
const faithName = o => { const e=(G&&G.era)|0; return e===0?'Schamane':e===1?'Tempelpriester':FAITH[faithOf(o)][0]; };
const faithPic = o => { const e=(G&&G.era)|0, r=faithOf(o); if(e===0) return 'schamane'; if(e===1) return 'tempelpriester'; const k=FAITH[r][1]; return e>=4 && (r==='m'||r==='c'||r==='j') ? k+'_modern' : k; };
UNIT.chief = {hp:240, atk:12, range:1.2, cd:1.1, speed:3.0, bld:.6, cost:{food:120,wood:60,gold:60,metal:40},   /* V1.2: Eisen für Kupferbeil und Ausrüstung */ time:25, weapon:'w_axe', wlen:.55, hero:true};
UNIT.shaman= {hp:60, atk:0, range:.9, cd:2, speed:3.0, bld:0, cost:{food:90,wood:30,gold:30}, time:18, weapon:'staff', wlen:1.1, faith:true};   // Glaubensfigur: kämpft nicht, heilt nicht – Bekehren und Segen
UNIT.healer= {hp:60, atk:0, range:.9, cd:2, speed:3.0, bld:0, cost:{food:70,wood:20,gold:20}, time:16, healer:true};   // Heiler aus der Kriegerhütte: heilt nur
Object.defineProperty(UNIT.chief,'name',{get:()=>LEADER_N[(G&&G.era)|0]}); Object.defineProperty(UNIT.shaman,'name',{get:()=>faithName(0)}); Object.defineProperty(UNIT.healer,'name',{get:()=>HEAL_N[(G&&G.era)|0]});
UNIT_DE.chief='Anführer'; UNIT_DE.shaman='Glaubensfiguren'; UNIT_DE.healer='Heiler';
const isSoldier = u => u.kind!=='worker' && u.kind!=='kid' && u.kind!=='ox' && u.kind!=='shaman' && u.kind!=='healer';
UNIT.ox = {name:'Ochse', hp:140, atk:0, range:.9, cd:2, speed:2.3, bld:0, cost:{food:80}, time:10}; UNIT_DE.ox='Ochsen';
const oxCap = () => 250;   // V2.3: Ochse trägt fest 250
UNIT.kid = {name:'Kind', hp:25, atk:0, range:.6, cd:2, speed:2.3, bld:0}; UNIT_DE.kid='Kinder';
// V2.86: alle Menschen und Ochsen 30 % langsamer (wirkte zu hektisch); Schrittfolge passt sich an
const WALK_K=.72; for(const k in UNIT) UNIT[k].speed*=WALK_K; UNIT.ox.speed=1.6;   /* V1.2: Menschen 10 % langsamer (Bürger 2,23), Ochse bleibt 1,6 */   // gilt auch für Anführer und Heiler
function attachWeapon(g, kind){
  const U=UNIT[kind], m=MODELS[U.weapon]; if(!m || !g.rig) return;
  const sk=g.children[0], s=sk.scale.x, bb=m.geo.boundingBox, L=bb.max.y-bb.min.y;
  const w=new T.Mesh(m.geo, m.mat); w.castShadow=true;
  const k=U.wlen/L/s; w.scale.setScalar(k);
  if(kind==='bow'){ g.bowK=k; g.bowL=L; g.bowS=s; g.weapon=w; setBowSlot(g,false); if(g.club) g.club.visible=false; return; }
  else { const grip = kind==='spear' ? .35 : .12; w.rotation.set(kind==='spear'?.15:1.25,0,0);
    // Griffpunkt der Waffe genau in die Hand legen (Verschiebung in gedrehter Richtung)
    w.position.copy(new T.Vector3(0,bb.min.y+L*grip,0).applyEuler(w.rotation).multiplyScalar(-k)).add(g.palmR); g.rig.handR.add(w); }
  g.weapon=w;
  if(g.club) g.club.visible=false;
}
// Bogen: auf dem Rücken getragen, nur beim Schießen senkrecht in der linken Hand
const BOW_T = {back:{p:[0,.95,-.2], r:[0,0,.55]}, hand:{r:[Math.PI/2,Math.PI/2,0]}};
function setBowSlot(g, inHand){
  const w=g.weapon; if(!w || g.bowInHand===inHand) return; g.bowInHand=inHand;
  if(w.parent) w.parent.remove(w);
  const bb=w.geometry.boundingBox, mid=new T.Vector3(0,(bb.min.y+bb.max.y)/2,0);
  if(inHand){ w.scale.setScalar(g.bowK); w.rotation.set(...BOW_T.hand.r); w.position.copy(mid.applyEuler(w.rotation).multiplyScalar(-g.bowK)).add(g.palmL); g.rig.handL.add(w); }
  else { const ws=g.bowK*g.bowS; w.scale.setScalar(ws); w.rotation.set(...BOW_T.back.r); w.position.set(...BOW_T.back.p).add(mid.applyEuler(w.rotation).multiplyScalar(-ws)); g.add(w); }
}
function makeSoldier(kind, color){
  const own = (kind==='chief'||kind==='shaman'||kind==='healer') && MODELS[kind];   // V1.02: eigene Modelle für Anführer und Heiler (Skelett automatisch)
  const key = own ? kind : MODELS.warrior ? 'warrior' : (Math.random()<.5?'cavem':'cavef');
  const g = makeRigged(key, (kind==='chief'?1.55:1.45)*HUMAN, color); if(!g) return makeWorker(color);   // V2.95: Krieger genauso groß wie Bürger
  g.rig.hips.userData.y0 = g.rig.hips.position.y; g.userData.key=key;
  if(own && g.club) g.club.visible=false;
  if(!own) attachWeapon(g, kind);
  return g;
}
// Lebensbalken über der Figur
const BAR_GEO = new T.PlaneGeometry(1,1);
function makeBar(){
  const g=new T.Group();
  const bg=new T.Sprite(new T.SpriteMaterial({color:0x220000, depthTest:false})); bg.scale.set(.9,.11,1);
  const fg=new T.Sprite(new T.SpriteMaterial({color:0x5fe36a, depthTest:false})); fg.scale.set(.86,.07,1); fg.center.set(0,.5); fg.position.x=-.43;
  bg.renderOrder=8; fg.renderOrder=9; g.add(bg); g.add(fg); g.fg=fg; g.visible=false; return g;
}
function updateBar(u){
  if(!u.bar){ u.bar=makeBar(); G.scene.add(u.bar); }
  const f=clamp(u.hp/u.maxHp,0,1), show=!G.farView && (u.ring.visible || f<.999);
  u.bar.visible=show; if(!show) return;
  u.bar.position.set(u.x, u.mesh.position.y+2.05*HUMAN+.1, u.z); u.bar.quaternion.copy(G.cam.quaternion); u.bar.fg.scale.x=.86*f;
  u.bar.fg.material.color.setHex(f>.5?0x5fe36a:f>.25?0xf2c230:0xe23b3b);
}
const alive = t => t && t.hp>0 && !t.dead;
// V3.97: wie viele meiner Leute greifen dieses Ziel an?
const myAttackers = t => G.units.reduce((a,u)=>a+(u.owner===0 && !u.dead && u.target===t && u.state==='attack' ? 1 : 0),0);
const atkTxt = t => { const n=myAttackers(t); return n ? `<small class="atkl">⚔️ Wird angegriffen – von ${n} deiner Leute</small>` : ''; };
function cmdAttack(u,t){ if(u.kind==='ox') return; u.state='attack'; u.target=t; u.site=null; u.path=null; u.repath=0; }
// „Gegner suchen“: nächster Feind in der Nähe, sonst der nächste Feind auf der ganzen Karte
function seekFoe(u){ return nearestFoe(u,80) || nearestFoe(u,1e9); }
/* V1.1 Leistung: Raster mit 16-m-Feldern für Einheiten (jedes Bild) und Gebäude (bei Änderung) – die Suche im Umkreis prüft nur die nahen Felder statt aller Einheiten und Gebäude. Ergebnis gleich. */
const GC=16, gKey=(cx,cz)=>(cx+4096)*8192+(cz+4096);
function gridNear(M, x, z, R, fn){ const x0=Math.floor((x-R)/GC), x1=Math.floor((x+R)/GC), z0=Math.floor((z-R)/GC), z1=Math.floor((z+R)/GC);
  for(let cx=x0;cx<=x1;cx++) for(let cz=z0;cz<=z1;cz++){ const L=M.get(gKey(cx,cz)); if(L) for(let i=0;i<L.length;i++) fn(L[i]); } }
function bGridGet(){ const n=G.builds.length; if(!G.bG16 || G.bG16N!==n || G.t-(G.bG16T||0)>2){ const M=new Map(); let mx=0; for(const b of G.builds){ if(b.dead) continue; const k=gKey(Math.floor(b.x/GC),Math.floor(b.z/GC)); const L=M.get(k); if(L) L.push(b); else M.set(k,[b]); if(b.size>mx) mx=b.size; } G.bG16=M; G.bG16N=n; G.bG16T=G.t; G.bG16Max=mx; } return G.bG16; }
function nearestFoe(u, R){
  let best=null, bd=R;
  if(R<=64 && G.uG16){ gridNear(G.uG16, u.x, u.z, R, o=>{ if(!alive(o) || o.inside || !hostile(u.owner,o.owner)) return; const d=Math.hypot(o.x-u.x,o.z-u.z); if(d<bd){ bd=d; best=o; } }); }
  else for(const o of G.units){ if(!alive(o) || o.inside || !hostile(u.owner,o.owner)) continue; const d=Math.hypot(o.x-u.x,o.z-u.z); if(d<bd){ bd=d; best=o; } }
  if(best) return best;
  if(R<200) for(const a of G.deer){ if(a.dead || a.hp==null || !(a.pred || a.angry)) continue; const d=Math.hypot(a.x-u.x,a.z-u.z); if(d<bd){ bd=d; best=a; } }   // Raubtiere / wütende Elefanten
  if(best) return best;
  if(R<=64){ const M=bGridGet(); gridNear(M, u.x, u.z, R+G.bG16Max*.5, b=>{ if(!alive(b) || b.kind==='road' || !hostile(u.owner,b.owner)) return; const d=Math.hypot(b.x-u.x,b.z-u.z)-b.size*.5; if(d<bd){ bd=d; best=b; } }); }
  else for(const b of G.builds){ if(!alive(b) || b.kind==='road' || !hostile(u.owner,b.owner)) continue; const d=Math.hypot(b.x-u.x,b.z-u.z)-b.size*.5; if(d<bd){ bd=d; best=b; } }
  return best;
}
const arrows=[];
function shootArrow(u,t,dmg,yStart){
  const m=new T.Mesh(new T.CylinderGeometry(.015,.015,.7,4), mat(0x5a3818)); m.rotation.x=Math.PI/2;
  const g=new T.Group(); g.add(m); const y0=yStart!=null?yStart:getH(u.x,u.z)+1.3; g.position.set(u.x,y0,u.z); G.scene.add(g);
  arrows.push({g, x0:u.x, z0:u.z, y0, t, dmg, k:0, src:u, len:Math.max(1,Math.hypot(t.x-u.x,t.z-u.z))});
}
function updateArrows(dt){
  for(let i=arrows.length-1;i>=0;i--){ const a=arrows[i]; a.k += dt*22/a.len;
    const tx=a.t.x, tz=a.t.z, ty=a.t.boat?WATER_Y+.6:getH(tx,tz)+(a.t.size?1.2:1.0), k=Math.min(1,a.k);
    a.g.position.set(lerp(a.x0,tx,k), lerp(a.y0,ty,k)+Math.sin(k*Math.PI)*a.len*.12, lerp(a.z0,tz,k));
    a.g.lookAt(tx, ty, tz);
    if(a.k>=1){ G.scene.remove(a.g); arrows.splice(i,1); if(alive(a.t)) damage(a.t, a.dmg, a.src); }
  }
}
/* V3.14: Fernkämpfer auf der Höhe schießen weiter (bis +3) */
function hiR(u,t){ if(!UNIT[u.kind]||!UNIT[u.kind].ranged||t.x==null) return 0; return clamp((getH(u.x,u.z)-getH(t.x,t.z)-1.5)*.15,0,3); }
function damage(t, dmg, src){
  if(t.boat){ boatHit(t, dmg, src); return; }
  if(t.deer){ animalHit(t, dmg, src); return; }
  if(t.inside && t.inside.kind==='tower' && alive(t.inside)){ t=t.inside; dmg*=.35; }
  if(src && src.x!=null && t.x!=null){ const dh=getH(src.x,src.z)-getH(t.x,t.z); if(dh>2) dmg*=1+Math.min(.3,(dh-2)*.025); else if(dh<-2) dmg*=Math.max(.8,1+(dh+2)*.015); }   /* V3.14: Höhenvorteil wie EE2 – von oben mehr Schaden, bergauf weniger */
  if(t.owner===0 || (src && src.owner===0)) G.fightT=G.t;   // Kampf mit uns: Kriegsmusik
  if(src && src.owner!=null && t.owner!=null && src.owner!==t.owner && G.players[t.owner]) G.players[t.owner].lastFoe=src.owner;
  if(!t.size) bloodFx(t.x,t.z,5+(G.rand()*4|0), G.rand()<.35?.35:0);
  if(src && G.reg && friendlyLand(src.owner, src.x, src.z)) dmg *= 1.15; // Heimvorteil wie in EE2
  if(t.blessT>G.t && !t.size && t.hp-dmg<1) dmg=Math.max(0,t.hp-1);   // Segen der Glaubensfigur: 15 s lang stirbt niemand
  t.hp -= dmg;
  if(t.owner===0) G.alarmAt={x:t.x,z:t.z,t:G.t};
  if(G.reg && t.x!=null){ const rid=regionAt(t.x,t.z); if(rid>=0){ if(t.owner===0) (G.alarmR||(G.alarmR={}))[rid]=G.t; else if(src && src.owner===0) (G.atkR||(G.atkR={}))[rid]=G.t; } }   // V3.97: Gebiete mit Kämpfen merken (für Karte)
  if(t.size){ if(t.owner===0 && !G.alarmT){ G.alarmT=8; EE.toast('⚠️ '+BUILD[t.kind].name+' wird angegriffen!'); EE.sfx('error',.6); } if(t.hp<=0) destroyBuilding(t); return; }
  if(t.owner===0 && !G.alarmT){ G.alarmT=8; EE.toast('Deine Leute werden angegriffen!'); EE.vib(40); }
  if(t.hp<=0){ if(t.trip && src && src.owner!=null) t.robBy=src.owner; killUnit(t); return; }   // V1.0: wer einen Träger tötet, raubt seine Ware
  if(isSoldier(t) && (t.state==='idle' || t.state==='move' && t.owner!==0) && src && alive(src)) cmdAttack(t, src);
}
// Blut: Spritzer bei Treffern und eine Lache am Boden, die langsam verblasst
const BLOOD = {parts:[], pools:[]};
function bloodFx(x,z,n,pool){
  if(!G || G.farView) return;
  if(!BLOOD.geo){ BLOOD.geo=new T.IcosahedronGeometry(.05,0); BLOOD.mat=new T.MeshBasicMaterial({color:0x8a0b0b}); BLOOD.pgeo=new T.CircleGeometry(.5,10); BLOOD.pgeo.rotateX(-Math.PI/2); }
  const y=getH(x,z);
  for(let i=0;i<n && BLOOD.parts.length<80;i++){ const m=new T.Mesh(BLOOD.geo,BLOOD.mat); m.position.set(x,y+.9+G.rand()*.3,z); const s=.6+G.rand()*.9; m.scale.setScalar(s); G.scene.add(m);
    const a=G.rand()*6.28, v=.8+G.rand()*1.6; BLOOD.parts.push({m, vx:Math.cos(a)*v, vz:Math.sin(a)*v, vy:1+G.rand()*1.8}); }
  if(pool && BLOOD.pools.length<40){ const mat=new T.MeshBasicMaterial({color:0x5e0606, transparent:true, opacity:.85, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2});
    const m=new T.Mesh(BLOOD.pgeo, mat); const s=pool*(.7+G.rand()*.5); m.scale.set(s,1,s*(.7+G.rand()*.5)); m.rotation.y=G.rand()*6.28; m.position.set(x+(G.rand()-.5)*.3,y+.03,z+(G.rand()-.5)*.3); G.scene.add(m); BLOOD.pools.push({m,t:0}); }
}
// Schwimm-Skelett automatisch: Knochenkette entlang des Körpers (Kopf → Schwanz), Gewichte nach Lage,
// Bewegung als laufende Welle (Fisch: seitlich, Delfin: auf und ab)
const SWIM_RIG = {};
function makeSwimmer(key, len, vertical){
  const md=MODELS[key]; if(!md) return null;
  let R=SWIM_RIG[key];
  if(!R){
    const geo=md.geo.clone(), bb=geo.boundingBox||(geo.computeBoundingBox(),geo.boundingBox), pos=geo.attributes.position, NB=5;
    const z0=bb.min.z, z1=bb.max.z, cy=(bb.min.y+bb.max.y)/2, si=[], sw=[];
    for(let v=0;v<pos.count;v++){ const f=clamp((z1-pos.getZ(v))/(z1-z0),0,.9999)*(NB-1), a=Math.floor(f), w=f-a;
      si.push(a, Math.min(a+1,NB-1), 0, 0); sw.push(1-w, w, 0, 0); }
    geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(si,4)); geo.setAttribute('skinWeight', new T.Float32BufferAttribute(sw,4));
    R=SWIM_RIG[key]={geo, NB, z0, z1, cy};
  }
  const bones=[]; for(let i=0;i<R.NB;i++){ const b=new T.Bone(); if(i===0) b.position.set(0,R.cy,R.z1); else { b.position.set(0,0,-(R.z1-R.z0)/(R.NB-1)); bones[i-1].add(b); } bones.push(b); }
  const sk=new T.SkinnedMesh(R.geo, md.mat); sk.add(bones[0]); sk.bind(new T.Skeleton(bones)); sk.frustumCulled=false;
  const s=len/(R.z1-R.z0); sk.scale.setScalar(s);
  const g=new T.Group(); g.add(sk); g.userData.swim={bones, vertical, ph:Math.random()*6.28}; return g;
}
function swimPose(g, dt, speed){
  const S=g.userData.swim; if(!S) return; S.ph+=dt*speed;
  for(let i=1;i<S.bones.length;i++){ const a=Math.sin(S.ph - i*.9)*.12*i; if(S.vertical) S.bones[i].rotation.x=a; else S.bones[i].rotation.y=a; }
}
// Delfine: kleine Gruppen springen im warmen und gemäßigten Meer in Kameranähe aus dem Wasser
/* ---------- Haustiere im Dorf: Hunde (und in warmen Gegenden Katzen) laufen herum und spielen mit den Kindern ---------- */
const PETS = [];
function spawnPets(){
  PETS.length=0;
  G.players.forEach((p,i)=>{ const b=G.bases[i]; if(!b) return; const lat=toLat(b.z), n=1+(G.rand()*2|0);
    for(let k=0;k<n;k++){ const kind=['dog1','dog2','dog3'][(G.rand()*3)|0]; addPet(kind, b.x+(G.rand()-.5)*10, b.z+(G.rand()-.5)*10, i); }
    if(Math.abs(lat)<45 && G.rand()<.7) addPet('cat', b.x+(G.rand()-.5)*8, b.z+(G.rand()-.5)*8, i); });
}
function addPet(kind,x,z,owner){
  if(!MODELS[kind]) return; const m=makeDeer(kind); if(!m) return; m.position.set(x,getH(x,z),z); G.scene.add(m);
  PETS.push({kind, owner, x, z, tx:x, tz:z, wait:G.rand()*3, phase:G.rand()*6, mesh:m, speed:kind==='cat'?1.6:2.6});
}
function updatePets(dt){
  for(const d of PETS){ const m=d.mesh, home=G.players[d.owner] && G.players[d.owner].tc; if(!home){ m.visible=false; continue; }
    d.wait-=dt; let moving=false;
    if(d.wait<=0){ const dx=d.tx-d.x, dz=d.tz-d.z, dist=Math.hypot(dx,dz);
      if(dist<.3){ d.wait=1.5+G.rand()*(d.kind==='cat'?8:4);
        // Hunde laufen gern zu Kindern, Alten oder Bürgern in der Nähe, sonst ums Dorf
        const pals=G.units.filter(u=>u.owner===d.owner && !u.inside && (u.kind==='kid'||u.ageSt==='greis'||d.kind!=='cat') && Math.hypot(u.x-home.x,u.z-home.z)<30);
        const f = d.kind!=='cat' && pals.length && G.rand()<.6 ? pals[(G.rand()*pals.length)|0] : null, a=G.rand()*6.28;
        if(f){ d.tx=f.x+Math.cos(a)*1.2; d.tz=f.z+Math.sin(a)*1.2; } else { const r=home.size*.5+2+G.rand()*9; d.tx=home.x+Math.cos(a)*r; d.tz=home.z+Math.sin(a)*r; } }
      else { const sp=d.speed*dt*(dist>8?1.6:1); d.x+=dx/dist*Math.min(sp,dist); d.z+=dz/dist*Math.min(sp,dist); m.rotation.y=Math.atan2(dx,dz); moving=true; } }
    d.phase+=dt*(moving?11:1); m.position.set(d.x,getH(d.x,d.z),d.z);
    if(m.quad && m.visible && !G.farView) poseAnimal(m, moving?'move':'idle', d.phase); }
}
/* ---------- Haie: schwimmen dicht unter der Oberfläche in warmen und gemäßigten Meeren (Rückenflosse sichtbar) ---------- */
const SHARKS = {list:[], t:4};
function updateSharks(dt){
  if((!MODELS.shark1 && !MODELS.shark2) || G.farView){ for(const d of SHARKS.list) G.scene.remove(d.m); SHARKS.list.length=0; return; }
  SHARKS.t-=dt;
  if(SHARKS.t<=0 && SHARKS.list.length<2){ SHARKS.t=10+G.rand()*20; const c=G.camS;
    if(Math.abs(toLat(c.z))<45) for(let k=0;k<12;k++){ const a=G.rand()*6.28, r=c.dist*(.3+G.rand()*.6), x=c.x+Math.cos(a)*r, z=c.z+Math.sin(a)*r;
      if(getH(x,z) > WATER_Y-2.2) continue;
      const key = MODELS.shark2 && (Math.abs(toLat(z))>20 || !MODELS.shark1) ? 'shark2' : 'shark1';
      const o=makeSwimmer(key, key==='shark2'?4.2:2.8, false); if(!o) break; G.scene.add(o);
      SHARKS.list.push({m:o, x, z, hd:G.rand()*6.28, life:40+G.rand()*40, sp:1.4+G.rand()*.8}); break; } }
  for(let i=SHARKS.list.length-1;i>=0;i--){ const d=SHARKS.list[i], o=d.m; d.life-=dt;
    d.hd+=Math.sin(G.t*.3+i)*dt*.25; const nx=d.x+Math.sin(d.hd)*d.sp*dt, nz=d.z+Math.cos(d.hd)*d.sp*dt;
    if(getH(nx,nz) > WATER_Y-1.6) d.hd+=dt*2.5; else { d.x=nx; d.z=nz; }
    o.position.set(d.x, WATER_Y-.42, d.z); o.rotation.set(0,d.hd,0); swimPose(o, dt, 3);
    if(d.life<=0 || Math.hypot(d.x-G.camS.x,d.z-G.camS.z)>G.camS.dist*2.5){ G.scene.remove(o); SHARKS.list.splice(i,1); } }
}
const DOLPH = {list:[], t:6};
function splashFx(x,z,n){
  if(!DEBRIS.wmat){ const c=document.createElement('canvas'); c.width=c.height=64; const x2=c.getContext('2d'), gr=x2.createRadialGradient(32,32,2,32,32,31); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.6,'rgba(255,255,255,.4)'); gr.addColorStop(1,'rgba(255,255,255,0)'); x2.fillStyle=gr; x2.fillRect(0,0,64,64); DEBRIS.wmat=new T.SpriteMaterial({map:new T.CanvasTexture(c), transparent:true, opacity:.8, depthWrite:false}); }
  for(let i=0;i<n;i++){ const s=new T.Sprite(DEBRIS.wmat.clone()); const a=G.rand()*6.28, r=G.rand()*.4; s.position.set(x+Math.cos(a)*r, WATER_Y+.15, z+Math.sin(a)*r); s.scale.setScalar(.5); G.scene.add(s); DEBRIS.dust.push({s,t:1.8,vx:Math.cos(a)*1.2,vz:Math.sin(a)*1.2}); }
}
function updateDolphins(dt){
  if(!MODELS.dolphin || G.farView){ for(const d of DOLPH.list) G.scene.remove(d.m); DOLPH.list.length=0; return; }
  DOLPH.t-=dt;
  if(DOLPH.t<=0 && DOLPH.list.length===0){
    DOLPH.t = 12+G.rand()*18;
    const c=G.camS, lat=toLat(c.z);
    if(Math.abs(lat)<48) for(let k=0;k<14;k++){
      const a=G.rand()*6.28, r=c.dist*(.3+G.rand()*.6), x=c.x+Math.cos(a)*r, z=c.z+Math.sin(a)*r;
      if(getH(x,z) > WATER_Y-2.6 || getH(x+6,z) > WATER_Y-2 || getH(x,z+6) > WATER_Y-2) continue;
      const hd=G.rand()*6.28, n=2+(G.rand()*3|0);
      for(let i=0;i<n;i++){ const o=makeSwimmer('dolphin', 2.2, true); if(!o) break; o.visible=false; G.scene.add(o);
        DOLPH.list.push({m:o, x:x+(G.rand()-.5)*3, z:z+(G.rand()-.5)*3, hd:hd+(G.rand()-.5)*.25, ph:-(i*.35+G.rand()*.3), jumps:3+(G.rand()*3|0), L:4+G.rand()*1.5, H:1.4+G.rand()*.8, air:false}); }
      break;
    }
  }
  const CYC=2.6, AIR=1.15;
  for(let i=DOLPH.list.length-1;i>=0;i--){ const d=DOLPH.list[i], o=d.m;
    d.ph+=dt; if(d.ph<0) continue;
    const t=d.ph%CYC, sp=d.L/AIR*.85; d.x+=Math.sin(d.hd)*sp*dt; d.z+=Math.cos(d.hd)*sp*dt;
    const inAir = t<AIR;
    if(inAir && !d.air){ d.air=true; splashFx(d.x,d.z,3); }
    if(!inAir && d.air){ d.air=false; splashFx(d.x,d.z,4); if(--d.jumps<=0){ G.scene.remove(o); DOLPH.list.splice(i,1); continue; } }
    o.visible=inAir; if(!inAir) continue;
    const k=t/AIR, y=WATER_Y-.4+Math.sin(k*Math.PI)*d.H, vy=Math.cos(k*Math.PI)*Math.PI*d.H/AIR;
    o.position.set(d.x,y,d.z); o.rotation.set(-Math.atan2(vy, sp),d.hd,0,'YXZ'); swimPose(o, dt, 7);
  }
}
// Fische: Fischschwärme im flachen Wasser am Ufer (Nahrung – Bürger fischen vom Ufer aus mit dem Speer)
const FISH = [];
function addFish(x,z,gx,gz,deep){
  if(FISH.some(f=>f.alive && Math.hypot(f.x-x,f.z-z)<(deep?40:12))) return null;   // V1.1: nur lebende zählen (leere wachsen nach)
  const g=new T.Group(); g.position.set(x, WATER_Y-.45, z);
  const n=(G.gfx===0?2:G.gfx>=3?9:7)+(deep?3:0);
  for(let i=0;i<n;i++){ const o=makeSwimmer('fish', .45+G.rand()*.25, false); if(!o) break; o.userData.a=i/n*6.28+G.rand()*.5; o.userData.r=.6+G.rand()*.9; o.userData.s=(.5+G.rand()*.4)*(G.rand()<.5?1:-1); o.userData.y=-G.rand()*.35; g.add(o); }
  G.scene.add(g);
  const fa=Math.round((deep?700:220)*harvK()), r={type:'fish', kind:'food', amt:fa, max:fa, x, z, gx, gz, mesh:g, alive:true, r:.6, fish:true, deep:!!deep, jumpT:3+G.rand()*6};   // V1.1: Hochsee-Schwarm 700
  G.res.push(r); FISH.push(r);
  if(G.resMod){ const k=resKey(x,z); if(k in G.resMod){ r.amt=G.resMod[k]; if(r.amt<=0){ G.noFell=1; removeRes(r); G.noFell=0; } } }
  return r;
}
// zusätzlich frei schwimmende Schwärme (nur zum Anschauen) im klaren Flachwasser bei der Kamera
const SCHOOL = {list:[], t:3};
function updateFish(dt){
  const c=G.camS, R=c.dist*1.4+20;
  const swim=(o,dt)=>{ const u=o.userData; u.a+=dt*u.s*.9; o.position.set(Math.cos(u.a)*u.r, u.y+Math.sin(u.a*3)*.04, Math.sin(u.a)*u.r); o.rotation.y = -u.a + (u.s>0?0:Math.PI); swimPose(o, dt, 9); };
  for(const f of FISH){ if(!f.alive) continue; const far=Math.abs(f.x-c.x)>R*1.6 || Math.abs(f.z-c.z)>R*1.6; if(f.mesh.visible===far) f.mesh.visible=!far;   // V1.1: weit weg nicht zeichnen (mehr Schwärme, gleiche Leistung)
    if(Math.abs(f.x-c.x)>R || Math.abs(f.z-c.z)>R || G.farView) continue;
    const n=f.mesh.children.length, show=Math.ceil(n*f.amt/f.max);
    f.mesh.children.forEach((o,i)=>{ o.visible=i<show; if(o.visible) swim(o,dt); });
    f.jumpT-=dt; if(f.jumpT<=0){ f.jumpT=4+G.rand()*8; splashFx(f.x+(G.rand()-.5),f.z+(G.rand()-.5),2); }
  }
  // freie Schwärme
  SCHOOL.t-=dt;
  if(SCHOOL.t<=0 && !G.farView && MODELS.fish){ SCHOOL.t=4;
    for(let i=SCHOOL.list.length-1;i>=0;i--){ const s=SCHOOL.list[i]; if(Math.hypot(s.g.position.x-c.x, s.g.position.z-c.z)>c.dist*1.6+10){ G.scene.remove(s.g); SCHOOL.list.splice(i,1); } }
    if(SCHOOL.list.length<(G.gfx===0?1:3)) for(let k=0;k<10;k++){
      const a=G.rand()*6.28, r=c.dist*(.2+G.rand()*.7), x=c.x+Math.cos(a)*r, z=c.z+Math.sin(a)*r, h=getH(x,z);
      if(h>WATER_Y-.8 || h<WATER_Y-4) continue;
      const g=new T.Group(); g.position.set(x, WATER_Y-.6, z); const n=G.gfx===0?6:12;
      for(let i=0;i<n;i++){ const o=makeSwimmer('fish', .35+G.rand()*.2, false); o.userData.a=G.rand()*.8; o.userData.r=1.5+G.rand()*1.2; o.userData.s=.55; o.userData.y=-G.rand()*.5; g.add(o); }
      G.scene.add(g); SCHOOL.list.push({g, hd:G.rand()*6.28}); break;
    }
  }
  for(const s of SCHOOL.list){ s.g.children.forEach(o=>swim(o,dt)); s.hd+=dt*.05; s.g.position.x+=Math.sin(s.hd)*dt*.6; s.g.position.z+=Math.cos(s.hd)*dt*.6;
    if(getH(s.g.position.x, s.g.position.z)>WATER_Y-.7) s.hd+=Math.PI*.6; }
}
// Speer zum Fischen in die Hand (sonst die normale Keule)
function fishSpear(m, on){
  if(!m.rig || !MODELS.w_spear) return;
  if(on && !m.fspear){ const md=MODELS.w_spear, sk=m.children[0], s=sk.scale.x, bb=md.geo.boundingBox, L=bb.max.y-bb.min.y, k=1.3/L/s;
    const w=new T.Mesh(md.geo, md.mat); w.scale.setScalar(k); w.rotation.set(.15,0,0); w.position.copy(new T.Vector3(0,bb.min.y+L*.35,0).applyEuler(w.rotation).multiplyScalar(-k)).add(m.palmR||new T.Vector3()); m.rig.handR.add(w); m.fspear=w; }
  if(m.fspear){ m.fspear.visible=on; if(m.club) m.club.visible=!on; }
}
function updateBlood(dt){
  for(let i=BLOOD.parts.length-1;i>=0;i--){ const p=BLOOD.parts[i], m=p.m; p.vy-=9.8*dt; m.position.x+=p.vx*dt; m.position.z+=p.vz*dt; m.position.y+=p.vy*dt;
    if(m.position.y<getH(m.position.x,m.position.z)){ G.scene.remove(m); BLOOD.parts.splice(i,1); } }
  for(let i=BLOOD.pools.length-1;i>=0;i--){ const p=BLOOD.pools[i]; p.t+=dt; if(p.t>20){ p.m.material.opacity=.85*(1-(p.t-20)/10); if(p.t>30){ G.scene.remove(p.m); p.m.material.dispose(); BLOOD.pools.splice(i,1); } } }
}
function hit(u,t){
  const U=UNIT[u.kind]; const dmg = (t.size ? U.atk*U.bld : U.atk) * (.85+G.rand()*.3) * atkMul(u);
  if(U.ranged) shootArrow(u,t,dmg); else { damage(t,dmg,u); sfxAt('chop',u.x,u.z,.6); }
}
function killUnit(u, natural){
  if(u.kind==='chief' && !u.dead){ const p=G.players[u.owner]; p.chiefT=G.t+CHIEF_WAIT;   // Anführer gefallen: Krieger in der Nähe verlieren kurz den Mut
    for(const s of G.units) if(s.owner===u.owner && isSoldier(s) && (s.x-u.x)**2+(s.z-u.z)**2<144) s.fear=G.t+20;
    if(u.owner===0){ EE.toast('💀 Dein '+UNIT.chief.name+' ist gefallen – deine Krieger verlieren kurz den Mut. In '+CHIEF_WAIT/60+' Minuten kannst du einen neuen ausbilden'); EE.sfx('error',.8); } }
  if(!natural) bloodFx(u.x,u.z,10,.8);
  u.dead=true; u.hp=0; const i=G.units.indexOf(u); if(i>=0) G.units.splice(i,1);
  if(!isSoldier(u)) G.players[u.owner].pop = Math.max(0, G.players[u.owner].pop-1);
  if(G.sel.includes(u)){ G.sel=G.sel.filter(x=>x!==u); drawPanelSoon(); }
  u.ring.visible=false; if(u.bar) u.bar.visible=false;
  const m=u.mesh, sl=natural?.35:1; let t=0; const fall=()=>{ if(!G) return; t+=.016*sl; m.rotation.x=-Math.min(1,t*2.2)*Math.PI/2; m.position.y = getH(u.x,u.z)+.12 - Math.max(0,t-1.6)*.6;
    if(t<2.6) requestAnimationFrame(fall); else { G.scene.remove(m); G.scene.remove(u.ring); if(u.bar) G.scene.remove(u.bar); } }; fall();
  if(u.owner===0) updateHUD();
}
// Gebäude zerbrechen bei 0 Leben in Einzelteile: das Modell wird in Brocken zerlegt,
// die wegfliegen, aufschlagen, abprallen, rollen und liegen bleiben
const DEBRIS = {list:[], dust:[]};
function shatterBuilding(b){
  const root=b.mesh; root.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(root), size=box.getSize(new T.Vector3()), ctr=box.getCenter(new T.Vector3());
  const N = b.kind==='wall'||b.kind==='gate' ? 2 : G.gfx===0 ? 3 : 4, NY=N+1;
  const cx=size.x/N||1, cy=size.y/NY||1, cz=size.z/N||1, made=[];
  root.traverse(o=>{
    if(!o.isMesh || o.isInstancedMesh || !o.geometry || !o.geometry.attributes.position || !o.visible) return;
    let g=o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
    const P=g.attributes.position.array, Nn=g.attributes.normal&&g.attributes.normal.array, U=g.attributes.uv&&g.attributes.uv.array, C=g.attributes.color&&g.attributes.color.array;
    const bk=new Map();
    for(let t=0;t<P.length/9;t++){ const i=t*9, mx=(P[i]+P[i+3]+P[i+6])/3, my=(P[i+1]+P[i+4]+P[i+7])/3, mz=(P[i+2]+P[i+5]+P[i+8])/3;
      const key=Math.min(N-1,Math.floor((mx-box.min.x)/cx))+','+Math.min(NY-1,Math.floor((my-box.min.y)/cy))+','+Math.min(N-1,Math.floor((mz-box.min.z)/cz));
      let a=bk.get(key); if(!a){ a=[]; bk.set(key,a); } a.push(t); }
    const mat = Array.isArray(o.material) ? o.material[0] : o.material;
    for(const tris of bk.values()){
      const n=tris.length*3, pos=new Float32Array(n*3), nor=Nn?new Float32Array(n*3):null, uv=U?new Float32Array(n*2):null, col=C?new Float32Array(n*3):null;
      let sx=0,sy=0,sz=0;
      tris.forEach((t,j)=>{ for(let v=0;v<3;v++){ const si=t*3+v, di=j*3+v; pos[di*3]=P[si*3]; pos[di*3+1]=P[si*3+1]; pos[di*3+2]=P[si*3+2]; sx+=P[si*3]; sy+=P[si*3+1]; sz+=P[si*3+2];
        if(nor){ nor[di*3]=Nn[si*3]; nor[di*3+1]=Nn[si*3+1]; nor[di*3+2]=Nn[si*3+2]; } if(uv){ uv[di*2]=U[si*2]; uv[di*2+1]=U[si*2+1]; } if(col){ col[di*3]=C[si*3]; col[di*3+1]=C[si*3+1]; col[di*3+2]=C[si*3+2]; } } });
      sx/=n; sy/=n; sz/=n; let r=0;
      for(let k=0;k<n;k++){ pos[k*3]-=sx; pos[k*3+1]-=sy; pos[k*3+2]-=sz; r=Math.max(r, Math.abs(pos[k*3+1])); }
      const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(pos,3)); if(nor) geo.setAttribute('normal',new T.BufferAttribute(nor,3)); else geo.computeVertexNormals();
      if(uv) geo.setAttribute('uv',new T.BufferAttribute(uv,2)); if(col) geo.setAttribute('color',new T.BufferAttribute(col,3));
      const m=new T.Mesh(geo, mat); m.position.set(sx,sy,sz); m.castShadow=G.gfx>0; m.frustumCulled=true; G.scene.add(m);
      // Wucht: nach außen und oben, oben liegende Teile fliegen weiter; dazu zufälliges Drehen
      const dx=sx-ctr.x, dz=sz-ctr.z, dl=Math.hypot(dx,dz)||1, hgt=(sy-box.min.y)/(size.y||1), push=1.2+G.rand()*2.2+hgt*2;
      made.push({m, vx:dx/dl*push+(G.rand()-.5), vy:1+G.rand()*2.5+hgt*1.5, vz:dz/dl*push+(G.rand()-.5),
        wx:(G.rand()-.5)*6, wy:(G.rand()-.5)*4, wz:(G.rand()-.5)*6, r:Math.max(.08,Math.min(r,.6)), t:0, rest:false, delay:hgt*.25*G.rand()});
    }
    g.dispose();
  });
  DEBRIS.list.push(...made);
  while(DEBRIS.list.length>700){ const d=DEBRIS.list.shift(); G.scene.remove(d.m); d.m.geometry.dispose(); }
  // Staubwolke
  if(!DEBRIS.dmat){ const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'), gr=x.createRadialGradient(32,32,2,32,32,31); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.5,'rgba(255,255,255,.5)'); gr.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=gr; x.fillRect(0,0,64,64);
    DEBRIS.dmat=new T.SpriteMaterial({map:new T.CanvasTexture(c), color:0xa89478, transparent:true, opacity:.55, depthWrite:false}); }
  for(let i=0;i<(G.gfx===0?4:9);i++){ const sp=new T.Sprite(DEBRIS.dmat.clone()); const a=G.rand()*6.28, rr=G.rand()*b.size*.4; sp.position.set(ctr.x+Math.cos(a)*rr, box.min.y+.5+G.rand()*size.y*.4, ctr.z+Math.sin(a)*rr); sp.scale.setScalar(1.5); G.scene.add(sp); DEBRIS.dust.push({s:sp,t:0,vx:Math.cos(a)*.8,vz:Math.sin(a)*.8}); }
  G.scene.remove(root);
}
// Trümmer: liegen 8 s, sinken dann in 4 s in den Boden und werden kleiner
function updateDebris(dt){
  for(let i=DEBRIS.list.length-1;i>=0;i--){ const d=DEBRIS.list[i], m=d.m; d.t+=dt;
    if(d.t<d.delay) continue;
    if(!d.rest){
      d.vy-=9.8*dt; m.position.x+=d.vx*dt; m.position.y+=d.vy*dt; m.position.z+=d.vz*dt;
      m.rotation.x+=d.wx*dt; m.rotation.y+=d.wy*dt; m.rotation.z+=d.wz*dt;
      const gy=getH(m.position.x,m.position.z)+d.r*.45;
      if(m.position.y<gy){ m.position.y=gy;
        if(d.vy<-1.2){ d.vy=-d.vy*.28; d.vx*=.55; d.vz*=.55; d.wx*=.5; d.wy*=.5; d.wz*=.5; }   // aufschlagen und abprallen
        else { d.vy=0; d.vx*=.86; d.vz*=.86; d.wx*=.8; d.wz*=.8; d.wy*=.8; }                     // rutschen/rollen
        if(Math.hypot(d.vx,d.vz)<.12 && Math.abs(d.vy)<.2){ d.rest=true; d.restT=d.t; } }
    } else if(d.t-d.restT>8){ m.position.y-=dt*.35; m.scale.setScalar(Math.max(.05,1-(d.t-d.restT-8)/4)); if(d.t-d.restT>12){ G.scene.remove(m); m.geometry.dispose(); DEBRIS.list.splice(i,1); } }
  }
  for(let i=DEBRIS.dust.length-1;i>=0;i--){ const p=DEBRIS.dust[i]; p.t+=dt; const s=p.s; s.position.x+=p.vx*dt; s.position.z+=p.vz*dt; s.position.y+=dt*.4; s.scale.setScalar(1.5+p.t*1.6); s.material.opacity=.55*Math.max(0,1-p.t/3.5); if(p.t>3.5){ G.scene.remove(s); s.material.dispose(); DEBRIS.dust.splice(i,1); } }
}
function destroyBuilding(b){ rbDel(b); wallUninst(b);
  if(b.seg && b.kind!=='road') G.wallVer=(G.wallVer||0)+1;
  b.dead=true; b.hp=0; const i=G.builds.indexOf(b); if(i>=0) G.builds.splice(i,1);
  if(b.mineR && b.mineR.alive && b.mineR.amt>0 && !G.noVein) (G.respawn||(G.respawn=[])).push({type:b.mineR.type, x:b.x, z:b.z, t:G.t+180+G.rand()*120});   // zerstörte Mine: Vorkommen taucht woanders neu auf
  if(b.mineR){ b.mineR.alive=false; b.mineR.amt=0; const v=(G.veins||[]).find(v=>v.used===b); if(v){ v.used=null; G.scene.add(v.mesh); } }
  for(const k of b.cells) if(k>=0) G.grid[k]=0;
  const p=G.players[b.owner], d=BUILD[b.kind];
  if(b.built>=1 && d.pop) p.popCap=Math.max(0,p.popCap-popOf(b));
  if(b===p.tc) p.tc=G.builds.find(o=>o.owner===b.owner && o.kind==='tc' && o.built>=1) || null;
  if(b.kind==='tc'){ releaseRegion(b); buildBorders();
    // V2.33: Hauptgebäude des Gebiets zerstört → die Wege dieses Volkes im Gebiet verfallen von selbst (Nebengebäude bleiben stehen und müssen erobert werden)
    const id=b.region;
    if(id!=null && id>=0 && !G.builds.some(o=>o.kind==='tc' && o.owner===b.owner && o.region===id && !o.dead)){
      const rd=G.builds.filter(o=>o.kind==='road' && o.owner===b.owner && !o.dead && regionAt(o.x,o.z)===id);
      rd.forEach((o,k)=>setTimeout(()=>{ if(G && !o.dead){ o.quietRemove=true; destroyBuilding(o); } }, 300+k*60)); } }
  if(G.selB===b){ G.selB=null; drawPanelSoon(); }
  b.ring.visible=false; removePiles(b); if(b.bar) G.scene.remove(b.bar); sfxAt('build',b.x,b.z,1); EE.sfx('place',.5);
  G.scene.remove(b.ring);
  if(b.kind==='road' || b.quietRemove) G.scene.remove(b.mesh); else { shatterBuilding(b); sfxAt('chop',b.x,b.z,1); }
  if(b.owner===0 && !b.quietRemove) EE.toast(d.name+' wurde zerstört');
  checkEnd();
}
// V2.95: Kapitulation – ohne Stadtzentrum und ohne Bürger kann ein Volk aufgeben (du über das Menü, die KI von selbst).
// Dann verschwindet alles, was dieses Volk in der Welt gebaut hat.
function canSurrender(i){ return !G.over && !G.builds.some(b=>b.owner===i && b.kind==='tc' && !b.dead) && !G.units.some(u=>u.owner===i && u.kind==='worker' && !u.dead); }
function surrender(i,why){ const p=G.players[i]; if(!p) return;
  if(i===0) G.over=true; else p.out=true;
  // V4.05: Das Land des Verlierers wird frei; der Sieger beansprucht es erst mit einem Stadtzentrum
  let w=p.lastFoe; if(w==null && i!==0 && G.dip[i] && G.dip[i].state==='enemy') w=0;   // V4.14: ohne letzten Angreifer bekommt der Kriegsgegner (du) die Beute
  const win=(w!=null && w!==i && G.players[w] && !G.players[w].out && !(w===0&&G.over)) ? w : null, ids=new Set();
  for(const [id,o] of G.reg.owner) if(o===i) ids.add(id);
  for(const b of G.builds) if(b.owner===i && !b.dead && !isWallPart(b) && b.kind!=='road'){ const id=regionAt(b.x,b.z); if(id>=0 && regOwner(id)<0) ids.add(id); }
  for(const b of G.builds.slice()) if(b.owner===i && !b.dead){ b.quietRemove=true; destroyBuilding(b); }
  for(const u of G.units.slice()) if(u.owner===i && !u.dead) killUnit(u, true);
  for(const id of ids) G.reg.owner.delete(id);   // V4.05: Land wird nach dem Krieg frei – beansprucht wird es erst mit einem Stadtzentrum
  if(win===0 && ids.size) setTimeout(()=>EE.toast('🚩 '+ids.size+' '+(ids.size===1?'Gebiet ist':'Gebiete sind')+' jetzt frei – baue dort ein Stadtzentrum, um es zu beanspruchen'),1800);
  /* V3.28: Beute – der Eroberer bekommt alle gesammelten Rohstoffe des Besiegten */
  if(win!=null && !G.players[win].warBoost){ G.players[win].warBoost=1; if(win===0) setTimeout(()=>{ EE.toast('📜 Krieg gewonnen – dein Volk forscht ab jetzt für immer 30 % schneller'); EE.sfx('fanfare',.5); },6200); }
  if(win!=null && p.res){ const W=G.players[win], loot={}; let any=0;
    for(const k of ['food','wood','stone','gold','metal']){ const v=Math.max(0,Math.floor(p.res[k]||0)); if(v){ W.res[k]=(W.res[k]||0)+v; loot[k]=v; any+=v; } p.res[k]=0; }
    G.lootTxt = any ? ['food','wood','stone','gold','metal'].filter(k=>loot[k]).map(k=>loot[k].toLocaleString('de-DE')+' '+RES_DE[k]).join(' · ') : '';
    if(win===0){ updateHUD(); const m='💰 Beute von '+cnD(p)+': '+(any?G.lootTxt:'keine Rohstoffe mehr übrig');   // V4.14: deutliche Beute-Meldung
      setTimeout(()=>{ EE.toast(m); EE.sfx('fanfare',.6); },3200); } }
  if(i===0){ try{localStorage.removeItem(SAVE_KEY)}catch(e){} select([],null); drawPanel(); EE.toast(why==='conq'?'💀 Niederlage – kein Stadtzentrum, keine Kriegerhütte und keine Krieger mehr':'🏳 Du hast kapituliert – dein Volk verlässt das Land'); EE.sfx('error'); }
  else { EE.toast(why==='conq'?(win===0?'⚔ Du hast '+cn(p,2)+' komplett erobert – die Zivilisation wurde ausgelöscht. Ihre Rohstoffe gehören jetzt dir':'⚔ '+CN(p)+' wurde ausgelöscht – ihr Land ist jetzt frei'):'🏳 '+CN(p)+' '+cv(p,'kapituliert','kapitulieren')+' – alle Bauten verschwinden'+(win===0?'. Ihre Rohstoffe gehören jetzt dir':'')); EE.sfx('fanfare',.6); checkEnd(); } }
function surrenderTick(){ if(G.over) return;
  // V3.11: Eroberung wie in Empire Earth 2 – ein Volk ist besiegt, wenn es keine Krieger und kein Gebäude mehr hat, das Leute hervorbringt
  // (Stadtzentrum, Kriegerhütte). Dann werden alle seine Bauten zerstört und das Land geht an den Eroberer. Gilt für dich und die KI.
  for(let i=0;i<G.players.length;i++){ const p=G.players[i]; if(!p || p.out) continue;
    const prod=G.builds.some(b=>b.owner===i && (b.kind==='tc'||b.kind==='barracks') && !b.dead), mil=G.units.some(u=>u.owner===i && !u.dead && isSoldier(u));
    /* V3.35: wie Empire Earth 2, nur ohne Suchen nach dem letzten Krieger: Sind ALLE Stadtzentren und Kriegerhütten eines Volkes
       (in allen seinen Ländern) zerstört, ist es sofort erobert – übrige Bürger und Krieger zählen nicht. Eine Baustelle zählt mit. */
    if(prod){ p.hadProd=true; p.lastStand=false;
      if(i===0){ const n=G.builds.filter(b=>b.owner===0 && (b.kind==='tc'||b.kind==='barracks') && !b.dead).length;
        p.maxProd=Math.max(p.maxProd||0,n); if(n===1 && p.maxProd>1 && !p.lastWarn){ p.lastWarn=true; EE.toast('⚠️ Nur noch ein Stadtzentrum bzw. eine Kriegerhütte – fällt es, ist dein Volk besiegt'); } else if(n>1) p.lastWarn=false; }
      continue; }
    /* V3.36: genau wie Empire Earth 2 – solange noch Krieger leben, ist das Volk nicht besiegt. Damit man sie findet, blinken sie rot auf der kleinen Karte. */
    if(mil && p.hadProd){ const n=G.units.filter(u=>u.owner===i && !u.dead && isSoldier(u)).length;
      if(!p.lastStand){ p.lastStand=true; p.lsN=n;
        if(i===0) EE.toast('⚠️ Kein Stadtzentrum und keine Kriegerhütte mehr – nur noch deine Krieger halten dein Volk am Leben. Lass Bürger schnell neu bauen!');
        else if(hostile(0,i)) EE.toast('⚔ '+CN(G.players[i])+' '+cv(G.players[i],'hat','haben')+' kein Stadtzentrum mehr – noch '+n+' Krieger übrig (blinken rot auf der Karte)'); }
      else if(i>0 && hostile(0,i) && n<p.lsN && n<=3){ p.lsN=n; EE.toast('⚔ '+CN(G.players[i])+': noch '+n+' Krieger übrig'); }
      continue; }
    p.lastStand=false; }   // V1.3: kein Sofort-Sieg mehr – besiegt wird ein Volk erst, wenn alle Einheiten und Gebäude (außer Mauern) weg sind (checkEnd)
  if(!G.kapHint && canSurrender(0) && G.builds.some(b=>b.owner===0&&!b.dead)){ G.kapHint=1; EE.toast('🏳 Kein Stadtzentrum und keine Bürger mehr – im Menü ⚙ kannst du kapitulieren'); }
}
function checkEnd(){
  // V2.33: Ein Volk ist erst besiegt, wenn sein Hauptgebäude UND alle Nebengebäude zerstört sind (Straßen und Mauern zählen nicht).
  // Das Spiel endet erst, wenn nur noch du und deine Verbündeten übrig sind – alle anderen Völker müssen vernichtet sein.
  if(G.over) return;
  const has = i => G.builds.some(b=>b.owner===i && !b.dead && !isWallPart(b) && b.kind!=='road' && b.kind!=='torch' && b.kind!=='wall' && b.kind!=='gate' && (b.built>=1 || b.kind==='tc'))
    || G.units.some(u=>u.owner===i && !u.dead);   // V1.3: wie EE2 – alle Einheiten (auch Bürger) müssen weg sein · V3.36: wie EE2 – solange Krieger leben, ist ein Volk nicht besiegt · V3.29: Fackeln zählen auch nicht
  const fall = i => { for(const u of G.units.slice()) if(u.owner===i && !u.dead) killUnit(u, true);   // übrige Leute eines besiegten Volkes geben auf
    for(const b of G.builds.slice()) if(b.owner===i && !b.dead){ b.quietRemove=true; destroyBuilding(b); } };   // V3.11: übrige Straßen und Mauern verschwinden auch
  if(!has(0)){ G.over=true; fall(0); try{localStorage.removeItem(SAVE_KEY)}catch(e){} setTimeout(()=>{ EE.toast('Niederlage – alle deine Gebäude sind zerstört'); EE.sfx('error'); }, 400); return; }
  for(let i=1;i<G.players.length;i++){ const p=G.players[i]; if(!p.out && !has(i)){ surrender(i,'conq'); if(G.over) return; } }   // V3.29: alle Gebäude zerstört → Volk besiegt: Land + Beute an den Eroberer, alles Übrige verschwindet
  const rest = G.players.map((p,i)=>i).filter(i=>i>0 && !G.players[i].out && !(G.dip[i] && G.dip[i].state==='ally'));
  if(!rest.length){ G.over=true; try{localStorage.removeItem(SAVE_KEY)}catch(e){}
    const al = G.players.filter((p,i)=>i>0 && !p.out).length;
    setTimeout(()=>{ EE.toast(al ? 'Sieg! Du und deine '+al+' Verbündeten habt alle anderen Völker erobert' : 'Sieg! Du hast alle anderen Völker erobert'); EE.sfx('fanfare'); }, 600); }
}
// KI: Kriegerhütte bauen, Krieger ausbilden, im Krieg angreifen
const swordSVG = () => '<svg viewBox="0 0 24 24"><path d="M5 4l10 10M19 4L9 14M7 13l-3 3 2 2 3-3M17 13l3 3-2 2-3-3" stroke="#e8b64a" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>';
const towerSVG = () => '<svg viewBox="0 0 24 24"><path d="M7 22l2-12h6l2 12M9 14h6M8.4 18h7.2" stroke="#a86d36" stroke-width="1.8" fill="none"/><rect x="6" y="6" width="12" height="4" fill="#c9a46a" stroke="#5a3818"/><path d="M8 6V3M16 6V3" stroke="#5a3818" stroke-width="1.6"/></svg>';
const hammerSVG = () => '<svg viewBox="0 0 24 24"><path d="M13.5 9.5l-9 9 2 2 9-9z" fill="#a8743e" stroke="#5a3818" stroke-width=".8"/><path d="M11 4.5l4-1.5 6 6-1.5 4-3-3-2.5 1-3-3 1-2.5z" fill="#b9c2cc" stroke="#4a525a" stroke-width=".9" stroke-linejoin="round"/></svg>';
const roadSVG = () => '<svg viewBox="0 0 24 24"><path d="M8 22L11 2h2l3 20z" fill="#b08a58"/><path d="M12 4v3M12 10v3M12 16v3" stroke="#f3e2b8" stroke-width="1.4"/><circle cx="6" cy="18" r="1.3" fill="#9aa3ad"/><circle cx="18" cy="9" r="1" fill="#9aa3ad"/></svg>';
const wallSVG = () => '<svg viewBox="0 0 24 24"><path d="M3 21V8l2-3 2 3v13M9 21V7l2-3 2 3v14M15 21V8l2-3 2 3v13" fill="#a86d36" stroke="#5a3818"/><path d="M2 12h20M2 17h20" stroke="#5a3818" stroke-width="1.6"/></svg>';
const hutSVG = () => '<svg viewBox="0 0 24 24"><path d="M12 3L3 18h18z" fill="#c9a46a"/><path d="M12 3L8 18h8z" fill="#8a5a2b"/></svg>';
const storeSVG = () => '<svg viewBox="0 0 24 24"><rect x="3" y="15" width="18" height="4" fill="#8a5a2b"/><rect x="4" y="10" width="7" height="5" rx="2" fill="#a86d36"/><rect x="12" y="11" width="8" height="4" rx="2" fill="#a86d36"/><path d="M8 10l2-4 3 3z" fill="#9aa3ad"/></svg>';

// Beim Abreißen gibt es 40 % der Baukosten zurück
function refundOf(b){ const c = b.wallT ? WT_COST : (BUILD[b.kind].cost||{}), out={}; for(const r in c) out[r]=Math.floor(c[r]*.4); return out; }
/* V3.15: −/+ gedrückt halten → in 10er-Schritten (alle Mengen-Knöpfe: Bürger, Krieger, Ochsen, Berufe, zu Bürgern machen …) */
function bindPanelBtns(el){
  el.querySelectorAll('.ab,.pgbtn,.qb,.btab,.bpb,.sbu,.sbd,.pclose[data-a],.mkb,.mkn button,.mk2 button[data-a],.capw,.mk2 .mcard,.mkopen').forEach(b=>{
    b.onclick=(ev)=>{ ev&&ev.stopPropagation(); if(performance.now()-(G.lpEnd||0)<350) return; const n=(b.dataset.n|0)||1; for(let i=0;i<n;i++) action(b.dataset.a);
      if(b.classList.contains('qb') && !b.dataset.n){ try{ if(!localStorage.getItem('ee_tip10')){ localStorage.setItem('ee_tip10','1'); EE.toast('Tipp: − / + gedrückt halten = 10er-Schritte'); } }catch(e){} } };
    if(b.classList.contains('qb') && !b.dataset.n) b.onpointerdown=()=>{ const a=b.dataset.a; clearTimeout(G.lpT); clearInterval(G.lpI); G.lpOn=false;
      const step=()=>{ G.lpOn=true; for(let i=0;i<10;i++) action(a); EE.vib(15); };
      G.lpT=setTimeout(()=>{ step(); G.lpI=setInterval(step,450); },420); };
  });
}
addEventListener('pointerup',()=>{ clearTimeout(G&&G.lpT); clearInterval(G&&G.lpI); if(G&&G.lpOn){ G.lpEnd=performance.now(); G.lpOn=false; } });
addEventListener('pointercancel',()=>{ if(G){ clearTimeout(G.lpT); clearInterval(G.lpI); G.lpOn=false; } });
function action(a){
  if(a==='bt-go' || a==='bt-stop'){ const bt=G.selBoat; if(!bt || bt.dead || !bt.tr) return; EE.click(); if(a==='bt-go') boatResume(bt); else boatAbort(bt); drawPanel(); return; }
  if(a==='bt-fish' || a==='bt-home'){ const LB=selBoatList(); if(!LB.length) return; EE.click();
  for(const bt of LB){ if(bt.tr || (a==='bt-fish' && bt.type==='trade')) continue;
    const D=bt.hut.dock; 
    if(a==='bt-fish'){ bt.hold=false; bt.st='idle'; bt.wait=0; bt.path=null; }
    else { bt.hold=true; bt.t=null; if(bt.load>0){ bt.st='back'; } else { const p=waterPath(bt.x,bt.z,D.x,D.z); bt.st=p?'ret':'idle'; bt.path=p; bt.pi=0; } }
    }
    drawPanel(); return; }
  if(a==='finishNet'){ const b=G.selB; if(!b || b.owner!==0) return;
    const net=(G.selBs&&G.selBs.length>1?G.selBs:(isWallPart(b)?wallNet(b).flat():[b])).filter(o=>!o.dead && o.built<1);
    if(!net.length){ EE.toast('Hier ist schon alles fertig'); return; }
    const want=clamp(Math.ceil(net.length/2),2,6), ws=G.units.filter(u=>u.owner===0 && u.kind==='worker' && !u.dead && !u.inside && !u.homeless && u.state!=='trade')
      .sort((p,q)=>(p.state==='idle'?0:1)-(q.state==='idle'?0:1) || Math.hypot(p.x-b.x,p.z-b.z)-Math.hypot(q.x-b.x,q.z-b.z)).slice(0,want);
    if(!ws.length){ EE.toast('Keine freien Bürger'); EE.sfx('error'); return; }
    ws.forEach((u,k)=>{ const t=net.slice().sort((p,q)=>Math.hypot(p.x-u.x,p.z-u.z)-Math.hypot(q.x-u.x,q.z-u.z))[k%net.length]; cmdBuild(u,t); });
    EE.toast('🔨 '+ws.length+' Bürger bauen '+(b.kind==='road'?'den Weg':'die Mauer')+' fertig ('+net.length+' Stücke)'); EE.sfx('confirm'); EE.vib(15); return; }
  if(a==='demolishAll'){ const bs=(G.selBs||[]).filter(o=>!o.dead && o.owner===0); if(!bs.length) return;
    if(!(G.multiDel && G.t-G.multiDel<3)){ G.multiDel=G.t; EE.click(); drawPanel(); setTimeout(()=>{ if(G && G.selBs) drawPanel(); },3100); return; }
    G.multiDel=0; const p0=G.players[0], back={};
    for(const o of bs){ const r=refundOf(o); for(const k in r){ back[k]=(back[k]||0)+r[k]; p0.res[k]+=r[k]; } }
    select([],null); for(const o of bs) destroyBuilding(o);
    EE.vib(30); EE.toast(bs.length+' Teile abgerissen – zurück: '+Object.keys(back).filter(k=>back[k]>0).map(k=>'+'+back[k]+' '+RES_DE[k]).join(' · ')); drawPanel(); updateHUD(); return; }
  if(a==='demolish'){ const b=G.selB; if(!b || b.owner!==0) return;
    if(!(b.delArm && G.t-b.delArm<3)){ b.delArm=G.t; EE.click(); drawPanel(); setTimeout(()=>{ if(G && G.selB===b) drawPanel(); },3100); return; }
    const back=refundOf(b), p0=G.players[0]; for(const r in back) p0.res[r]+=back[r];
    const txt=Object.keys(back).filter(r=>back[r]>0).map(r=>'+'+back[r]+' '+RES_DE[r]).join(' · ');
    G.selB=null; destroyBuilding(b); EE.vib(25); if(txt) EE.toast('Abgerissen – zurück: '+txt); drawPanel(); updateHUD(); return; }
  if(a==='wtowers'){ buildWallTowers(G.selB); return; }
  if(a==='roadlights'){ buildRoadLights(G.selB); return; }
  if(a.startsWith('seljob-')){ selectKind('worker.'+a.slice(7)); return; }
  if(a==='wtower1'){ buildWallTowers(G.selB, true); return; }
  if(a==='follow'){ startFollow(G.sel[0]); return; }
  if(a==='bt-follow'){ const bt=G.selBoat||selBoatList()[0]; if(bt) startFollow(bt); return; }
  if(a==='fconv'||a==='fbless'){ const s=G.sel[0]; if(!s||s.kind!=='shaman') return; const r=a==='fconv'?startConvert(s):startBless(s);
    if(r==='cd'||r==='busy') { EE.sfx('error',.4); EE.toast(a==='fconv'?'🙏 Er braucht noch eine Pause':'✨ Der Segen braucht noch Zeit'); }
    else if(r==='none'){ EE.sfx('error',.4); EE.toast(a==='fconv'?'🙏 Kein Feind in der Nähe – geh näher heran':'✨ Keine eigenen Krieger in der Nähe'); }
    else { EE.click(); EE.toast(a==='fconv'?'🙏 '+UNIT.shaman.name+' betet – in '+CONV_T+' s läuft der Feind über':'✨ Segen: '+r+' Krieger sterben '+BLESS_T+' s lang nicht'); }
    drawPanel(); return; }
  if(a.startsWith('qstep-')){ G.qStep=+a.slice(6); EE.click(); drawPanel(); return; }
  if(a==='capinfo'){ const P0=G.players[0], C=storeCap(0); EE.toast('📦 '+RES.map(r=>Math.floor(P0.res[r]||0)+' '+RES_DE[r]).join(' · ')+' – Platz: '+C+' je Rohstoff ('+G.builds.filter(o=>o.owner===0&&!o.dead&&o.built>=1&&(o.kind==='tc'||o.kind==='store')).length+' Lager)'); EE.click(); return; }
  if(a==='trainchief'){ const b=G.selB, P0=G.players[0]; if(!b||b.kind!=='barracks') return;
    if(G.units.some(u=>u.owner===0&&!u.dead&&u.kind==='chief')){ EE.toast('Du hast schon einen '+UNIT.chief.name+' – es gibt nur einen'); return; }
    if(G.builds.some(o=>o.owner===0&&o.queue&&o.queue.includes('chief'))){ EE.toast(UNIT.chief.name+' wird schon ausgebildet'); return; }
    if(G.t<(P0.chiefT||0)){ EE.toast('Ein neuer '+UNIT.chief.name+' ist in '+Math.ceil(P0.chiefT-G.t)+' s bereit'); return; }
    if(!canPay(P0,UNIT.chief.cost)){ EE.toast('Es fehlt: '+Object.entries(UNIT.chief.cost).filter(([r,c])=>avail(0,r)<c).map(([r,c])=>Math.ceil(c-avail(0,r))+' '+RES_DE[r]).join(', ')); EE.sfx('error'); return; }
    pay(P0,UNIT.chief.cost); b.queue.unshift('chief'); b.qT=0; EE.toast('👑 '+UNIT.chief.name+' wird ausgebildet – ein freier Bürger geht zur Kriegerhütte'); EE.click(); updateHUD(); drawPanel(); return; }
  if(a.startsWith('askdock-')){ askDock(+a.slice(8)); return; }
  if(a.startsWith('bidok-')){ const id=+a.slice(6), b=(G.bids||[]).find(x=>x.id===id), f=b&&(G.offers||[]).find(x=>x.id===b.of);
    const wish=(()=>{ if(!b||!f) return null; const R=tradeRoute(0,b.by,true); if(!R.A||R.sea) return null; const d=Math.hypot(R.A.x-R.B.x,R.A.z-R.B.z);   // V1.0: der Käufer wünscht bei weiten Wegen das Floß
      return d>150 && !seaErr(0,b.by) && (G.boats||[]).some(x=>x.owner===0&&x.type==='trade') ? 'raft' : null; })();
    const go=(esc,via)=>{ const e=acceptBid(id, esc, via, transFee(via||'feet', f?f.a:0, !!wish && via===wish)); if(e){ EE.toast(e); EE.sfx('error'); } else { EE.toast('🤝 Verkauft! Deine Träger bringen die Ware und kommen mit der Bezahlung zurück'); EE.sfx('confirm',.7); } updateHUD(); mkRedraw(); };
    if(b && f) escortAsk(b.by, ICON[f.r]+' '+f.a+' '+RES_DE[f.r]+' → '+NM(G.players[b.by]), go, {a:f.a, wish}); else go(0); return; }
  if(a.startsWith('mkt-')){ G.mkTab=a.slice(4); EE.click(); mkRedraw(); return; }
  if(a.startsWith('ofr-')){ G.ofR=a.slice(4); if(G.ofAll) G.ofA=Math.max(50,Math.min(5000,Math.floor(avail(0,G.ofR)/50)*50)); EE.click(); mkRedraw(); return; }
  if(a.startsWith('off-')){ G.ofF=a.slice(4); EE.click(); mkRedraw(); return; }
  if(a.startsWith('ofa-')){ const r=G.ofR||'wood', av=Math.floor(avail(0,r)/50)*50; G.ofA = a==='ofa-all' ? Math.max(50,Math.min(5000,av)) : +a.slice(4); G.ofAll=a==='ofa-all'; EE.click(); mkRedraw(); return; }
  if(a==='mkopen'){ openMkt(); return; }
  if(a==='rsopen'){ openRes(); return; }
  if(a==='rsclose'){ closeRes(); return; }
  if(a==='mkclose'){ closeMkt(); return; }
  if(a.startsWith('ofl-')){ G.ofL=+a.slice(4); EE.click(); mkRedraw(); return; }
  if(a.startsWith('ofp-')){ const r=G.ofR||'wood', A=G.ofA||200, cur=G.ofP??Math.round(fairP(r)*A/100), st=Math.max(5,Math.round(fairP(r)*A/1000/5)*5); G.ofP=Math.max(5,cur+(a.endsWith('+')?st:-st)); EE.click(); mkRedraw(); return; }
  if(a==='ofpost'){ const r=G.ofR||'wood', A=G.ofA||200, pr=Math.max(5,Math.round(fairP(r)*A/100*[.8,1,1.25][G.ofL??1]/5)*5), e=postOffer(0,r,A,pr);
    if(e){ EE.toast(e); EE.sfx('error'); } else { EE.toast('📜 Angebot steht: '+A+' '+RES_DE[r]+' für '+pr+' Gold'); EE.sfx('click'); } updateHUD(); mkRedraw(); return; }
  if(a.startsWith('ofdel-')){ const f=(G.offers||[]).find(x=>x.id===+a.slice(6)); if(f){ dropOffer(f); EE.toast('Angebot zurückgezogen – Ware ist wieder im Lager'); } EE.click(); updateHUD(); mkRedraw(); return; }
  if(a.startsWith('ofbuy-')){ const f=(G.offers||[]).find(x=>x.id===+a.slice(6)); if(!f){ mkRedraw(); return; }
    buyAsk(f, (via,wish,esc)=>{ const e=doBuy(f,0,via,wish,esc); if(e){ EE.toast(e); EE.sfx('error'); } else { EE.toast('🛒 Gekauft: '+f.a+' '+RES_DE[f.r]+' – '+NM(G.players[f.from])+' liefert'+(via==='raft'?' per Floß':via==='feet'?' zu Fuß':'')); EE.sfx('click'); } updateHUD(); mkRedraw(); }); return; }
  if(a.startsWith('mkn-')){ G.mktN=+a.slice(4); EE.click(); drawPanel(); return; }
  if(a.startsWith('sell-') || a.startsWith('buy-')){ const [op,r]=a.split('-'), pl=G.players[0], M=mkt(), N=G.mktN||100, q=mktQuote(r,N);
    if(op==='sell'){ if(avail(0,r)<N){ EE.toast('Nicht genug '+RES_DE[r]+' ('+N+' nötig)'); EE.sfx('error'); return; } pl.res[r]-=N; pl.res.gold+=q.sell; M[r]=q.mSell; EE.toast('🪙 '+N+' '+RES_DE[r]+' verkauft: +'+q.sell+' Gold'); }
    else { if(pl.res.gold<q.buy){ EE.toast('Nicht genug Gold ('+q.buy+' nötig)'); EE.sfx('error'); return; } pl.res.gold-=q.buy; pl.res[r]+=N; M[r]=q.mBuy; EE.toast('🛒 '+N+' '+RES_DE[r]+' gekauft: −'+q.buy+' Gold'); }
    EE.sfx('click'); updateHUD(); drawPanel(); return; }
  if(a==='pin'){ const ws=G.sel.filter(u=>u.owner===0 && !u.dead), on=!ws.every(u=>u.pin);
    for(const u of ws){ if(on){ u.auto=u.seek=false; u.state='idle'; u.path=null; u.target=null; u.site=null; } else { u.hold=false; u.post=null; } setPin(u,on); }
    EE.toast(on?'📌 Bleibt hier stehen':'📌 Aufgehoben'); EE.sfx('click'); drawPanelSoon(); return; }
  if(a==='form'){ G.formMenu=!G.formMenu; EE.click(); drawPanel(); return; }   // Formations-Auswahl auf- und zuklappen
  if(a.startsWith('fs-')){ G.form=a.slice(3); G.formMenu=false;
    const ss=G.sel.filter(u=>isSoldier(u) && u.owner===0 && !u.dead && !u.inside);
    if(ss.length>1){ const cx=ss.reduce((a,u)=>a+u.x,0)/ss.length, cz=ss.reduce((a,u)=>a+u.z,0)/ss.length; formationMove(ss, cx, cz); }
    EE.toast('Formation: '+FORMS.find(x=>x[0]===G.form)[1]); EE.sfx('click'); drawPanelSoon(); return; }
  if(a==='hutout'){ const b=G.selB; if(b) for(const u of G.units.filter(u=>u.inside===b && u.inHut)){ exitHut(u); u.lifeT=40; } EE.sfx('click'); drawPanelSoon(); return; }
  if(a==='explore'){ const us=G.sel.filter(u=>u.owner===0 && !u.dead && !u.inside && u.kind!=='ox' && u.ageSt!=='greis'); if(!us.length) return;
    const base=G.rand()*Math.PI*2;
    us.forEach((u,i)=>{ u.auto=u.seek=u.hold=false; u.post=null; u.target=null; u.site=null; u.expA=base+i*2.39996; u.expN=0; exploreNext(u); });   // jede Einheit eine eigene Richtung (goldener Winkel)
    EE.toast(us.length===1?'Erkundet die Welt – tippe einen Befehl, um ihn zurückzuholen':us.length+' Einheiten erkunden die Welt in alle Richtungen'); EE.sfx('confirm'); drawPanelSoon(); return; }
  if(a==='seek'){ const ss=G.sel.filter(u=>isSoldier(u) && u.owner===0 && !u.dead && !u.inside); let first=null;
    for(const u of ss){ const t=seekFoe(u); u.seek=!!t; u.auto=false; u.post=null; u.hold=false; if(u.pin) setPin(u,false); if(t){ cmdAttack(u,t); first=first||t; } }
    if(first){ iconMarker(first,'sword'); marker(first.x,first.z,0xff4444); EE.toast(ss.length+(ss.length===1?' Soldat sucht':' Soldaten suchen')+' Gegner'); } else EE.toast('Kein Gegner gefunden – du bist mit niemandem im Krieg');
    EE.sfx('click'); drawPanelSoon(); return; }
  if(a==='autowork'){ const n=smartWork(G.sel.filter(u=>u.kind==='worker' && u.owner===0 && !u.dead)); EE.toast(n?n+(n===1?' Bürger sucht':' Bürger suchen')+' sich selbst Arbeit':'Keine Arbeit in der Nähe gefunden'); EE.sfx('click'); drawPanelSoon(); return; }
  const p = G.players[0];
  EE.click();
  if(a==='worker'){
    const b = G.selB;
    if(b.queue.length>=999){ EE.toast('Warteschlange voll'); return; }
    if(!canPay(p,workerCost(0))){ EE.toast('Nicht genug Nahrung'); EE.sfx('error'); return; }
    pay(p,workerCost(0)); b.queue.push('worker'); EE.vib(15);
  } else if(a==='age'){ if(techCount(0)<AGE_NEED){ EE.toast('Erst '+AGE_NEED+' Forschungen in der Forschungshütte – du hast '+techCount(0)); EE.sfx('error',.6); return; } if(G.era>=G.eraEnd){ EE.toast('Endepoche erreicht – dein Volk bleibt in dieser Epoche'); return; }
    const ne=(G.era|0)+1, b=G.selB; if(!ERA_OPEN[ne]){ EE.toast('Die '+ERA_NAMES[ne]+' kommt bald – dein Volk ist bereit'); return; }   // V4.31
    if(b && b.ageT>0){ EE.toast('Der Aufstieg läuft schon – noch '+Math.ceil(b.ageT)+' s'); return; }
    const c=AGE_COST(ne); if(!canPay(p,c)){ EE.toast('Für die '+ERA_NAMES[ne]+' fehlen Rohstoffe'); EE.sfx('error'); return; }
    pay(p,c); if(b){ b.ageT=AGE_TIME; b.ageTo=ne; } EE.toast('🏛️ Aufstieg in die '+ERA_NAMES[ne]+' beginnt – '+AGE_TIME+' Sekunden'); EE.sfx('fanfare',.4); updateHUD(); drawPanel();
  } else if(a.startsWith('j-')){ const j=a.slice(2), b=G.selB, J=JOBS[j]; if(!b || !J) return;
    if(b.queue.length>=999){ EE.toast('Warteschlange voll'); return; }
    if(!canPay(p,J.cost)){ EE.toast('Nicht genug Rohstoffe'); EE.sfx('error'); return; }
    pay(p,J.cost); b.queue.push('j-'+j); EE.vib(15); updateHUD();
  } else if(a==='qx'){ const b=G.selB; if(!b||!b.queue||!b.queue.length) return; const k=b.queue.pop(), P0=G.players[0];
    const c = k==='worker' ? workerCost(0) : isBoatK(k) ? BOAT.cost : k.startsWith('j-') ? JOBS[k.slice(2)].cost : unitCost(0,k);
    for(const r in c) P0.res[r]+=c[r]; if(!b.queue.length) b.qT=0; updateHUD(); drawPanel(); return;
  } else if(a==='volk'){ G.volk=true; drawPanel(); return;
  } else if(a.startsWith('tax-')){ const P0=G.players[0]; P0.tax=+a.slice(4); EE.toast('Steuern: '+TAX_LV[P0.tax]); updateHappy(0); drawPanel(); return;
  } else if(a==='mineFill'){ const b=G.selB; if(!b||!b.mineR) return; const j=b.kind==='goldmine'?'gold':'stein', r=b.mineR;
    let room=MINE_CAP-G.units.filter(u=>!u.dead&&u.target===r).length; const us=G.units.filter(u=>u.owner===0&&!u.dead&&u.job===j&&u.target!==r).sort((x,y)=>Math.hypot(x.x-b.x,x.z-b.z)-Math.hypot(y.x-b.x,y.z-b.z));
    if(!us.length){ EE.toast('Keine '+JOBS[j].pl+' – bilde sie aus'); return; } if(room<=0){ EE.toast(BUILD[b.kind].name+' ist voll ('+MINE_CAP+')'); return; }
    let n=0; for(const u of us){ if(room<=0) break; if(cmdGather(u,r)!==false){ n++; room--; } } EE.toast(n+' '+(n===1?JOBS[j].name:JOBS[j].pl)+' '+(n===1?'geht':'gehen')+' zum '+BUILD[b.kind].name); updateHUD(); drawPanel();
  } else if(a.startsWith('jo-')){ const [,j,d]=a.split('-'); if(!JOBS[j]) return; G.jo=G.jo||{}; const n=jobNow(j), wait=Math.max(0,jobWant(j)-n.have-n.tr);
    if(d==='m' && jobOrd(j)<=0 && wait>0){ G.jw[j]=jobWant(j)-1; EE.toast('⏳ 1 vorgemerkter '+JOBS[j].name+' gestrichen'); drawPanel(); return; } G.jo[j]=Math.max(0, jobOrd(j)+(d==='p'?1:-1)); drawPanel(); return;
  } else if(a.startsWith('jhall-')){ const j=a.slice(6); if(!JOBS[j]) return; G.jh=G.jh||{}; const have=jobNow(j).have; G.jh[j]=G.jh[j]===have?0:have; EE.click(); drawPanel(); return;   // V5.x: alle auf einmal zu Bürgern (nochmal tippen = zurück)
  } else if(a.startsWith('jh-')){ const [,j,d]=a.split('-'); if(!JOBS[j]) return; G.jh=G.jh||{}; const have=jobNow(j).have; G.jh[j]=Math.max(0,Math.min(have,(G.jh[j]||0)+(d==='p'?1:-1))); drawPanel(); return;   // V3.11: Untermenü „vorhandene Leute“ – wie viele wieder Bürger werden
  } else if(a.startsWith('jpop-')){ G.jpop=a.slice(5); G.jpopB=G.selB; G.jh=G.jh||{}; G.jh[G.jpop]=0; drawPanel(); return;
  } else if(a==='jpopx'){ G.jpop=null; drawPanel(); return;
  } else if(a==='spop'){ G.jpop='sol'; G.jpopB=G.selB; G.sh=0; drawPanel(); return;
  } else if(a==='sh-p'||a==='sh-m'){ const have=milNow(0); G.sh=Math.max(0,Math.min(have,(G.sh||0)+(a==='sh-p'?1:-1))); drawPanel(); return;
  } else if(a==='shall'){ const have=milNow(0); G.sh=G.sh===have?0:have; EE.click(); drawPanel(); return;
  } else if(a==='srelok'){ const k=G.sh||0; if(!k) return; G.sh=0; const back=solRelease(k); if(back){ EE.toast('🌾 '+back+(back>1?' Krieger sind':' Krieger ist')+' wieder Bürger'); EE.sfx('trained',.6); } updateHUD(); drawPanel(); return;
  } else if(a.startsWith('jrelok-')){ const j=a.slice(7), k=(G.jh&&G.jh[j])||0; if(!JOBS[j]||!k) return; G.jh[j]=0; const back=jobRelease(j,k);
    EE.toast(back?'✓ '+back+' '+(back===1?JOBS[j].name+' ist wieder Bürger':JOBS[j].pl+' sind wieder Bürger'):'Gerade niemand frei'); EE.sfx(back?'confirm':'error',.5); EE.vib(15); updateHUD(); drawPanel(); return;
  } else if(a.startsWith('jok-')){ const j=a.slice(4), J=JOBS[j], o=jobOrd(j); if(!J || !o) return; G.jo[j]=0; G.jw=G.jw||{};
    if(o>0){ const before=jobNow(j); G.jw[j]=jobWant(j)+o; fillJobWants(); const now=jobNow(j), went=now.have+now.tr-before.have-before.tr, rest=o-went;
      G.jo[j]=0;   // V2.76: Rest bleibt vorgemerkt (G.jw) und startet von selbst, sobald es geht
      EE.toast((went?'🎓 '+went+' '+(went===1?'Bürger geht':'Bürger gehen')+' zur Ausbildung als '+(went===1?J.name:J.pl):'')+(rest>0?(went?' · ':'')+'⏳ '+rest+' vorgemerkt – starten von selbst, sobald '+(G.jwWhy==='farmers'||!freeFarmers(0).length?'freie Bürger da sind':'Rohstoffe da sind'):''));
    } else { let k=-o; const n=jobNow(j), wait=Math.max(0,jobWant(j)-n.have-n.tr); G.jw[j]=Math.max(0,jobWant(j)+o);
      let cut=Math.min(k,wait); k-=cut;   // zuerst Wartende streichen
      const back=jobRelease(j,k);
      EE.toast('✓ '+(back?back+' '+(back===1?'ist':'sind')+' wieder Bürger':'')+(cut?(back?' · ':'')+cut+' Wartende gestrichen':'')); }
    EE.vib(15); EE.sfx('confirm',.5); updateHUD(); drawPanel(); return;
  } else if(a.startsWith('cv-') && a.endsWith('-1')){ const j=a.split('-')[1], J=JOBS[j]; if(!J) return; G.jw=G.jw||{};
    G.jw[j]=jobWant(j)+1; const before=jobNow(j); fillJobWants(); const after=jobNow(j); G.jw[j]=after.have+after.tr;
    if(after.tr+after.have===before.tr+before.have){ const hut=G.builds.some(b=>b.owner===0&&b.kind===J.b&&!b.dead&&b.built>=1);
      EE.toast(!hut ? 'Zuerst eine '+BUILD[J.b].name+' bauen' : !freeFarmers(0).length ? 'Keine freien Bürger – bilde im Stadtzentrum neue aus' : 'Nicht genug Rohstoffe für die Ausbildung'); }
    EE.vib(10); updateHUD(); drawPanel();
  } else if(a.startsWith('cv-')){ const [,j,ns]=a.split('-'), J=JOBS[j]; let b=G.selB; if(!b || !J) return;
    if(b.kind!==J.b){ b=nearestOwnB(0,J.b,b); if(!b){ EE.toast('Zuerst eine '+BUILD[J.b].name+' bauen'); EE.sfx('error'); return; } }
    const fs=freeFarmers(0, b); if(!fs.length){ EE.toast('Keine freien Bürger – alle sind schon Spezialisten oder unterwegs'); EE.sfx('error',.6); return; }
    let n=Math.min(+ns, fs.length); while(n>0 && !canPay(p,mulCost(J.cost,n))) n--;
    if(n<1){ EE.toast('Nicht genug Rohstoffe für die Ausbildung'); EE.sfx('error'); return; }
    pay(p,mulCost(J.cost,n)); for(const u of fs.slice(0,n)) startTrain(u,b,j);
    EE.toast('🎓 '+n+' '+(n===1?'Bürger geht':'Bürger gehen')+' zur Ausbildung als '+(n===1?J.name:J.pl)+(n<+ns?' (mehr freie Bürger hast du nicht)':'')); EE.vib(15); updateHUD(); drawPanel();
  } else if(a.startsWith('unjob-')){ const j=a.slice(6), b=G.selB, us=G.units.filter(u=>u.owner===0 && !u.dead && !u.inside && u.kind==='worker' && u.job===j && !u.train);
    { G.jw=G.jw||{}; const n=jobNow(j), w=jobWant(j); if(w<=0) return; G.jw[j]=w-1; if(w>n.have+n.tr){ drawPanel(); return; } }
    if(!us.length) return; us.sort((x,y)=>Math.hypot(x.x-b.x,x.z-b.z)-Math.hypot(y.x-b.x,y.z-b.z)); const u=us[0];
    u.job=null; u.auto=true; if(u.mesh.weapon){ if(u.mesh.weapon.parent) u.mesh.weapon.parent.remove(u.mesh.weapon); u.mesh.weapon=null; u.mesh.bowInHand=undefined; if(u.mesh.club) u.mesh.club.visible=true; }
    u.state='idle'; u.target=null; autoJob(u); EE.toast('1 '+JOBS[j].name+' ist wieder Bürger'); updateHUD(); drawPanel();
  } else if(a.startsWith('qs-')){ const b=G.selB; if(!b) return; G.qk=G.qk||{}; G.qk[b.id]=a.slice(3); drawPanel(); return;
  } else if(a.startsWith('qo-')){ const b=G.selB, [,k,d]=a.split('-'); if(!b) return; G.qo=G.qo||{}; const key=b.id+':'+k; if(d==='m' && !(G.qo[key]>0) && b.pend && b.pend[k]>0){ b.pend[k]--; EE.toast('⏳ 1 vorgemerkte'+(k==='worker'?'r Bürger':'s '+qName(k,1))+' gestrichen'); drawPanel(); return; } G.qo[key]=Math.max(0,(G.qo[key]||0)+(d==='p'?1:-1)); drawPanel(); return;
  } else if(a==='qall'){ const b=G.selB; if(!b) return; const items=qItemsFor(b), P=qPlan(b,items), J1=j=>JOBS[j].name; let tot=0; const parts=[], pw=[], rel=[]; G.jo=G.jo||{}; G.qo=G.qo||{};
    items.forEach((it,i)=>{ 
      if(it.job){ const j=it.job, o=it.o; if(!o) return; G.jo[j]=0; G.jw=G.jw||{}; const before=jobNow(j); G.jw[j]=jobWant(j)+o; fillJobWants(); const now=jobNow(j), went=now.have+now.tr-before.have-before.tr;
        if(went){ tot+=went; parts.push(went+' '+(went===1?J1(j):JOBS[j].pl)); } if(o-went>0) pw.push((o-went)+' '+JOBS[j].pl); return; }
      const n=P.n[i]; for(let j=0;j<n;j++){ pay(p,it.cost); qPush(b,it.k); } if(n){ tot+=n; parts.push(n+' '+qName(it.k,n)); } const rest=it.o-n; G.qo[b.id+':'+it.k]=0; if(rest>0){ b.pend=b.pend||{}; b.pend[it.k]=(b.pend[it.k]||0)+rest; pw.push(rest+' '+qName(it.k,rest)); } });
    EE.toast((rel.length?'✓ '+rel.join(', ')+(tot||pw.length?' · ':''):'')+(tot ? '✓ In der Warteschlange: '+parts.join(', ') : '')+(pw.length?(tot?' · ':'')+'⏳ vorgemerkt: '+pw.join(', ')+' – startet von selbst, sobald es geht (fehlt: '+P.why.join(' · ')+')':'')); EE.sfx(tot||rel.length?'confirm':'error',.5); EE.vib(15); updateHUD(); drawPanel(); return;
  } else if(a.startsWith('qok-')){ const b=G.selB, k=a.slice(4); if(!b) return; const o=qOrd(b,k); if(!o) return;
    if(isBoatK(k) && !boatDock(b)){ EE.toast('Kein Wasser in der Nähe'); return; }
    const n=Math.min(o, qAfford(k)); const QT=new Set(); for(let i=0;i<n;i++){ pay(p,qCost(k)); QT.add(qPush(b,k)); } G.qo[b.id+':'+k]=0; if(QT.size>1) setTimeout(()=>EE.toast('⚒ Verteilt auf '+QT.size+' '+BUILD[b.kind].name+'n – sie bilden gleichzeitig aus'),1600);
    const room=isBoatK(k)?99:qRoom(k)+n, wait=Math.max(0,n-room);
    EE.toast(n ? '✓ '+n+' '+qName(k,n)+' in der Warteschlange'+(o>n?' · '+(o-n)+' nicht möglich: zu wenig Rohstoffe':'')+(wait?' · '+wait+(isSolK(k)?' warten auf Platz in der Kriegerhütte':' warten auf Platz in Hütten'):'') : 'Nicht genug Rohstoffe'); EE.sfx(n?'confirm':'error',.5); EE.vib(15); updateHUD(); drawPanel(); return;
  } else if(a==='boat'){ const b=G.selB; if(!b || b.kind!=='fisher') return; if(!boatDock(b)){ EE.toast('Kein Wasser in der Nähe'); return; }
    if(b.queue.length>=999){ EE.toast('Warteschlange voll'); return; }
    if(!canPay(p,BOAT.cost)){ EE.toast('Nicht genug Holz'); EE.sfx('error'); return; }
    pay(p,BOAT.cost); b.queue.push('boat'); EE.vib(15); updateHUD(); drawPanel();
  } else if(a.startsWith('jrest-')){ const j=a.slice(6), J=JOBS[j]; if(!J) return; G.jrest=G.jrest||{}; G.jrest[j]=!G.jrest[j]; EE.click();
    const us=G.units.filter(u=>u.owner===0 && !u.dead && !u.inside && u.kind==='worker' && u.job===j && !u.train);
    if(G.jrest[j]){ for(const u of us){ if(u.carry && u.carry.amt>0){ putRes(0,u.carry.type,u.carry.amt); u.carry.amt=0; } const h=nearestOwnB(0,J.b,u)||G.selB; u.auto=false; if(h) cmdMove(u, h.x+(G.rand()-.5)*4, h.z+(h.size||3)*.5+1.5); else u.state='idle'; }
      EE.toast('⏸ '+J.pl+' ruhen – „Weiter“ in der Hütte'); }
    else { us.forEach(u=>{ u.auto=true; jobWork(u); }); EE.toast('▶ '+J.pl+' arbeiten wieder'); }
  } else if(a.startsWith('jsel-')){ const j=a.slice(5), us=G.units.filter(u=>u.owner===0 && !u.dead && !u.inside && u.kind==='worker' && u.job===j);
    if(!us.length){ EE.toast('Noch keine '+JOBS[j].pl+' – bilde sie hier aus'); return; } select(us,null); EE.toast(us.length+' '+JOBS[j].pl+' ausgewählt');
  } else if(a.startsWith('t-')){ const k=a.slice(2), b=G.selB, c=unitCost(0,k);
    if(b.queue.length>=999){ EE.toast('Warteschlange voll'); return; }
    if(!canPay(p,c)){ EE.toast('Nicht genug Rohstoffe'); EE.sfx('error'); return; }
    pay(p,c); qPush(b,k); EE.vib(15);
  } else if(a==='bmenu'){ G.buildMenu=true; G.bTab=tutTab()||G.bTab||'wohnen';
  } else if(a==='bsc-dn'||a==='bsc-up'){ const sc=$('#panel .bmscroll'); if(sc){ const row=(sc.querySelector('.ab')||{}).offsetHeight||110; sc.scrollTop+=(a==='bsc-dn'?1:-1)*(row+5); G.bmTop=sc.scrollTop; } EE.click(); return;
  } else if(a.startsWith('btab-')){ G.bTab=a.slice(5); G.bPage=0;
  } else if(a==='bback'){ G.buildMenu=false;
  } else if(a.startsWith('rt-')){ G.resTab=a.slice(3); EE.click(); drawPanel();
  } else if(a.startsWith('r-')){ const k=a.slice(2), b=G.selB, T0=TECH[k];
    if(!b || !T0) return; if(p.tech && p.tech[k]){ EE.toast(T0.n+' ist schon erforscht'); return; }
    if(b.rk){ EE.toast('Hier wird schon geforscht: '+TECH[b.rk].n); return; }
    if(!canPay(p,T0.cost)){ EE.sfx('error'); EE.toast(T0.n+': '+missingTxt(p,T0.cost)); return; }
    pay(p,T0.cost); b.rk=k; b.rp=0; EE.sfx('confirm'); EE.vib(15); updateHUD(); drawPanel();
  } else if(a==='elderin'){ elderIn(G.selB); drawPanel();
  } else if(a==='elderout'){ helpersOut(G.selB); drawPanel();
  } else if(a==='helpin'){ helperIn(G.selB); drawPanel();
  } else if(a==='helpout'){ helpersOut(G.selB); drawPanel();
  } else if(a==='crewin'){ const b=G.selB, free=TOWER_MAX-crew(b).length-G.units.filter(u=>u.state==='garrison'&&u.site===b).length;
    if(free<=0){ EE.toast('Der Wachturm ist voll'); return; }
    const s=G.units.filter(u=>u.owner===0 && isSoldier(u) && !u.inside && !u.dead && u.state!=='garrison').sort((p,q)=>(p.state==='idle'?0:50)+Math.hypot(p.x-b.x,p.z-b.z)-(q.state==='idle'?0:50)-Math.hypot(q.x-b.x,q.z-b.z)).slice(0,free);
    if(!s.length){ EE.toast('Keine Krieger frei – bilde welche in der Kriegerhütte aus'); return; }
    s.forEach(u=>cmdGarrison(u,b)); EE.toast(s.length+' Krieger '+(s.length>1?'gehen':'geht')+' in den Wachturm');
  } else if(a==='crewout'){ crewOut(G.selB); drawPanel();
  } else if(a==='togate'){ const w=G.selB; if(!canPay(p,BUILD.gate.cost)){ EE.sfx('error'); EE.toast('Tor: '+missingTxt(p,BUILD.gate.cost)); return; }
    // Breites Tor: das angetippte Stück und seine Nachbarn werden zu EINEM Tor (Steinzeit ca. 5 m, später breiter für Panzer)
    const parts=gateParts(w);
    pay(p,BUILD.gate.cost);
    const ks=[], a0=w.seg.ang||0; let sx=0, sz=0, len=0;
    for(const q of parts){ q.seg.ks.forEach(k=>ks.push(k)); sx+=q.x; sz+=q.z; len+=q.seg.len||1; q.quietRemove=true; destroyBuilding(q); G.scene.remove(q.ring); }
    // Mitte = zwischen den beiden äußeren Enden (genau dort, wo die Lücke entsteht)
    const ux=Math.cos(a0), uz=Math.sin(a0), f=parts[0], l=parts[parts.length-1], pf=-(f.seg.len||1)/2, pl=(l.x-f.x)*ux+(l.z-f.z)*uz+(l.seg.len||1)/2, pm=(pf+pl)/2;
    const g=addWall(0, {ks:[...new Set(ks)], x:f.x+ux*pm, z:f.z+uz*pm, len:pl-pf, gate:true}, a0, w.wallId, false);
    G.units.filter(u=>u.owner===0 && u.kind==='worker' && !u.inside && !u.dead).sort((a,b)=>Math.hypot(a.x-g.x,a.z-g.z)-Math.hypot(b.x-g.x,b.z-g.z)).slice(0,2).forEach(u=>cmdBuild(u,g));
    G.selB=null; EE.toast('Tor wird gebaut'); EE.sfx('place');
  } else if(a==='b-tc'){ if(!canPay(p,bcost(0,'tc'))){ EE.sfx('error'); EE.toast('Stadtzentrum: '+missingTxt(p,bcost(0,'tc'))); return; } startPlace('tc');
  } else if(a==='b-wall'){ startWall('wall');
  } else if(a==='b-road'){ startWall('road');
  } else if(a==='dip'){ openDip('rel');
  } else if(a.startsWith('b-')){
    const kind = a.slice(2);
    if(tutLocked(kind)){ EE.sfx('error'); EE.toast('🔒 Zuerst Holzfällerhütte und Steinmetz bauen – Hütten, Wege und Lager gehen schon'); return; }
    if(!isUnlocked(0,kind)){ EE.sfx('error'); EE.toast(REQB[kind]&&!hasB(0,REQB[kind]) ? '🔒 '+BUILD[kind].name+': baue zuerst eine '+BUILD[REQB[kind]].name : '🔒 '+BUILD[kind].name+': erst „'+TECH[UNLOCK[kind]].n+'“ in der Forschungshütte erforschen'); return; }
    if(!canPay(p,bcost(0,kind))){ EE.sfx('error'); EE.toast(BUILD[kind].name+': '+missingTxt(p,bcost(0,kind))); return; }
    startPlace(kind);
  }
  updateHUD(); drawPanel();
}

/* ============================================================
   DIPLOMATIE & HANDEL (wie in Empire Earth 2): Bündnis, Neutral, Krieg, Tribut, Rohstoffhandel
   Neutrale und verbündete Völker greifen nicht an.
   ============================================================ */
const DIP_DE = {ally:'Verbündet', neutral:'Neutral', enemy:'Krieg'}, DIP_IC = {ally:'🤝', neutral:'🕊️', enemy:'⚔️'};
const RES_VAL = {food:1, wood:1, stone:1.3, gold:2};
const dipSVG = () => '<svg viewBox="0 0 24 24"><path d="M2 11l4-4 4 2 3-2 4 1 5 4-3 3-2-1-4 4q-1 1-2 0l-6-5z" fill="#e8b64a"/><path d="M9 13l2 2M11 11l3 3M13 10l3 3" stroke="#7a4a12" stroke-width="1.3" stroke-linecap="round"/></svg>';
function initDip(){
  G.dip = {};
  // V3.51: wie in der Steinzeit kennt sich am Anfang niemand – alle neutral, außer du hast Feind oder Verbündeter gewählt
  for(let i=1;i<G.players.length;i++){ const P=G.players[i];
    G.dip[i] = P.ally0 ? {state:'ally', mood:80, ask:200, hard:false, greed:.6+G.rand()*1.2}
      : {state:(P.foe0||P.ally0===undefined||(EE.S.sdip|0)===1)?'enemy':'neutral',   /* V3.54: „Alle im Krieg“ unter Mehr */ mood:Math.round((G.rand()-.5)*40), ask:120+G.rand()*200, hard:G.rand()<.3, greed:.6+G.rand()*1.2, warT:300+G.rand()*400}; }   // greed: jedes Volk verhandelt anders (gierig oder genügsam)   // hard = unversöhnlich: im Krieg kein Bündnis, auch nicht für Gold
  G.dipUI = {tab:'rel', who:1, give:'wood', get:'gold', amt:50};
  // V1.02: natürliche Partner – Italien bietet dem Vatikan sehr früh ein Bündnis an (nicht schon am Anfang)
  G.allWar=(EE.S.sdip|0)===1;   // „Krieg gegen alle“: alle starten im Krieg (auch die Computer-Länder untereinander) – Frieden und Bündnisse gehen, sind aber schwerer und teurer
  G.pacts=[]; for(let a=0;a<G.players.length;a++) for(let b=a+1;b<G.players.length;b++) if(pact(a,b)) G.pacts.push({a,b,t:G.allWar?420+G.rand()*180:120+G.rand()*60});   // Krieg gegen alle: Bündnis möglich, nur später   // Minute 2 bis 3 – wenn das Dorf läuft
}
function pactTick(){ for(const P of (G.pacts||[])){ if(P.done || G.t<P.t) continue;
  if(P.a===0){ if(G.dip[P.b].state==='ally'){ P.done=1; continue; }
    const tc=G.players[0].tc, fight=tc && G.units.some(u=>!u.dead && hostile(0,u.owner) && isSoldier(u) && (u.x-tc.x)**2+(u.z-tc.z)**2<900);
    if(G.offer || G.dipOpen || G.mkOpen || (G.tut|0)<TUT.length || fight){ P.t=G.t+8; continue; }   // nie mitten in etwas anderem
    const enc=[civBase(P.a),civBase(P.b)].find(n=>PACTS.some(([x])=>x===n)), host=[civBase(P.a),civBase(P.b)].find(n=>n!==enc);
    G.pactLine = civBase(P.b)===enc   // der König, der spricht: das kleine Land drinnen oder das große drumherum
      ? pick(['Wir sind Nachbarn im selben Land – lasst uns zusammenhalten!','Unser kleines Reich liegt mitten in eurem. Seien wir Freunde für immer!','Von allen Seiten umgeben – aber nicht allein. Seid unsere Verbündeten!','Wir teilen dasselbe Land – lasst uns auch dieselben Feinde teilen!'])
      : pick(['Ihr liegt mitten in unserem Land – wir beschützen euch. Seid unsere Verbündeten!','Was wäre '+host+' ohne '+enc+'? Lasst uns ein ewiges Bündnis schließen!','Wir teilen dasselbe Land – lasst uns auch dieselben Feinde teilen!','Kein Feind soll euch erreichen, ohne an uns vorbeizukommen. Schlagt ein!']);
    showOffer(P.b,'ally'); G.pactLine=null; if(G.offer&&G.offer.i===P.b) P.done=1; else P.t=G.t+10; }
  else { setAiRel(P.a,P.b,'ally',true); P.done=1; } } }   // zwei Computer-Länder: still, mit kurzer Meldung
const PACTS=[['Vatikan','Italien'],['San Marino','Italien'],['Lesotho','Südafrika']];   // Staaten, die komplett in einem anderen liegen
const civBase = i => { const p=G.players[i]; return p && p.civ ? p.civ[0] : ''; };
function pact(a,b){ const A=civBase(a), B=civBase(b); return PACTS.some(([x,y])=>(A===x&&B===y)||(A===y&&B===x)); }
const hostile = (a,b) => { if(a===b) return false; const o=a===0?b:b===0?a:-1; if(o<0) return aiRel(a,b)==='enemy'; return G.dip[o].state==='enemy'; };
/* V4.10: Beziehungen der KI-Völker untereinander (Bündnis / Neutral / Krieg) – sichtbar im Bündnisfenster */
function aiRel(a,b){ if(a===b) return 'ally'; if(a===0) return G.dip[b]?G.dip[b].state:'neutral'; if(b===0) return G.dip[a]?G.dip[a].state:'neutral';
  const A=G.adip||(G.adip={}), k=a<b?a+','+b:b+','+a; return A[k]||(G.allWar?'enemy':'neutral'); }
const aiAtWar = id => G.players.some(q=>q.id && q.id!==id && !q.out && aiRel(id,q.id)==='enemy');
function setAiRel(a,b,st,msg){ if(a===b||!a||!b) return; if(st!=='ally' && pact(a,b) && aiRel(a,b)==='ally') return;   // einmal verbündet, hält es const A=G.adip||(G.adip={}), k=a<b?a+','+b:b+','+a; if(A[k]===st) return; A[k]=st;
  if(st==='enemy'){ (G.news||(G.news=[])).push({a,b,t:G.t}); if(G.news.length>12) G.news.shift(); }
  if(msg){ const pa=G.players[a], pb=G.players[b]; EE.toast((st==='ally'?'🤝 ':st==='enemy'?'⚔ ':'🕊️ ')+cnD(pa)+' und '+cnD(pb)+(st==='ally'?' sind jetzt verbündet':st==='enemy'?' führen Krieg':' schließen Frieden')); }
  if(G.dipOpen && G.dipUI && G.dipUI.tab==='rel') renderDip(); }
function updateAiDip(){ const L=G.players.filter(p=>p.id && !p.out); if(L.length<2) return;
  const a=L[(G.rand()*L.length)|0], b=L[(G.rand()*L.length)|0]; if(a===b) return; const st=aiRel(a.id,b.id);
  const ta=a.tc||a, tb=b.tc||b, near=(a.tc&&b.tc)? Math.hypot(ta.x-tb.x,ta.z-tb.z) < regS()*2.2 : false;
  const commonFoe=L.some(c=>c!==a&&c!==b&&aiRel(a.id,c.id)==='enemy'&&aiRel(b.id,c.id)==='enemy') || (G.dip[a.id].state==='enemy'&&G.dip[b.id].state==='enemy');
  const r=G.rand(), mi=Math.min(G.t/1200,1);   // am Anfang ruhig, mit der Zeit mehr Bewegung
  const AW=G.allWar?.45:1;   // Krieg gegen alle: Frieden und Bündnisse seltener
  if(st==='neutral'){ if(commonFoe && r<.35*AW) setAiRel(a.id,b.id,'ally',true); else if(near && G.t>600 && r<.18*mi) setAiRel(a.id,b.id,'enemy',true); else if(!near && r<.06*mi*AW) setAiRel(a.id,b.id,'ally',true); }
  else if(st==='enemy'){ if(r<.12*AW) setAiRel(a.id,b.id,'neutral',true); }
  else if(st==='ally'){ if(!commonFoe && r<.05) setAiRel(a.id,b.id,'neutral',true); } }
function setDip(i, st, quiet){
  if(st!=='ally' && pact(0,i) && G.dip[i].state==='ally'){ if(!quiet) EE.toast('🤝 '+NM(G.players[i])+' ist euer fester Verbündeter – diese Freundschaft hält immer'); return; }   // V1.02: feste Freundschaft bleibt
  const d=G.dip[i], p=G.players[i];
  d.state=st;
  if(!quiet){ EE.toast(NM(p)+': '+(st==='ally'?'Wir sind jetzt Verbündete!':st==='neutral'?'Frieden – wir lassen uns in Ruhe.':'Krieg!')); EE.sfx(st==='enemy'?'error':'done', .8); }
  if(G.dipOpen) renderDip();
}
function relDots(i){ const al=[], en=[]; for(const q of G.players){ if(!q.id||q.id===i||q.out) continue; const r=aiRel(i,q.id); if(r==='ally') al.push(q); else if(r==='enemy') en.push(q); }
  if(!al.length && !en.length) return ''; const dot=(q,c)=>`<i class="rd ${c}" style="background:#${COLORS[q.id].toString(16).padStart(6,'0')}"></i>`;
  return `<span class="drel" title="${al.length?'Verbündet mit: '+al.map(q=>NM(q)).join(', '):''}${al.length&&en.length?' · ':''}${en.length?'Krieg mit: '+en.map(q=>NM(q)).join(', '):''}">${al.length?'🤝'+al.slice(0,5).map(q=>dot(q,'a')).join(''):''}${en.length?'⚔'+en.slice(0,5).map(q=>dot(q,'e')).join(''):''}</span>`; }
function propose(i, st){
  const d=G.dip[i], p=G.players[i]; EE.click();
  if(st===d.state) return;
  if(st==='enemy'){ if(d.state==='ally'){ d.betray=(d.betray||0)+1; d.grudge=G.t+900+600*d.betray; d.mood=Math.max(-100,d.mood-60); } else d.mood=Math.max(-100,d.mood-40); setDip(i,'enemy'); return; }
  if((d.grudge||0)>G.t && st==='ally' && G.rand()<.4+.15*(d.betray||0)){ d.mood=Math.max(-100,d.mood-3); G.dipUI.bribe=null;
    dipMsg(NM(p)+': „Nein. Ihr habt uns verraten – wir wollen nicht, egal was ihr bietet.“'); EE.sfx('error',.6); return; }
  if(d.hard && d.state==='enemy' && st==='ally'){ d.mood=Math.max(-100,d.mood-5); G.dipUI.bribe=null;
    EE.toast(CN(p)+' '+cv(p,'ist','sind')+' unversöhnlich – kein Bündnis, auch nicht für Gold'); EE.sfx('error',.6); if(G.dipOpen) renderDip(); return; }
  const need = dipNeed(d.state, st);
  const bonus = (G.rand()-.5)*14;
  /* V4.09: ein Bündnis gibt es nie umsonst – immer mit Preis */ if(st!=='ally' && d.mood+bonus >= need){ d.mood=Math.min(100,d.mood+5); setDip(i,st); }
  else { d.mood=Math.max(-100,d.mood-3); EE.sfx('error',.6);
    // Bestechung: sie nennen einen Preis in Gold, für den sie doch zustimmen
    G.dipUI.bribe = {i, st, want: bribeWant(i, st), pts: (st==='ally'||d.state==='enemy') ? dealPts(i,st) : 0}; G.dipUI.own=null;
    if(G.dipOpen) renderDip(); bribeBox(); }
}
// Neutrale nehmen Freundschaft schnell und billig an, Kriegsgegner wollen viel mehr
function dipNeed(from, to){ return from==='enemy' ? (to==='ally' ? 60 : 5) : (to==='ally' ? 15 : -10); }
function bribeCost(i, st){
  const d=G.dip[i], war = d.state==='enemy';
  const gap = Math.max(0, dipNeed(d.state, st) + 10 - d.mood);
  // reiche Völker lassen sich schwer kaufen, arme sind billig; dazu der eigene Charakter (greed)
  const rich = 1 + Math.min(2, (G.players[i].res.gold||0)/800);
  const c = (war ? 150 + gap*6 : 40 + gap*2) * (d.greed||1) * rich * [.8,1,1.35][G.players[i].diff|0] * ((d.grudge||0)>G.t ? 3+(d.betray||1) : 1);   // nach Verrat sehr teuer
  return Math.ceil(c*(G.allWar?1.6:1)/RES_VAL.gold/10)*10;   // Krieg gegen alle: 60 % teurer
}
// V2.35: jedes Volk will für ein Bündnis etwas anderes – was ihm gerade fehlt, dazu seine Lieblingsware
function bribeWant(i, st){
  const p=G.players[i], d=G.dip[i], val=bribeCost(i, st)*RES_VAL.gold, R=['food','wood','stone','gold'];
  if(!d.likes) d.likes=R[(G.rand()*4)|0];
  const sc=R.map(r=>[r, (p.res[r]||0)*RES_VAL[r]*(r===d.likes?.35:1)]).sort((a,b)=>a[1]-b[1]);
  const parts = val<140 ? [[sc[0][0],1]] : [[sc[0][0],.65],[sc[1][0],.35]], w={};
  for(const [r,f] of parts) w[r]=Math.max(10, Math.ceil(val*f/RES_VAL[r]/10)*10);
  if(st==='ally' || (st==='neutral' && d.state==='enemy')){ const pts=dealPts(i,st); return dealMix(pts, p.res, sc.map(x=>x[0])); }   // V4.10: Preis nach Epochen-Tabelle, gemischt aus dem, was ihnen fehlt
  return w;
}
const wantTxt = w => Object.entries(w).map(([r,a])=>`${ICON[r]} ${a} ${RES_DE[r]}`).join(' + ');
function ownOffer(){ const U=G.dipUI, B=U.bribe, O=U.own; if(!B||!O) return; const d=G.dip[B.i], p=G.players[B.i];
  const w={}; for(const r of ['food','wood','stone','gold']) if(O[r]>0) w[r]=O[r]; const val=dealVal(w), pts=B.pts||dealVal(B.want);
  if(!val){ EE.sfx('error'); dipMsg('Stelle mit + zusammen, was du bieten willst'); return; }
  const ok = val>=pts || (val>=pts*.9 && G.rand() < .4+Math.max(0,d.mood)/200);
  if(!ok){ d.mood=Math.max(-100,d.mood-1); EE.sfx('error',.6); dipMsg(NM(p)+': „Das ist zu wenig – es fehlen noch '+Math.ceil(pts-val)+' an Wert.“'); return; }
  B.want=w; U.own=null; payBribe(); }
function payBribe(){
  const B=G.dipUI.bribe; if(!B) return;
  const me=G.players[0], p=G.players[B.i], d=G.dip[B.i];
  const miss=Object.entries(B.want).filter(([r,a])=>me.res[r]<a);
  if(miss.length){ EE.sfx('error'); dipMsg('Dir fehlen '+miss.map(([r,a])=>Math.ceil(a-me.res[r])+' '+RES_DE[r]).join(' und ')); return; }
  const R0=tradeRoute(0,B.i,true); if(R0.err){ EE.sfx('error'); dipMsg(R0.err); return; }
  const need=Object.values(B.want).reduce((s2,a)=>s2+carriersNeeded(a),0), have=carriersFor(0,999,R0.A).length;
  if(!R0.sea && have<need){ EE.sfx('error'); dipMsg('Du brauchst '+need+' Bürger, um die Geschenke zu bringen – du hast nur '+have+' freie'); return; }
  if(R0.sea){ const e=seaErr(0,B.i); if(e){ EE.sfx('error'); dipMsg(e); return; } }   // V1.0: übers Meer per Floß
  escortAsk(B.i, wantTxt(B.want)+' → '+NM(p), (esc,via)=>payBribe0(B, esc, via)); }
function payBribe0(B, esc, via){ const p=G.players[B.i], d=G.dip[B.i];
  let sent=0, k=0; for(const [r,a] of Object.entries(B.want)){ const S=sendGoods({from:0, to:B.i, give:{r,a}, kind:'gift', via, escort:k++===0?esc|0:0}); if(S.err){ EE.sfx('error'); dipMsg(S.err); if(!sent) return; } else sent+=S.n||0; }   // V1.0: nur zusagen, wenn wirklich jemand losgeht
  G.dipUI.bribe=null; G.dipUI.own=null;
  d.mood = Math.min(100, Math.max(d.mood, dipNeed(d.state,B.st)) + 12);
  setDip(B.i, B.st); dipMsg(NM(p)+': „Abgemacht – '+(B.st==='ally'?'wir sind jetzt Verbündete!':'wir schließen Frieden.')+'“ '+sent+' Bürger bringen die Geschenke.'); EE.sfx('fanfare',.6); updateHUD(); if(G.dipOpen) renderDip();
}
/* ============================================================
   HANDEL ÜBER DEN MARKTPLATZ (V2.38)
   Handeln und Schenken geht nur von Markt zu Markt. In der Steinzeit tragen Bürger die Ware (je 25).
   Feinde können die Träger überfallen – dann ist die Ladung weg. Später je Epoche andere Transportmittel.
   ============================================================ */
const TRANSPORT = [ {who:'Bürger', one:'Bürger', cap:25, goldInstant:false} ];   // später: Karren, Schiffe, LKW … ab Neuzeit Gold sofort
const tport = () => TRANSPORT[Math.min(TRANSPORT.length-1, G.era|0)];
function marketOf(o, near){ let b=null, bd=1e9;
  for(const m of G.builds) if(m.owner===o && m.kind==='market' && m.built>=1 && !m.dead){ const d=near?Math.hypot(m.x-near.x,m.z-near.z):0; if(d<bd){ bd=d; b=m; } }
  return b; }
function buildLand(){ const cs=16, w=Math.ceil(G.NX/cs), h=Math.ceil(G.NZ/cs), id=new Int32Array(w*h), land=new Uint8Array(w*h);
  for(let j=0;j<h;j++) for(let i=0;i<w;i++) land[j*w+i] = coarseH((i+.5)*cs-G.NX/2,(j+.5)*cs-G.NZ/2) > WATER_Y+.1 ? 1 : 0;
  let n=0; const st=[];
  for(let k=0;k<w*h;k++){ if(!land[k]||id[k]) continue; id[k]=++n; st.push(k);
    while(st.length){ const q=st.pop(), qi=q%w, qj=(q/w)|0;
      for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){ const a=qi+di, b=qj+dj; if(a<0||b<0||a>=w||b>=h) continue; const k2=b*w+a; if(land[k2]&&!id[k2]){ id[k2]=n; st.push(k2); } } } }
  G.land={cs,w,h,id}; }
function landId(x,z){ if(!G.land) buildLand(); const C=G.land, i=clamp(((x+G.NX/2)/C.cs)|0,0,C.w-1), j=clamp(((z+G.NZ/2)/C.cs)|0,0,C.h-1);
  for(let r=0;r<5;r++) for(let dj=-r;dj<=r;dj++) for(let di=-r;di<=r;di++){ const a=i+di, b=j+dj; if(a>=0&&b>=0&&a<C.w&&b<C.h&&C.id[b*C.w+a]) return C.id[b*C.w+a]; }
  return 0; }
// Prüft, ob zwischen zwei Völkern gehandelt werden kann; gibt Märkte oder eine Fehlermeldung zurück
function tradeRoute(from, to, soft){
  const A = marketOf(from) || (soft && G.players[from].tc), B = A && (marketOf(to, A) || (soft && G.players[to].tc));
  const P=G.players[from], Q=G.players[to];
  if(!A) return {err: from===0 ? 'Du brauchst zuerst einen Marktplatz – nur von Markt zu Markt kann gehandelt werden' : NM(P)+' '+cv(P,'hat','haben')+' noch keinen Marktplatz'};
  if(!B) return {err: to===0 ? 'Du brauchst zuerst einen Marktplatz – nur von Markt zu Markt kann gehandelt werden' : NM(Q)+' '+cv(Q,'hat','haben')+' noch keinen Marktplatz'};
  if(landId(A.x,A.z)!==landId(B.x,B.z)) return {err:'Kein Landweg – übers Wasser geht nur das Floß ('+RAFT_CAP+' je Fahrt)', A, B, sea:true};
  return {A,B}; }
function carriersFor(o, n, A){
  const ws=G.units.filter(u=>u.owner===o && u.kind==='worker' && !u.dead && !u.inside && u.state!=='trade' && !u.manual && !u.homeless && u.ageSt!=='greis');
  ws.sort((a,b)=>(a.state==='idle'?0:1)-(b.state==='idle'?0:1) || Math.hypot(a.x-A.x,a.z-A.z)-Math.hypot(b.x-A.x,b.z-A.z));
  return ws.slice(0,n); }
const carriersNeeded = a => Math.ceil(a/tport().cap);
// Begleitschutz (V2.39): freie Krieger laufen mit den Trägern und wehren Überfälle ab
function freeSoldiers(o, near){ const ss=G.units.filter(u=>u.owner===o && isSoldier(u) && !u.dead && !u.inside && !u.help && !u.escort && u.state!=='garrison' && u.state!=='attack' && !u.manual);
  if(near) ss.sort((a,b)=>Math.hypot(a.x-near.x,a.z-near.z)-Math.hypot(b.x-near.x,b.z-near.z)); return ss; }
// Gefährlicher Weg: feindliche Krieger, Türme oder Raubtiere in der Nähe der Strecke
function routeDanger(o, A, B){ const L=Math.hypot(B.x-A.x,B.z-A.z), n=Math.max(2,Math.ceil(L/25)); let k=0;
  for(const u of G.units){ if(u.dead||u.inside||!isSoldier(u)||!hostile(o,u.owner)) continue;
    for(let i=0;i<=n;i++){ const x=lerp(A.x,B.x,i/n), z=lerp(A.z,B.z,i/n); if(Math.hypot(u.x-x,u.z-z)<22){ k++; break; } } }
  for(const b of G.builds){ if(b.dead||b.kind!=='tower'||!hostile(o,b.owner)) continue;
    for(let i=0;i<=n;i++){ const x=lerp(A.x,B.x,i/n), z=lerp(A.z,B.z,i/n); if(Math.hypot(b.x-x,b.z-z)<20){ k+=3; break; } } }
  return k; }
// Ware losschicken: give = {r,a} geht hin, back = {r,a} kommt zurück (Handel). Liefert {n} oder {err}
function sendGoods(o){
  const {from, to, give, back, kind} = o, cap=o.cap||tport().cap, R=tradeRoute(from, to, kind==='offer'||kind==='gift');   // V1.01: Geschenke gehen auch ohne Markt – dann von/zum Stadtzentrum
  if(from!==0 && !o.via && !R.sea && R.A && R.B && aiWantsRaft(from, to, R)) o.via='raft';   // V1.01: KI nimmt lieber das Floß – schneller und sicherer
  if(back && o.tfee==null) o.tfee = transFee((o.via==='raft'||R.sea)?'raft':'feet', give.a, false);
  if((o.via==='raft' || R.sea) && R.A && R.B){ const S0=raftGoods(o, R); if(to===0 && from!==0 && S0 && !S0.err) tripMsg('🛶 '+NM(G.players[from])+' '+cv(G.players[from],'schickt','schicken')+' dir '+give.a+' '+RES_DE[give.r]+' per Floß – ohne Begleitschutz'); return S0; }
  if(R.err) return R;
  const P=G.players[from], Q=G.players[to];
  if(give.r==='gold' && tport().goldInstant){ P.res.gold-=give.a; Q.res.gold+=give.a; return {n:0, instant:true}; }
  const n=Math.ceil(give.a/cap), ws=carriersFor(from, n, R.A);
  if(ws.length<n) return {err: from===0 ? 'Du brauchst '+n+' Bürger, um '+give.a+' '+RES_DE[give.r]+' zu senden – du hast nur '+ws.length+' freie' : NM(P)+' '+cv(P,'hat','haben')+' nicht genug Bürger zum Tragen', need:n, have:ws.length};
  if(avail(from,give.r) < give.a) return {err:'Nicht genug freies '+RES_DE[give.r]+(resv(from,give.r)?' (Rest ist am Markt angeboten)':'')};
  P.res[give.r]-=give.a; if(back) Q.res[back.r]-=back.a;
  const T={from, to, A:R.A, B:R.B, give, back, kind, members:[], delivered:0, returned:0, lostG:0, lostB:0, t0:G.t, msg:o.msg||null};
  let left=give.a;
  for(const u of ws){ const sh=Math.min(cap,left); left-=sh;
    u.trip=T; u.tp={ph:'go', give:sh, back: back ? Math.round(back.a*sh/give.a) : 0, done:false}; u.tradeMemo={lastType:u.lastType};
    u.state='trade'; u.target=null; u.site=null; u.carry.type=give.r; u.carry.amt=sh; u.pin=false; u.hold=false; moveTo(u, R.A.x, R.A.z); T.members.push(u); }
  if(back){ const fix=back.a-T.members.reduce((a,u)=>a+u.tp.back,0); if(T.members.length) T.members[T.members.length-1].tp.back+=fix; }
  let esc = o.escort|0; if(from!==0 && esc===0 && !o.escFix){ const fA=freeSoldiers(from,R.A).length, dg=routeDanger(from,R.A,R.B)>0;   // V1.0: KI entscheidet selbst – hat sie Krieger frei, gibt sie Schutz mit (auf gefährlichen Wegen mehr), ein paar bleiben daheim
    esc = fA>=4 ? Math.min(dg?5:2, fA-2) : (dg && fA>0 ? Math.min(2,fA) : 0); }
  T.escorts=[]; if(esc>0) for(const s2 of freeSoldiers(from, R.A).slice(0, esc===99?999:esc)){ s2.escort=T; s2.escHome={x:s2.x,z:s2.z,post:s2.post}; s2.pin=false; T.escorts.push(s2); }
  T.escN=T.escorts.length; if(back && T.escN) T.fee=T.escN*ESC_FEE; if(back && o.tfee) T.tfee=o.tfee;   // V1.0: Begleitschutz kostet den Käufer eine Gebühr – fällig, wenn Ware ankommt
  (G.trips||(G.trips=[])).push(T); if(from===0 || to===0) updateHUD();
  if(to===0 && from!==0) setTimeout(()=>{ if(G && G.trips && G.trips.includes(T)) tripMsg('📦 '+NM(P)+': '+give.a+' '+RES_DE[give.r]+' '+(T.escorts.length?'unterwegs zu dir – 🛡️ '+T.escorts.length+' Krieger begleiten die Träger':'unterwegs zu dir – ohne Begleitschutz')); }, 1600);   // V1.0: du erfährst, ob deine Ware geschützt wird
  return {n:ws.length, T};
}
function tradeArrive(u){
  const T=u.trip, P=u.tp;
  if(P.ph==='go'){ P.ph='out'; moveTo(u, T.B.x, T.B.z); return; }
  if(P.ph==='out'){ G.players[T.to].res[T.give.r]+=P.give; T.delivered+=P.give; P.delivered=true;
    if((T.fee||T.tfee) && !T.feePaid){ T.feePaid=1; const Q=G.players[T.to], want=(T.fee||0)+(T.tfee||0), f=Math.min(want, Math.floor(Q.res.gold||0)); Q.res.gold-=f; G.players[T.from].res.gold+=f;
      if(f>0 && (T.to===0||T.from===0)) tripMsg('💰 '+(T.fee?'Begleitschutz-Gebühr '+T.fee:'')+(T.fee&&T.tfee?' + ':'')+(T.tfee?'Transport '+T.tfee:'')+' = '+f+' Gold '+(T.to===0?'an '+NM(G.players[T.from])+' bezahlt':'von '+NM(Q)+' erhalten')); }
    if(T.back && P.back>0){ u.carry.type=T.back.r; u.carry.amt=P.back; P.ph='back'; } else { u.carry.amt=0; P.ph='home'; }
    moveTo(u, T.A.x, T.A.z); if(T.to===0) updateHUD(); return; }
  if(P.ph==='back'){ G.players[T.from].res[T.back.r]+=P.back; T.returned+=P.back; u.carry.amt=0; if(T.from===0) updateHUD(); }
  tradeDone(u);
}
function tradeDone(u){ const P=u.tp; if(P) P.done=true; const lt=u.tradeMemo&&u.tradeMemo.lastType; u.trip=null; u.tp=null; u.state='idle'; u.path=null;
  if(lt){ const r=nearestRes(lt,u.x,u.z,40,u.owner); if(r) cmdGather(u,r); } }
// Meldungen: Ankunft beim anderen Markt und Rückkehr; Überfälle zählen
function updateEscorts(T){
  if(!T.escorts || !T.escorts.length) return;
  const cs=T.members.filter(u=>!u.dead && u.tp && !u.tp.done), lead=cs[0];
  T.escorts=T.escorts.filter(s2=>!s2.dead);
  if(!lead){ for(const s2 of T.escorts){ s2.escort=null; const h=s2.escHome||{}; s2.post=h.post||null; if(h.x!=null) cmdMove(s2,h.x,h.z); } T.escorts=[]; return; }
  T.escorts.forEach((s2,k)=>{
    if(s2.state==='attack' && alive(s2.target) && Math.hypot(s2.target.x-lead.x,s2.target.z-lead.z)<26) return;
    // Feind in der Nähe der Träger? Angreifen
    let f=null, fd=14; for(const c of cs){ const e=nearestFoe(c, fd); if(e && !e.deer){ f=e; break; } }
    if(!f){ const e=nearestFoe(s2, 10); if(e) f=e; }
    if(f){ if(s2.target!==f){ cmdAttack(s2,f); T.fought=(T.fought||0)+1; } return; }
    const a=k/Math.max(1,T.escorts.length)*6.283+(lead.face||0), tx=lead.x+Math.cos(a)*2.6, tz=lead.z+Math.sin(a)*2.6;
    if(Math.hypot(s2.x-tx,s2.z-tz)>3.2 && (s2.state!=='move' || !s2.goal || Math.hypot(s2.goal.x-tx,s2.goal.z-tz)>4)){ s2.post=null; cmdMove(s2,tx,tz); } });
}
function updateTrips(){
  if(!G.trips || !G.trips.length) return;
  for(const T of G.trips) updateEscorts(T);
  for(let i=G.trips.length-1;i>=0;i--){ const T=G.trips[i], P=G.players[T.from], Q=G.players[T.to], R=RES_DE[T.give.r];
    for(const u of T.members){ if(u.tp && !u.tp.done && (u.dead || u.state!=='trade')){
        if(u.dead){ const rb=u.robBy!=null && u.robBy!==u.owner && G.players[u.robBy] ? u.robBy : null;
          if(u.tp.ph==='go'||u.tp.ph==='out'){ T.lostG+=u.tp.give;
            if(rb!=null){ G.players[rb].res[T.give.r]+=u.tp.give; (T.rob||(T.rob={}))[rb]=(T.rob[rb]||0)+u.tp.give; }   // der Räuber nimmt die Ware mit
            if(T.back && u.tp.back>0){ Q.res[T.back.r]+=u.tp.back; T.refund=(T.refund||0)+u.tp.back; } }   // bezahlt wird nur, was ankommt
          else if(u.tp.ph==='back'){ T.lostB+=u.tp.back; if(rb!=null){ G.players[rb].res[T.back.r]+=u.tp.back; (T.rob||(T.rob={}))[rb]=(T.rob[rb]||0); } } }
        else if(u.state!=='trade' && (u.tp.ph==='go'||u.tp.ph==='out')){ /* umgeleitet: die Ware bleibt beim Bürger und wird im eigenen Lager abgegeben */ }
        u.tp.done=true; u.tp.ph='x'; } }
    const outDone = T.members.every(u=>!u.tp || u.tp.done || u.tp.ph==='back' || u.tp.ph==='home');
    if(outDone && !T.saidOut){ T.saidOut=true;
      if(T.delivered>0){
        if(T.kind==='trade' && T.from===0) EE.toast('📦 Deine Bürger sind bei '+cnD(Q)+' angekommen – sie kommen mit '+RES_DE[T.back.r]+' zurück');
        else if(T.from===0){ const d=G.dip[T.to]; if(d) d.mood=Math.min(100, d.mood+Math.round(T.delivered*RES_VAL[T.give.r]/6));
          tripMsg(NM(Q)+': „Vielen Dank für '+T.delivered+' '+R+'!“'); EE.sfx('fanfare',.45); }
        else if(T.to===0){ tripMsg('📦 '+T.members.length+' '+tport().who+' von '+cnD(P)+' haben '+T.delivered+' '+R+' gebracht'+(T.msg?' – '+T.msg:'')); EE.sfx('confirm'); } }
      if(T.lostG>0 && (T.from===0||T.to===0)){ const tot=T.give.a, rob=Object.keys(T.rob||{}).map(k=>NM(G.players[k])).join(', '), es=T.escN?' trotz '+T.escN+' Kriegern Begleitschutz':'';
        if(T.delivered<=0) tripMsg('❌ Lieferung fehlgeschlagen'+es+' – alle Träger überfallen, '+tot+' '+R+' verloren'+(rob?' (geraubt von '+rob+')':'')+(T.refund?' · '+T.refund+' '+RES_DE[T.back.r]+' gehen zurück an '+(T.to===0?'dich':NM(Q)):''));
        else tripMsg('⚠️ Ware nicht vollständig angekommen'+es+': '+T.delivered+' von '+tot+' '+R+(rob?' – '+T.lostG+' geraubt von '+rob:' – '+T.lostG+' verloren')+(T.refund?' · bezahlt wird nur für '+T.delivered:''));
        EE.sfx('error',.6); }
      else if(T.fought && T.from===0) tripMsg('⚔️ Dein Begleitschutz hat einen Überfall abgewehrt!'); }
    if(T.members.every(u=>!u.tp || u.tp.done)){
      if(T.kind==='trade' && T.from===0){ if(T.returned>0) tripMsg('✓ Handel abgeschlossen: '+T.returned+' '+RES_DE[T.back.r]+' sind im Lager'); if(T.lostB>0) tripMsg('⚠️ Träger auf dem Rückweg überfallen – '+T.lostB+' '+RES_DE[T.back.r]+' verloren'); EE.sfx('confirm'); }
      if(T.escorts && T.escorts.length){ for(const s2 of T.escorts){ if(s2.dead) continue; s2.escort=null; const h=s2.escHome||{}; s2.post=h.post||null; if(h.x!=null) cmdMove(s2,h.x,h.z); } T.escorts=[]; }
      G.trips.splice(i,1); }
  }
}
function tripMsg(t){ if(G.dipUI && $('#dip') && !$('#dip').classList.contains('hidden')) dipMsg(t); else EE.toast(t); }
const tripsOf = o => (G.trips||[]).filter(T=>T.from===o||T.to===o);
function dipMsg(t){ const U=G.dipUI; if(U) U.msg={t, ok:!/nicht|nur |kein|lehn|zu wenig|fehlt|Feind/i.test(t), at:performance.now()}; EE.toast(t);
  if(U && !$('#dip').classList.contains('hidden')){ renderDip(); clearTimeout(U.mT); U.mT=setTimeout(()=>{ if(G && G.dipUI && !$('#dip').classList.contains('hidden')) renderDip(); }, 6100); } }
function sendTribute(i, res, amt){
  const me=G.players[0], p=G.players[i]; EE.click();
  if(me.res[res]<amt){ dipMsg('Nicht genug '+RES_DE[res]); EE.sfx('error'); return; }
  escortAsk(i, ICON[res]+' '+amt+' '+RES_DE[res]+' → '+NM(p), (esc,via)=>sendTribute0(i, res, amt, esc, via)); }
function sendTribute0(i, res, amt, esc, via){
  const me=G.players[0], p=G.players[i];
  if(me.res[res]<amt){ dipMsg('Nicht genug '+RES_DE[res]); EE.sfx('error'); return; }
  const S=sendGoods({from:0, to:i, give:{r:res,a:amt}, kind:'gift', escort:esc|0, via});
  if(S.err){ dipMsg(S.err); EE.sfx('error'); return; }
  if(S.raft){ dipMsg('🛶 Ein Floß bringt '+amt+' '+RES_DE[res]+' übers Wasser zum Markt bei '+cnD(p)); EE.sfx('confirm'); updateHUD(); renderDip(); return; }
  dipMsg('📦 '+S.n+' '+(S.n===1?tport().one:tport().who)+' '+(S.n===1?'bringt':'bringen')+' '+amt+' '+RES_DE[res]+' '+(S.T&&S.T.B&&S.T.B.kind==='market'?'zum Markt':'zum Stadtzentrum')+' bei '+cnD(p)+(S.T&&S.T.escorts.length?' · 🛡️ '+S.T.escorts.length+' Krieger begleiten sie':'')); EE.sfx('confirm');
  updateHUD(); renderDip();
}
// Verbündete um Rohstoffe bitten: hängt vom Charakter ab (großzügig, normal, geizig) und davon, was sie selbst übrig haben
const GEN_DE = g => g>.66 ? 'großzügig' : g<.3 ? 'geizig' : 'normal';
function genOf(i){ const d=G.dip[i]; if(d.gen==null) d.gen = ((Math.sin((G.seed|0)*.013+i*12.9898)*43758.5453)%1+1)%1; return d.gen; }
function askTribute(i, res, amt){
  const me=G.players[0], p=G.players[i], d=G.dip[i], gen=genOf(i); EE.click();
  if(d.state==='enemy'){ dipMsg(CN(p)+' '+cv(p,'lacht','lachen')+' nur – ihr seid im Krieg'); EE.sfx('error',.6); return; }
  if(d.askT && G.t-d.askT<60){ dipMsg(NM(p)+': „Ihr habt doch gerade erst gefragt!“'); EE.sfx('error',.6); return; }
  d.askT=G.t;
  const keep = 150 + (1-gen)*350, spare = Math.max(0, Math.floor(p.res[res]-keep));
  const willing = (d.state==='ally' ? .25 : -.2) + gen*.7 + d.mood/250;
  if(gen<.3 && G.rand() > willing){ d.mood=Math.max(-100,d.mood-3); dipMsg(CN(p)+' '+cv(p,'ist geizig und gibt','sind geizig und geben')+' nichts'); EE.sfx('error',.6); }
  else if(spare<=0){ dipMsg(NM(p)+': „Wir haben selbst kaum '+RES_DE[res]+'.“'); EE.sfx('error',.6); }
  else if(G.rand() > willing){ d.mood=Math.max(-100,d.mood-4); dipMsg(CN(p)+' '+cv(p,'lehnt','lehnen')+' ab'); EE.sfx('error',.6); }
  else { let give=Math.min(amt, spare, Math.round(amt*(gen>.66?1:gen<.3?.4:.75)));
    const g0=give; updateHUD(); renderDip();
    recvAsk(i, ICON[res]+' '+g0+' '+RES_DE[res]+' → '+NM(G.players[0]), {}, (via,esc)=>{   // V1.02: Liefer-Fenster auch für Ware, die zu dir kommt
      let give=g0; const R0=tradeRoute(i,0,true); if(via==='feet' && R0.A) give=Math.min(give, carriersFor(i, 999, R0.A).length*tport().cap);
      const S= give>0 ? sendGoods({from:i, to:0, give:{r:res,a:give}, kind:'gift', via, escort:esc, escFix:true}) : {err:NM(p)+' '+cv(p,'hat','haben')+' keine freien Träger'};
      if(S.err){ dipMsg(S.err); EE.sfx('error',.6); }
      else { d.mood=Math.max(-100,d.mood-(give>=amt?6:3));
        dipMsg(NM(p)+': „Wir schicken dir '+give+' '+RES_DE[res]+(give<amt?' – mehr können wir nicht entbehren':'')+'.“'+(S.n?' '+S.n+' '+tport().who+' sind unterwegs':'')); EE.sfx('confirm'); }
      updateHUD(); renderDip(); });
    return; }
  updateHUD(); renderDip();
}
function demandTribute(i, res, amt){
  const me=G.players[0], p=G.players[i], d=G.dip[i]; EE.click();
  const weaker = p.pop < me.pop*.9 || d.state==='ally';
  if(weaker && d.mood > -25 && p.res[res]>=amt){ updateHUD(); renderDip();
    recvAsk(i, ICON[res]+' '+amt+' '+RES_DE[res]+' → '+NM(G.players[0]), {}, (via,esc)=>{   // V1.02: Liefer-Fenster auch beim Fordern
      const R0=tradeRoute(i,0,true), a2 = via==='feet'&&R0.A ? Math.min(amt, carriersFor(i,999,R0.A).length*tport().cap) : amt;
      const S=sendGoods({from:i, to:0, give:{r:res,a:a2}, kind:'gift', via, escort:esc, escFix:true});
      if(S.err){ dipMsg(S.err); EE.sfx('error',.6); } else { d.mood=Math.max(-100,d.mood-22); dipMsg(CN(p)+' '+cv(p,'beugt','beugen')+' sich – '+a2+' '+RES_DE[res]+' kommen. Aber sie sind verärgert'); EE.sfx('confirm'); }
      updateHUD(); renderDip(); });
    return; }
  else { d.mood=Math.max(-100,d.mood-12); dipMsg(CN(p)+' '+cv(p,'weigert','weigern')+' sich zu zahlen'); EE.sfx('error',.6); }
  updateHUD(); renderDip();
}
// V2.66: Der Preis richtet sich nach dem Vorrat des Partners: hat er viel, gibt er gern; ist es knapp, will er mehr
function stockF(n){ return n>1500?1.2 : n>600?1 : n>250?.75 : .55; }
function needF(n){ return n<150?1.3 : n<500?1.12 : n>2000?.85 : 1; }
function tradeWhy(i, give, get){ const p=G.players[i]; if(!p) return '';
  const g=p.res[get]||0, n=p.res[give]||0;
  return g<120 ? RES_DE[get]+' brauchen sie selbst' : g<250 ? RES_DE[get]+' ist bei ihnen knapp – teurer' : g>1500 ? 'Sie haben viel '+RES_DE[get]+' – günstig' : n<150 ? 'Sie brauchen dringend '+RES_DE[give]+' – sie zahlen mehr' : ''; }
function tradeQuote(i, give, get, amt){
  const d=G.dip[i], p=G.players[i]; if(give===get) return 0;
  if(p && (p.res[get]||0)<120) return 0;   // „brauchen wir selbst“
  const fair = amt*RES_VAL[give]/RES_VAL[get];
  const rate = (d.state==='ally'?1:.8) * (1 + d.mood/500) * (p?stockF(p.res[get]||0)*needF(p.res[give]||0):1);
  return Math.max(0, Math.floor(fair*Math.min(1.35,rate)));
}
function doTrade(i, give, get, amt){
  const me=G.players[0], p=G.players[i], d=G.dip[i]; EE.click();
  if(d.state==='enemy'){ dipMsg('Mit Feinden kann man nicht handeln'); EE.sfx('error'); return; }
  if(d.mood < -30){ dipMsg(CN(p)+' '+cv(p,'will','wollen')+' gerade nicht mit dir handeln'); EE.sfx('error'); return; }
  const q = tradeQuote(i,give,get,amt);
  if(q<1){ dipMsg(CN(p)+': „'+RES_DE[get]+' brauchen wir selbst.“'); EE.sfx('error'); return; }
  if(d.tradeT && G.t<d.tradeT){ dipMsg(CN(p)+': „Gerade erst gehandelt – komm in '+Math.ceil(d.tradeT-G.t)+' s wieder.“'); EE.sfx('error'); return; }
  if(me.res[give]<amt){ dipMsg('Nicht genug '+RES_DE[give]); EE.sfx('error'); return; }
  if(p.res[get]<q){ dipMsg(CN(p)+' '+cv(p,'hat','haben')+' nur '+Math.floor(p.res[get])+' '+RES_DE[get]); EE.sfx('error'); return; }
  const S=sendGoods({from:0, to:i, give:{r:give,a:amt}, back:{r:get,a:q}, kind:'trade', escort:G.dipUI.esc|0, via:G.dipUI.via});
  if(S.err){ dipMsg(S.err); EE.sfx('error'); return; }
  d.mood=Math.min(100,d.mood+2); d.tradeT=G.t+60;
  if(S.raft){ dipMsg('🛶 Ein Floß bringt '+amt+' '+RES_DE[give]+' übers Wasser zu '+cnD(p)+' – zurück kommen '+q+' '+RES_DE[get]); EE.sfx('confirm'); updateHUD(); renderDip(); return; }
  dipMsg('📦 '+S.n+' '+(S.n===1?tport().one:tport().who)+' '+(S.n===1?'trägt':'tragen')+' '+amt+' '+RES_DE[give]+' zum Markt bei '+cnD(p)+' – zurück kommen '+q+' '+RES_DE[get]+(S.T&&S.T.escorts.length?' · 🛡️ '+S.T.escorts.length+' Krieger begleiten sie':'')); EE.sfx('confirm');
  updateHUD(); renderDip();
}
function openDip(tab){ G.dipOpen=true; G.dipUI.tab=tab||G.dipUI.tab; G.paused=true; $('#dip').classList.remove('hidden'); renderDip(); }
function closeDip(){ G.dipOpen=false; G.paused=false; $('#dip').classList.add('hidden'); EE.click(); }
function moodTxt(m){ return m>=50?'freundlich':m>=15?'wohlgesonnen':m>-15?'zurückhaltend':m>-50?'misstrauisch':'feindselig'; }
// Kleine Flagge wie bei der Volksauswahl (Steinzeit: Fellbanner, Antike–Neuzeit: altes Reich, danach heutige Flagge)
function dipFlag(p){ if(!window.EE_FLAG) return ''; const e=(G.era|0);
  return `<svg class="dflag" viewBox="0 0 40 30">${window.EE_FLAG(p.civ, e, 'd'+p.id)}</svg>`; }
// damit man sich merkt, wer wer ist: „→ Türkei“ (das heutige Land)
function laterName(p){ return ''; }   // V1.0: Länder heißen in jeder Epoche wie heute – „später …“ war doppelt
function renderDip(){
  const el=$('#dipBody'); if(!el || !G.dipOpen) return;
  const U=G.dipUI, me=G.players[0];
  if(U.who!=null && G.players[U.who] && G.players[U.who].out){ const a=G.players.find(q=>q.id && !q.out); U.who=a?a.id:U.who; }
  if(U.tab==='trade') U.tab='rel';   // V1.0: Handeln nur noch am Marktplatz
  $$('#dip .dtab').forEach(b=>b.classList.toggle('on', b.dataset.t===U.tab));
  const col=i=>'#'+COLORS[i].toString(16).padStart(6,'0');
  const noDock = id => { const R=tradeRoute(0,id); return R.sea && !dockOf(id); };   // V1.05: übers Meer ohne Fischerhütte nicht erreichbar
  const civBtns = (onlyPeace)=> G.players.slice(1).filter(p=>!p.out).map(p=>`<button class="dciv${U.who===p.id?' on':''}${onlyPeace&&G.dip[p.id].state==='enemy'?' off':''}" data-w="${p.id}"><i style="background:${col(p.id)}"></i>${NM(p)}${noDock(p.id)?'<em class="nodock" title="Keine Fischerhütte – kein Seehandel">🛶</em>':''}</button>`).join('');
  const resBtns = (k)=> RES.map(r=>`<button class="dres${U[k]===r?' on':''}" data-${k}="${r}">${ICON[r]}<span>${RES_DE[r]}</span></button>`).join('');
  const have = Math.floor(me.res[U.give]||0), needPay = U.tab==='trade' || U.tab==='trib';
  const RT0 = (U.tab==='trade'||U.tab==='trib') ? tradeRoute(0, U.who, U.tab==='trib') : {}, rafts=(G.boats||[]).filter(b=>b.owner===0).length;
  if(RT0.sea) U.via='raft'; if(U.via==='raft' && !rafts && !RT0.sea) U.via='feet';
  const RAFTU = U.via==='raft';   // V1.01: übers Wasser fährt das Floß mehrmals – keine Obergrenze mehr in der Auswahl
  // V3.95: ein System überall – Schrittweite oben, − links, Menge in der Mitte, + rechts
  const ST=[10,100,1000]; if(!ST.includes(U.ast)) U.ast=100;   // V1.01: immer 10/100/1000 – keine Einzelstücke
  const mxA=99990, curA=U.amt===-1?have:U.amt;   // V1.01: Bitten/Fordern darf mehr sein als der eigene Vorrat – nur Schenken prüft den Vorrat
  if(![100,250,500,1000,-1].includes(U.amt)) U.amt=100;   // V1.02: feste Mengen wie beim Verkaufen am Markt
  const amtBtns = [100,250,500,1000].map(n=>`<button class="damt${U.amt===n?' on':''}" data-amt="${n}">${n}</button>`).join('')
    + `<button class="damt${U.amt===-1?' on':''}${needPay&&have<1?' off':''}" data-amt="-1">Alles (${have})</button>`;
  const A = U.amt===-1 ? have : U.amt;   // tatsächliche Menge
  const RT = RT0, nT=RAFTU?0:carriersNeeded(A), freeW = RT.A ? carriersFor(0,999,RT.A).length : 0;
  const RF = RAFTU && RT.A ? raftFor(0, RT.A, RT.B) : null;
  const viaRow = '';   // V1.0: der Weg wird im Liefer-Fenster gewählt
  const trips = tripsOf(0).length;
  const fs = RT.A ? freeSoldiers(0).length : 0, dang = RT.A ? routeDanger(0, RT.A, RT.B) : 0; if(U.esc==null) U.esc=0;
  const route = RAFTU && RT.A ? viaRow+(RF.err?`<div class="dwarn">🛶 ${RF.err}</div>`:`<div class="dcar"><img class="icl" src="ui/ic_einbaum.png" alt=""> <span>Ein Floß bringt die Ware zur Fischerhütte</span> → <b>${NM(G.players[U.who])}</b> · ${RAFT_CAP} <span>je Fahrt</span> · <span>Feindliche Wachtürme an der Küste schießen darauf</span></div>`) : RT.err ? `<div class="dwarn">🏪 ${RT.err}</div>` : (U.tab==='trade'||U.tab==='trib') ? viaRow+ `<div class="dcar${nT>freeW?' miss':''}"><img class="icl" src="ui/ic_traeger.png" alt=""> <span>Träger nötig</span>: ${nT} → <b>${NM(G.players[U.who])}</b>${nT>freeW?` · <span>Freie Bürger</span>: ${freeW}`:''}${trips?` · <span>Lieferungen unterwegs</span>: ${trips}`:''}</div>` : '';   // V1.0: Begleitschutz wird beim Losschicken gefragt
  let h='';
  if(U.tab==='rel'){
    const B=U.bribe;
    if(B && B.want && G.dip[B.i].state!==B.st && U.own){ const bp=G.players[B.i], ok=Object.entries(B.want).every(([r,a])=>me.res[r]>=a);   // V1.0: der Preis kommt im König-Fenster – hier nur noch „Anders bieten“
      h += `<div class="dbribe own"><i style="background:${col(B.i)}"></i><span><b>${CN(bp)}</b> ${cv(bp,'lehnt','lehnen')} ${B.st==='ally'?'das Bündnis':'den Frieden'} ab – für <b class="${ok?'ok':'miss'}">${wantTxt(B.want)}</b> stimmen sie zu. Stell selbst zusammen, was du bietest:</span></div>`;
      if(U.own){ const O=U.own, val=dealVal(O), pts=B.pts||dealVal(B.want), RR=['food','wood','stone','gold'];   // V4.10: selbst zusammenstellen, was man bietet
        h += `<div class="downo"><div class="dost">Schritt ${[10,100,1000].map(a=>`<button class="damt${O.s===a?' on':''}" data-os="${a}">${a}</button>`).join('')}<span class="dov">Wert <b class="${val>=pts?'ok':'miss'}">${val}</b> / ${pts}<small> (Gold zählt 3-fach)</small></span></div>
          <div class="dogrid">${RR.map(r=>`<span class="dor"><button class="damt minus" data-or="${r}" data-ov="-1">−</button><span class="dorv">${ICON[r]}<b>${O[r]}</b><small>/${Math.floor(me.res[r])}</small></span><button class="damt plus" data-or="${r}" data-ov="1">+</button></span>`).join('')}</div>
          <div class="dobar"><button class="btn small" id="dOwnBack">Zurück</button><button class="btn main small" id="dOwnGo">Anbieten</button></div></div>`; } }
    else { if(!(B && B.want && G.dip[B.i].state!==B.st)) U.bribe=null; U.own=null; h += `<p class="dnote">Lehnen sie ab, helfen Geschenke – jeder will etwas anderes. ⚔ = unversöhnlich, ●●● = Stärke.</p>`; }
    if(!(U.own && U.bribe)){
    h += `<div class="drows${G.players.length>17?' three':G.players.length>7?' two':G.players.length>5?' tight':''}">`;   /* V1.1: 5–6 Länder → kompaktere Zeilen, damit nichts scrollt */
    for(const p of G.players.slice(1)){ if(p.out) continue; const d=G.dip[p.id];   // V3.29: besiegte Völker gibt es nicht mehr
      h += `<div class="drow st-${d.state}"><i style="background:${col(p.id)}"></i>${dipFlag(p)}<div class="dn"><b>${NM(p)}${d.hard&&d.state==='enemy'?' <em class="hard" title="unversöhnlich">⚔</em>':''}</b><span class="dsub"><em class="pw" title="Stärke: ${['leicht','mittel','schwer'][p.diff|0]}">${'●'.repeat((p.diff|0)+1)}${'○'.repeat(2-(p.diff|0))}</em>${relDots(p.id)}<span class="mood" title="${d.hard&&d.state==='enemy'?'unversöhnlich':moodTxt(d.mood)}"><s style="width:${(d.mood+100)/2}%"></s></span></span></div>
        <div class="dst">${['ally','neutral','enemy'].map(s=>`<button class="${s}${d.state===s?' on':''}" data-p="${p.id}" data-s="${s}"><span>${DIP_IC[s]}</span>${DIP_DE[s]}</button>`).join('')}</div></div>`; }
    h += `</div>`; }
  } else if(U.tab==='trade'){
    const q = tradeQuote(U.who,U.give,U.get,A), p=G.players[U.who], d=G.dip[U.who];
    h += `<div class="dlab">Handelspartner</div><div class="dline">${civBtns(true)}</div>
      <div class="dlab">Du gibst</div><div class="dline">${resBtns('give')}</div>
      <div class="dlab">Du bekommst</div><div class="dline">${resBtns('get')}</div>
      <div class="dlab">Menge</div><div class="dline">${amtBtns}</div>
      ${route}<div class="deal">${d.state==='enemy'?'Mit Feinden wird nicht gehandelt – schließe erst Frieden.':U.give===U.get?'Wähle zwei verschiedene Rohstoffe.':`${A} ${RES_DE[U.give]} → <b>${q?q+' '+RES_DE[U.get]:'—'}</b> <small>${tradeWhy(U.who,U.give,U.get)||'('+CN(p)+' '+cv(p,"hat","haben")+' '+Math.floor(p.res[U.get])+')'}${d.tradeT&&G.t<d.tradeT?' · ⏳ '+Math.ceil(d.tradeT-G.t)+' s':''}</small>`}
      <button class="btn main small" id="dTrade"${d.state==='enemy'||U.give===U.get||A<1||A>have||RT.err||nT>freeW?' disabled':''}>Handeln</button></div>`;
  } else if(U.tab==='war'){
    if(U.ask){ const ap=G.players[U.ask.i]; h += `<div class="dbribe"><i style="background:${col(U.ask.i)}"></i><span><b>${NM(ap)}:</b> „${U.ask.q}“</span><button class="btn small" id="dAskNo">Nein, danke</button><button class="btn main small" id="dAskYes">Ja, schickt sie</button></div>`; }
    const allies=G.players.slice(1).filter(p=>G.dip[p.id].state==='ally'), foes=G.players.slice(1).filter(p=>G.dip[p.id].state==='enemy');
    if(!allies.length) h += `<p class="dnote">Du hast noch keine Verbündeten. Schließe unter „Beziehungen“ ein Bündnis – dann kannst du hier gemeinsame Angriffe planen und Hilfe anfordern.</p>`;
    else { if(!allies.some(p=>p.id===U.ally)) U.ally=allies[0].id; if(!foes.some(p=>p.id===U.foe)) U.foe=foes[0]?foes[0].id:null;
      const a=G.players[U.ally], aS=G.units.filter(u=>u.owner===a.id && isSoldier(u) && !u.dead).length;
      h += `<div class="dlab">Verbündeter</div><div class="dline">${allies.map(p=>`<button class="dciv${U.ally===p.id?' on':''}" data-al="${p.id}"><i style="background:${col(p.id)}"></i>${NM(p)}</button>`).join('')}</div>`;
      h += `<div class="dlab">Angriffsziel</div><div class="dline">${foes.length?foes.map(p=>`<button class="dciv${U.foe===p.id?' on':''}" data-fo="${p.id}"><i style="background:${col(p.id)}"></i>${NM(p)}</button>`).join(''):'<small>Du bist mit niemandem im Krieg.</small>'}</div>`;
      h += `<div class="deal">${NM(a)}: ${aS} Krieger · ${moodTxt(G.dip[a.id].mood)}${a.helpT>G.t?' · hilft dir gerade':''}${a.joint?' · greift gerade an':''}
        ${U.payHelp&&U.payHelp.i===a.id?`<button class="btn small" id="dPayHelp">🎁 ${U.payHelp.a} Gold für Hilfe</button>`:''}<button class="btn small" id="dHelp">Hilfe anfordern</button><button class="btn main small" id="dPlan"${U.foe==null?' disabled':''}>Angriff planen</button></div>`; }
    if(!G.over) h += `<div class="dline dkap"><button class="btn small" id="dKap">${U.kap?'Wirklich aufgeben? Nochmal tippen':'🏳️ Kapitulieren'}</button></div>`;   // V3.75: Kapitulieren gehört zum Krieg, nicht ins Menü
  } else {
    const p=G.players[U.who];
    h += `<div class="dlab">Land</div><div class="dline">${civBtns(false)}</div>
      <div class="dlab">Rohstoff</div><div class="dline">${resBtns('give')}</div>
      <div class="dlab">Menge</div><div class="dline">${amtBtns}</div>
      ${route}<div class="deal"><span class="dtx">Du hast ${Math.floor(me.res[U.give])} ${RES_DE[U.give]} · ${NM(p)}: ${moodTxt(G.dip[U.who].mood)}, ${GEN_DE(genOf(U.who))}</span>
      <button class="btn small" id="dAsk">Bitten</button><button class="btn small" id="dDemand">Fordern</button><button class="btn main small" id="dSend"${A<1||A>have||(RAFTU?(!RT.A||RF.err):(RT.err||nT>freeW))?' disabled':''}><img class="sbi" src="${btI('ok')}" alt="">Schenken</button></div>`;
  }
  const M=U.msg; if(M && performance.now()-M.at<6000) h = `<div class="dmsg ${M.ok?'ok':'bad'}">${M.ok?'✓':'✕'} ${M.t}</div>` + h;
  el.innerHTML=h; el.parentElement.classList.toggle('many', G.players.length>10);
  el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>propose(+b.dataset.p, b.dataset.s));
  el.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{ EE.click(); U.who=+b.dataset.w; renderDip(); });
  el.querySelectorAll('[data-give]').forEach(b=>b.onclick=()=>{ EE.click(); U.give=b.dataset.give; renderDip(); });
  el.querySelectorAll('[data-get]').forEach(b=>b.onclick=()=>{ EE.click(); U.get=b.dataset.get; renderDip(); });
  el.querySelectorAll('[data-amt]').forEach(b=>b.onclick=()=>{ EE.click(); U.amt=+b.dataset.amt; renderDip(); });
  el.querySelectorAll('[data-ast]').forEach(b=>b.onclick=()=>{ EE.click(); U.ast=+b.dataset.ast; renderDip(); });
  el.querySelectorAll('[data-via]').forEach(b=>b.onclick=()=>{ EE.click(); U.via=b.dataset.via; renderDip(); });
  el.querySelectorAll('[data-esc]').forEach(b=>b.onclick=()=>{ EE.click(); U.esc=+b.dataset.esc; renderDip(); });
  const t=$('#dTrade'); if(t) t.onclick=()=>doTrade(U.who,U.give,U.get,A);
  const s=$('#dSend'); if(s) s.onclick=()=>sendTribute(U.who,U.give,A);
  const dm=$('#dDemand'); if(dm) dm.onclick=()=>demandTribute(U.who,U.give,U.amt===-1?100:U.amt);
  const da=$('#dAsk'); if(da) da.onclick=()=>askTribute(U.who,U.give,U.amt===-1?100:U.amt);
  const dmk=$('#dMkt'); if(dmk) dmk.onclick=()=>{ EE.click(); const m=marketOf(0); closeDip();   // V1.0: Handel läuft über den Marktplatz
    if(!m){ EE.toast('Du hast noch keinen Marktplatz – bau einen, dann kannst du mit allen handeln'); return; }
    G.mkTab='buy'; openMkt(); };
  el.querySelectorAll('[data-al]').forEach(b=>b.onclick=()=>{ EE.click(); U.ally=+b.dataset.al; renderDip(); });
  el.querySelectorAll('[data-fo]').forEach(b=>b.onclick=()=>{ EE.click(); U.foe=+b.dataset.fo; renderDip(); });
  const dh=$('#dHelp'); if(dh) dh.onclick=()=>askAllyHelp(U.ally);
  const dk=$('#dKap'); if(dk) dk.onclick=()=>{ EE.click(); if(!U.kap){ U.kap=1; renderDip(); setTimeout(()=>{ if(U.kap){ U.kap=0; renderDip(); } },4000); return; } U.kap=0; closeDip(); surrender(0); };
  const dph=$('#dPayHelp'); if(dph) dph.onclick=()=>{ const P=U.payHelp, me=G.players[0], d=G.dip[P.i]; if(me.res.gold<P.a){ dipMsg('Dir fehlen '+Math.ceil(P.a-me.res.gold)+' Gold'); EE.sfx('error'); return; }
    me.res.gold-=P.a; G.players[P.i].res.gold+=P.a; d.mood=Math.max(d.mood,20); U.payHelp=null; updateHUD(); dipMsg(NM(G.players[P.i])+': „Für '+P.a+' Gold helfen wir euch.“'); askAllyHelp(P.i); };
  const ay=$('#dAskYes'); if(ay) ay.onclick=()=>{ const A=U.ask; if(!A) return; A.ok=true; (U.askN||(U.askN={}))[A.i]=A.n; if(A.kind==='help') askAllyHelp(A.i); else planJointAttack(A.i, A.vs); };
  const an=$('#dAskNo'); if(an) an.onclick=()=>{ const A=U.ask; U.ask=null; EE.click(); if(A) dipMsg(NM(G.players[A.i])+': „Gut, dann eben nicht.“'); renderDip(); };
  const dp=$('#dPlan'); if(dp) dp.onclick=()=>planJointAttack(U.ally, U.foe);
  const by=$('#dBrYes'); if(by) by.onclick=()=>payBribe();
  const bo=$('#dBrOwn'); if(bo) bo.onclick=()=>{ EE.click(); U.own=U.own||{s:100, food:0, wood:0, stone:0, gold:0}; renderDip(); };
  el.querySelectorAll('[data-os]').forEach(b=>b.onclick=()=>{ EE.click(); U.own.s=+b.dataset.os; renderDip(); });
  el.querySelectorAll('[data-or]').forEach(b=>b.onclick=()=>{ EE.click(); const r=b.dataset.or, me=G.players[0]; U.own[r]=clamp(U.own[r]+(+b.dataset.ov)*U.own.s, 0, Math.floor(me.res[r]/10)*10); renderDip(); });
  const ob=$('#dOwnBack'); if(ob) ob.onclick=()=>{ EE.click(); U.own=null; renderDip(); if(U.bribe) bribeBox(); };
  const og=$('#dOwnGo'); if(og) og.onclick=()=>ownOffer();
  const bn=$('#dBrNo'); if(bn) bn.onclick=()=>{ EE.click(); U.bribe=null; renderDip(); };
}
// Stimmung ändert sich langsam; freundliche Völker bieten von selbst ein Bündnis an
const powerOf = o => G.units.reduce((t,u)=>t+(u.owner===o&&!u.dead?(isSoldier(u)?3:1):0),0) + G.builds.reduce((t,b)=>t+(b.owner===o&&!b.dead?2:0),0);
function aiWantsDeal(i, st){ const p=G.players[i], d=G.dip[i];
  if(!p || p.out || G.t<300 || (G.offCD||0)>G.t || (d.grudge||0)>G.t) return false;
  const strong = powerOf(0) > powerOf(i)*1.2;
  if(st==='ally'){ const alive=G.players.filter(q=>q.id && !q.out);
    if(alive.filter(q=>q.id!==i && G.dip[q.id].state!=='ally').length < 2) return false;   // es müssen mindestens 2 Gegner übrig bleiben
    if(alive.filter(q=>G.dip[q.id].state==='ally').length >= Math.max(1, Math.round(alive.length*.3))) return false; }
  const ch = .1 + (strong ? .25 : 0) + Math.max(0,d.mood)/300 + (st==='neutral' ? .1 : 0);
  return G.rand() < ch; }
const moodyKing = k => { const p=G.players[k], d=G.dip[k]; return !!(d && (d.hard || (p.diff|0)>=2 || (k*7)%5===0)); };   // V1.0: nur launische Herrscher erpressen
function grudge(k, pts, why){ const d=G.dip[k]; if(!d || d.state==='enemy') return; d.grv=(d.grv||0)+pts; d.why=why; d.mood=Math.max(-100,d.mood-pts*1.5);
  if(d.state==='ally' && d.grv>=20){ d.grv=0; setDip(k,'neutral',true); tripMsg(NM(G.players[k])+': „'+why+' – das Bündnis ist vorbei.“'); }
  else tripMsg('😠 '+NM(G.players[k])+': „'+why+'!“'); }
// Du gründest ein Stadtzentrum: Wer dort Gold oder Stein abbaut oder gleich nebenan wohnt, ist verärgert
function grudgeOnClaim(b){ if(b.owner!==0 || !G.reg) return; const id=regionAt(b.x,b.z); if(id<0) return;
  const ores=G.res.filter(r=>r.alive && (r.type==='gold'||r.type==='stone') && regionAt(r.x,r.z)===id);
  for(const q of G.players){ if(!q.id || q.out || !q.tc || !G.dip[q.id] || G.dip[q.id].state==='enemy') continue;
    const used=ores.filter(r=>G.units.some(u=>u.owner===q.id && !u.dead && Math.hypot(u.x-r.x,u.z-r.z)<12) || G.builds.some(o=>o.owner===q.id && !o.dead && Math.hypot(o.x-r.x,o.z-r.z)<25));
    if(used.length){ const gold=used.some(r=>r.type==='gold'); grudge(q.id, 12, gold?'Ihr habt unser Goldvorkommen genommen':'Ihr habt unseren Steinbruch genommen'); }
    else if(Math.hypot(q.tc.x-b.x,q.tc.z-b.z)<90) grudge(q.id, 5, 'Ihr siedelt direkt an unserer Grenze'); } }
function updateDip(dt){
  if(!G.dip) return;
  try{ mktTick(dt); allyNews(dt); pactTick(); }catch(e){ console.warn(e); }
  G.adT=(G.adT??60)-dt; if(G.adT<=0){ G.adT=25+G.rand()*25; try{ updateAiDip(); }catch(e){} }
  for(const k in G.dip){ const d=G.dip[k];
    d.mood += dt*(d.state==='ally'?.08:d.state==='enemy'?-.04:.02) - d.mood*dt*.002;
    d.mood = clamp(d.mood,-100,100);
    d.ask -= dt;
    // V1.0: Neutrale bleiben lange neutral (du brauchst sie zum Handeln). Krieg nur mit Grund (Groll: Land/Goldvorkommen genommen, an der Grenze gesiedelt) –
    // erst eine Warnung, dann Krieg. Erpressung nur noch selten und nur von launischen Herrschern
    if(d.state==='neutral' && G.t>600){ d.warT=(d.warT??400)-dt;
      if(d.warT<=0){ d.warT=200+G.rand()*200; const p=G.players[k], diffK=[.6,1,1.4][clamp(p.diff|0,0,2)];
        if((d.grv||0)>=10 && d.mood<25){
          if(!d.warned){ d.warned=1; tripMsg('⚠️ '+NM(p)+': „'+(d.why||'Ihr reizt uns')+'! Noch einmal, und es gibt Krieg.“'); EE.sfx('error',.5); }
          else { d.warned=0; d.grv=0; setDip(+k,'enemy',true); EE.toast('⚔ '+NM(p)+' erklärt dir den Krieg: „'+(d.why||'Ihr habt uns zu oft gereizt')+'!“'); EE.sfx('error',.8); EE.vib && EE.vib(40); } }
        else { d.grv=Math.max(0,(d.grv||0)-2); if(d.grv<6) d.warned=0;   // Groll vergeht langsam
          if(moodyKing(+k) && G.t>900 && d.mood<0 && !G.offer && G.t>(d.extT||0) && G.rand()<.3*diffK) extort(+k); } } }
    if(d.ask<=0){ d.ask = (150+G.rand()*200)*(G.allWar?1.8:1);
      const p=G.players[k], me=G.players[0], st=d.state==='enemy'?'neutral':'ally';
      if(G.offer || d.state==='ally' || (d.hard && d.state==='enemy')) continue;
      // V2.56: selten und nach Lage – am Anfang kaum, starke Spieler sind gefragt, nie so viele Bündnisse, dass das Spiel endet
      if(!aiWantsDeal(+k, st)) continue;
      G.offCD = G.t + (300 + G.rand()*300)*(G.allWar?1.8:1); showOffer(+k, st); }
  }
}
/* ---------- Kriegsplan mit Verbündeten ----------
   Hilfe anfordern: der Verbündete schickt einen Teil seiner Krieger zu deinem Stadtzentrum; sie kämpfen dort ~3 Minuten mit und ziehen dann heim.
   Angriff planen: der Verbündete greift dein Ziel mit an (gemeinsame Welle). Ob er mitmacht, hängt von Stimmung und Stärke ab. */
/* ============================================================
   VERBÜNDETE ÜBER DIE GROSSE KARTE SCHICKEN (V2.40)
   Ort antippen → Verbündeten wählen → „Hier helfen“ oder „Hier angreifen“. Der Verbündete antwortet immer.
   ============================================================ */
/* ---------- Erst reden, dann marschieren (V2.42): der Verbündete prüft, wie viele Krieger er frei hat, und fragt nach ---------- */
function allyFree(i){ return allySoldiers(i).filter(u=>!u.order && !u.help && !(u.state==='attack' && alive(u.target)) && u.state!=='garrison'); }
function allyUnderAttack(i){ const tc=G.players[i].tc; if(!tc) return false; return G.units.some(u=>!u.dead && !u.inside && isSoldier(u) && hostile(i,u.owner) && Math.hypot(u.x-tc.x,u.z-tc.z)<40); }
function foesNear(x, z, R){ return G.units.filter(u=>!u.dead && !u.inside && isSoldier(u) && u.owner!==0 && hostile(0,u.owner) && Math.hypot(u.x-x,u.z-z)<(R||35)).length; }
function allyAnswer(i, kind, near){
  const p=G.players[i], d=G.dip[i];
  if(!p || !d || d.state!=='ally') return {no:'Wir sind keine Verbündeten.'};
  if((G.allyOrders||[]).some(o=>o.i===i) || p.helpT>G.t) return {no:'Unsere Krieger sind schon für dich unterwegs.'};
  if(kind==='help' ? d.mood<-10 : d.mood<15) return {no: kind==='help' ? 'Hilf dir selbst!' : 'Dafür vertrauen wir dir noch nicht genug.'};
  if(allyUnderAttack(i)) return {no:'Wir werden gerade selbst angegriffen und brauchen jeden Krieger. Frag später nochmal.'};
  const fs=allyFree(i), share = d.mood>=60 ? .75 : d.mood>=30 ? .6 : .45, n=Math.floor(fs.length*share);
  if(n<1) return {no:'Im Moment haben wir keine Krieger frei – melde dich gleich nochmal oder später.'};
  if(kind!=='help' && near>n*1.6 && d.mood<75) return {no:'Da sind '+near+' Feinde – mit unseren '+n+' Kriegern ist das zu gefährlich.'};
  const hint = near ? (n>=near ? ' Das sollte gegen die '+near+' Feinde reichen.' : ' Gegen '+near+' Feinde wird das knapp.') : '';
  return {n, q:(kind==='help' ? 'Wir können dir '+n+' Krieger schicken – reicht dir das?' : 'Wir können mit '+n+' Kriegern angreifen – reicht dir das?')+hint};
}
/* ---------- 🆘 Notruf (V2.42): wirst du angegriffen, fragst du alle Verbündeten auf einmal – jeder sagt, was er schicken kann ---------- */
function sosOpen(){
  const el=$('#sos'), t=(G.alarmAt && G.t-G.alarmAt.t<60) ? G.alarmAt : G.players[0].tc; if(!el || !t) return; EE.click();
  const near=foesNear(t.x,t.z,45), allies=G.players.filter((p,i)=>i>0 && G.dip[i].state==='ally');
  if(!allies.length){ EE.toast('Du hast keine Verbündeten, die du rufen kannst'); EE.sfx('error',.5); return; }
  const ans=allies.map(p=>({p, A:allyAnswer(p.id,'help',near)}));
  const col=i=>'#'+COLORS[i].toString(16).padStart(6,'0');
  const draw=()=>{ const open=ans.filter(a=>a.A.n && !a.done);
    el.innerHTML=`<div class="sh"><b>🆘 Notruf an alle Verbündeten</b>${near?`<small>${near} Feinde greifen dich an</small>`:''}<button class="sx" aria-label="Schließen">✕</button></div>`
      + ans.map((a,k)=>`<div class="sr${a.A.no?' no':''}"><i style="background:${col(a.p.id)}"></i><span><b>${NM(a.p)}:</b> „${a.done?'Wir sind unterwegs!':a.A.no||('Wir können '+a.A.n+' Krieger schicken.')}“</span>${a.A.n&&!a.done?`<button class="btn main small" data-k="${k}">Annehmen</button>`:''}</div>`).join('')
      + (open.length>1?`<div class="sa"><button class="btn main small" data-all="1">Alle annehmen (${open.reduce((s2,a)=>s2+a.A.n,0)} Krieger)</button></div>`:'');
    el.querySelector('.sx').onclick=()=>{ EE.click(); el.classList.add('hidden'); };
    const take=a=>{ if(a.done||!a.A.n) return; a.done=true; allyOrder(a.p.id, t.x, t.z, 'help', null, a.A.n); };
    el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ take(ans[+b.dataset.k]); draw(); });
    const all=el.querySelector('[data-all]'); if(all) all.onclick=()=>{ ans.forEach(take); draw(); }; };
  draw(); el.classList.remove('hidden'); EE.sfx('fanfare',.4);
}
function allyPopup(ov, wx, wz, sx, sy, tgt){
  const pop=ov.querySelector('.bm-pop'), allies=G.players.filter((p,i)=>i>0 && G.dip[i].state==='ally');
  const near = G.players.map((p,i)=>i).filter(i=>i>0 && hostile(0,i)).map(i=>G.units.filter(u=>u.owner===i && isSoldier(u) && !u.dead && Math.hypot(u.x-wx,u.z-wz)<35).length).reduce((a,b)=>a+b,0);
  if(G.bmAlly==null || !allies.some(p=>p.id===G.bmAlly)) G.bmAlly=allies[0]&&allies[0].id;
  if(tgt){ wx=tgt.x; wz=tgt.z; }
  const draw=()=>{ pop.innerHTML=wbInfoHTML(G.bmSel??-1)+`<b>${tgt?'⚔️ Ziel: '+BUILD[tgt.kind].name+' '+cnD(G.players[tgt.owner]).replace(/^(den|dem|der) /,'von ')+'':'Verbündete hierher schicken'}</b>${near?`<small class="bm-foe">⚔️ ${near} feindliche Krieger in der Nähe</small>`:''}
    <div class="bm-al">${allies.map(p=>`<button class="${G.bmAlly===p.id?'on':''}" data-al="${p.id}"><i style="background:#${COLORS[p.id].toString(16).padStart(6,'0')}"></i>${NM(p)}<small>${allySoldiers(p.id).length} Krieger</small></button>`).join('')}</div>
    <div class="bm-act"><button data-k="jump" class="jmp">📍 Hinspringen</button>${tgt?'':'<button data-k="help">🛡️ Hier helfen</button>'}<button data-k="attack" class="atk">⚔️ ${tgt?'Gebäude zerstören':'Hier angreifen'}</button><button data-k="x" class="no">✕</button></div>`;
    pop.querySelectorAll('[data-al]').forEach(b=>b.onclick=()=>{ EE.click(); G.bmAlly=+b.dataset.al; draw(); });
    pop.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ if(b.dataset.k==='x'){ EE.click(); pop.classList.add('hidden'); return; } EE.click();
      if(b.dataset.k==='jump'){ G.camS.x=wx; G.camS.z=wz; if(G.farView) G.camS.dist=Math.min(G.camS.dist,60); pop.classList.add('hidden'); ov.classList.add('hidden'); return; }
      const kind=b.dataset.k, P=G.players[G.bmAlly], A=allyAnswer(G.bmAlly, kind, near), col='#'+COLORS[G.bmAlly].toString(16).padStart(6,'0');
      if(A.no){ pop.innerHTML=`<b><i class="bm-c" style="background:${col}"></i>${NM(P)}</b><span class="bm-say no">„${A.no}“</span><div class="bm-act"><button data-k="x2" class="no wide">OK</button></div>`; EE.sfx('error',.5);
        pop.querySelector('[data-k=x2]').onclick=()=>{ EE.click(); pop.classList.add('hidden'); }; return; }
      pop.innerHTML=`<b><i class="bm-c" style="background:${col}"></i>${NM(P)}</b><span class="bm-say">„${A.q}“</span><div class="bm-act"><button data-k="yes">✓ Ja, schickt sie</button><button data-k="nein" class="no wide">Nein, danke</button></div>`;
      pop.querySelector('[data-k=yes]').onclick=()=>{ pop.classList.add('hidden'); allyOrder(G.bmAlly, wx, wz, kind, tgt, A.n); bmDraw(); };
      pop.querySelector('[data-k=nein]').onclick=()=>{ EE.click(); pop.classList.add('hidden'); EE.toast(NM(P)+': „Gut, dann eben nicht.“'); }; }); };
  draw(); pop.classList.remove('hidden');
  const win=ov.querySelector('.bm-win').getBoundingClientRect(), pw=pop.offsetWidth, ph=pop.offsetHeight;
  pop.style.left=clamp(sx-pw/2, 6, win.width-pw-6)+'px'; pop.style.top=clamp(sy+14, 6, win.height-ph-6)+'px';
  marker(wx, wz, 0xffd24a);
}
function allyOrder(i, x, z, kind, tgt, nAgreed){
  const p=G.players[i], d=G.dip[i]; if(!p || !d || d.state!=='ally') return;
  const ss=nAgreed ? allyFree(i) : allySoldiers(i).filter(u=>!u.order), foes=G.players.map((q,k)=>k).filter(k=>k>0 && hostile(0,k));
  const near=G.units.filter(u=>foes.includes(u.owner) && isSoldier(u) && !u.dead && Math.hypot(u.x-x,u.z-z)<35).length;
  const share = d.mood>=60 ? .75 : d.mood>=30 ? .6 : .45, n=nAgreed ? Math.min(nAgreed, ss.length) : Math.floor(ss.length*share);
  const say=t=>{ EE.toast(NM(p)+': „'+t+'“'); };
  if(G.allyOrders && G.allyOrders.some(o=>o.i===i)){ say('Unsere Krieger sind schon für dich unterwegs.'); EE.sfx('error',.5); return; }
  if(ss.length<2 || n<1){ say('Wir haben selbst kaum Krieger – wir können niemanden schicken.'); EE.sfx('error',.5); return; }
  if(kind==='attack' && d.mood<15){ say('Dafür vertrauen wir dir noch nicht genug.'); EE.sfx('error',.5); return; }
  if(kind==='help' && d.mood<-10){ say('Hilf dir selbst!'); EE.sfx('error',.5); return; }
  if(kind==='attack' && near>n*1.6 && d.mood<75){ say('Da sind '+near+' Feinde – das ist zu gefährlich für unsere '+n+' Krieger.'); EE.sfx('error',.5); return; }
  const us=ss.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)).slice(0,n), O={i, x, z, kind, tgt:tgt||null, units:us, t:G.t, arrived:false};
  us.forEach((u,k)=>{ u.order=O; u.help=true; const a=k*2.39, r=1.5+Math.sqrt(k)*1.4; cmdMove(u, x+Math.cos(a)*r, z+Math.sin(a)*r); });
  p.helpT=G.t+600; d.mood=Math.max(-100, d.mood-(kind==='attack'?3:2));
  (G.allyOrders||(G.allyOrders=[])).push(O);
  say(tgt ? 'Abgemacht – '+n+' Krieger zerstören das Ziel „'+BUILD[tgt.kind].name+'“!' : kind==='attack' ? 'Abgemacht – '+n+' Krieger ziehen in den Kampf!' : 'Wir kommen dir zu Hilfe! '+n+' Krieger sind unterwegs.'); EE.sfx('fanfare',.55); EE.vib(30);
}
function updateAllyOrders(){
  if(!G.allyOrders || !G.allyOrders.length) return;
  for(let k=G.allyOrders.length-1;k>=0;k--){ const O=G.allyOrders[k], p=G.players[O.i]; O.units=O.units.filter(u=>!u.dead);
    const end=(t)=>{ for(const u of O.units){ u.order=null; u.help=false; if(p.tc) cmdMove(u, p.tc.x+(G.rand()-.5)*8, p.tc.z+(G.rand()-.5)*8); } if(t) EE.toast(t); G.allyOrders.splice(k,1); };
    if(!O.units.length){ end(NM(p)+': „Unsere Krieger sind gefallen.“'); continue; }
    if(G.dip[O.i].state!=='ally'){ end(); continue; }
    if(!O.arrived && O.units.some(u=>Math.hypot(u.x-O.x,u.z-O.z)<14)){ O.arrived=true; O.arrT=G.t;
      EE.toast(O.kind==='attack' ? '⚔️ '+CN(p)+' '+cv(p,'ist','sind')+' im Kriegsgebiet angekommen' : '🛡️ '+CN(p)+' '+cv(p,'ist','sind')+' zu deiner Hilfe angekommen'); EE.sfx('confirm'); }
    let busy=false;
    for(const u of O.units){ if(u.state==='attack' && alive(u.target)){ busy=true; continue; }
      if(Math.hypot(u.x-O.x,u.z-O.z)<60){ let f=nearestFoe(u, 26); if(f && (f.owner==null || f.deer || !hostile(0,f.owner))) f=null;
        if(!f && O.tgt && !O.tgt.dead) f=O.tgt;
        if(!f && O.kind==='attack'){ let bd=45; for(const b of G.builds){ if(b.dead || b.kind==='road' || !hostile(0,b.owner) || !hostile(O.i,b.owner)) continue; const dd=Math.hypot(b.x-u.x,b.z-u.z); if(dd<bd){ bd=dd; f=b; } } }
        if(f){ cmdAttack(u,f); busy=true; } }
      else if(u.state==='idle' || u.state==='wait') cmdMove(u, O.x+(G.rand()-.5)*6, O.z+(G.rand()-.5)*6); }
    if(busy) O.quietT=G.t;
    if(O.tgt && O.tgt.dead && !O.tgtSaid){ O.tgtSaid=true; EE.toast('⚔️ '+CN(p)+' '+cv(p,'hat','haben')+' das Ziel zerstört und '+cv(p,'kämpft','kämpfen')+' weiter'); EE.sfx('fanfare',.5); }
    if(O.arrived && G.t-(O.quietT||O.arrT) > (O.kind==='attack'?60:90)) end(NM(p)+': „'+(O.kind==='attack'?'Der Kampf ist vorbei – wir ziehen heim.':'Hier ist alles ruhig – wir ziehen heim.')+'“');
    else if(G.t-O.t>900) end(NM(p)+': „Wir ziehen wieder heim.“');
  }
}
function allySoldiers(a){ return G.units.filter(u=>u.owner===a && isSoldier(u) && !u.dead && !u.inside && !u.wave); }
const A2n = i => (G.dipUI.askN && G.dipUI.askN[i]) || 0;
function askAllyHelp(i){
  const p=G.players[i], d=G.dip[i]; if(!p || d.state!=='ally'){ dipMsg('Nur Verbündete helfen'); return; }
  if(p.helpT>G.t){ dipMsg(CN(p)+' '+cv(p,'hilft','helfen')+' dir schon'); return; }
  const me=G.players[0].tc; if(!me) return;
  const t=(G.alarmAt && G.t-G.alarmAt.t<40) ? G.alarmAt : me;   // dorthin, wo du gerade angegriffen wirst – sonst zum Stadtzentrum
  const U=G.dipUI;
  if(!(U.ask && U.ask.i===i && U.ask.kind==='help' && U.ask.ok)){ const A=allyAnswer(i,'help',foesNear(t.x,t.z));
    if(A.no){ dipMsg(NM(p)+': „'+A.no+'“'); EE.sfx('error',.5); if(/selbst!|vertrauen/.test(A.no)) { U.payHelp={i, a:150+Math.max(0,-d.mood)*5}; renderDip(); } return; }
    U.ask={i, kind:'help', n:A.n, q:A.q}; EE.click(); renderDip(); return; }
  U.ask=null; const ss=allyFree(i), give=Math.min(ss.length, A2n(i));
  for(const s of ss.slice(0,give)){ s.help=true; cmdMove(s, t.x+(G.rand()-.5)*10, t.z+(G.rand()-.5)*10); }
  p.helpT=G.t+180; d.mood=Math.max(-100,d.mood-4);
  dipMsg(NM(p)+': „Wir schicken '+give+' Krieger zu dir!“'); EE.sfx('confirm'); EE.vib(25); marker(t.x,t.z,0x62e06a); renderDip();
}
function planJointAttack(i, vs){
  const p=G.players[i], d=G.dip[i], X=G.players[vs]; if(!p || !X || d.state!=='ally') return;
  if(p.joint){ dipMsg(CN(p)+' '+cv(p,'greift','greifen')+' schon '+cn(G.players[p.joint.vs],2)+' an'); return; }
  const ss=allySoldiers(i), xs=G.units.filter(u=>u.owner===vs && isSoldier(u) && !u.dead).length;
  if(G.dip[vs] && G.dipAI && G.dipAI[i] && G.dipAI[i][vs]==='ally'){ dipMsg(NM(p)+': „'+NM(X)+' ist unser Freund – da machen wir nicht mit.“'); return; }
  if(ss.length<3 || d.mood<15 || ss.length<xs*.35){ dipMsg(NM(p)+': „'+(ss.length<3||ss.length<xs*.35?'Wir sind zu schwach für diesen Krieg.':'Dafür vertrauen wir dir noch nicht genug.')+'“'); EE.sfx('error',.5); return; }
  const U=G.dipUI;
  if(!(U.ask && U.ask.i===i && U.ask.kind==='joint' && U.ask.ok)){ const n=Math.floor(ss.length*(d.mood>=60?.85:.7));
    U.ask={i, kind:'joint', vs, n, q:'Wir können mit '+n+' Kriegern gegen '+cn(X,2)+' ziehen – reicht dir das?'+(xs?(n>=xs?' Sie haben '+xs+' Krieger, das sollte reichen.':' Sie haben '+xs+' Krieger – das wird knapp.'):'')}; EE.click(); renderDip(); return; }
  U.ask=null;
  p.joint={vs}; p.waveT=0; p.helpT=0; d.mood=Math.min(100,d.mood+5);
  if(X.tc) marker(X.tc.x,X.tc.z,0xff4444);
  dipMsg(NM(p)+': „Abgemacht – wir greifen '+cn(X,2)+' an!“ Schick deine Krieger dazu.'); EE.sfx('fanfare',.6); EE.vib(40); closeDip();
}
// Helfer-Krieger: bei dir kämpfen, nach der Zeit heimkehren
function updateAllyHelp(p, soldiers, tc){
  for(const s of soldiers){ if(!s.help) continue;
    if(!(p.helpT>G.t)){ s.help=false; if(tc) cmdMove(s, tc.x+(G.rand()-.5)*8, tc.z+(G.rand()-.5)*8); continue; }
    if(s.state==='attack' && alive(s.target)) continue;
    const f=nearestFoe(s, 18); if(f && hostile(0,f.owner)) cmdAttack(s,f); }
  if(p.helpT && p.helpT<=G.t && p.helpT>G.t-2 && p.id!==0){ p.helpT=0; EE.toast(NM(p)+': „Unsere Krieger ziehen wieder heim.“'); }
}
// Nächstes Erkundungsziel: 45–80 m weiter in die eigene Richtung, Richtung schwankt leicht; Wasser/Rand → abbiegen
function exploreNext(u){
  const hx=G.NX/2-4, hz=G.NZ/2-4;
  for(let k=0;k<12;k++){ u.expA += (G.rand()-.5)*(k?1.6:.5); const d=45+G.rand()*35;
    let x=u.x+Math.cos(u.expA)*d, z=u.z+Math.sin(u.expA)*d;
    if(x<-hx||x>hx){ u.expA=Math.PI-u.expA; continue; } if(z<-hz||z>hz){ u.expA=-u.expA; continue; }
    if(getH(x,z)<WATER_Y+.25 || G.grid[cellIdx(x,z)]){ continue; }
    u.state='explore'; u.goal=null; moveTo(u,x,z); u.expN=(u.expN||0)+1; return; }
  u.expA+=Math.PI; u.state='explore'; moveTo(u,u.x+Math.cos(u.expA)*30,u.z+Math.sin(u.expA)*30);
}
// Allgemeine Anfrage eines Volkes oben im Bild (Hilfe, gemeinsamer Angriff …)
/* V1.1: Erpressung – ein unzufriedener König fordert Gold, bevor er den Krieg erklärt. Sätze aus Bausteinen: tausende Varianten */
const EX_O=['Hör gut zu!','Ich mache es kurz.','Mein Geduldsfaden ist dünn.','Hört, Fremde!','Ihr habt uns lange genug enttäuscht.','Meine Krieger schärfen schon ihre Speere.','Ich bin kein geduldiger Mann.','Ihr lebt gefährlich nah an meinen Grenzen.','Mein Volk murrt über euch.','Unsere Ahnen flüstern mir Rache ins Ohr.','Ich habe euch beobachtet.','Die Feuer in meinem Lager brennen heiß.','Ihr schuldet uns etwas.','Lasst uns wie Könige reden.','Mein Hunger nach Krieg ist groß.','Ihr seid reich geworden – zu reich.','Ich biete euch eine letzte Chance.','Mein Schamane sieht Blut in den Sternen.','Freundschaft hat ihren Preis.','Ihr wisst, wer hier der Stärkere ist.'];
const EX_D=['Zahlt {G} Gold,','Gebt mir {G} Gold,','{G} Gold – und zwar sofort,','Bringt {G} Gold in mein Lager,','Für {G} Gold vergesse ich meinen Zorn,','{G} Gold, und wir bleiben Nachbarn,','Legt {G} Gold vor meinen Thron,','Schickt {G} Gold über die Grenze,','Ich will {G} Gold sehen,','Wir wollen {G} Gold,','Zahlt Tribut: {G} Gold,','{G} Gold kaufen euch Frieden,','Gebt {G} Gold und lebt in Ruhe,','Ein Geschenk von {G} Gold wäre klug,','Für {G} Gold halte ich meine Krieger zurück,'];
const EX_T=['sonst brennen eure Hütten.','oder meine Krieger kommen über Nacht.','sonst gibt es Krieg.','oder ihr lernt meine Speere kennen.','sonst holen wir es uns selbst.','oder euer Dorf wird zu Asche.','sonst fallen wir bei Mondschein über euch her.','oder eure Lager gehören bald uns.','sonst findet ihr keinen ruhigen Schlaf mehr.','oder ich schicke euch meine wildesten Krieger.','sonst feiern eure Feinde euren Untergang.','oder wir zerschlagen eure Mauern.','sonst färbt sich der Fluss rot.','oder ihr seid die Nächsten.','sonst jagen wir euch wie Wild.','oder eure Kinder erzählen noch lange von diesem Fehler.'];
const EX_RA=['Ihr wagt es?','Dann eben so!','Ein Fehler, den ihr bereuen werdet!','Narren!','So sei es!','Ihr habt gewählt.','Das werdet ihr büßen!','Lacht nur – noch!','Mein Zorn kennt keine Grenzen mehr!','Hochmut kommt vor dem Fall!','Ihr spuckt auf meine Großzügigkeit?','Dummheit hat einen Preis!','Gut. Dann reden ab jetzt die Speere.','Ihr seid geizig – und bald arm.','Das war euer letztes Wort?','Ha! Nichts anderes habe ich erwartet.','Die Ahnen haben es vorhergesagt.','Ihr hättet zahlen sollen.','Kein Gold? Dann Krieg!','Feiglinge, versteckt hinter Mauern!'];
const EX_RB=['Wir werden über Nacht eure Hütten anzünden!','Wir kommen, wenn ihr schlaft!','Eure Mauern werden brennen!','Meine Krieger holen sich euer Gold selbst!','Bald gehört euer Lager uns!','Wir machen aus eurem Dorf einen Aschehaufen!','Eure Felder werden zertrampelt!','Bei Sonnenaufgang stehen wir vor euren Toren!','Wir jagen euch bis ans Meer!','Eure Bürger werden bald für uns arbeiten!','Kein Stein bleibt auf dem anderen!','Wir feiern auf euren Trümmern!','Eure Speere sind zu kurz für uns!','Wir nehmen alles – und noch mehr!','Unsere Trommeln werden euch die Nacht rauben!','Eure Kinder werden unsere Lieder singen!','Wir kommen mit hundert Speeren!','Euer König wird vor mir knien!','Wir reißen eure Mauern nieder!','Euer Holz wird unser Feuer nähren!','Ihr werdet um Gnade betteln!','Die Wölfe werden sich über eure Vorräte freuen!','Euer Name wird bald vergessen sein!','Wir stehlen eure Ochsen und eure Vorräte!','Eure Wachtürme fallen wie Grashalme!'];
const EX_RC=['','Krieg!','Zu den Waffen!','Lauft, solange ihr könnt!','Merkt euch meinen Namen!','Bis bald – auf dem Schlachtfeld!','Das schwöre ich bei meinen Ahnen!','Ihr habt es so gewollt!','Bereitet euch vor!','Niemand beleidigt mich ungestraft!'];
const EX_PAID=['Kluge Wahl. Wir bleiben Nachbarn – vorerst.','Gold beruhigt meinen Zorn. Geht in Frieden.','Ihr seid weiser, als ich dachte.','So lässt es sich leben. Meine Speere bleiben im Lager.','Ein fairer Handel: euer Gold, euer Frieden.','Gut so. Meine Krieger dürfen heute schlafen.','Ich wusste, ihr seid vernünftig.','Dieses Gold rettet eure Hütten.','Wir werden uns an eure Großzügigkeit erinnern.','Frieden – für heute.','Mein Volk wird heute Abend auf euch trinken.','Ihr habt euch Zeit gekauft. Nutzt sie gut.'];
// V1.0: in anderen Sprachen kommen die Sprüche aus i18n_spr.js (EE_SPR); fehlt eine Liste, gilt Deutsch
const SPR_N=new Map();
function sprOf(L){ const lg=window.EE_I18N&&EE_I18N.lang; if(!lg||lg==='de') return L; const k=SPR_N.get(L), T=window.EE_SPR&&EE_SPR[lg]; return (k&&T&&T[k]&&T[k].length)?T[k]:L; }
const pick = L => { L=sprOf(L); return L[(Math.random()*L.length)|0]; };
function extort(i){ const p=G.players[i], d=G.dip[i], me=G.players[0];
  const amt=clamp(Math.round((100+G.t/8)*[.8,1,1.3][clamp(p.diff|0,0,2)]/50)*50, 100, 800);
  const q=(pick(EX_O)+' '+pick(EX_D)+' '+pick(EX_T)).replace('{G}',amt);
  d.extT=G.t+600;
  showAsk(i, q, amt+' Gold zahlen',
    ()=>{ if(me.res.gold<amt){ refuse(true); return; }
      escortAsk(i, '<img src="'+mkI('gold')+'" alt="">'+amt+' Gold → '+NM(p), (esc,via)=>{   // V1.0: das Gold wird hingetragen (oder per Floß gebracht)
        if(me.res.gold<amt){ refuse(true); return; }
        const S=sendGoods({from:0, to:i, give:{r:'gold',a:amt}, kind:'gift', escort:esc, via});
        if(S.err){ me.res.gold-=amt; p.res.gold+=amt; }
        d.mood=Math.max(d.mood,0)+20; d.warT=900+G.rand()*600; d.grv=0; updateHUD();
        tripMsg(NM(p)+': „'+pick(EX_PAID)+'“'); EE.sfx('confirm',.6); }); },
    ()=>refuse(false), {h:`Forderung: <img src="${mkI('gold')}" alt="">${amt} Gold`+(me.res.gold<amt?' · du hast nur '+Math.floor(me.res.gold):''),warn:1}, 'Ablehnen');
  function refuse(poor){ const c=pick(EX_RC); tripMsg(NM(p)+': „'+(poor?'Ihr habt nicht einmal das Gold? ':pick(EX_RA)+' ')+pick(EX_RB)+(c?' '+c:'')+'“');
    setTimeout(()=>{ if(!G||G.over||G.dip[i].state!=='neutral') return; setDip(i,'enemy',true); EE.toast('⚔ '+NM(p)+' erklärt dir den Krieg!'); EE.sfx('error',.8); EE.vib&&EE.vib(40); }, 2500); } }
/* V1.1: Verbündete erzählen, was in der Welt passiert – Kriege, Überschüsse, was ihnen fehlt */
const NEWS_WAR=['{A} hat {B} angegriffen!','Krieg! {A} ist bei {Bd} eingefallen.','Unsere Späher melden: {A} kämpft gegen {B}.','Habt ihr gehört? {A} führt Krieg gegen {B}.','{A} marschiert gegen {B}. Seid wachsam!','Schlechte Nachrichten: {A} greift {B} an.'];
const NEWS_HAVE=['Wir haben bald {N} {R} übrig – schaut an eurem Markt vorbei.','Unser Lager ist voll mit {R}. Bald bieten wir {N} an.','Unsere Leute haben fleißig gearbeitet: bald gibt es {N} {R} bei uns.','Braucht ihr {R}? Wir haben bald {N} zu verkaufen.','Freunde, wir haben {R} im Überfluss – {N} warten auf euch.'];
const NEWS_NEED=['Uns fehlt {R}. Wer uns welches verkauft, macht ein gutes Geschäft.','Wir suchen {R} – bietet uns etwas an eurem Markt an!','Unser {R} wird knapp. Habt ihr etwas übrig?','Wir zahlen gut für {R}, Freunde.'];
function allyNews(dt){ G.newsT=(G.newsT??90)-dt; if(G.newsT>0) return; G.newsT=80+G.rand()*80;
  const al=G.players.filter(p=>p.id && !p.out && G.dip[p.id] && G.dip[p.id].state==='ally'); if(!al.length || G.offer) return; const p=al[(G.rand()*al.length)|0];
  const W=(G.news||[]).filter(n=>!n.told && G.t-n.t<240 && n.a!==p.id); let t='';
  if(W.length && G.rand()<.7){ const n=W[W.length-1]; n.told=1; const A=G.players[n.a], B=G.players[n.b];
    t=pick(NEWS_WAR).replace('{A}',CN(A)).replace('{Bd}',cnD(B)).replace('{B}',cn(B,2)); }
  else { const r=OF_RES.slice().sort((x,y)=>needOf(p.id,x)-needOf(p.id,y)), hv=r[0], nd=r[2];
    if(needOf(p.id,hv)<.8 && p.res[hv]>350){ const n=Math.max(100,Math.floor((p.res[hv]-200)/100)*100); t=pick(NEWS_HAVE).replace('{N}',n).replace('{R}',RES_DE[hv]); }
    else if(needOf(p.id,nd)>1.2) t=pick(NEWS_NEED).replace('{R}',RES_DE[nd]); }
  if(t) tripMsg('📜 '+NM(p)+': „'+t+'“'); }
// V2.5: Hilferufe und gemeinsame Angriffe – gleiches Fenster wie das Bündnis-Angebot (König, Sprechblase, Epochen-Knöpfe)
const KING_HELP=['Bitte helft uns! Feinde stehen vor unseren Hütten!','Freund, wir werden angegriffen – schickst du uns Krieger?','Unsere Leute fliehen! Kommt schnell, bevor alles brennt!','Ein Bündnis zeigt sich in der Not. Jetzt ist die Not!','Die Feinde sind über uns hergefallen. Steht uns bei!','Wir halten nicht mehr lange durch – helft uns!','Schickt eure tapfersten Krieger, ich flehe euch an!','Unser Dorf wird überrannt! Wo bleiben unsere Freunde?','Erinnert ihr euch an unseren Schwur? Wir brauchen euch!','Die Feinde sind zu viele für uns allein. Kommt!','Brüder, unser Feuer droht zu erlöschen – helft uns!','Ohne eure Hilfe fallen wir noch heute.','Lasst uns nicht im Stich – schickt Krieger!','Ein Angriff! Eure Speere würden uns retten.'];
const KING_HELP_PAY=['Bitte helft uns! Als Dank bekommt ihr {L}.','Kommt uns zu Hilfe – {L} gehören euch.','Rettet unser Dorf, und wir geben euch {L}.','Wir zahlen gut: {L} für eure Krieger!','Steht uns bei – {L} warten auf euch.','Eure Hilfe ist uns {L} wert. Kommt schnell!','Schickt Krieger, und {L} sind euer Lohn.','Wir werden angegriffen! Für eure Hilfe gibt es {L}.'];
const KING_JOINT=['Wir greifen {X} an – bist du dabei?','Zusammen schlagen wir {X}. Kommst du mit?','{X} wird zu stark. Lass uns gemeinsam angreifen!','Unsere Krieger ziehen gegen {X}. Schließt du dich an?','Jetzt ist die Zeit, {X} zu besiegen. Kämpfst du mit uns?','Freund, Seite an Seite gegen {X}?','{X} hat uns lange genug bedroht. Gemeinsam greifen wir an!','Schick deine Krieger mit uns gegen {X}!','Zwei Völker, ein Ziel: {X}. Bist du bereit?','Wir marschieren gegen {X}. Wer mitkämpft, teilt die Beute!'];
const MKI_R={food:'nahrung',wood:'holz',stone:'stein',gold:'gold',metal:'eisen'};
const pickL=(p,key,L)=>{ L=sprOf(L); p.kl=p.kl||{}; p.kl[key]=p.kl[key]==null?(Math.random()*L.length)|0:(p.kl[key]+1+((Math.random()*2)|0))%L.length; return L[p.kl[key]]; };
function showAsk(i, text, yesLabel, onYes, onNo, info, noLabel){
  const p=G.players[i]; G.offer={i,st:'ask'};
  const el=$('#offer'), ki=kingImg(p), col='#'+COLORS[i].toString(16).padStart(6,'0');
  el.classList.remove('ask'); el.classList.add('nv');
  el.innerHTML=`<div class="mh">${ki?`<img class="mk" src="${ki}" alt="">`:`<i class="mcol" style="background:${col}"></i>`}<div><small>👑 König · ${NM(p)}</small><b>„${text}“</b>${info?`<span class="mg${info.warn?' warn':''}">${info.h}</span>`:''}</div></div>`
    + `<div class="mbtns"><button class="mb no" id="oNo">${noLabel||'Ablehnen'}</button><button class="mb ok" id="oYes">${yesLabel}</button></div>`;
  el.classList.remove('hidden'); EE.sfx('fanfare',.5); EE.vib(30);
  const done=(yes)=>{ el.classList.add('hidden'); G.offer=null; EE.click(); if(yes) onYes(); else onNo(); };
  $('#oYes').onclick=()=>done(true); $('#oNo').onclick=()=>done(false);
  clearTimeout(G.offerT); G.offerT=setTimeout(()=>{ if(G && G.offer) done(false); }, 25000);
}
// V1.0: ein König-Fenster für alles (Bündnis-Preis, Forderungen …) – Knöpfe frei wählbar, liegt über allen Fenstern
function kingBox(i, text, info, btns, wait){
  const p=G.players[i]; G.offer={i,st:'ask'};
  const el=$('#offer'), ki=kingImg(p), col='#'+COLORS[i].toString(16).padStart(6,'0');
  el.classList.remove('ask'); el.classList.add('nv','top');
  el.innerHTML=`<div class="mh">${ki?`<img class="mk" src="${ki}" alt="">`:`<i class="mcol" style="background:${col}"></i>`}<div><small>👑 König · ${NM(p)}</small><b>„${text}“</b>${info?`<span class="mg${info.warn?' warn':''}">${info.h}</span>`:''}</div></div>`
    + `<div class="mbtns${btns.length>2?' three':''}">${btns.map((b,k)=>`<button class="mb ${b.c||'no'}" data-kb="${k}">${b.l}</button>`).join('')}</div>`;
  el.classList.remove('hidden'); EE.sfx('fanfare',.5); EE.vib&&EE.vib(30);
  const close=()=>{ el.classList.add('hidden'); el.classList.remove('top'); G.offer=null; clearTimeout(G.offerT); };
  el.querySelectorAll('[data-kb]').forEach(x=>x.onclick=()=>{ close(); EE.click(); btns[+x.dataset.kb].fn(); });
  clearTimeout(G.offerT); if(!wait) G.offerT=setTimeout(()=>{ if(G && G.offer && !el.classList.contains('hidden')){ close(); btns[0].fn(); } }, 25000); }
// Lehnt ein Volk dein Bündnis (oder deinen Frieden) ab, nennt der König seinen Preis
function bribeBox(){ const U=G.dipUI, B=U.bribe; if(!B) return; const p=G.players[B.i], me=G.players[0];
  const txt=Object.entries(B.want).map(([r,a])=>a+' '+RES_DE[r]).join(' und '), ok=Object.entries(B.want).every(([r,a])=>me.res[r]>=a);
  const q = B.st==='ally' ? pick(['Ein Bündnis? Gern – für '+txt+'.','Freundschaft hat ihren Preis: '+txt+'.','Bringt uns '+txt+', dann sind wir Verbündete.']) : pick(['Frieden? Nur gegen '+txt+'.','Für '+txt+' legen wir die Waffen nieder.']);
  kingBox(B.i, q, {h:'Preis: '+Object.entries(B.want).map(([r,a])=>`<img src="${mkI(MKI_R[r])}" alt="">${a}`).join(' ')+(ok?'':' · dir fehlt etwas'), warn:!ok},
    [{l:'Ablehnen', c:'no', fn:()=>{ U.bribe=null; U.own=null; if(G.dipOpen) renderDip(); }},
     {l:'Anders bieten', c:'mid', fn:()=>{ U.own={s:100, food:0, wood:0, stone:0, gold:0}; if(!G.dipOpen) openDip('rel'); else { U.tab='rel'; renderDip(); } }},
     {l:'Geben', c:'ok', fn:()=>payBribe()}], true); }
// V1.0: Liefer-Fenster (Pflicht) – bevor deine Ware losgeht, wählst du den Weg und den Begleitschutz. Erst nach „Losschicken“ wird etwas abgezogen.
// Wege je Epoche: Steinzeit zu Fuß und Floß; später kommen Schiff, Lastwagen, Zug, Flugzeug, Hubschrauber dazu (TRANSPORTS). Die KI entscheidet selbst.
const ESC_FEE=5;
// V1.0: Transportgebühr je Weg (Gold je 100 Ware, zahlt beim Handel der Käufer). Zu Fuß am billigsten, Wasser etwas teurer, Luft am teuersten.
// Wünscht der Käufer selbst einen Weg, kostet das einen Aufschlag (×1,5 und +5 Gold). Erst fällig, wenn Ware ankommt.
const TR_FEE={feet:0, raft:5, schiff:7, lkw:4, zug:3, flugzeug:20, hubschrauber:25};
const transFee=(via,a,wish)=>{ const f=Math.ceil((a||0)/100*(TR_FEE[via]||0)); return wish ? Math.ceil(f*1.5)+5 : f; };   // Gold je Krieger Begleitschutz, zahlt beim Handel der Käufer
const TRANSPORTS=[{k:'feet', img:'tr_fuss', n:'Zu Fuß', land:true}, {k:'raft', img:'tr_floss', n:'Floß', sub:'Wasserweg', sea:true}];   // später: tr_schiff, tr_lkw, tr_zug, tr_flugzeug, tr_hubschrauber
function escortAsk(to, what, cb, trade){
  const R=tradeRoute(0, to, true); if(R.err || !R.A){ cb(0,'feet'); return; }
  const q=G.players[to], el=$('#offer'), hasRaft=(G.boats||[]).some(b=>b.owner===0 && b.type==='trade');
  const ways=TRANSPORTS.map(t=>{ let off='';
    if(t.k==='feet' && R.sea) off='kein Landweg';
    if(t.k==='raft'){ const e=seaErr(0,to); off = e ? (dockOf(0)?NM(q)+': keine Fischerhütte':'keine Fischerhütte') : !hasRaft ? 'kein Handelsfloß' : ''; }
    return {...t, off}; });
  let via=(trade&&trade.wish&&ways.some(w=>w.k===trade.wish&&!w.off))?trade.wish:(ways.find(w=>!w.off)||{}).k; if(!via){ cb(0, R.sea?'raft':'feet'); return; }   // kein Weg frei – der Aufrufer meldet den Grund
  let esc=0; G.offer={i:to, st:'esc'}; clearTimeout(G.offerT);
  const draw=()=>{ const fs=via==='feet'?freeSoldiers(0, R.A).length:0, dang=via==='feet'?routeDanger(0, R.A, R.B):0;
    if(esc>fs && esc!==99) esc=0;
    const opts=[0,2,5,10].filter(v=>v<fs).concat(fs?[99]:[]);
    el.innerHTML=`<div class="mh"><img class="mk esc" src="ui/lief_kiste.png" alt=""><div><small>Lieferung · ${NM(q)}</small><b>Wie soll die Ware hin?</b><span class="mg">${what}</span></div></div>`
      + `<div class="drow2"><span class="dl">Weg</span>${ways.map(w=>`<button class="dw${via===w.k?' on':''}${w.off?' off':''}" data-dw="${w.k}"${w.off?' disabled':''}><img src="ui/${w.img}.png" alt=""><span>${w.n}<small>${w.off||w.sub||(w.k==='feet'?'Bürger tragen':'')}</small></span></button>`).join('')}</div>`
      + (!dockOf(to) && G.dip[to] && G.dip[to].state!=='enemy' ? `<div class="drow2"><span class="dl"></span><button class="dw small ask" id="dvAsk">🛶 ${G.dip[to].wantDock?'baut schon eine Fischerhütte – meldet sich':NM(q)+' um eine Fischerhütte bitten'}</button></div>` : '')
      + `<div class="drow2"><span class="dl"><img src="ui/lief_schutz.png" alt="">Schutz</span>${via!=='feet' ? `<em class="dnote2">Übers Wasser ohne Begleitschutz</em>` : fs ? opts.map(v=>`<button class="dw small${esc===v?' on':''}" data-ev="${v}">${v===0?'Ohne':v===99?'Alle ('+fs+')':v}</button>`).join('') : `<em class="dnote2">Keine freien Krieger</em>`}${dang?'<b class="dang2">⚠️ Feinde nahe der Strecke</b>':''}</div>`
      + (trade ? (()=>{ const tf=transFee(via, trade.a, via===trade.wish), ef=via==='feet'&&esc>0?(esc===99?fs:esc)*ESC_FEE:0;   // V1.0: Gebühren je Weg, zahlt der Käufer
          return `<div class="dfee">${trade.wish?`Wunsch von ${NM(q)}: ${(TRANSPORTS.find(t=>t.k===trade.wish)||{}).n||''} · `:''}${NM(q)} zahlt dir ${tf+ef} Gold ${tf&&ef?'(Transport '+tf+' + Schutz '+ef+')':tf?'Transport':ef?'Schutz':''} – wenn die Ware ankommt</div>`; })() : '')
      + `<div class="mbtns"><button class="mb no" id="dvNo">Abbrechen</button><button class="mb ok" id="dvGo">Losschicken</button></div>`;
    el.querySelectorAll('[data-dw]').forEach(x=>x.onclick=()=>{ EE.click(); via=x.dataset.dw; draw(); });
    el.querySelectorAll('[data-ev]').forEach(x=>x.onclick=()=>{ EE.click(); esc=+x.dataset.ev; draw(); });
    const close=()=>{ el.classList.add('hidden'); el.classList.remove('top','dlv'); G.offer=null; };
    $('#dvNo').onclick=()=>{ close(); EE.click(); };
    const ak=$('#dvAsk'); if(ak) ak.onclick=()=>{ askDock(to); draw(); };
    $('#dvGo').onclick=()=>{ close(); EE.click(); cb(via==='feet'?esc:0, via); }; };
  el.classList.remove('ask'); el.classList.add('nv','top','dlv'); draw(); el.classList.remove('hidden'); EE.sfx('click',.6); }
// V1.02: Pflicht-Fenster für Ware, die ZU DIR kommt: Weg wählen (zu Fuß / Floß), Begleitschutz vom Partner, Partner um Fischerhütte bitten
// o.buy: Kauf – Schutz kostet dich ESC_FEE Gold je Krieger (fällig bei Ankunft); bei Bitten/Fordern kostenlos
function recvAsk(from, what, o, cb){
  const q=G.players[from], el=$('#offer'), R=tradeRoute(from, 0, true), sErr=seaErr(from,0), pRaft=(G.boats||[]).some(b=>b.owner===from && b.type==='trade');
  const ways=TRANSPORTS.map(t=>{ let off='';
    if(t.k==='feet' && (R.sea || !R.A)) off='kein Landweg';
    if(t.k==='raft') off = sErr ? 'keine Fischerhütte' : !pRaft ? 'kein Handelsfloß' : '';
    return {...t, off}; });
  let via=(ways.find(w=>!w.off)||{}).k||null, esc=0; G.offer={i:from, st:'recv'}; clearTimeout(G.offerT);
  const draw=()=>{ const fs=via==='feet'&&R.A?freeSoldiers(from, R.A).length:0, dang=via==='feet'&&R.A?routeDanger(from, R.A, R.B):0;
    if(esc>fs && esc!==99) esc=0;
    const opts=[0,2,5,10].filter(v=>v<fs).concat(fs?[99]:[]), escN=esc===99?fs:esc;
    el.innerHTML=`<div class="mh"><img class="mk esc" src="ui/lief_kiste.png" alt=""><div><small>Lieferung · ${NM(q)}</small><b>Wie soll geliefert werden?</b><span class="mg">${what}</span></div></div>`
      + `<div class="drow2"><span class="dl">Weg</span>${ways.map(w=>`<button class="dw${via===w.k?' on':''}${w.off?' off':''}" data-rw="${w.k}"${w.off?' disabled':''}><img src="ui/${w.img}.png" alt=""><span>${w.n}<small>${w.off||w.sub||(w.k==='feet'?'Bürger tragen':'')}</small></span></button>`).join('')}</div>`
      + (!dockOf(from) && G.dip[from] && G.dip[from].state!=='enemy' ? `<div class="drow2"><span class="dl"></span><button class="dw small ask" id="rvAsk">🛶 ${G.dip[from].wantDock?'baut schon eine Fischerhütte – meldet sich':NM(q)+' um eine Fischerhütte bitten'}</button></div>` : '')
      + (!dockOf(0) ? `<div class="drow2"><span class="dl"></span><em class="dnote2">Du hast keine Fischerhütte</em></div>` : '')
      + (via ? `<div class="drow2"><span class="dl"><img src="ui/lief_schutz.png" alt="">Schutz</span>${via!=='feet' ? `<em class="dnote2">Übers Wasser ohne Begleitschutz</em>` : fs ? opts.map(v=>`<button class="dw small${esc===v?' on':''}" data-rv="${v}">${v===0?'Ohne':v===99?'Alle ('+fs+')':v}</button>`).join('') : `<em class="dnote2">Keine freien Krieger</em>`}${dang?'<b class="dang2">⚠️ Feinde nahe der Strecke</b>':''}</div>`
          + (o.buy && escN>0 ? `<div class="dfee"><span>Schutz</span> <b>+${escN*ESC_FEE}</b> <span>Gold</span> · <span>bezahlt wird, wenn die Ware ankommt</span></div>` : '')
        : `<div class="dwarn">Kein Weg möglich</div>`)
      + `<div class="mbtns"><button class="mb no" id="rvNo">Abbrechen</button><button class="mb ok" id="rvGo"${via?'':' disabled'}>Annehmen</button></div>`;
    el.querySelectorAll('[data-rw]').forEach(x=>x.onclick=()=>{ EE.click(); via=x.dataset.rw; draw(); });
    el.querySelectorAll('[data-rv]').forEach(x=>x.onclick=()=>{ EE.click(); esc=+x.dataset.rv; draw(); });
    const close=()=>{ el.classList.add('hidden'); el.classList.remove('top','dlv'); G.offer=null; };
    $('#rvNo').onclick=()=>{ close(); EE.click(); if(o.no) o.no(); };
    const ak=$('#rvAsk'); if(ak) ak.onclick=()=>{ askDock(from); draw(); };
    $('#rvGo').onclick=()=>{ if(!via) return; close(); EE.click(); cb(via, via==='feet'?esc:0); }; };
  el.classList.remove('ask'); el.classList.add('nv','top','dlv'); draw(); el.classList.remove('hidden'); EE.sfx('click',.6); }
// V1.0: Ein Land ohne Fischerhütte bitten, eine zu bauen – es meldet sich, wenn Hütte und Handelsfloß bereit sind
function askDock(i){ const p=G.players[i], d=G.dip[i]; if(!p||!d||p.out) return; EE.click();
  if(dockOf(i)){ tripMsg(NM(p)+': „Wir haben schon eine Fischerhütte.“'); return; }
  if(d.state==='enemy'){ tripMsg(NM(p)+': „Mit Feinden bauen wir nichts.“'); EE.sfx('error',.6); return; }
  const tc=p.tc; if(!tc || !coastNear(tc.x,tc.z,150)){ tripMsg(NM(p)+': „Wir haben keine Küste – übers Wasser geht es bei uns nicht.“'); EE.sfx('error',.6); return; }
  if(d.wantDock){ tripMsg(NM(p)+': „Wir bauen schon – wir melden uns.“'); return; }
  d.wantDock=1; p.coastPt=coastNear(tc.x,tc.z,150); tripMsg('🛶 '+NM(p)+': „Gut, wir bauen eine Fischerhütte und ein Handelsfloß. Wir melden uns bei dir!“'); EE.sfx('confirm',.6); }
// V1.0: Beim Kaufen wählst du, wie geliefert wird: der Verkäufer entscheidet (normale Gebühr) oder du wünschst einen Weg (mit Aufschlag)
function buyAsk(f, cb){ const q=G.players[f.from], R=tradeRoute(f.from, 0, false), el=$('#offer');
  const sellerRaft=!seaErr(f.from,0) && (G.boats||[]).some(b=>b.owner===f.from && b.type==='trade');
  const ways=[{k:'', img:'lief_kiste', n:'Verkäufer entscheidet', fee:null}].concat(TRANSPORTS.map(t=>({...t, off: t.k==='feet'&&R.sea?'kein Landweg':t.k==='raft'&&!sellerRaft?(seaErr(f.from,0)?'keine Fischerhütte':'kein Handelsfloß'):''})));
  let sel='', esc=0; G.offer={i:f.from, st:'buy'};
  const draw=()=>{ const P=ofPrice(f,0);
    el.innerHTML=`<div class="mh"><img class="mk esc" src="ui/lief_kiste.png" alt=""><div><small>Kauf · ${NM(q)}</small><b>Wie soll geliefert werden?</b><span class="mg">${ICON[f.r]} ${f.a} ${RES_DE[f.r]} für ${P.pay} Gold</span></div></div>`
      + `<div class="drow2"><span class="dl">Weg</span>${ways.map(w=>`<button class="dw${sel===w.k?' on':''}${w.off?' off':''}" data-bw="${w.k}"${w.off?' disabled':''}><img src="ui/${w.img}.png" alt=""><span>${w.n}<small>${w.off|| (w.k===''?'normale Gebühr':'Wunsch: +'+transFee(w.k,f.a,true)+' Gold')}</small></span></button>`).join('')}</div>`
      + (!dockOf(f.from) && G.dip[f.from] && G.dip[f.from].state!=='enemy' ? `<div class="drow2"><span class="dl"></span><button class="dw small ask" id="byAsk">🛶 ${G.dip[f.from].wantDock?'baut schon eine Fischerhütte – meldet sich':NM(q)+' um eine Fischerhütte bitten'}</button></div>` : '')
      + (()=>{ const R2=tradeRoute(f.from,0,true), land=sel!=='raft' && !R2.sea && R2.A, fs=land?freeSoldiers(f.from, R2.A).length:0; if(!R2.A || (!land && sel!=='raft' && !R2.sea)) return ''; if(esc>fs && esc!==99) esc=0; const opts=[0,2,5,10].filter(v=>v<fs).concat(fs?[99]:[]), eN=esc===99?fs:esc;   // V1.02: Begleitschutz auch beim Kaufen wählen (du zahlst)
          return `<div class="drow2"><span class="dl"><img src="ui/lief_schutz.png" alt="">Schutz</span>${!land ? `<em class="dnote2">Übers Wasser ohne Begleitschutz</em>` : fs ? opts.map(v=>`<button class="dw small${esc===v?' on':''}" data-be="${v}">${v===0?'Ohne':v===99?'Alle ('+fs+')':v}</button>`).join('') : `<em class="dnote2">Keine freien Krieger</em>`}</div>`
            + (eN>0 && land ? `<div class="dfee"><span>Schutz</span> <b>+${eN*ESC_FEE}</b> <span>Gold</span> · <span>bezahlt wird, wenn die Ware ankommt</span></div>` : ''); })()
      + `<div class="dfee">${sel?'Dein Wunsch kostet einen Aufschlag – bezahlt wird, wenn die Ware ankommt':'Der Verkäufer wählt den Weg – Transportgebühr: zu Fuß 0, Floß '+transFee('raft',f.a,false)+' Gold'}</div>`
      + `<div class="mbtns"><button class="mb no" id="byNo">Abbrechen</button><button class="mb ok" id="byGo">Kaufen</button></div>`;
    el.querySelectorAll('[data-bw]').forEach(x=>x.onclick=()=>{ EE.click(); sel=x.dataset.bw; draw(); });
    el.querySelectorAll('[data-be]').forEach(x=>x.onclick=()=>{ EE.click(); esc=+x.dataset.be; draw(); });
    const close=()=>{ el.classList.add('hidden'); el.classList.remove('top','dlv'); G.offer=null; };
    $('#byNo').onclick=()=>{ close(); EE.click(); }; { const ak=$('#byAsk'); if(ak) ak.onclick=()=>{ askDock(f.from); draw(); }; } $('#byGo').onclick=()=>{ close(); EE.click(); cb(sel||null, !!sel, sel==='raft'||tradeRoute(f.from,0,true).sea?0:esc); }; };
  el.classList.remove('ask'); el.classList.add('nv','top','dlv'); draw(); el.classList.remove('hidden'); EE.sfx('click',.6); }
// Eigene freie Krieger zu Verbündeten schicken: sie greifen das Ziel an und suchen danach weitere Feinde in der Nähe
function sendMyArmy(target){
  const ss=G.units.filter(u=>u.owner===0 && isSoldier(u) && !u.dead && !u.inside && !u.pin && u.state!=='garrison');
  for(const u of ss){ u.seek=true; u.hold=false; u.post=null; u.auto=false; cmdAttack(u, target); }
  return ss.length;
}
// Verbündete bitten um Hilfe, wenn sie angegriffen werden, und schlagen gemeinsame Angriffe vor
function allyRequests(p, soldiers, tc, threat){
  const d=G.dip[p.id]; if(G.offer) return;
  // V2.43: einmal fragen, dann warten (eigener Zeitgeber – vorher wurde er sofort zurückgesetzt und die Frage kam endlos)
  if(!threat) p.sosN=0;
  if(threat && G.t>=(p.askHelpT||0) && G.t>=(G.askAnyT||0)){ p.askHelpT=G.t+420; G.askAnyT=G.t+240; p.sosN=(p.sosN||0)+1;   /* V3.17: seltener fragen – je Verbündetem höchstens alle 7 min, alle zusammen höchstens alle 4 min */
    // V2.56: beim zweiten Hilferuf bietet der Verbündete seine wichtigsten Rohstoffe als Dank
    let pay=null; if(p.sosN>=2){ const r=['food','wood','gold'].sort((a,b)=>(p.res[b]||0)*RES_VAL[b]-(p.res[a]||0)*RES_VAL[a])[0], a=Math.min(500, Math.floor((p.res[r]||0)*.35/25)*25); if(a>=50) pay={r,a}; }
    const sad=()=>{ d.letDown=(d.letDown||0)+1; d.mood=Math.max(-100,d.mood-8);
      tripMsg(NM(p)+': „Schade. Wir haben gerade richtige Probleme. Ich hoffe, ihr könnt uns nächstes Mal helfen.“');
      if(d.letDown>=3 && d.mood<10){ d.letDown=0; setDip(p.id,'neutral',true); tripMsg(NM(p)+': „Auf euch ist kein Verlass – wir kündigen das Bündnis.“'); EE.sfx('error',.7); } };
    showAsk(p.id, pay ? pickL(p,'hp',KING_HELP_PAY).replace('{L}',pay.a+' '+RES_DE[pay.r]) : pickL(p,'h',KING_HELP), 'Krieger schicken',
      ()=>{ const n=sendMyArmy(threat); p.askHelpT=G.t+(n?600:420);
        if(n){ d.mood=Math.min(100,d.mood+15); d.letDown=Math.max(0,(d.letDown||0)-1); if(pay) p.helpPay={...pay, x:threat.x, z:threat.z, until:G.t+240}; EE.toast(n+' Krieger ziehen '+cn(p,1)+' zu Hilfe'+(pay?' – Lohn: '+pay.a+' '+RES_DE[pay.r]:'')); }
        else { EE.toast('Du hast keine Krieger – bilde welche in der Kriegerhütte aus'); sad(); } },
      ()=>{ p.askHelpT=G.t+480; sad(); }, pay?{h:`Lohn: <img src="${mkI(MKI_R[pay.r])}" alt="">${pay.a} ${RES_DE[pay.r]}`}:{h:'⚔ '+CN(p)+' '+cv(p,'wird','werden')+' angegriffen',warn:1}, 'Nicht helfen');
    return; }
  if(p.helpPay){ const H=p.helpPay; if(G.t>H.until) p.helpPay=null;
    else if(G.units.some(u=>u.owner===0 && isSoldier(u) && !u.dead && Math.hypot(u.x-H.x,u.z-H.z)<25)){ p.helpPay=null; const a=Math.min(H.a, Math.floor(p.res[H.r]||0));
      if(a>0){ const S=sendGoods({from:p.id, to:0, give:{r:H.r,a}, kind:'gift', msg:'Dank für eure Hilfe'}); if(S.err){ p.res[H.r]-=a; G.players[0].res[H.r]+=a; updateHUD(); tripMsg(NM(p)+': „Danke für eure Hilfe! Hier sind '+a+' '+RES_DE[H.r]+'.“'); } else tripMsg(NM(p)+': „Danke, dass ihr gekommen seid! Unsere Bürger bringen euch '+a+' '+RES_DE[H.r]+'.“'); } } }
  p.jointT=(p.jointT ?? 300+G.rand()*300)-1.5;
  if(p.jointT<=0 && !p.joint && soldiers.length>=5){ p.jointT=400+G.rand()*300;
    const foes=G.players.filter(o=>o.id!==0 && o.id!==p.id && G.dip[o.id].state==='enemy' && o.tc && !o.tc.dead); if(!foes.length) return;
    const X=foes.sort((a,b)=>Math.hypot(a.tc.x-tc.x,a.tc.z-tc.z)-Math.hypot(b.tc.x-tc.x,b.tc.z-tc.z))[0];
    showAsk(p.id, pickL(p,'j',KING_JOINT).replace('{X}',NM(X)), 'Mitkämpfen',
      ()=>{ p.joint={vs:X.id}; p.waveT=0; const n=sendMyArmy(X.tc); d.mood=Math.min(100,d.mood+12); EE.toast(n? n+' Krieger ziehen mit '+cn(p,1)+' gegen '+cn(X,2) : CN(p)+' '+cv(p,'greift','greifen')+' allein an – du hast keine Krieger'); },
      ()=>{ d.mood=Math.max(-100,d.mood-6); EE.toast(CN(p)+' '+cv(p,'greift','greifen')+' ohne dich an'); p.joint={vs:X.id}; p.waveT=0; }, {h:'⚔ Ziel: '+NM(X),warn:1}, 'Nicht dabei');
  }
}
/* V4.10: Bündnis-Preise je Epoche (Wert-Punkte: Nahrung/Holz/Stein = 1, Gold = 3) – [viel schwächer (= Untergrenze), etwa gleich, stärker] */
const DEAL_PTS={food:1, wood:1, stone:1, gold:3};
const DEAL_T=[[500,800,1200],[600,1000,1500],[750,1200,1800],[900,1450,2200],[1100,1750,2650],[1350,2150,3200],[1650,2600,3900],[2000,3150,4700],[2400,3800,5700],[2900,4600,6900]];
const dealRow = () => DEAL_T[Math.min(9,Math.max(0,((G&&G.age)||1)-1))];
const allyMin = () => dealRow()[0];
const dealVal = w => Object.entries(w).reduce((t,[r,a])=>t+(+a||0)*(DEAL_PTS[r]||0),0);
function dealPts(i, st){ const d=G.dip[i], pi=powerOf(i), p0=powerOf(0), T=dealRow();
  let v = pi > p0*1.2 ? T[2] : p0 > pi*1.5 ? T[0] : T[1];
  if(st!=='ally') v/=2;                                   // Frieden: halber Preis
  if((d.grudge||0)>G.t || d.betray) v*=3;                 // nach Verrat dreifach
  return Math.max(st==='ally'?T[0]:0, Math.round(v/10)*10); }
function dealMix(pts, res, prefer){   // Wert auf 1–3 Rohstoffe verteilen (prefer = Reihenfolge der Wünsche)
  const n = pts<700 ? 1 : pts<2000 ? 2 : 3, sh=[[1],[.6,.4],[.5,.3,.2]][n-1], w={};
  prefer.slice(0,n).forEach((r,k)=>{ w[r]=Math.max(10, Math.ceil(pts*sh[k]/DEAL_PTS[r]/10)*10); }); return w; }
function offerGift(p, st){   // Geschenk, das ein Volk beim Freundschaftsangebot mitbringt: von dem, was es am meisten hat
  const R=['food','wood','stone','gold'];
  if(st==='ally'){ const pts=Math.round(allyMin()*(1+G.rand()*.4)/10)*10, rich=R.slice().sort((a,b)=>(p.res[b]||0)*DEAL_PTS[b]-(p.res[a]||0)*DEAL_PTS[a]);   // V4.10: mindestens die Untergrenze, gemischt
    const w=dealMix(pts, p.res, rich); if(Object.entries(w).some(([r,a])=>(p.res[r]||0)<a)) return null; return Object.entries(w).map(([r,a])=>({r,a})); }
  const r=R.slice().sort((a,b)=>p.res[b]*RES_VAL[b]-p.res[a]*RES_VAL[a])[0];
  const a=Math.max(20, Math.round(p.res[r]*(.05+G.rand()*.2)/10)*10); return {r, a:Math.min(a, Math.floor(p.res[r]/10)*10||20)};
}
/* V1.5: Jedes Land hat seinen eigenen König – er spricht dich bei Angeboten persönlich an (Bilder je Epoche, bis es neue gibt die Steinzeit-Könige) */
const KING_IMG={"Albanien": "k000", "Andorra": "k001", "Belarus": "k002", "Belgien": "k003", "Bosnien und Herzegowina": "k004", "Bulgarien": "k005", "Deutschland": "k006", "Dänemark": "k007", "Estland": "k008", "Finnland": "k009", "Frankreich": "k010", "Griechenland": "k011", "Großbritannien": "k012", "Irland": "k013", "Island": "k014", "Italien": "k015", "Kroatien": "k016", "Lettland": "k017", "Liechtenstein": "k018", "Litauen": "k019", "Luxemburg": "k020", "Malta": "k021", "Moldau": "k022", "Monaco": "k023", "Montenegro": "k024", "Niederlande": "k025", "Nordmazedonien": "k026", "Norwegen": "k027", "Österreich": "k028", "Polen": "k029", "Portugal": "k030", "Rumänien": "k031", "Russland": "k032", "San Marino": "k033", "Schweden": "k034", "Schweiz": "k035", "Serbien": "k036", "Slowakei": "k037", "Slowenien": "k038", "Spanien": "k039", "Tschechien": "k040", "Türkei": "k041", "Ukraine": "k042", "Ungarn": "k043", "Vatikan": "k044", "Zypern": "k045", "Afghanistan": "k046", "Armenien": "k047", "Aserbaidschan": "k048", "Bahrain": "k049", "Bangladesch": "k050", "Bhutan": "k051", "Brunei": "k052", "China": "k053", "Georgien": "k054", "Indien": "k055", "Indonesien": "k056", "Irak": "k057", "Iran": "k058", "Israel": "k059", "Japan": "k060", "Jemen": "k061", "Jordanien": "k062", "Kambodscha": "k063", "Kasachstan": "k064", "Katar": "k065", "Kirgisistan": "k066", "Kuwait": "k067", "Laos": "k068", "Libanon": "k069", "Malaysia": "k070", "Malediven": "k071", "Mongolei": "k072", "Myanmar": "k073", "Nepal": "k074", "Nordkorea": "k075", "Oman": "k076", "Osttimor": "k077", "Pakistan": "k078", "Palästina": "k079", "Philippinen": "k080", "Saudi-Arabien": "k081", "Singapur": "k082", "Sri Lanka": "k083", "Syrien": "k084", "Südkorea": "k085", "Tadschikistan": "k086", "Thailand": "k087", "Turkmenistan": "k088", "Usbekistan": "k089", "Vereinigte Arabische Emirate": "k090", "Vietnam": "k091", "Ägypten": "k092", "Algerien": "k093", "Angola": "k094", "Äquatorialguinea": "k095", "Äthiopien": "k096", "Benin": "k097", "Botswana": "k098", "Burkina Faso": "k099", "Burundi": "k100", "DR Kongo": "k101", "Dschibuti": "k102", "Elfenbeinküste": "k103", "Eritrea": "k104", "Eswatini": "k105", "Gabun": "k106", "Gambia": "k107", "Ghana": "k108", "Guinea": "k109", "Guinea-Bissau": "k110", "Kamerun": "k111", "Kap Verde": "k112", "Kenia": "k113", "Komoren": "k114", "Lesotho": "k115", "Liberia": "k116", "Libyen": "k117", "Madagaskar": "k118", "Malawi": "k119", "Mali": "k120", "Marokko": "k121", "Mauretanien": "k122", "Mauritius": "k123", "Mosambik": "k124", "Namibia": "k125", "Niger": "k126", "Nigeria": "k127", "Republik Kongo": "k128", "Ruanda": "k129", "Sambia": "k130", "Senegal": "k131", "Seychellen": "k132", "Sierra Leone": "k133", "Simbabwe": "k134", "Somalia": "k135", "Sudan": "k136", "São Tomé und Príncipe": "k137", "Südafrika": "k138", "Südsudan": "k139", "Tansania": "k140", "Togo": "k141", "Tschad": "k142", "Tunesien": "k143", "Uganda": "k144", "Zentralafrikanische Republik": "k145", "Antigua und Barbuda": "k146", "Bahamas": "k147", "Barbados": "k148", "Belize": "k149", "Costa Rica": "k150", "Dominica": "k151", "Dominikanische Republik": "k152", "El Salvador": "k153", "Grenada": "k154", "Guatemala": "k155", "Haiti": "k156", "Honduras": "k157", "Jamaika": "k158", "Kanada": "k159", "Kuba": "k160", "Mexiko": "k161", "Nicaragua": "k162", "Panama": "k163", "St. Kitts und Nevis": "k164", "St. Lucia": "k165", "St. Vincent und die Grenadinen": "k166", "Trinidad und Tobago": "k167", "USA": "k168", "Argentinien": "k169", "Bolivien": "k170", "Brasilien": "k171", "Chile": "k172", "Ecuador": "k173", "Guyana": "k174", "Kolumbien": "k175", "Paraguay": "k176", "Peru": "k177", "Suriname": "k178", "Uruguay": "k179", "Venezuela": "k180", "Australien": "k181", "Fidschi": "k182", "Kiribati": "k183", "Marshallinseln": "k184", "Mikronesien": "k185", "Nauru": "k186", "Neuseeland": "k187", "Palau": "k188", "Papua-Neuguinea": "k189", "Salomonen": "k190", "Samoa": "k191", "Tonga": "k192", "Tuvalu": "k193", "Vanuatu": "k194"};
const kingImg=p=>{ const k=KING_IMG[p.civ[0]]; return k?'ui/koenige/steinzeit/'+k+'.webp':''; };
/* V2.4: jeder König spricht anders – viele Sätze für Bündnis und Frieden, je König und Zufall gewählt */
const KING_ALLY=[
 'Unsere Völker wären zusammen unbesiegbar. Wollen wir Verbündete sein?',
 'Ich habe von deinen Taten gehört. Reich mir die Hand – als Verbündeter!',
 'Die Feuer unserer Lager sollen nebeneinander brennen. Schließen wir ein Bündnis?',
 'Gemeinsam jagen wir das größte Wild. Werde mein Verbündeter!',
 'Meine Krieger und deine Krieger – Seite an Seite. Was sagst du?',
 'Die Ahnen flüstern mir, dass wir zusammengehören. Ein Bündnis?',
 'Feinde lauern überall. Lass uns einander schützen!',
 'Ich biete dir meine Freundschaft und mein Schwert. Nimmst du an?',
 'Ein starker Nachbar ist ein guter Freund. Verbünden wir uns!',
 'Lass uns unsere Stämme vereinen gegen alle, die uns bedrohen.',
 'Wer mit mir geht, geht nie allein. Willst du mit mir gehen?',
 'Mein Volk achtet dein Volk. Besiegeln wir es mit einem Bündnis!',
 'Teilen wir Jagd, Wasser und Schutz – als Verbündete.',
 'Zwei Speere brechen schwerer als einer. Ein Bündnis?',
 'Ich sehe Weisheit in deinen Augen. Werden wir Verbündete!',
 'Die Götter lächeln über uns, wenn wir zusammenhalten.',
 'Lass uns Brüder im Kampf sein – für immer.',
 'Mein Rat sagt: Verbünde dich mit dem Starken. Das bist du.',
 'Unsere Kinder sollen in Frieden und Stärke aufwachsen. Gemeinsam!',
 'Ein Bündnis mit dir wäre mir eine Ehre.',
 'Komm an meine Seite – zusammen herrschen wir über das Land.',
 'Dein Name ist bekannt bis zu unseren Bergen. Verbünden wir uns!',
 'Wenn der Sturm kommt, will ich dich an meiner Seite wissen.',
 'Lass uns ein Band knüpfen, das kein Feind zerreißen kann.'];
const KING_PEACE=[
 'Genug Blut ist geflossen. Lass uns Frieden schließen.',
 'Unsere Krieger sind müde. Wollen wir die Waffen niederlegen?',
 'Ich biete dir Frieden – und ein Geschenk als Zeichen.',
 'Lass die Speere ruhen. Frieden zwischen unseren Völkern?',
 'Kein Feuer soll mehr unsere Dörfer verbrennen. Frieden?',
 'Ich will nicht länger gegen dich kämpfen. Nimmst du meinen Frieden an?',
 'Die Jagd ist wichtiger als der Krieg. Schließen wir Frieden.',
 'Mein Volk hungert nach Ruhe. Lass uns Frieden machen.',
 'Wir haben einander genug Schaden getan. Frieden?',
 'Ein schlechter Frieden ist besser als ein guter Krieg.',
 'Lass uns die alten Streitigkeiten begraben.',
 'Die Ahnen wollen keinen Krieg zwischen uns. Frieden?',
 'Ich reiche dir die offene Hand – ohne Waffe darin.',
 'Unsere Grenzen sollen ruhig sein. Schließen wir Frieden?',
 'Krieg bringt nur Tränen. Ich biete dir Frieden.',
 'Zeit, die Wunden heilen zu lassen. Frieden zwischen uns?',
 'Ich bin gekommen, um zu reden, nicht um zu kämpfen.',
 'Lass uns Nachbarn sein statt Feinde.'];
[['EX_O',EX_O],['EX_D',EX_D],['EX_T',EX_T],['EX_RA',EX_RA],['EX_RB',EX_RB],['EX_RC',EX_RC],['EX_PAID',EX_PAID],['NEWS_WAR',NEWS_WAR],['NEWS_HAVE',NEWS_HAVE],['NEWS_NEED',NEWS_NEED],['KING_HELP',KING_HELP],['KING_HELP_PAY',KING_HELP_PAY],['KING_JOINT',KING_JOINT],['KING_ALLY',KING_ALLY],['KING_PEACE',KING_PEACE]].forEach(([n,a])=>SPR_N.set(a,n));
function kingLine(p,st){ const L=sprOf(st==='ally'?KING_ALLY:KING_PEACE); p.kl=p.kl||{}; if(p.kl[st]==null){ let h=0; for(const c of (p.civ[0]||'')) h=(h*31+c.charCodeAt(0))>>>0; p.kl[st]=(h+((Math.random()*3)|0))%L.length; } else p.kl[st]=(p.kl[st]+1+((Math.random()*2)|0))%L.length; return L[p.kl[st]]; }
function showOffer(i, st){
  const p=G.players[i], d=G.dip[i]; let gift=offerGift(p, st), dem=null, note=''; if(!gift) return; const giftL=Array.isArray(gift)?gift:[gift]; G.offer={i,st}; const qline=G.pactLine||kingLine(p,st);
  const el=$('#offer'), col='#'+COLORS[i].toString(16).padStart(6,'0');
  const RR=['food','wood','stone','gold'], U2={s:100, food:0, wood:0, stone:0, gold:0}, MKI={food:'nahrung',wood:'holz',stone:'stein',gold:'gold',metal:'eisen'};
  const gl=()=>dem||giftL, gtxt=()=>gl().map(g=>`${ICON[g.r]} ${g.a} ${RES_DE[g.r]}`).join(' + ');
  // V1.5: Was kann das Volk wirklich liefern? (freier Vorrat + freie Träger). Genau diese Menge wird auch zugesagt UND geschickt – nie heimlich weniger.
  const feasible=L=>{ const over=!!tradeRoute(i,0,true).sea; let nC=carriersFor(i,999,marketOf(i)||p.tc||{x:0,z:0}).length; const cp=tport().cap, out=[];
    for(const g of L){ const inst=(g.r==='gold' && tport().goldInstant) || over; let a=Math.min(g.a, Math.floor(Math.min(p.res[g.r]||0, avail(i,g.r)||0))); let lim=a<g.a?'stock':''; if(!inst && a>nC*cp){ a=nC*cp; lim='carry'; } if(a<=0) continue; if(!inst) nC-=Math.ceil(a/cp); out.push({r:g.r,a,lim}); }
    return out; };
  const sendBlock=()=>{ const R=tradeRoute(i,0,true); if(R.sea && R.A && R.B){ if(!dockOf(i)) return 'ich habe keine Fischerhütte am Wasser'; if(!dockOf(0)) return 'du hast keine Fischerhütte am Wasser'; return null; } return R.err||null; };   // V1.5: kann sie dir überhaupt etwas schicken?
  const blk0=sendBlock(); if(blk0) note='Ich kann dir leider nichts schicken – '+blk0+'.';
  const lessThan=(want,fe)=>want.some(w=>{ const f=fe.find(x=>x.r===w.r); return !f || f.a<w.a; });
  const listTxt=L=>L.map(g=>g.a+' '+RES_DE[g.r]).join(' und ');
  const shortTxt=fe=>fe.some(f=>f.lim==='carry') ? 'Ich kann dir nur '+listTxt(fe)+' schicken – mehr können meine Bürger nicht tragen.' : 'Ich habe nur '+listTxt(fe)+' – mehr kann ich dir nicht anbieten.';
  const draw=()=>{
    // V2.3: neues Fenster „Waage“ – links was sie geben, rechts was du zusätzlich forderst; schlichte, klare Knöpfe
    const ki=kingImg(p), ask=el.classList.contains('ask'); el.classList.add('nv');
    const q='„'+qline+'“';
    const head=`<div class="mh">${ki?`<img class="mk" src="${ki}" alt="">`:`<i class="mcol" style="background:${col}"></i>`}<div><small>👑 König · ${CN(p)}</small><b>${q}</b><span class="mg">Geschenk: ${gl().map(g=>`<img src="${mkI(MKI[g.r])}" alt="">${g.a} ${RES_DE[g.r]}`).join(' + ')}</span>${note?`<span class="mg" style="color:#ffd9a0;font-weight:700">${note}</span>`:''}</div></div>`;
    const sum=RR.filter(r=>U2[r]>0).map(r=>U2[r]+' '+RES_DE[r]).join(' · ');
    el.innerHTML = head + (ask
      ? `<div class="m1"><div class="m1l"><small>Sie geben</small>${gl().map(g=>`<div class="m1g"><img src="${mkI(MKI[g.r])}" alt=""><b>${g.a}</b></div>`).join('')}</div><div class="m1s">⚖</div><div class="m1r"><div class="m1h"><small>Du forderst zusätzlich</small><span class="m1st">${[10,100,1000].map(a=>`<button class="${U2.s===a?'on':''}" data-s="${a}">${a}</button>`).join('')}</span></div>`
        + RR.map(r=>`<div class="m1row"><img src="${mkI(MKI[r])}" alt=""><span>${RES_DE[r]}</span><button data-r="${r}" data-v="-1">−</button><b>${U2[r]}</b><button data-r="${r}" data-v="1">+</button></div>`).join('') + `</div></div>`
        + `<div class="mbtns"><button class="mb no" id="oBack">Zurück</button><button class="mb ok" id="oDem">Fordern${sum?`<small>${sum}</small>`:'<small>Wähle mit + aus</small>'}</button></div>`
      : `<div class="mbtns three"><button class="mb no" id="oNo">Ablehnen</button><button class="mb mid" id="oMore">Mehr verlangen</button><button class="mb ok" id="oYes">Annehmen</button></div>`);
    // V3.92: Variante C – große Karten, bei jedem Rohstoff Plus links und Minus rechts, Schrittweite 100/500/1000
    el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{ EE.click(); U2.s=+b.dataset.s; draw(); });
    el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{ EE.click(); const r=b.dataset.r; U2[r]=clamp(U2[r]+(+b.dataset.v)*U2.s,0,99990); draw(); });   // V3.94: Variante A   // V3.93: −1000 −100 −10 · Rohstoff · +10 +100 +1000
    const y=$('#oYes'); if(y) y.onclick=()=>done(true); const n=$('#oNo'); if(n) n.onclick=()=>done(false);
    const bk=$('#oBack'); if(bk) bk.onclick=()=>{ EE.click(); el.classList.remove('ask'); draw(); };
    const m=$('#oMore'); if(m) m.onclick=()=>{ EE.click(); el.classList.add('ask'); resetT(40000); draw(); };
    const dm=$('#oDem'); if(dm) dm.onclick=()=>demand(); };
  const done=(yes)=>{ el.classList.add('hidden'); el.classList.remove('ask'); G.offer=null; clearTimeout(G.offerT);
    if(yes){ setDip(i,st); d.mood=Math.min(100,d.mood+10); const agreed=gl(), blk=sendBlock(), fe=blk?[]:feasible(agreed), got=[], errs=[];
      for(const g of fe){ const S=sendGoods({from:i, to:0, give:{r:g.r,a:g.a}, kind:'offer', msg:'Geschenk zum Bündnis'}); if(S.err) errs.push(S.err); else got.push((S.T&&S.T.give?S.T.give.a:g.a)+' '+RES_DE[g.r]); }
      const gotAll=!blk && got.length===agreed.length && !lessThan(agreed,fe);
      EE.toast('🤝 '+(st==='ally'?'Bündnis':'Frieden')+' mit '+cnD(p)+(got.length?' – sie bringen dir '+got.join(' + '):'')+(gotAll?'':' · '+NM(p)+': „'+(blk?'Ich kann dir leider nichts schicken – '+blk+'.':(errs[0]||'Mehr konnte ich dir gerade nicht schicken.'))+'“')); EE.sfx('confirm'); }
    else { d.mood-=8; EE.click(); } };
  // „Mehr verlangen“: wie viel sie geben, hängt von Vorrat, Stimmung und Charakter ab
  const demand=()=>{ const want=RR.filter(r=>U2[r]>0).map(r=>({r,a:U2[r]})); if(!want.length){ EE.toast('Wähle mit + aus, wie viel du willst'); return; }
    const k=clamp(.25+.004*(d.mood+20)+.25/(d.greed||1),.15,.9), giftV=giftL.reduce((t,g)=>t+g.a*RES_VAL[g.r],0);
    const blk=sendBlock(); if(blk){ EE.toast(NM(p)+': „Ich kann dir leider nichts schicken – '+blk+'.“'); EE.sfx('error',.5); draw(); return; }
    const fe=feasible(want), short=lessThan(want,fe);   // V1.5: was sie wirklich haben und tragen können
    if(!fe.length){ EE.toast(NM(p)+': „Davon habe ich nichts übrig.“'); EE.sfx('error',.5); d.mood-=1; draw(); return; }
    const V=fe.reduce((s,w)=>s+w.a*RES_VAL[w.r],0), limV=want.reduce((s,w)=>s+Math.floor(p.res[w.r]||0)*k*RES_VAL[w.r],0)+giftV;
    if(V<=limV){ el.classList.remove('ask'); dem=fe;
      note = short ? shortTxt(fe) : '';
      EE.toast(NM(p)+(short ? ': „'+shortTxt(fe)+'“' : ': „Einverstanden – '+listTxt(fe)+'!“')); EE.sfx('confirm',.6); draw(); resetT(25000); }
    else if(V<=limV*2.2){ EE.toast(NM(p)+': „Zu viel! Höchstens etwa '+Math.max(10,Math.round(limV/V*100))+' % davon.“'); EE.sfx('error',.5); d.mood-=2; draw(); }
    else { d.mood-=10; EE.toast(NM(p)+' '+cv(p,'ist','sind')+' beleidigt und '+cv(p,'zieht','ziehen')+' das Angebot zurück'); EE.sfx('error'); el.classList.add('hidden'); el.classList.remove('ask'); G.offer=null; clearTimeout(G.offerT); } };
  const resetT=ms=>{ clearTimeout(G.offerT); G.offerT=setTimeout(()=>{ if(G && G.offer) done(false); }, ms); };
  el.classList.remove('hidden','ask'); EE.sfx('fanfare',.5); draw(); resetT(25000);
}

/* ============================================================
   RENDERER & KAMERA
   ============================================================ */
function initRenderer(){
  const c = $('#gc');
  const r = new T.WebGLRenderer({canvas:c, antialias:G.gfx>=1, powerPreference:'high-performance'});
  /* V3.24: Handy nimmt dem Spiel manchmal die Grafik weg (WebGL-Kontext verloren → schwarzes Bild, Knöpfe bleiben).
     Dann sofort speichern und das Spiel automatisch neu laden und fortsetzen. */
  c.addEventListener('webglcontextlost', e=>{ e.preventDefault(); if(G.ctxLost) return; G.ctxLost=true;
    try{ saveGame(); }catch(err){} try{ sessionStorage.setItem('ee_autoload','1'); }catch(err){}
    try{ EE.toast('Grafik wird neu geladen …'); }catch(err){} setTimeout(()=>location.reload(), 900); }, false);
  r.setPixelRatio(gfxPR(G.gfx));
  r.shadowMap.enabled = G.gfx>=1;
  r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  r.outputColorSpace = T.SRGBColorSpace;
  G.renderer = r;
  const sc = new T.Scene();
  sc.background = new T.Color(0x9fd3ff);
  sc.fog = new T.Fog(0x9fd3ff, 60, 140);
  G.scene = sc;
  G.cam = new T.PerspectiveCamera(42, 1, .5, 400);
  G.camS = { x:0, z:0, dist:27, yaw:-.6, pitch:.95 };
  G.hemi = new T.HemisphereLight(0xdff2ff, 0x5a6b3a, 1.1); sc.add(G.hemi);
  const sun = new T.DirectionalLight(0xfff1d6, 2.1);
  sun.castShadow = G.gfx>=1;
  const sz = G.gfx>=3 ? 4096 : G.gfx>=2 ? 2048 : 1024;
  sun.shadow.mapSize.set(sz,sz);
  const sc2 = sun.shadow.camera; sc2.left=-40; sc2.right=40; sc2.top=40; sc2.bottom=-40; sc2.near=1; sc2.far=140;
  sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  sc.add(sun); sc.add(sun.target);
  G.sun = sun;
  onResize();
  window.addEventListener('resize', onResize);
}
function onResize(){
  if(!G) return;
  const w = window.innerWidth, h = window.innerHeight;
  G.renderer.setSize(w,h,false);
  G.cam.aspect = w/h; G.cam.updateProjectionMatrix();
  G.W = w; G.H = h;
}
// ===== THIRD PERSON: „Folgen“ = Kamera hinter der Schulter, die Figur arbeitet selbst (KI).
//       „Übernehmen“ = selbst steuern (Joystick / WASD, Aktion je nach Ziel), „Loslassen“ = die KI macht weiter. =====
const TP = { yaw:0, pitch:.22, dist:3.6, lookT:0, ctxT:0, ctx:null, stepT:0, mark:null, vx:0, vz:0 };
function canTake(u){ return false; }   // V2.31: Selbststeuern abgeschaltet – Third-Person ist nur Mitlaufen mit der Kamera
function startFollow(u){
  if(!u || u.dead) return; EE.click();
  G.follow=u; G.fcam=null; G.camReset=false; select([],null);
  TP.yaw = u.mesh ? u.mesh.rotation.y : (u.face||0); TP.pitch=.22; TP.dist=3.6; TP.lookT=0;
  G.cam.fov=58; G.cam.updateProjectionMatrix();
  const g=document.querySelector('#game'); g.classList.add('fview'); g.classList.toggle('tpcan', canTake(u)); applyRes();
  tpHudName(u);
  EE.toast(canTake(u) ? 'Kamera folgt – „Übernehmen“ zum Selbststeuern' : 'Kamera folgt – „Zurück“ beendet');
}
function takeControl(on){
  const u=G.follow; if(!u || !canTake(u)) return; EE.click();
  const g=document.querySelector('#game');
  if(on){
    u.manual=true; u.memo={state:u.state, target:u.target, site:u.site, lastType:u.lastType};
    u.state='manual'; u.path=null; u.auto=u.seek=false; if(u.pin) setPin(u,false); TP.vx=TP.vz=0; G.joy={x:0,y:0}; G.act=false;
    g.classList.add('tpctrl'); $('#bTake').textContent='🤖 Loslassen';
    EE.toast(isSoldier(u) ? 'Du führst den Krieger – Joystick laufen, ⚔ angreifen' : 'Du steuerst den Bürger – Joystick laufen, Knopf zum Arbeiten');
  } else {
    u.manual=false; u.moving=u.working=false; G.act=false; g.classList.remove('tpctrl'); $('#bTake').textContent='🎮 Übernehmen'; tpMark(null);
    // die KI macht mit der letzten Aufgabe weiter
    const r = u.kind==='worker' ? (u.lastType ? nextSame(u, 25) : null) : null;
    if(r) cmdGather(u,r); else { u.state='idle'; u.hold=true; if(isSoldier(u)) u.post={x:u.x,z:u.z}; }
    EE.toast('Die Figur macht selbst weiter');
  }
}
function stopFollow(quiet){
  const u=G.follow; if(!u) return;
  if(u.manual) takeControl(false);
  G.follow=null; tpMark(null);
  const g=document.querySelector('#game'); g.classList.remove('fview','tpctrl','tpcan'); applyRes();
  G.cam.fov=42; G.cam.updateProjectionMatrix();
  if(!quiet) EE.click();
  if(u && !u.dead){ G.camS.x=u.x; G.camS.z=u.z; G.camS.dist=Math.max(G.camS.dist,14); }
}
// Kamera-Arm: Schulter rechts, weich gefedert, stößt nicht in Hänge oder Gebäude
function tpBlocked(x,z,y){ if(y < getH(x,z)+.35) return true; const k=cellIdx(x,z); if(k>=0 && G.grid[k]){ for(const b of G.builds){ if(!b.dead && Math.abs(b.x-x)<b.size*.5 && Math.abs(b.z-z)<b.size*.5 && y < getH(b.x,b.z)+b.size*.9) return true; } } return false; }
function followCam(){
  const u=G.follow;
  if(!u || u.dead || !(u.boat ? (G.boats||[]).includes(u) : G.units.includes(u))){ stopFollow(true); return false; }
  const dt=G.dtW||.016, m=u.mesh;
  // ohne eigenes Umschauen schwenkt die Kamera langsam hinter die Figur
  TP.lookT=Math.max(0,TP.lookT-dt);
  const face = m ? m.rotation.y : (u.face||0);
  if(TP.lookT<=0){ let d=face-TP.yaw; d=Math.atan2(Math.sin(d),Math.cos(d)); TP.yaw+=d*Math.min(1,dt*(u.manual?(u.moving?1.8:.4):1.2)); }
  const gy=u.boat ? WATER_Y : getH(u.x,u.z), sc=(m && m.scale.y)||1, ph=u.boat ? 1.6 : 1.45*Math.min(1.2,sc/ .8 * .8);   /* V1.01: Floß – Kamera über dem Wasser */
  const px=u.x, py=gy+ph, pz=u.z;
  const cy=Math.cos(TP.pitch), fx=Math.sin(TP.yaw), fz=Math.cos(TP.yaw), rx=Math.cos(TP.yaw), rz=-Math.sin(TP.yaw), sh=.42;
  let dist=u.boat ? Math.max(TP.dist,5.5) : TP.dist;
  for(let i=0;i<6;i++){ const x=px-fx*dist*cy+rx*sh, z=pz-fz*dist*cy+rz*sh, y=py+Math.sin(TP.pitch)*dist; if(!tpBlocked(x,z,y)) break; dist*=.78; }
  let tx=px-fx*dist*cy+rx*sh, tz=pz-fz*dist*cy+rz*sh, ty=py+Math.sin(TP.pitch)*dist;
  ty=Math.max(ty, getH(tx,tz)+.45, WATER_Y+.35);
  const lx=px+fx*2.2+rx*sh*.6, lz=pz+fz*2.2+rz*sh*.6, ly=py-.15+Math.sin(TP.pitch)*.4;
  if(!G.fcam) G.fcam={x:tx,y:ty,z:tz,lx,ly,lz};
  const c=G.fcam, k=Math.min(1,dt*(u.manual?11:6)), kl=Math.min(1,dt*(u.manual?14:6));
  c.x+=(tx-c.x)*k; c.y+=(ty-c.y)*k; c.z+=(tz-c.z)*k; c.lx+=(lx-c.lx)*kl; c.ly+=(ly-c.ly)*kl; c.lz+=(lz-c.lz)*kl;
  G.cam.position.set(c.x,c.y,c.z); G.cam.near=.08; G.cam.far=G.gfx>=2?170:120; G.cam.updateProjectionMatrix();
  G.cam.lookAt(c.lx,c.ly,c.lz);
  G.scene.fog.near=G.gfx>=2?35:25; G.scene.fog.far=G.gfx>=2?150:105;
  placeSun(u.x, gy, u.z); G.sun.target.position.set(u.x,gy,u.z);
  G.camMoved=true; tpHud(u); return true;
}
function tpHudName(u){ const n=$('#tpName'); if(n && u.boat){ n.textContent=(u.type==='trade'?'Handelsfloß':'Fischerfloß')+(u.crew&&u.crew.nm?' · '+u.crew.nm:''); return; } if(n) n.textContent=(UNIT[u.kind]?UNIT[u.kind].name:'')+(u.kind==='worker'&&u.age!=null?' · '+ageYears(u)+' Jahre':''); }
function tpHud(u){
  G.tpHudT=(G.tpHudT||0)-(G.dtW||.016); if(G.tpHudT>0) return; G.tpHudT=.12;
  if(u.boat){ $('#tpHp').style.width=Math.max(0,100*u.hp/BOAT_HP)+'%'; $('#tpCarry').parentNode.style.display=''; const c=u.cargo>0?u.cargo:Math.floor(u.load||0), mx=u.cargo>0?u.cargo:BOAT.cap; $('#tpCarry').style.width=Math.min(100,100*c/Math.max(1,mx))+'%'; $('#tpCarryT').textContent=u.cargo>0?u.cargo+' Ware':Math.floor(u.load||0)+'/'+BOAT.cap+' Fisch'; return; }
  const U=UNIT[u.kind]; $('#tpHp').style.width=Math.max(0,100*u.hp/U.hp)+'%';
  const cw=u.kind==='worker' && u.carry; $('#tpCarry').parentNode.style.display=cw?'':'none';
  if(cw){ $('#tpCarry').style.width=Math.min(100,100*u.carry.amt/carryCap(u))+'%'; $('#tpCarryT').textContent=u.carry.amt>=1?Math.floor(u.carry.amt)+'/'+carryCap(u)+' '+RES_DE[u.carry.type]:''; } else $('#tpCarryT').textContent='';
}
// Ziel-Markierung über dem anvisierten Gegner / Rohstoff
function tpMark(o, kind){
  if(!o){ if(TP.mark){ TP.mark.visible=false; } TP.markObj=null; return; }
  if(!TP.mark){ TP.mark=new T.Sprite(new T.SpriteMaterial({map:iconTexture('sword'), transparent:true, depthTest:false, depthWrite:false})); TP.mark.renderOrder=13; G.scene.add(TP.mark); }
  if(TP.markKind!==kind){ TP.mark.material.map=iconTexture(kind); TP.mark.material.needsUpdate=true; TP.markKind=kind; }
  TP.markObj=o; TP.mark.visible=true;
  const top = o.size ? getH(o.x,o.z)+o.size*.9 : o.kind==='wood' ? getH(o.x,o.z)+4.6 : getH(o.x,o.z)+(o.mesh&&o.mesh.scale?2.2:2);
  TP.mark.position.set(o.x, top+Math.sin(G.t*4)*.12, o.z); TP.mark.scale.setScalar(.7);
}
// Was liegt vor der Figur? (für den Aktionsknopf)
function tpContext(u){
  const U=UNIT[u.kind], f=u.face;
  const ahead=(x,z,rad,R,cone)=>{ const dx=x-u.x, dz=z-u.z, dd=Math.hypot(dx,dz), d=dd-rad; if(d>R) return 1e9; const dot=(dx*Math.sin(f)+dz*Math.cos(f))/(dd||1); return (dot>=cone||d<.5) ? d-dot*.4 : 1e9; };
  if(isSoldier(u)){
    const R=U.ranged?U.range:U.range+1.6, cone=U.ranged?.55:.1; let best=null, bd=1e9;
    for(const o of G.units){ if(o.dead||o.inside||!hostile(u.owner,o.owner)) continue; const d=ahead(o.x,o.z,0,R,cone); if(d<bd){ bd=d; best=o; } }
    for(const a of G.deer){ if(a.dead||!a.alive) continue; const d=ahead(a.x,a.z,a.r||.5,R,cone); if(d<bd){ bd=d; best=a; } }
    for(const b of G.builds){ if(b.dead||!hostile(u.owner,b.owner)||b.kind==='road') continue; const d=ahead(b.x,b.z,b.size*.5,R,cone); if(d<bd){ bd=d; best=b; } }
    return best ? {t:best, a:'attack', ic:U.ranged?'🏹':'⚔️', l:best.deer?'Jagen':best.size?'Angreifen':'Angreifen', mk:'sword'} : {a:'swing', ic:U.ranged?'🏹':'⚔️', l:U.ranged?'Schießen':'Zuschlagen'};
  }
  if(u.ageSt==='greis') return {a:'none', ic:'🧓', l:'Zu alt'};
  // abladen
  if(u.carry.amt>=1){ const b=dropoffFor(u); if(b && b.kind!=='ox' && Math.hypot(b.x-u.x,b.z-u.z)<b.size*.5+2.2) return {t:b, a:'drop', ic:'📦', l:'Abladen'}; }
  let best=null, bd=1e9, act=null;
  for(const b of G.builds){ if(b.owner!==u.owner||b.dead) continue; if(b.built>=1 && b.hp>=BUILD[b.kind].hp) continue; const d=ahead(b.x,b.z,b.size*.5,1.8,0); if(d<bd){ bd=d; best=b; act=b.built<1?'build':'repair'; } }
  for(const r of G.res){ if(!r.alive||r.amt<=0) continue; const tx=r.fish?r.gx:r.x, tz=r.fish?r.gz:r.z; const d=ahead(tx,tz,r.fish?0:(r.r||.5),1.6,0); if(d<bd){ bd=d; best=r; act='gather'; } }
  if(!best) return {a:'none', ic:'✋', l:'Arbeiten'};
  if(act!=='gather') return {t:best, a:act, ic:'🔨', l:act==='build'?'Bauen':'Reparieren', mk:'hammer'};
  const r=best; if(r.deer && !r.dead) return {t:r, a:'hunt', ic:'🗡️', l:'Jagen', mk:'spear'};
  if(u.carry.amt>=carryCap(u)) return {t:r, a:'full', ic:'📦', l:'Voll!', mk:resIcon(r)};
  return {t:r, a:'gather', ic:{wood:'🪓',stone:'⛏️',gold:'⛏️',food:r.fish?'🎣':'🧺'}[r.kind]||'✋', l:{wood:'Fällen',stone:'Abbauen',gold:'Abbauen',food:r.fish?'Fischen':r.dead?'Zerlegen':'Pflücken'}[r.kind]||'Arbeiten', mk:resIcon(r)};
}
function canWalk(x,z){ const k=cellIdx(x,z); if(k<0) return false; if(G.grid[k] && !(G.gateAt && G.gateAt[k] && !hostile(G.gateAt[k].owner,0))) return false; const h=getH(x,z); return h>WATER_Y-.15 && h<WATER_Y+snowLineAt(x,z)+2; }
function updateManual(u,dt){
  const U=UNIT[u.kind], p=G.players[u.owner]; let jx=G.joy?G.joy.x:0, jy=G.joy?G.joy.y:0;
  const K=PC.keys; if(K.has('w')||K.has('arrowup')) jy=-1; if(K.has('s')||K.has('arrowdown')) jy=1; if(K.has('a')||K.has('arrowleft')) jx=-1; if(K.has('d')||K.has('arrowright')) jx=1;
  const run = G.run || K.has('shift'), act = G.act || K.has(' ') || K.has('e') || G.mouseAct;
  const fx=Math.sin(TP.yaw), fz=Math.cos(TP.yaw), rx=Math.cos(TP.yaw), rz=-Math.sin(TP.yaw);
  let wx=fx*(-jy)+rx*(-jx), wz=fz*(-jy)+rz*(-jx); const wl=Math.min(1,Math.hypot(wx,wz)); if(wl>.01){ const n=Math.hypot(wx,wz); wx/=n; wz/=n; }
  const maxSp=(u.speed||U.speed)*(run?1.5:1)*(wl>.12?wl:0)*(act && !isSoldier(u) ? .3 : 1);
  // weich beschleunigen und abbremsen
  const kk=Math.min(1,dt*9); TP.vx+=(wx*maxSp-TP.vx)*kk; TP.vz+=(wz*maxSp-TP.vz)*kk;
  const sp=Math.hypot(TP.vx,TP.vz); u.moving=sp>.25; u.working=false;
  if(sp>.02){ const ck=cellIdx(u.x,u.z), road=ck>=0&&G.road[ck]?1.4:1; const nx=u.x+TP.vx*dt*road, nz=u.z+TP.vz*dt*road;
    if(canWalk(nx,nz)){ u.x=nx; u.z=nz; } else if(canWalk(nx,u.z)){ u.x=nx; TP.vz*=.5; } else if(canWalk(u.x,nz)){ u.z=nz; TP.vx*=.5; } else { TP.vx=TP.vz=0; }
    if(wl>.12){ const want=Math.atan2(wx,wz); let d=want-u.face; d=Math.atan2(Math.sin(d),Math.cos(d)); u.face+=d*Math.min(1,dt*12); } }
  if(u.moving){ TP.stepT-=dt*sp; if(TP.stepT<=0){ TP.stepT=.95; EE.sfx('step',.25); } }
  u.cd=(u.cd||0)-dt;
  // Abladen automatisch, wenn man am Lager vorbeiläuft
  if(u.kind==='worker' && u.carry.amt>=1){ const b=dropoffFor(u); if(b && b.kind!=='ox' && near(u,b.x,b.z,b.size*.5+1.4)) tpDrop(u,b); }
  // Kontext alle 0,12 s
  TP.ctxT-=dt; if(TP.ctxT<=0){ TP.ctxT=.12; TP.ctx=tpContext(u); const c=TP.ctx; $('#bActI').textContent=c.ic; $('#bActL').textContent=c.l; $('#bAct').classList.toggle('dim', c.a==='none'||c.a==='full');
    $('#tpPrompt').textContent = c.t ? (c.a==='full'?'Voll – zum Lager oder Hauptgebäude bringen':c.l+(c.t.size?' · '+BUILD[c.t.kind].name:c.t.deer&&c.t.animal?' · '+(ANIMAL[c.t.animal]&&ANIMAL[c.t.animal].name||'Tier'):'')) : '';
    tpMark(c.t && c.mk ? c.t : null, c.mk); }
  else if(TP.markObj) tpMark(TP.markObj, TP.markKind);
  if(!act) return;
  const c=TP.ctx||{a:'none'}; u.working = c.a!=='none';
  if(c.t) { const dx=c.t.x-u.x, dz=c.t.z-u.z; let d=Math.atan2(dx,dz)-u.face; d=Math.atan2(Math.sin(d),Math.cos(d)); u.face+=d*Math.min(1,dt*14); }   // zum Ziel drehen (Zielhilfe)
  if(isSoldier(u)){
    if(u.cd<=0){ u.cd=U.cd; u.working=true;
      if(c.a==='attack' && c.t && !c.t.dead){ const t=c.t; if(t.deer && t.hp==null){ animalDie(t); EE.sfx('hit',.7); } else { hit(u,t); if(!U.ranged) EE.sfx('hit',.7); } EE.vib(18); }
      else EE.sfx(U.ranged?'bow':'swing',.5); }
    return;
  }
  if(c.a==='drop'){ tpDrop(u,c.t); return; }
  if(c.a==='none' || c.a==='full'){ u.working=false; return; }
  const t=c.t; u.hitT=(u.hitT||0)+dt;
  if(c.a==='build' || c.a==='repair'){ const b=t; if(u.hitT>.9){ u.hitT=0; sfxAt('build',u.x,u.z,.9); EE.vib(8); }
    if(b.built>=1){ b.hp=Math.min(BUILD[b.kind].hp, b.hp+dt*BUILD[b.kind].hp/BUILD[b.kind].time*.6); return; }
    b.built=Math.min(1,b.built+dt/BUILD[b.kind].time/(b.slow?3:1)*1.2); b.hp=Math.max(1,BUILD[b.kind].hp*b.built);
    if(b.kind==='road') b.mesh.children[0].material.opacity=.35+.6*b.built; else { b.mesh.scale.y=.25+.75*b.built; if(b.wRef) wallProg(b); }
    if(b.built>=1){ finishBuilding(b); EE.sfx('done',.6); } return; }
  const r=t;
  if(c.a==='hunt'){ if(r.hp!=null){ if(u.cd<=0){ u.cd=1; animalHit(r, 10, u); EE.sfx('hit',.7); EE.vib(18); } } else { EE.sfx('hit',.7); animalDie(r); } return; }
  if(u.carry.amt>0 && u.carry.type!==r.kind) u.carry.amt=0;
  if(u.hitT>1.0){ u.hitT=0; sfxAt(r.kind==='wood'?'chop':r.kind==='stone'?'stone':r.kind==='gold'?'gold':r.kind==='metal'?'stone':'berry', u.x,u.z,1); EE.vib(6); }
  const amount=Math.min(r.amt, carryCap(u)-u.carry.amt, dt*(r.kind==='wood'?1.1:r.kind==='food'?1.25:.85)*(u.ageSt==='alt'?.75:1)*gatherMul(u.owner,r.kind));
  r.amt-=amount; u.carry.type=r.kind; u.carry.amt+=amount; u.lastType=r.kind; u.lastSrc=srcType(r);
  if(r.deer) r.mesh.scale.setScalar(.5+.5*r.amt/r.max);
  if(r.amt<=0) removeRes(r);
}
function tpDrop(u,b){ if(u.carry.amt<1) return; const n=Math.floor(u.carry.amt-putRes(u.owner,u.carry.type,u.carry.amt)); EE.toast('+'+n+' '+RES_DE[u.carry.type]); EE.sfx('confirm',.4); u.carry.amt=0; updateHUD(); }
function initTP(){
  const joy=$('#joy'), knob=joy.querySelector('i'); let jid=null, cx=0, cy=0;
  const set=(x,y)=>{ const R=joy.offsetWidth*.42, dx=x-cx, dy=y-cy, l=Math.hypot(dx,dy), k=l>R?R/l:1; knob.style.transform=`translate(${dx*k}px,${dy*k}px)`; G.joy={x:dx*k/R, y:dy*k/R}; };
  joy.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); jid=e.pointerId; joy.setPointerCapture(jid); const r=joy.getBoundingClientRect(); cx=r.left+r.width/2; cy=r.top+r.height/2; set(e.clientX,e.clientY); });
  joy.addEventListener('pointermove',e=>{ if(e.pointerId===jid) set(e.clientX,e.clientY); });
  const end=e=>{ if(e.pointerId!==jid) return; jid=null; knob.style.transform=''; if(G) G.joy={x:0,y:0}; };
  joy.addEventListener('pointerup',end); joy.addEventListener('pointercancel',end);
  const ab=$('#bAct');
  ab.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); ab.setPointerCapture(e.pointerId); if(G) G.act=true; ab.classList.add('on'); });
  const up=()=>{ if(G) G.act=false; ab.classList.remove('on'); }; ab.addEventListener('pointerup',up); ab.addEventListener('pointercancel',up);
  const rb=$('#bRun'); rb.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); if(G){ G.run=!G.run; rb.classList.toggle('on',G.run); } });
  $('#bTake').onclick=()=>{ if(G && G.follow) takeControl(!G.follow.manual); };
  // PC: Maus festhalten zum Umschauen, Linksklick = Aktion, Mausrad = Abstand
  const cv=$('#gc');
  cv.addEventListener('wheel',e=>{ if(G && G.follow){ e.preventDefault(); TP.dist=clamp(TP.dist*(e.deltaY>0?1.1:.9),2,8); } },{passive:false});
  document.addEventListener('mousemove',e=>{ if(G && G.follow && document.pointerLockElement===cv){ TP.yaw-=e.movementX*.0032; TP.pitch=clamp(TP.pitch+e.movementY*.0025,-.15,.85); TP.lookT=1.5; } });
}
function updateCam(){
  const s = G.camS;
  if(G.follow && (!isFinite(G.follow.x) || !isFinite(G.follow.z))) G.follow=null;
  if(!isFinite(s.x) || !isFinite(s.z)){ const t=G.players[0] && G.players[0].tc; s.x=t?t.x:0; s.z=t?t.z:0; }   /* V1.04: Kamera nie auf ungültige Zahl */
  if(!isFinite(s.dist)) s.dist=30; if(s.yaw!=null && !isFinite(s.yaw)) s.yaw=0;
  if(G.follow){ s.x=G.follow.x; s.z=G.follow.z; s.dist=Math.min(s.dist,14); }
  s.x = clamp(s.x,-G.NX/2+6,G.NX/2-6); s.z = clamp(s.z,-G.NZ/2+6,G.NZ/2-6);
  const maxD = Math.max(G.NX,G.NZ)*1.05;
  s.dist = clamp(s.dist, G.camMin||5, maxD);
  const far = clamp((s.dist-45)/(maxD-45),0,1);
  // Nah heran: Kamera flacher wie ein Beobachter (realistischer Blick), weit weg: steil von oben
  const near = clamp((27-s.dist)/Math.max(1,27-(G.camMin||5)),0,1);
  const pitch = lerp(.95, 1.38, far) - near*near*.32;
  const y = Math.max(getH(s.x,s.z), WATER_Y);
  const hd = Math.cos(pitch)*s.dist, yaw = s.yaw*(1-far);
  { const cx=s.x+Math.sin(yaw)*hd, cz=s.z+Math.cos(yaw)*hd; let cyy=y+Math.sin(pitch)*s.dist;
    for(let i=1;i<=4;i++){ const f=i/4; cyy=Math.max(cyy, getH(lerp(s.x,cx,f),lerp(s.z,cz,f))+2.5*f+.5); }   /* V3.14: Kamera nie im Berg */
    G.cam.position.set(cx, cyy, cz); }
  G.cam.far = s.dist*4+200; G.cam.near = clamp(s.dist*.02,.5,40); G.cam.updateProjectionMatrix();
  G.cam.lookAt(s.x, y, s.z);
  const fv = G.gfx===0 ? .7 : 1; G.scene.fog.near = (s.dist*1.6+20)*fv; G.scene.fog.far = (s.dist*4+120)*fv;
  if(G.follow && followCam()) { G.farView=false; return; }
  placeSun(s.x, y, s.z);
  G.sun.target.position.set(s.x, y, s.z);
  const shadows = G.gfx>=1 && s.dist<60 && !(G.dn && G.dn.night>.5);   // nachts keine harten Mondschatten
  if(G.sun.castShadow!==shadows){ G.sun.castShadow=shadows; }
  G.farView = s.dist>55;
  if(!G.border3D) buildBorders3D(); if(G.border3D){ G.border3D.visible = s.dist>260; G.border3D.material.opacity = clamp((s.dist-260)/120,0,1)*.6;   /* V4.01: Grenzlinien erst weit draußen */ }
}
function centerCamOn(x,z){ G.camS.x=x; G.camS.z=z+4; }


/* ============================================================
   WELTKARTE
   ============================================================ */
const LAT0 = 90, LAT1 = -90;                // Kartenausschnitt (Breitengrade)
const CIV_POS = { 'Türkei':[32.5,39.5], 'Italien':[11.3,43.5], 'Griechenland':[22,39], 'Ägypten':[31,27], 'Irak':[44.5,33],
  'Deutschland':[10,51], 'Großbritannien':[-1.5,52.5], 'Frankreich':[2.5,47], 'Norwegen':[10,60.5], 'Mongolei':[105,47],
  'China':[113,34], 'Japan':[138,36], 'Südkorea':[127.5,37], 'Mexiko':[-99,19.5], 'Peru':[-72,-13.5],
  'Guatemala':[-89.5,17.5], 'Russland':[37.5,55.7], 'Südafrika':[31,-28.5],
  'Iran':[53,32.5], 'Saudi-Arabien':[45,24.5], 'Indien':[78,22], 'Mali':[-4,14], 'Spanien':[-3.7,40.4], 'Portugal':[-8.2,39.5],
  'Irland':[-8,53.3], 'Niederlande':[5.5,52.2], 'Polen':[19.5,52], 'USA':[-100,40], 'Australien':[134,-25], 'Brasilien':[-47,-14], 'Nigeria':[8,9.5], 'Äthiopien':[39.5,9], 'Marokko':[-6.5,32], 'Algerien':[3,28], 'Kenia':[37.5,0.3], 'Pakistan':[68,29.5], 'Israel':[34.85,31.0], 'Thailand':[101,15.5], 'Vietnam':[105.85,21.0], 'Indonesien':[120,-2], 'Kasachstan':[67,48], 'Kanada':[-100,56], 'Kolumbien':[-74,4.5], 'Argentinien':[-65,-35], 'Chile':[-70,-21], 'Neuseeland':[174,-41], 'Schweden':[16,60], 'Ukraine':[31,49], 'Ungarn':[19.5,47], 'Bulgarien':[25,42.7],
  'Albanien':[20.02,41.14], 'Andorra':[1.55,42.55], 'Belgien':[4.58,50.66], 'Bosnien und Herzegowina':[17.81,44.18], 'Dänemark':[9.3,56.22], 'Estland':[25.83,58.64], 'Finnland':[26.21,64.5], 'Island':[-18.76,65.08], 'Kosovo':[20.89,42.57], 'Kroatien':[16.0,45.8], 'Lettland':[24.84,56.8], 'Liechtenstein':[9.55,47.15], 'Litauen':[23.87,55.28], 'Luxemburg':[5.97,49.77], 'Malta':[14.45,35.35], 'Moldau':[28.4,47.2], 'Monaco':[7.42,43.73], 'Montenegro':[19.28,42.79], 'Nordmazedonien':[21.7,41.6], 'Österreich':[14.09,47.62], 'Rumänien':[24.94,45.86], 'San Marino':[12.45,43.94], 'Schweiz':[8.12,46.8], 'Serbien':[20.82,44.23], 'Slowakei':[19.52,48.73], 'Slowenien':[14.93,46.12], 'Tschechien':[15.33,49.78], 'Vatikan':[12.45,41.9], 'Belarus':[27.98,53.5], 'Zypern':[33.02,34.9], 'Afghanistan':[66.09,33.85], 'Armenien':[45.0,40.21], 'Aserbaidschan':[47.68,40.27], 'Bahrain':[50.55,26.05], 'Bangladesch':[90.27,23.85], 'Bhutan':[90.47,27.43], 'Brunei':[114.91,4.69], 'Georgien':[43.49,42.16], 'Jemen':[47.53,15.91], 'Jordanien':[36.78,31.24], 'Kambodscha':[104.88,12.69], 'Katar':[51.18,25.32], 'Kirgisistan':[74.62,41.51], 'Kuwait':[47.59,29.31], 'Laos':[103.75,18.44], 'Libanon':[35.88,33.92], 'Malaysia':[114.67,3.55], 'Malediven':[73.5,4.2], 'Myanmar':[96.5,21.01], 'Nepal':[84.0,28.24], 'Nordkorea':[127.16,40.14], 'Oman':[56.1,20.59], 'Osttimor':[125.96,-8.77], 'Palästina':[35.27,31.95], 'Philippinen':[121.54,15.75], 'Singapur':[103.8,1.35], 'Sri Lanka':[80.67,7.69], 'Syrien':[38.55,35.01], 'Tadschikistan':[71.05,38.59], 'Taiwan':[120.98,23.73], 'Turkmenistan':[59.28,39.09], 'Usbekistan':[63.2,41.74], 'Vereinigte Arabische Emirate':[54.21,23.87], 'Angola':[17.51,-12.29], 'Äquatorialguinea':[10.37,1.64], 'Benin':[2.33,9.64], 'Botswana':[23.77,-22.1], 'Burkina Faso':[-1.77,12.31], 'Burundi':[29.92,-3.37], 'Dschibuti':[42.5,11.78], 'Elfenbeinküste':[-5.62,7.55], 'Eritrea':[38.69,15.42], 'Eswatini':[31.4,-26.49], 'Gabun':[11.7,-0.65], 'Gambia':[-15.42,13.48], 'Ghana':[-1.24,7.92], 'Guinea':[-11.08,10.45], 'Guinea-Bissau':[-15.12,12.03], 'Kamerun':[12.61,5.67], 'Kap Verde':[-23.6,15.1], 'Komoren':[43.3,-11.7], 'DR Kongo':[23.58,-2.85], 'Republik Kongo':[15.13,-0.84], 'Lesotho':[28.18,-29.62], 'Liberia':[-9.41,6.44], 'Libyen':[17.97,27.0], 'Madagaskar':[46.69,-19.37], 'Malawi':[34.19,-13.16], 'Mauretanien':[-10.33,20.22], 'Mauritius':[57.55,-20.3], 'Mosambik':[35.47,-17.23], 'Namibia':[17.16,-22.1], 'Niger':[9.33,17.35], 'Ruanda':[29.9,-2.02], 'Sambia':[27.73,-13.4], 'São Tomé und Príncipe':[6.6,0.3], 'Senegal':[-14.52,14.36], 'Seychellen':[55.45,-4.6], 'Sierra Leone':[-11.8,8.53], 'Simbabwe':[29.78,-18.91], 'Somalia':[46.25,9.76], 'Sudan':[29.86,15.99], 'Südsudan':[30.2,7.29], 'Tansania':[34.75,-6.26], 'Togo':[0.99,8.46], 'Tschad':[18.58,15.33], 'Tunesien':[9.53,34.18], 'Uganda':[32.36,1.3], 'Zentralafrikanische Republik':[20.38,6.54], 'Antigua und Barbuda':[-61.2,17.4], 'Bahamas':[-77.92,24.49], 'Barbados':[-58.4,13.4], 'Belize':[-88.7,17.21], 'Costa Rica':[-84.17,9.97], 'Dominica':[-60.6,15.7], 'Dominikanische Republik':[-70.45,18.89], 'El Salvador':[-88.87,13.72], 'Grenada':[-62.4,12.0], 'Haiti':[-72.65,18.89], 'Honduras':[-86.58,14.83], 'Jamaika':[-77.32,18.13], 'Kuba':[-78.94,21.62], 'Nicaragua':[-85.01,12.84], 'Panama':[-80.11,8.52], 'St. Kitts und Nevis':[-62.9,17.6], 'St. Lucia':[-60.3,14.0], 'St. Vincent und die Grenadinen':[-61.0,12.9], 'Trinidad und Tobago':[-61.33,10.43], 'Bolivien':[-64.64,-16.73], 'Ecuador':[-78.39,-1.45], 'Guyana':[-58.97,4.79], 'Paraguay':[-58.39,-23.25], 'Suriname':[-55.91,4.11], 'Uruguay':[-56.0,-32.78], 'Venezuela':[-66.16,7.16], 'Fidschi':[178.0,-17.84], 'Kiribati':[173.0,1.4], 'Marshallinseln':[171.4,7.1], 'Mikronesien':[158.2,6.9], 'Nauru':[166.9,-0.5], 'Palau':[134.6,7.5], 'Papua-Neuguinea':[144.34,-6.65], 'Salomonen':[159.9,-9.0], 'Samoa':[-172.1,-13.8], 'Tonga':[-175.2,-21.2], 'Tuvalu':[179.2,-8.5], 'Vanuatu':[166.9,-15.23] };
// Wüsten [lonMin, lonMax, latMin, latMax]
const DESERTS = [[-17,34,15,31],[34,58,14,31],[50,66,25,34],[68,76,24,30],[76,92,36,42],[92,116,37,47],[118,146,-32,-18],
  [17,25,-27,-19],[-118,-104,29,37],[-72,-68,-28,-17],[55,66,39,45]];
// Gebirge [lon, lat, rLon, rLat, Höhe]
const MOUNTAINS = [[86,31,11,4,6],[76,36,5,3,5],[96,30,4,4,4.5],[10.5,46.4,5,1.3,3.2],[-74,-15,3,10,4.5],[-70,-32,2.2,10,4.5],[-77,-2,2.5,6,4],
  [-71,-45,2,7,3.4],[-113,45,6,9,3.6],[-122,55,4,6,3],[59,58,2,8,2.5],[44,42.5,4,1.3,3.2],[-3,32,7,2,2.6],[39,10,3,4,2.8],[30,-2,3,4,2],
  [102,35,7,3,3.3],[83,43,7,2,3.2],[71,38,3,2,3.6],[24,46,4,2,2],[14,62,4,4,2.2],[138,36,1.5,2,2.4],[148,-34,2,6,2],[-80,37,4,6,1.8],[-104,24,3,6,2.6]];
// Rohstoff-Vorkommen [Art, lonMin, lonMax, latMin, latMax, Anzahl]
const DEPOSITS = [
  ['oil',45,55,20,30,5],['oil',44,48,30,36,3],['oil',49,54,38,45,3],['oil',65,80,58,66,4],['oil',-103,-94,28,34,3],['oil',-72,-64,7,11,2],
  ['oil',4,9,4,7,2],['oil',15,25,26,31,3],['oil',-118,-110,52,58,2],['oil',110,125,40,48,2],
  ['gold',25,30,-28,-24,4],['gold',-122,-119,37,40,3],['gold',-140,-135,62,65,2],['gold',-3,0,5,8,3],['gold',-78,-70,-15,-8,3],
  ['gold',118,123,-32,-28,3],['gold',110,135,55,62,3],['gold',20,26,44,47,2],
  ['metal',57,62,50,65,4],['metal',-71,-68,-28,-20,3],['metal',-45,-42,-21,-18,2],['metal',17,22,65,68,2],['metal',25,29,-12,-10,3],
  ['metal',116,120,-24,-21,3],['metal',-93,-88,46,48,2],['metal',110,118,30,40,3],['metal',33,36,34,35.5,2],['metal',8,14,49,52,2]];
let WMASK = null, WMW = 0, WMH = 0;
function loadWorldMask(){
  if(WMASK) return Promise.resolve();
  return new Promise(res=>{
    const img = new Image();
    img.onload = ()=>{ const c=document.createElement('canvas'); c.width=img.width; c.height=img.height; const x=c.getContext('2d'); x.drawImage(img,0,0);
      const d=x.getImageData(0,0,c.width,c.height).data; WMW=c.width; WMH=c.height; WMASK=new Float32Array(WMW*WMH);
      for(let i=0;i<WMASK.length;i++) WMASK[i]=d[i*4]/255; paintIsles(); res(); };
    img.onerror = ()=>res();
    img.src = window.EE_WORLD || 'weltkarte.png?v=141';
  });
}
/* V4.31: kleine Inselstaaten (Malediven, Karibik, Südsee …) sind auf der Weltkarte zu klein – sie bekommen eine spielbare Insel mit Strand */
const ISLES=[[73.5,4.2],[55.45,-4.6],[57.55,-20.3],[-23.6,15.1],[43.3,-11.7],[6.6,0.3],
  [173,1.4],[171.4,7.1],[158.2,6.9],[166.9,-0.5],[134.6,7.5],[179.2,-8.5],[-175.2,-21.2],[-172.1,-13.8],[167.5,-15.4],[-77.4,24.5]];
// V4.35: zu kleine Inseln spielbarer Länder etwas größer machen (Länge, Breite, Halbachse Ost-West, Nord-Süd in Grad)
const ISLE_ELL=[[33.3,35.05,2.0,.92],
  // V1.4: Kleinstaaten bekommen ein eigenes Stück Land – jedes Volk startet wirklich in seinem Land (Lon, Lat, Halbachse O-W, N-S)
  [14.45,35.35,.9,.55],[50.55,26.05,.55,.5],[103.82,1.3,.6,.4],[7.42,43.65,.5,.38],[159.9,-9.0,1.4,.6],
  [-62.9,17.6,.7,.55],[-61.2,17.4,.7,.55],[-60.6,15.7,.7,.6],[-60.3,14.0,.7,.6],[-58.4,13.4,.7,.6],[-61.0,12.9,.65,.5],[-62.4,12.0,.65,.5]];
/* Eigenes Gebiet erzwingen (auch mitten in einem Nachbarland): Andorra, Liechtenstein, San Marino, Vatikan, Lesotho … */
const OWN_LAND=[[1.55,42.55,.6,.45],[9.55,47.15,.5,.42],[12.45,43.94,.5,.38],[12.45,41.9,.5,.38],[28.25,-29.6,1.0,.8],
  [14.45,35.35,.9,.55],[50.55,26.05,.55,.5],[103.82,1.3,.6,.4],[7.42,43.65,.5,.38],[159.9,-9.0,1.4,.6],
  [-62.9,17.6,.7,.55],[-61.2,17.4,.7,.55],[-60.6,15.7,.7,.6],[-60.3,14.0,.7,.6],[-58.4,13.4,.7,.6],[-61.0,12.9,.65,.5],[-62.4,12.0,.65,.5]];   // Zypern: Platz für Stadtzentrum, Hütten und Holzfäller
function paintIsles(){ if(!WMASK) return; const R=1.15;   // Radius in Grad
  for(const [lo,la,ex,ey] of ISLE_ELL){ const cx=(lo+180)/360*(WMW-1), cy=(LAT0-la)/(LAT0-LAT1)*(WMH-1), rp=ex/360*(WMW-1), rq=ey/(LAT0-LAT1)*(WMH-1);
    for(let y=Math.floor(cy-rq-2); y<=Math.ceil(cy+rq+2); y++) for(let x=Math.floor(cx-rp-2); x<=Math.ceil(cx+rp+2); x++){
      const xx=(x+WMW)%WMW; if(y<0||y>=WMH) continue; const d=Math.hypot((x-cx)/rp,(y-cy)/rq); const v=clamp((1.05-d)/.35,0,1); const i=y*WMW+xx; WMASK[i]=Math.max(WMASK[i], v*v*(3-2*v)); } }
  for(const [lo,la] of ISLES){ const cx=(lo+180)/360*(WMW-1), cy=(LAT0-la)/(LAT0-LAT1)*(WMH-1), rp=R/360*(WMW-1), rq=R/(LAT0-LAT1)*(WMH-1);
    for(let y=Math.floor(cy-rq-2); y<=Math.ceil(cy+rq+2); y++) for(let x=Math.floor(cx-rp-2); x<=Math.ceil(cx+rp+2); x++){
      const xx=(x+WMW)%WMW; if(y<0||y>=WMH) continue; const d=Math.hypot((x-cx)/rp,(y-cy)/rq); const v=clamp((1.05-d)/.45,0,1); const i=y*WMW+xx; WMASK[i]=Math.max(WMASK[i], v*v*(3-2*v)); } } }
function landAt(lon,lat){
  if(!WMASK) return 0;
  const fx=(lon+180)/360*(WMW-1), fy=(LAT0-lat)/(LAT0-LAT1)*(WMH-1);
  const x0=clamp(Math.floor(fx),0,WMW-2), y0=clamp(Math.floor(fy),0,WMH-2), tx=clamp(fx-x0,0,1), ty=clamp(fy-y0,0,1);
  const a=WMASK[y0*WMW+x0], b=WMASK[y0*WMW+x0+1], c=WMASK[(y0+1)*WMW+x0], d=WMASK[(y0+1)*WMW+x0+1];
  return lerp(lerp(a,b,tx),lerp(c,d,tx),ty);
}
const toLon = x => (x+G.NX/2)/G.NX*360-180;
const toLat = z => LAT0-(z+G.NZ/2)/G.NZ*(LAT0-LAT1);
const fromLon = lon => (lon+180)/360*G.NX-G.NX/2;
const fromLat = lat => (LAT0-lat)/(LAT0-LAT1)*G.NZ-G.NZ/2;
function inBox(lon,lat,b,soft){ const cx=(b[0]+b[1])/2, cy=(b[2]+b[3])/2, rx=(b[1]-b[0])/2+soft, ry=(b[3]-b[2])/2+soft;
  const d=Math.max(Math.abs(lon-cx)/rx, Math.abs(lat-cy)/ry); return clamp((1-d)/(soft/Math.max(rx,ry)+.001),0,1); }
function desertAt(lon,lat){ let v=0; const w=(vnoise(lon*.09,lat*.09,77)-.5)*9+(vnoise(lon*.4,lat*.4,79)-.5)*2.5, w2=(vnoise(lon*.09+5,lat*.09,78)-.5)*6; for(const b of DESERTS){ v=Math.max(v, inBox(lon+w,lat+w2,b,3)); } return v; }
// V1.0: Hochebenen und Flachland, wo die Hügel viel sanfter sein sollen [lonMin, lonMax, latMin, latMax] – Inneranatolien (Mitte der Türkei)
const FLATS = [[29.5,40.5,37.6,40.6]];
function flatAt(lon,lat){ let v=0; for(const b of FLATS) v=Math.max(v, inBox(lon,lat,b,2)); return v; }
function mountainAt(lon,lat){ let v=0; for(const m of MOUNTAINS){ const d=Math.hypot((lon-m[0])/m[2],(lat-m[1])/m[3]); if(d<1) v=Math.max(v,(1-d*d)*m[4]); } return v; }
function coldAt(lat){ return clamp((Math.abs(lat)-55)/12,0,1); }
// Tropischer Regenwald [lonMin, lonMax, latMin, latMax]: Amazonas, Mittelamerika, Karibik, Kongo, Westafrika, Südostasien, Indonesien, Neuguinea …
const JUNGLES = [[-79,-44,-15,6],[-92,-77,7,18],[-85,-60,11,22],[8,31,-6,6],[-13,9,4,9],[95,108,-8,20],[108,125,-9,10],[125,152,-10,0],
  [73,77,8,16],[88,97,20,28],[47,51,-25,-12],[142,147,-19,-11]];
function jungleAt(lon,lat){ let v=0; for(const b of JUNGLES) v=Math.max(v, inBox(lon,lat,b,2)); return v; }
// Klima an einer Stelle: Wüste, Dschungel, Kälte (Sibirien, Kanada, Hochgebirge), sonst mild
function climateAt(x,z){
  const lon=toLon(x), lat=toLat(z), ds=desertAt(lon,lat), jg=jungleAt(lon,lat)*(1-ds);
  const cold=Math.max(coldAt(lat), lon>50&&lat>48?clamp((lat-48)/6,0,1):0, lon<-52&&lat>50?clamp((lat-50)/6,0,1):0, clamp((mountainAt(lon,lat)-2.6)/1.4,0,1));
  return {ds, jg, cold, lat, lon};
}

/* ============================================================
   WELT
   ============================================================ */
let H_SEED = 1;
const PEAKS = [ // [Länge, Breite, Höhe, Radius°, Name]
  [86.93,27.99,46,1.62,'Mount Everest'], [76.51,35.88,43,1.44,'K2'], [-70.01,-32.65,38,1.44,'Aconcagua'], [-151.0,63.07,33,1.62,'Denali'],
  [37.35,-3.07,30,0.99,'Kilimandscharo'], [42.44,43.35,29,1.08,'Elbrus'], [44.30,39.70,27,0.99,'Ararat'], [6.86,45.83,26,0.90,'Mont Blanc'],
  [7.66,45.98,24,0.63,'Matterhorn'], [138.73,35.36,22,0.90,'Fuji'], [37.31,-0.15,25,0.81,'Mount Kenya'], [-77.4,-9.12,32,1.08,'Huascarán'],
  [22.36,40.09,16,0.72,'Olymp'], [148.26,-36.46,14,0.81,'Kosciuszko'], [-121.76,46.85,22,0.81,'Mount Rainier'], [-98.62,19.02,26,0.90,'Popocatépetl'] ];
function rawH(x,z){
  const lon=toLon(x), lat=toLat(z);
  const m = landAt(lon,lat);
  const trp = 1-clamp((Math.abs(lat)-18)/10,0,1);   // V4.31: Tropen – breite, flache Lagunen in Türkis
  let h = WATER_Y + (m-.5)*3.2;
  if(m<=.5 && trp>0 && m>.002){ const dl=360/WMW*2.6, dt=(LAT0-LAT1)/WMH*2.6; let cb=m, cn=1; for(const [ox,oy] of [[1,0],[-1,0],[0,1],[0,-1]]){ cb+=landAt(lon+ox*dl,lat+oy*dt); cn++; } cb/=cn;
    h = WATER_Y - (.5-m)*(3.2-trp*2.2) - trp*(1-clamp(cb*3.5,0,1))*2.2; }
  if(m>.5){
    // V4.31: flache Strände – Hügel und Berge steigen erst landeinwärts an (geglättete Landmaske statt harter Kante)
    const dl=360/WMW*2.6, dt=(LAT0-LAT1)/WMH*2.6; let cb=m*2, cn=2; for(const [ox,oy] of [[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]]){ cb+=landAt(lon+ox*dl,lat+oy*dt); cn++; } cb/=cn;
    const c0=clamp((cb-.6)/.38,0,1); let cF=1, cQ=1, cLim=1e9, land = Math.min(clamp((m-.5)*4,0,1), c0*c0*(3-2*c0));
    // V1.01: flache Küsten – in einem breiten Streifen am Wasser bleibt das Land flach (Strand, Häfen möglich); Hügel und Berge erst weiter innen
    { const d2=360/WMW*8, t2=(LAT0-LAT1)/WMH*8; let c2=0; for(const [ox,oy] of [[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]]) c2+=landAt(lon+ox*d2,lat+oy*t2); c2/=8;
      const d3=d2*1.8, t3=t2*1.8; let c3=0; for(const [ox,oy] of [[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]]) c3+=landAt(lon+ox*d3,lat+oy*t3); c3/=8;
      const f2=clamp((Math.min(c2,(c2+c3)*.5)-.55)/.42,0,1); cF=f2*f2*(3-2*f2); land *= .03+.97*cF; }
    h += land*(1-.4*flatAt(lon,lat))*(fbm(x*.05+50, z*.05+50, H_SEED)*2.8 + (fbm(x*.15,z*.15,H_SEED+7)-.5)*.9);   // V3.14: welliger (V1.0: auf Hochebenen ruhiger)
    // sanfte Hügellandschaft im Flachland
    const hl = fbm(x*.011+9, z*.011+9, H_SEED+31), hl2 = fbm(x*.028+4, z*.028+4, H_SEED+33), fl=1-.65*flatAt(lon,lat); h += land*fl*(hl*hl*11 + hl2*hl2*4.5);   // V3.14: überall Hügel statt platt · V1.0: Hochebenen (z. B. Inneranatolien) flacher
    // Gebirge: Grate, Gipfel und Täler (geriffeltes Rauschen) statt runder Buckel
    const mt = mountainAt(lon,lat);
    if(mt>0){ const rg = ridged(x*.026, z*.026, H_SEED+21), rg2 = fbm(x*.07+3, z*.07+3, H_SEED+41);   // V3.14: breitere Massive, sanftere Hänge
      const e0 = clamp(mt*2.2,0,1), m2 = (Math.min(mt, 1.2) + Math.max(0, mt-1.2)*.55)*e0*e0*(3-2*e0), mm = clamp(mt*1.5,0,1);   // V3.14: weicher Anstieg am Gebirgsrand (keine Wand)
      // breite Massive mit abgerundeten Graten (keine Nadelspitzen): Grat weich geglättet, dazu sanfte Hänge
      const ridge = rg*rg*(3-2*rg);
      h += land*(m2*5 + mm*ridge*m2*19 + mm*(rg2-.5)*m2*4); }   // V3.14: Gebirge deutlich höher (Gipfel über der Schneegrenze)
    { const cl=clamp((cb-.6)/.36,0,1), q=Math.min(cF, cl*cl*(3-2*cl)); cQ=q; cLim=WATER_Y + .3 + q*q*q*40; h = Math.min(h, cLim); }
    if(cQ<.999){ const kd=360/G.NX, kt=(LAT0-LAT1)/G.NZ; let dw=99;   // V1.0: Abstand zum nächsten Wasser messen – am Ufer flach (Häfen), sanfter Anstieg
      for(const r of [1.5,3,5,8,12,17]){ let wet=false; for(const [ox,oy] of [[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]]) if(landAt(lon+ox*r*kd, lat-oy*r*kt)<.5){ wet=true; break; } if(wet){ dw=r; break; } }
      if(dw<99){ cLim=Math.min(cLim, WATER_Y + .3 + Math.max(0,dw-1.5)*1.2); h = Math.min(h, cLim); } }   // V1.0: Küste flach vom Wasserspiegel aus – Höhe steigt erst landeinwärts
    // berühmte Gipfel an ihrem echten Ort (Höhe in Spiel-Metern, Radius in Grad)
    // V3.60: auf kleineren Karten sind die Gipfel flacher und mindestens 28 m breit – Bergmassive statt Nadeln, an den Hängen kann man bauen
    { const pk=clamp(G.NX/5760,.45,1), rmin=28/(G.NX/360);
      for(const p of PEAKS){ const pr=Math.max(p[3],rmin), dl=(lon-p[0])*Math.cos(lat*Math.PI/180), dd=Math.hypot(dl, lat-p[1]); if(dd<pr*2.2){ const q=dd/pr, f=Math.exp(-q*q*1.6); h = Math.max(h, Math.min(cLim, WATER_Y + p[2]*1.8*pk*f*(.9+.1*fbm(x*.08,z*.08,H_SEED+5))) ); } } }
    const ds = desertAt(lon,lat);
    if(ds>0) h += ds*land*Math.sin(x*.9+Math.sin(z*.35)*2)*.12;   // Dünen
  }
  for(const b of G.bases){ const d=Math.hypot(x-b.x,z-b.z);
    if(d<7) h = lerp(h, b.h, clamp((7-d)/2,0,1));                            // Stadtplatz immer Land
    else if(d<18 && h>WATER_Y+.1) h = lerp(h, b.h, clamp((18-d)/7,0,1)*.85); // vorhandenes Land großzügig einebnen
  }
  const e = Math.min(x+G.NX/2, G.NX/2-x, z+G.NZ/2, G.NZ/2-z);
  if(e<3) h = Math.min(h, WATER_Y-1);
  return h;
}
function tileH(t,x,z){
  const gx=clamp((x-t.x0)/HSF,0,TN-.0001), gz=clamp((z-t.z0)/HSF,0,TN-.0001), ix=gx|0, iz=gz|0, fx=gx-ix, fz=gz-iz, n=TN+1, a=t.h;
  const k=iz*n+ix;
  return lerp(lerp(a[k],a[k+1],fx), lerp(a[k+n],a[k+n+1],fx), fz);
}
function getH(x,z){
  if(G.tiles){ const ti=Math.floor((x+G.NX/2)/TILE), tj=Math.floor((z+G.NZ/2)/TILE);
    if(ti>=0&&tj>=0&&ti<G.tnx&&tj<G.tnz){ const t=G.tiles[tj*G.tnx+ti]; if(t) return tileH(t,x,z); } }
  return coarseH(x,z);
}
function coarseH(x,z){
  const s=G.hs, gx=(x+G.NX/2)/s, gz=(z+G.NZ/2)/s, n=G.hnx;
  const ix=clamp(Math.floor(gx),0,G.hnx-2), iz=clamp(Math.floor(gz),0,G.hnz-2);
  const fx=clamp(gx-ix,0,1), fz=clamp(gz-iz,0,1), a=G.hm;
  const h00=a[iz*n+ix], h10=a[iz*n+ix+1], h01=a[(iz+1)*n+ix], h11=a[(iz+1)*n+ix+1];
  return lerp(lerp(h00,h10,fx), lerp(h01,h11,fx), fz);
}
const WATER_Y = -.55;
/* ---------- Welt in Kacheln: feine Höhen (alle 2 Einheiten) entstehen erst, wenn sie gebraucht werden ---------- */
const TILE = 64, HSF = 2, TN = TILE/HSF;
function ensureTile(ti,tj){
  if(ti<0||tj<0||ti>=G.tnx||tj>=G.tnz) return null;
  const id=tj*G.tnx+ti; let t=G.tiles[id]; if(t) return t;
  const n=TN+1, A=n+2, x0=ti*TILE-G.NX/2, z0=tj*TILE-G.NZ/2;
  const ha=new Float32Array(A*A);
  for(let j=0;j<A;j++) for(let i=0;i<A;i++) ha[j*A+i]=rawH(x0+(i-1)*HSF, z0+(j-1)*HSF);
  const h=new Float32Array(n*n);
  for(let j=0;j<n;j++) for(let i=0;i<n;i++) h[j*n+i]=ha[(j+1)*A+i+1];
  t={ti,tj,id,x0,z0,h,ha,mesh:null};
  G.tiles[id]=t; G.tileCount=(G.tileCount||0)+1;
  // Raster für Wegfindung (Wasser, Rand, steile Hänge)
  const NX=G.NX, NZ=G.NZ, gi0=ti*TILE, gj0=tj*TILE;
  for(let cj=0;cj<TILE;cj++) for(let ci=0;ci<TILE;ci++){
    const gi=gi0+ci, gj=gj0+cj, x=x0+ci+.5, z=z0+cj+.5, hh=tileH(t,x,z);
    const edge = gi<2||gj<2||gi>NX-3||gj>NZ-3;
    const steep = Math.abs(tileH(t,x+.5,z)-tileH(t,x-.5,z))+Math.abs(tileH(t,x,z+.5)-tileH(t,x,z-.5)) > 1.8*Math.max(1,3840/G.NX);   // V3.59: kleinere Welt = steileres Gelände – nur echte Felswände sperren
    const high = hh > WATER_Y+snowLineAt(x,z)+1.5 && !G.bases.some(b=>Math.abs(b.x-x)<40 && Math.abs(b.z-z)<40);   /* V3.14: Berge bis unter die Schneegipfel begehbar und bebaubar (später Burg auf dem Berg) – nur Felswände (steep) und Gipfel sperren */   // Hochland um eine Startstadt bleibt begehbar   // Hochgebirge: nicht begehbar, nur am Fuß des Bergs kann man laufen und bauen
    if(hh<WATER_Y+.15 || edge || steep || high){ G.grid[gj*NX+gi]=1; const W=G.gw||(G.gw={w:0,s:0,h:0,n:0}); if(hh<WATER_Y+.15) W.w++; else if(steep) W.s++; else if(high) W.h++; }
    if(G.gw) G.gw.n++; else G.gw={w:0,s:0,h:0,n:1};
  }
  return t;
}
function ensureArea(x0,z0,x1,z1){
  const a=Math.floor((Math.min(x0,x1)+G.NX/2)/TILE), b=Math.floor((Math.max(x0,x1)+G.NX/2)/TILE);
  const c=Math.floor((Math.min(z0,z1)+G.NZ/2)/TILE), d=Math.floor((Math.max(z0,z1)+G.NZ/2)/TILE);
  for(let j=c;j<=d;j++) for(let i=a;i<=b;i++) ensureTile(i,j);
}

function genChunk(ci,cj){
  const NX=G.NX, NZ=G.NZ, CH=G.CH;
  if(ci<0||cj<0||ci*CH>=NX||cj*CH>=NZ) return;
  const key=ci+','+cj; if(G.chunks.has(key)) return; G.chunks.add(key);
  const R = rng((G.seed ^ (ci*73856093) ^ (cj*19349663))>>>0);
  const x0=ci*CH-NX/2, z0=cj*CH-NZ/2;
  // schnell prüfen, ob überhaupt Land im Chunk ist
  let land=0; for(let k=0;k<9;k++){ if(rawLand(x0+((k%3)+.5)*CH/3, z0+(((k/3)|0)+.5)*CH/3)>.55) land++; }
  if(!land) return;
  const saveR=G.rand; G.rand=R;
  const tries = Math.round(CH*CH/13);
  for(let i=0;i<tries;i++){
    const x=x0+R()*CH, z=z0+R()*CH;
    if(rawLand(x,z)<.7) continue;
    const bd = G.bases.reduce((m,b)=>Math.min(m,Math.hypot(b.x-x,b.z-z)),1e9); if(bd<12) continue;
    const lon=toLon(x), lat=toLat(z), ds=desertAt(lon,lat), cold=coldAt(lat), mt=mountainAt(lon,lat);
    const forest = fbm(x*.03,z*.03,H_SEED+40);
    const r = R();
    if(ds>.5){ if(r<.02) placeCluster('tree',x,z,3,1.5); else if(r<.05) placeCluster('stone',x,z,2,1); }
    else if(bd>24 && forest>.6 && cold<.85 && r<.2 && getH(x,z)<WATER_Y+snowLineAt(x,z)-7) placeCluster('tree',x,z,G.gfx===0&&!G.online?3+(R()*4|0):5+(R()*6|0),(3+R()*3)*2.1);
    else if(mt>.2 && cold<.85 && r<.16 && getH(x,z)>WATER_Y+3.5 && getH(x,z)<WATER_Y+snowLineAt(x,z)-7) placeCluster('tree',x,z,G.gfx===0&&!G.online?2+(R()*3|0):4+(R()*4|0),5);   // Bergwald
    else if(bd>18 && r<.008 && cold<.85 && getH(x,z)<WATER_Y+snowLineAt(x,z)-7) placeCluster('tree',x,z,1,3);
    else if(r<.05) placeCluster('bush',x,z,3,1.6);
    else if(r<.075 && (mt>.25 || r<.062)) placeCluster('stone',x,z,3,1.5);   // V3.13: Stein überall häufiger (vorher nur im Gebirge)
    else if(r<.078 && mt>.3){ if(!goldPerCtry()) placeCluster('gold',x,z,2,1.2); }   // V1.04: Gold gibt es nur noch je Land (goldInit)   // V3.13: Gold seltener und nur in Bergen
    else if(r<.13 && cold<.9){ if(!(G.gfx===0 && !G.online && R()<.5)) spawnDeer(x,z); }   // Niedrig: halb so viele Tiere
    else if(r<.1307 && bd>45 && !(G.gfx===0 && !G.online && R()<.5)){ const al=Math.abs(lat), jg=jungleAt(lon,lat), africa=lon>-20&&lon<55&&lat<20;
      if(al>35 && al<70 && cold<.9 && ds<.4 && (lon<-50 || lon>-15) && R()<.55) spawnPack(x,z,'wolf',3+(R()*4|0));                 // Wölfe: Nordamerika, Europa, Asien
      else if(africa && lat>-30 && ds<.5 && jg<.5) spawnPack(x,z,'lion',3+(R()*4|0));                                   // Löwen: afrikanische Savanne
      else if(africa && R()<.5) spawnPack(x,z,'elephant',2+(R()*3|0));
      else if(africa && ds<.5) spawnDeer(x,z,'cheetah');                                                    // Elefantenherde
      else if(lon>68 && lon<100 && lat>8 && lat<30) spawnPack(x,z,'elephant',1+(R()*3|0));
      else if(al>35 && al<62 && ds<.4 && lon>-15 && lon<120) spawnPack(x,z,'aurochs',2+(R()*3|0)); }                             // Indien
    else if(r<.1316 && bd>30 && Math.abs(lat)<28 && getH(x,z)<WATER_Y+.9){                                               // Krokodile am Wasser (Tropen)
      let w=0; for(let k=0;k<8;k++){ const a=k/8*6.28; if(getH(x+Math.cos(a)*3,z+Math.sin(a)*3)<WATER_Y) w++; } if(w>=2) spawnDeer(x,z,R()<.55?'croc':'turtle'); }
  }
  // Fischschwärme: flaches Wasser direkt am Ufer
  for(let i=0;i<30;i++){   // V1.1: etwa 3× so viele Schwärme an den Küsten, auch etwas tiefer/weiter draußen
    const x=x0+R()*CH, z=z0+R()*CH, h=getH(x,z); if(h>WATER_Y-.4 || coldAt(toLat(z))>.95) continue;
    if(h<WATER_Y-3.5){ if(i<3 && h<WATER_Y-5 && R()<.5) addFish(x,z,x,z,true); continue; }   // Hochsee: große Schwärme in allen Weltmeeren
    let best=null; for(let a=0;a<6.28 && !best;a+=.4) for(let d=2;d<=9;d+=1){ const sx=x+Math.cos(a)*d, sz=z+Math.sin(a)*d; if(getH(sx,sz)>WATER_Y+.25 && freeCell(sx,sz)){ best=[sx,sz]; break; } }
    addFish(x,z, best?best[0]:x, best?best[1]:z);
  }
  addDecorChunk(x0,z0,CH,R);
  const dl=G.depo && G.depo[key]; if(dl){ for(const d of dl) placeCluster(d.type, d.x, d.z, d.type==='oil'?1:3, 1.6); delete G.depo[key]; }
  G.rand=saveR;
  if(G.farView){ for(const r of G.res) if(r.mesh && !r.mesh.inst && r.mesh.visible) r.mesh.visible=false; }
}
function updateChunks(){
  if(!G.chunks || G.farView) return;
  const CH=G.CH, ci=Math.floor((G.camS.x+G.NX/2)/CH), cj=Math.floor((G.camS.z+G.NZ/2)/CH);
  // so weit füllen, wie man sehen kann – nächste Stücke zuerst, eins pro Aufruf (kein Ruckeln)
  const fx=(G.camS.x+G.NX/2)/CH, fz=(G.camS.z+G.NZ/2)/CH, rad=Math.min(5, Math.ceil(G.scene.fog.far*.9/CH));
  let best=null, bd=1e9;
  for(let dj=-rad;dj<=rad;dj++) for(let di=-rad;di<=rad;di++){ const i=ci+di, j=cj+dj, key=i+','+j; if(G.chunks.has(key)) continue;
    const d=Math.hypot(i+.5-fx, j+.5-fz); if(d<=rad+.5 && d<bd){ bd=d; best=[i,j]; } }
  if(best){ genChunk(best[0],best[1]); G.chunkT=.03; }
}
function rawLand(x,z){ const m=landAt(toLon(x),toLat(z)); return m; }
function genWorld(){
  const NX=G.NX, NZ=G.NZ, R=G.rand; H_SEED=(G.seed%997)+1;
  // Startorte der Zivilisationen (echte Orte, bei Platzmangel etwas verschoben)
  G.bases = [];
  const nP = G.players.length;
  const minD = Math.max(40, Math.round(regS()*1.3), Math.round(NX/360*(nP<=2 ? 12 : nP<=4 ? 9 : nP<=8 ? 7 : 5)));
  const landFrac=(x,z,r)=>{ let n=0; for(let i=0;i<24;i++){ const a=i/24*6.283, rr=r*(i%2?1:.55); if(rawLand(x+Math.cos(a)*rr, z+Math.sin(a)*rr)>.55) n++; } return n/24; };
  G.players.forEach(p=>{
    const ll = CIV_POS[p.civ[0]] || [0,30];
    let bx=fromLon(ll[0]), bz=fromLat(ll[1]), found=false;
    for(let r=0;r<Math.max(60,minD*2.5,Math.min(NX/4,420)) && !found;r+=(r<120?2:4)){   // V3.41: viele Völker auf kleiner Karte – notfalls weiter weg suchen, nie aufeinander
      for(let k=0;k<Math.max(1,r*3);k++){
        const a=k/Math.max(1,r*3)*Math.PI*2, x=bx+Math.cos(a)*r, z=bz+Math.sin(a)*r;
        if(rawLand(x,z)<(r<6?.5:.7)) continue;
        if(landFrac(x,z,13) < (r<28?.78:r<45?.6:.4)) continue;
        if(Math.abs(x)>NX/2-10||Math.abs(z)>NZ/2-10) continue;
        if(G.bases.some(b=>Math.hypot(b.x-x,b.z-z)<minD)) continue;
        bx=x; bz=z; found=true; break;
      }
    }
    G.bases.push({x:Math.round(bx), z:Math.round(bz), h:0});
  });
  // V2.69: Das Stadtzentrum steht immer mittig im Startgebiet – so kann man schön Mauern drumherum ziehen
  initRegions();
  // V1.01: Mitte der LANDfläche eines Gebiets (Schwerpunkt aller Landpunkte), dann der nächste gut bebaubare Punkt dort – nie am Rand oder an der Küste
  const landCenter=id=>{ const P=typeof regPoly==='function'?regPoly(id):null; if(!P||P.length<3) return null;
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9; for(const q of P){ x0=Math.min(x0,q[0]); x1=Math.max(x1,q[0]); z0=Math.min(z0,q[1]); z1=Math.max(z1,q[1]); }
    const st=Math.max(1.5,(x1-x0+z1-z0)/80), pts=[]; let ax=0,az=0;
    for(let z=z0;z<=z1;z+=st) for(let x=x0;x<=x1;x+=st) if(regionAt(x,z)===id && rawLand(x,z)>=.7){ pts.push([x,z]); ax+=x; az+=z; }
    if(!pts.length) return null; ax/=pts.length; az/=pts.length;
    // Punkte nach Nähe zur Mitte durchgehen – der erste mit viel Land ringsum gewinnt
    pts.sort((p,q)=>((p[0]-ax)**2+(p[1]-az)**2)-((q[0]-ax)**2+(q[1]-az)**2));
    for(const [x,z] of pts.slice(0,400)) if(landFrac(x,z,8)>=.8) return {x,z};
    for(const [x,z] of pts.slice(0,400)) if(landFrac(x,z,6)>=.7) return {x,z};
    return {x:pts[0][0],z:pts[0][1]}; };
  // V3.60: jedes Volk bekommt ein EIGENES Gebiet (das nächste freie bei seiner echten Heimat) und startet genau in dessen Mitte
  if(G.cen && G.reg.cr){ const g=G.reg, taken=new Set();   // V3.67: Start in einem zufälligen Gebiet des eigenen Heimatlandes, Stadtzentrum dort, wo ringsum am meisten Platz ist
    const ok=s=>s && !taken.has(s.id) && rawLand(s.x,s.z)>=.7 && landFrac(s.x,s.z,8)>=.75;
    G.bases.forEach((b,i)=>{ const ll=CIV_POS[G.players[i].civ[0]]||[0,30]; let home=regionAt(fromLon(ll[0]),fromLat(ll[1])); if(home<0) home=regionAt(b.x,b.z);
      const hc=home>=0?g.ctry[home]:null; let cand=hc!=null?g.seeds.filter(s=>ok(s) && g.ctry[s.id]===hc):[];
      const hx=fromLon(ll[0]), hz=fromLat(ll[1]); { const sea=(x0,z0,x1,z1)=>{ const n=Math.max(2,Math.ceil(Math.hypot(x1-x0,z1-z0))); let run=0; for(let k=0;k<=n;k++){ const t=k/n; if(rawLand(x0+(x1-x0)*t, z0+(z1-z0)*t)<.45){ if(++run>=3) return true; } else run=0; } return false; };   // Meer dazwischen?
        if(rawLand(hx,hz)>=.6){ const main=cand.filter(s=>!sea(hx,hz,s.x,s.z));
          const mainAll=main.length?[]:g.seeds.filter(s=>s && !taken.has(s.id) && g.ctry[s.id]===hc && rawLand(s.x,s.z)>=.55 && !sea(hx,hz,s.x,s.z));   // Hauptinsel hat Vorrang, auch wenn das Gebiet knapper ist
          if(main.length) cand=main; else if(mainAll.length) cand=mainAll; } }   // V1.04: nur Gebiete auf der Hauptinsel/dem Festland des Landes (Großbritannien nicht in Nordirland, USA nicht in Alaska)
      cand.sort((p,q)=>((p.x-hx)**2+(p.z-hz)**2)-((q.x-hx)**2+(q.z-hz)**2)); const near=cand.slice(0,Math.min(3,cand.length));   // V1.04: große Länder (Russland, Kanada, USA …) starten nahe ihrem Kernland, nicht irgendwo (z. B. Sibirien)
      let pick=near.length?near[(R()*near.length)|0]:null;
      // V4.34: kleine Inselstaaten (Zypern, Malta …) – lieber ein knapperes Gebiet im EIGENEN Land als eins im Nachbarland
      if(!pick && hc!=null){ let bs=-1; for(const s of g.seeds){ if(taken.has(s.id) || g.ctry[s.id]!==hc || rawLand(s.x,s.z)<.55) continue; const sc=landFrac(s.x,s.z,6); if(sc>bs){ bs=sc; pick=s; } } }
      if(!pick){ let bd=1e18; for(const s of g.seeds){ if(!ok(s)) continue; const d=(s.x-b.x)**2+(s.z-b.z)**2; if(d<bd){ bd=d; pick=s; } } }
      if(pick){ taken.add(pick.id); const m=landCenter(pick.id)||pick; b.x=Math.round(m.x); b.z=Math.round(m.z); } }); }   // V1.01: immer mitten in der Landfläche des Gebiets
  else if(G.cen){ const taken=new Set(), S=regS();
    const regCenter=(id,minLand)=>{ const P=regPoly(id); if(!P||P.length<3) return null;
      let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9; for(const q of P){ x0=Math.min(x0,q[0]); x1=Math.max(x1,q[0]); z0=Math.min(z0,q[1]); z1=Math.max(z1,q[1]); }
      let an=0,ax=0,az=0,ln=0; const st=Math.max(2,S/30); for(let z=z0;z<=z1;z+=st) for(let x=x0;x<=x1;x+=st){ if(regionAt(x,z)!==id) continue; an++; ax+=x; az+=z; if(rawLand(x,z)>=.62) ln++; }
      if(!an || ln<an*(minLand||.35)) return null; ax/=an; az/=an;
      // V3.64: nur Gebiete, deren Mitte selbst bebaubar ist – das Stadtzentrum steht IMMER genau mittig (sonst nächstes Gebiet nehmen)
      for(let r=0;r<=2;r+=1){ const m=Math.max(1,Math.round(r*2.5)); for(let k=0;k<m;k++){ const a=k/m*Math.PI*2, x=ax+Math.cos(a)*r, z=az+Math.sin(a)*r;
        if(regionAt(x,z)!==id || rawLand(x,z)<.7 || landFrac(x,z,8)<.75) continue; return {x:ax,z:az}; } }
      return null; };
    for(const b of G.bases){ const c=G.reg.seeds.filter(Boolean).map(sd=>[sd,(sd.x-b.x)**2+(sd.z-b.z)**2]).sort((p,q)=>p[1]-q[1]).slice(0,120);
      // V3.65: am liebsten ein Gebiet ganz an Land (keine Küste, die ein Stück abschneidet) – dann steht das Stadtzentrum sichtbar in der Mitte
      let done=false; for(const ml of [.97,.85,.6,.35]){ for(const [sd] of c){ if(taken.has(sd.id)) continue; const m=regCenter(sd.id,ml); if(!m) continue; taken.add(sd.id); b.x=Math.round(m.x); b.z=Math.round(m.z); done=true; break; } if(done) break; } } }
  const saveB = G.bases; G.bases = [];
  saveB.forEach(b=>{ b.h = Math.max(WATER_Y+.7, rawH(b.x,b.z)); });
  G.bases = saveB;
  // Höhenkarte
  G.hs = G.HS; G.hnx = NX/G.hs+1; G.hnz = NZ/G.hs+1;
  G.hm = new Float32Array(G.hnx*G.hnz);
  for(let j=0;j<G.hnz;j++) for(let i=0;i<G.hnx;i++) G.hm[j*G.hnx+i] = rawH(i*G.hs-NX/2, j*G.hs-NZ/2);
  // Raster für Wegfindung: wird kachelweise gefüllt, sobald eine Gegend gebraucht wird
  G.grid = new Uint8Array(NX*NZ); G.road = new Uint8Array(NX*NZ);
  G.tnx = NX/TILE; G.tnz = NZ/TILE; G.tiles = new Array(G.tnx*G.tnz); G.tileCount=0; G.tileMeshes=[];
  const PW=320; G.pfW=PW; G.pfG = new Float32Array(PW*PW); G.pfF = new Int32Array(PW*PW); G.pfS = new Uint32Array(PW*PW); G.pfC = new Uint32Array(PW*PW); G.pfStamp = 0;
  G.bases.forEach(b=>ensureArea(b.x-90,b.z-90,b.x+90,b.z+90));
  buildTerrain();
  buildWater();
  // Spieler: Stadtzentrum, Arbeiter, faire Startressourcen
  G.players.forEach((p,i)=>{
    const b = G.bases[i];
    p.tc = addBuilding('tc', i, b.x, b.z, true);
    for(let k=0;k<8;k++){ const a=k/8*Math.PI*2+.4, rr=k%2?5.2:4.2; G.nextSex=k%2?'f':'m'; spawnWorker(i, b.x+Math.cos(a)*rr, b.z+Math.sin(a)*rr).home=p.tc; }   // V1.04: 8 Start-Bürger
    const ang = R()*Math.PI*2;
    placeCluster('bush', b.x+Math.cos(ang)*8, b.z+Math.sin(ang)*8, 6, 2.6, 6.5);
    placeCluster('stone', b.x+Math.cos(ang+2)*10, b.z+Math.sin(ang+2)*10, 4, 1.8, 6.5);
    if(!goldPerCtry()) placeCluster('gold', b.x+Math.cos(ang+3.3)*16, b.z+Math.sin(ang+3.3)*16, 2, 1.2, 6.5);   // V3.13 (alte Spielstände); sonst goldInit
    placeCluster('tree', b.x+Math.cos(ang+4.6)*17, b.z+Math.sin(ang+4.6)*17, 22, 9, 8.5);
    for(let k=0;k<4;k++) spawnDeer(b.x+Math.cos(ang+1)*15+R()*4, b.z+Math.sin(ang+1)*15+R()*4);
  });
  try{ spawnPets(); }catch(e){}
  try{ goldInit(R); }catch(e){ console.warn('goldInit',e); }   // V1.04: je Land 1 Goldvorkommen (große Länder 2) in zufälligen Gebieten
  // Natur entsteht in Chunks (Stücken): zuerst rund um alle Städte, der Rest beim Hinschauen
  G.chunks = new Set(); G.CH = TILE;
  // Rohstoffe an echten Orten (werden gesetzt, sobald die Gegend entsteht)
  G.depo = {};
  for(const d of DEPOSITS){
    const n = Math.max(1, Math.round(d[5]*Math.sqrt(NX/320)));
    for(let k=0;k<n;k++) for(let t=0;t<25;t++){
      const lon=d[1]+R()*(d[2]-d[1]), lat=d[3]+R()*(d[4]-d[3]), x=fromLon(lon), z=fromLat(lat);
      if(rawLand(x,z)<.7 || ((d[0]==='gold'||d[0]==='metal') && goldPerCtry())) continue;
      const key=Math.floor((x+NX/2)/TILE)+','+Math.floor((z+NZ/2)/TILE); (G.depo[key]||(G.depo[key]=[])).push({type:d[0],x,z}); break;
    }
  }
  G.bases.forEach(b=>{ const ci=Math.floor((b.x+NX/2)/G.CH), cj=Math.floor((b.z+NZ/2)/G.CH); for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++) genChunk(ci+di,cj+dj); });
  buildMinimapBase();
}

/* ---------- Gelände ---------- */
/* ---------- Boden-Texturen (nahtlos, selbst erzeugt; können durch Bilder ersetzt werden) ---------- */
function tileNoise(size, cells, seed){
  const out=new Float32Array(size*size), P=cells;
  const hv=(i,j)=>hash2(((i%P)+P)%P, ((j%P)+P)%P, seed);
  for(let y=0;y<size;y++) for(let x=0;x<size;x++){
    const fx=x/size*P, fy=y/size*P, i=Math.floor(fx), j=Math.floor(fy), u=fx-i, v=fy-j;
    const su=u*u*(3-2*u), sv=v*v*(3-2*v);
    out[y*size+x]=lerp(lerp(hv(i,j),hv(i+1,j),su),lerp(hv(i,j+1),hv(i+1,j+1),su),sv);
  }
  return out;
}
function fbmTile(size, seed){ const a=tileNoise(size,4,seed), b=tileNoise(size,8,seed+1), c=tileNoise(size,16,seed+2), d=tileNoise(size,32,seed+3), o=new Float32Array(size*size);
  for(let i=0;i<o.length;i++) o[i]=a[i]*.45+b[i]*.28+c[i]*.17+d[i]*.1; return o; }
// Feinere Struktur für hochauflösende Texturen: zwei zusätzliche feine Rauschstufen
function fbmTileHD(size, seed){ const o=fbmTile(size,seed), e=tileNoise(size,64,seed+4), f=tileNoise(size,128,seed+5);
  for(let i=0;i<o.length;i++) o[i]=o[i]*.84+e[i]*.1+f[i]*.06; return o; }
function makeGroundTex(kind){
  const S=1024, cv=document.createElement('canvas'); cv.width=cv.height=S; const x=cv.getContext('2d'), img=x.createImageData(S,S);   // HD-Boden (V1.78)
  const n=fbmTileHD(S, {grass:11,dirt:23,sand:37,rock:51,snow:67}[kind]);
  const pal={grass:[[70,120,40],[112,160,62]], dirt:[[104,78,50],[150,118,80]], sand:[[205,166,104],[236,206,146]], rock:[[96,94,90],[150,148,140]], snow:[[214,224,236],[250,252,255]]}[kind];
  for(let i=0;i<S*S;i++){ const t=n[i], o=i*4, xx=i%S, yy=(i/S)|0;
    let v=t;
    if(kind==='sand') v = t*.6 + .4*(.5+.5*Math.sin((xx+Math.sin(yy/S*Math.PI*4)*10)/S*Math.PI*2*10));
    if(kind==='rock') v = Math.abs(t-.5)<.03 ? .05 : t;
    img.data[o]=lerp(pal[0][0],pal[1][0],v); img.data[o+1]=lerp(pal[0][1],pal[1][1],v); img.data[o+2]=lerp(pal[0][2],pal[1][2],v); img.data[o+3]=255; }
  x.putImageData(img,0,0);
  const rnd=rng(kind.length*977);
  if(kind==='grass'){ for(let i=0;i<2600;i++){ const px=rnd()*S, py=rnd()*S, l=3+rnd()*5, a=-Math.PI/2+(rnd()-.5)*.9; const g=110+rnd()*80|0;
      x.strokeStyle=`rgba(${g*.45|0},${g},${g*.35|0},.55)`; x.lineWidth=1; x.beginPath(); x.moveTo(px,py); x.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l); x.stroke(); } }
  if(kind==='dirt'||kind==='sand'){ for(let i=0;i<(kind==='dirt'?260:90);i++){ const px=rnd()*S, py=rnd()*S, r=.8+rnd()*2.2, g=kind==='dirt'?(120+rnd()*70|0):(190+rnd()*50|0);
      x.fillStyle=`rgba(${g},${g*.88|0},${g*.72|0},.85)`; x.beginPath(); x.arc(px,py,r,0,7); x.fill(); } }
  if(kind==='rock'){ for(let i=0;i<70;i++){ const px=rnd()*S, py=rnd()*S; x.strokeStyle='rgba(40,40,40,.35)'; x.lineWidth=1; x.beginPath(); x.moveTo(px,py); for(let k=0;k<4;k++) x.lineTo(px+(rnd()-.5)*30,py+(rnd()-.5)*30); x.stroke(); }
      for(let i=0;i<90;i++){ x.fillStyle='rgba(80,110,50,.35)'; x.beginPath(); x.arc(rnd()*S,rnd()*S,1+rnd()*3,0,7); x.fill(); } }
  const t=new T.CanvasTexture(cv); t.wrapS=t.wrapT=T.RepeatWrapping; t.colorSpace=T.SRGBColorSpace; t.anisotropy=8; t.generateMipmaps=true; t.minFilter=T.LinearMipmapLinearFilter;
  return t;
}
// Höhenstufen wie in echten Gebirgen (z. B. Kilimandscharo): unten Grün, dann Bergwald bis zur Baumgrenze,
// darüber Bergwiese und Fels, ganz oben Schnee. In den Tropen liegen Baum- und Schneegrenze viel höher.
function snowLineAt(x,z){ const al=Math.abs(toLat(z)), t=clamp((al-15)/35,0,1); return 14 + 11*(1-t*t*(3-2*t)) + (vnoise(x*.08,z*.08,5)-.5)*3; }
function groundW(x,z,h,out,o){
  const lon=toLon(x), lat=toLat(z);
  let sand=0;
  const n1 = fbm(x*.07,z*.07,H_SEED+3);
  let dirt = clamp((n1-.62)*3,0,.6);
  const ds = desertAt(lon,lat); sand = Math.max(sand, ds);
  for(const b of G.bases){ const d=Math.hypot(x-b.x,z-b.z); if(d<9) dirt=Math.max(dirt, clamp((9-d)/5,0,1)*.85); }
  if(h<WATER_Y+.45) sand = Math.max(sand, clamp((WATER_Y+.45-h)/.4,0,1));
  const hh = h-WATER_Y, sl = snowLineAt(x,z), tl = sl-7;
  const rock = clamp((hh-(tl+1))/(sl-tl-1),0,1)*.8 + clamp((hh-sl+2)/2,0,1)*.15;   // über der Baumgrenze Fels
  if(hh>tl-1 && hh<sl) dirt = Math.max(dirt, clamp((hh-tl+1)/3,0,1)*.45);          // Bergwiese mit Erde
  const cold = coldAt(lat);
  const sn = WATER_Y + sl;
  // Sibirien und Nordkanada: Schneedecke mit grünen Flecken
  const sib = lon>45&&lat>52 ? clamp((lat-52)/5,0,1) : lon<-55&&lat>54 ? clamp((lat-54)/5,0,1) : 0;
  const snow = Math.max(clamp((h-sn)/1.2,0,1), cold>.55 ? clamp((cold-.55)*2.5,0,1) : 0, sib*clamp(.55+(vnoise(x*.05,z*.05,17)-.5)*1.6,0,1));
  let rest = 1;
  const ws = snow*rest; rest -= ws;
  const wr = rock*rest; rest -= wr;
  const wsa = sand*rest; rest -= wsa;
  const wd = dirt*rest; rest -= wd;
  out.wA[o*4]=rest; out.wA[o*4+1]=wd; out.wA[o*4+2]=wsa; out.wA[o*4+3]=wr; out.wB[o]=ws;
  const v = .9+hash2(x,z,9)*.2, tn = cold*.25;
  const forest = clamp((hh-3)/2,0,1)*(1-clamp((hh-tl+1)/2,0,1));   // Bergwald-Gürtel: dunkleres, satteres Grün
  out.tint[o*3]=v*(1-tn*.4)*(1-forest*.3); out.tint[o*3+1]=v*(1-forest*.12); out.tint[o*3+2]=v*(1+tn*.3)*(1-forest*.3);
}
const TERRAIN_T = {value:0};
/* ---------- JAHRESZEITEN: 15 Minuten je Jahreszeit (1 Jahr = 60 Minuten), Start im Frühling (Nordhalbkugel).
   Südhalbkugel umgekehrt, in den Tropen Regen- und Trockenzeit. ---------- */
// Baumkronen nah an der Kamera durchsichtig – beim Selbststeuern nur ganz nah (sonst verschwindet der Baum, den man fällt)
const FADE_U = {value:new T.Vector2(.3,.9)};
const SEASON_LEN = 900, YEAR_LEN = 4*SEASON_LEN, YEAR_U = {value:0}, NZ_U = {value:1}, SNOW_U = {value:0};   // SNOW_U: liegengebliebener Schnee nach Schneefall (taut bei Wärme)
const yearPhase = () => (((G && G.t) || 0) / YEAR_LEN) % 1;
const SEASONS = [['Frühling','🌸'],['Sommer','☀️'],['Herbst','🍂'],['Winter','❄️']];
function seasonAt(lat){
  const ph=(yearPhase()+(lat<0?.5:0))%1;
  if(Math.abs(lat)<23){ const wet=Math.cos(2*Math.PI*(ph-.33))>0; return wet?{name:'Regenzeit',ic:'🌧️',ph}:{name:'Trockenzeit',ic:'🌾',ph}; }
  const i=Math.floor(ph*4)%4; return {name:SEASONS[i][0], ic:SEASONS[i][1], ph};
}
// Kontinentalität: wie viel Land rundherum (Sibirien hoch, Küsten niedrig) – wird pro Gegend zwischengespeichert
const _cont = new Map();
function continentality(x,z){
  const k=Math.round(x/60)+','+Math.round(z/60); if(_cont.has(k)) return _cont.get(k);
  let land=0, n=0; for(const r of [120,300,520]) for(let i=0;i<10;i++){ const a=i/10*6.283; land+=rawLand(x+Math.cos(a)*r, z+Math.sin(a)*r)>.5?1:0; n++; }
  const v=clamp((land/n-.35)/.6,0,1); if(_cont.size>4000) _cont.clear(); _cont.set(k,v); return v;
}
// Echte Temperatur: Jahresmittel nach Breitengrad, Schwankung über das Jahr (Küste mild, Landesinneres extrem),
// Höhe (-0,65 °C je 100 m; 1 Höheneinheit ≈ 190 m), Wüsten heißer
function tempAt(x,z){
  const lat=toLat(z), lon=toLon(x), al=Math.abs(lat), cont=continentality(x,z), ds=desertAt(lon,lat);
  const ph=(yearPhase()+(lat<0?.5:0))%1;
  const mean = 27.5 - .0072*lat*lat - cont*al*.06 + ds*4;
  const amp = al*(.12+.18*cont) + ds*3;
  const alt = Math.max(0, getH(x,z)-WATER_Y);
  return mean + amp*Math.sin(2*Math.PI*(ph-.08)) - 1.24*alt;
}
function terrainMat(coarse){
  const tex = G.groundTex;
  const mt = new T.MeshLambertMaterial({vertexColors:true});
  const tk2 = (coarse ? 'terrainC' : 'terrainF') + G.gfx; mt.customProgramCacheKey = () => tk2;
  mt.onBeforeCompile = sh => {
    for(const k in tex) sh.uniforms['t_'+k] = {value:tex[k]};
    sh.uniforms.uTime = TERRAIN_T; sh.uniforms.uYear = YEAR_U; sh.uniforms.uNZ = NZ_U; sh.uniforms.uSnow = SNOW_U;
    torchLitShader(sh);
    if(coarse){ sh.uniforms.tCov={value:G.covTex}; sh.uniforms.uCov={value:new T.Vector4(G.tnx,G.tnz,G.NX,G.NZ)}; }
    sh.vertexShader = 'attribute vec4 aW;\nattribute float aS;\nvarying vec4 vW;\nvarying float vS;\nvarying vec3 vWP;\nvarying vec3 vWN;\n' + sh.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vW=aW; vS=aS; vWP=position; vWN=normalize(objectNormal);');
    sh.fragmentShader = 'uniform sampler2D t_grass,t_dirt,t_sand,t_rock,t_snow;\nuniform float uTime, uYear, uNZ, uSnow;\n'+(coarse?'uniform sampler2D tCov;\nuniform vec4 uCov;\n':'')+'varying vec4 vW;\nvarying float vS;\nvarying vec3 vWP;\nvarying vec3 vWN;\n' + sh.fragmentShader
      .replace('void main() {', 'void main() {\n'+(coarse?` vec2 tcv = floor((vWP.xz + uCov.zw*.5)/${TILE}.0);
 if(texture2D(tCov, (tcv+.5)/uCov.xy).r > .5) discard;
`:''))
      .replace('#include <map_fragment>', `
        vec2 uv1 = vWP.xz*.28, uv2 = vWP.xz*.061 + vec2(.37,.11);
        ${G.gfx===0 ? `vec3 cg = texture2D(t_grass,uv1).rgb, cd = texture2D(t_dirt,uv1).rgb, cs = texture2D(t_sand,uv1*.7).rgb, cr = texture2D(t_rock,uv1*.8).rgb;` : `
        vec3 cg = mix(texture2D(t_grass,uv1).rgb, texture2D(t_grass,uv2).rgb, .45);
        vec3 cd = mix(texture2D(t_dirt,uv1).rgb, texture2D(t_dirt,uv2).rgb, .4);
        vec3 cs = mix(texture2D(t_sand,uv1*.7).rgb, texture2D(t_sand,uv2).rgb, .4);
        vec3 cr = mix(texture2D(t_rock,uv1*.8).rgb, texture2D(t_rock,uv2).rgb, .4);`}
        vec3 cn = texture2D(t_snow,uv1*.6).rgb;
        vec3 ground = cg*vW.x + cd*vW.y + cs*vW.z + cr*vW.w + cn*vS;
        // V4.31: Tropen – heller, fast weißer Sandstrand (Malediven, Karibik, Südsee)
        float tLat = 90.0 - (vWP.z + ${(G.NZ/2).toFixed(1)})/${G.NZ.toFixed(1)}*180.0, tTr = 1.0-smoothstep(18.0, 28.0, abs(tLat));
        ground = mix(ground, vec3(.98,.94,.84)*(.82+.18*cs.r), clamp(vW.z*1.3,0.0,1.0)*tTr*.8);
        // steile Hänge: Fels, Schnee rutscht ab
        float steep = 1.0 - smoothstep(.62, .86, normalize(vWN).y);
        ground = mix(ground, cr*vec3(.92,.9,.88), steep*.92);
        // nasser Sand und Brandung an der Küste (scheint durch das Wasser)
        float wl = vWP.y - (${WATER_Y.toFixed(2)});
        ground *= mix(1.0, .72, (1.0-smoothstep(.02, .35, wl)) * step(-1.2, wl));
        float nz = texture2D(t_grass, vWP.xz*.05 + uTime*.01).g;
        float band = smoothstep(-.22, -.04, wl) * (1.0-smoothstep(-.01, .06, wl));
        float wave = .5 + .5*sin(wl*26.0 - uTime*2.2 + nz*9.0);
        ground = mix(ground, vec3(1.0,1.04,1.06), band * smoothstep(.6, .95, wave) * .7);
        ground = mix(ground, ground*vec3(.55,.75,.85), 1.0-smoothstep(-1.4, -.05, wl));
        // Jahreszeiten: Schnee bei Frost (nach Breitengrad, Jahreszeit und Höhe), Herbstgras, Trockenzeit in den Tropen
        {
          float lat = 90.0 - (vWP.z + uNZ*.5)/uNZ*180.0, al = abs(lat);
          float ph = fract(uYear + (lat < 0.0 ? .5 : 0.0));
          float Tp = 27.5 - .0072*lat*lat + al*.2*sin(6.2832*(ph-.08)) - 1.24*max(wl, 0.0);
          float nn = texture2D(t_grass, vWP.xz*.011).g;
          float sn = max(smoothstep(1.5, -3.0, Tp), uSnow*smoothstep(9.0, 3.0, Tp)) * smoothstep(.15, .6, wl) * (1.0 - steep*.65);
          sn *= smoothstep(.25, .55, nn*.6 + sn*.7);
          float aut = al > 26.0 ? smoothstep(.46, .58, ph)*(1.0 - smoothstep(.74, .82, ph)) : 0.0;
          float dry = (al > 7.0 && al < 26.0) ? clamp(cos(6.2832*(ph-.83)), 0.0, 1.0)*.55 : 0.0;
          ground = mix(ground, ground*vec3(1.22, .96, .58), vW.x*max(aut*.5, dry));
          ground = mix(ground, cn, sn*.93);
        }
        diffuseColor.rgb *= ground;`);
  };
  return mt;
}
function buildTerrain(){
  const NX=G.NX, NZ=G.NZ;
  G.groundTex = { grass:makeGroundTex('grass'), dirt:makeGroundTex('dirt'), sand:makeGroundTex('sand'), rock:makeGroundTex('rock'), snow:makeGroundTex('snow') };
  // Abdeckung: welche Kacheln schon fein gezeichnet werden
  G.covData = new Uint8Array(G.tnx*G.tnz);
  G.covTex = new T.DataTexture(G.covData, G.tnx, G.tnz, T.RedFormat, T.UnsignedByteType);
  G.covTex.magFilter = G.covTex.minFilter = T.NearestFilter; G.covTex.needsUpdate = true;
  // grobe Welt in Blöcken (nur sichtbare Blöcke werden gezeichnet)
  const cmat = terrainMat(true), B = 48; G.coarse = [];
  const W = G.hnx, Hh = G.hnz, NA = new Float32Array(W*Hh*3);
  for(let j=0;j<Hh;j++) for(let i=0;i<W;i++){ const hl=G.hm[j*W+Math.max(0,i-1)], hr=G.hm[j*W+Math.min(W-1,i+1)], hd=G.hm[Math.max(0,j-1)*W+i], hu=G.hm[Math.min(Hh-1,j+1)*W+i];
    let nx=hl-hr, ny=2*G.hs, nz=hd-hu; const L=Math.hypot(nx,ny,nz); const k=(j*W+i)*3; NA[k]=nx/L; NA[k+1]=ny/L; NA[k+2]=nz/L; }
  for(let bj=0;bj<Hh-1;bj+=B) for(let bi=0;bi<W-1;bi+=B){
    const i1=Math.min(W-1,bi+B), j1=Math.min(Hh-1,bj+B), w=i1-bi+1, hgt=j1-bj+1, n=w*hgt;
    const P=new Float32Array(n*3), N=new Float32Array(n*3), A={wA:new Float32Array(n*4), wB:new Float32Array(n), tint:new Float32Array(n*3)}, I=[];
    for(let j=0;j<hgt;j++) for(let i=0;i<w;i++){ const gi=bi+i, gj=bj+j, k=j*w+i, x=gi*G.hs-NX/2, z=gj*G.hs-NZ/2, h=G.hm[gj*W+gi];
      P[k*3]=x; P[k*3+1]=h; P[k*3+2]=z; const s=(gj*W+gi)*3; N[k*3]=NA[s]; N[k*3+1]=NA[s+1]; N[k*3+2]=NA[s+2]; groundW(x,z,h,A,k); }
    for(let j=0;j<hgt-1;j++) for(let i=0;i<w-1;i++){ const a=j*w+i, b=a+1, c=a+w, d=c+1; I.push(a,c,b, b,c,d); }
    const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(P,3)); geo.setAttribute('normal',new T.BufferAttribute(N,3));
    geo.setAttribute('aW',new T.BufferAttribute(A.wA,4)); geo.setAttribute('aS',new T.BufferAttribute(A.wB,1)); geo.setAttribute('color',new T.BufferAttribute(A.tint,3));
    geo.setIndex(I); geo.computeBoundingSphere();
    const m=new T.Mesh(geo,cmat); m.receiveShadow=true; G.scene.add(m);
    G.coarse.push({m, cx:(bi+w/2)*G.hs-NX/2, cz:(bj+hgt/2)*G.hs-NZ/2, r:Math.hypot(w,hgt)*G.hs*.5});
  }
  G.terrain = G.coarse[0].m;
  G.tileMat = terrainMat(false);
  const skirt = new T.Mesh(new T.PlaneGeometry(NX*6,NZ*6), new T.MeshLambertMaterial({color:0x0e3558}));
  skirt.rotation.x = -Math.PI/2; skirt.position.y = WATER_Y-2.5; G.scene.add(skirt);
}
// feine Kachel als Mesh (mit Schürze nach unten, damit an den Rändern keine Ritzen entstehen)
function tileMesh(t){
  const n=TN+1, A=n+2, cnt=n*n+4*n;
  const P=new Float32Array(cnt*3), N=new Float32Array(cnt*3), O={wA:new Float32Array(cnt*4), wB:new Float32Array(cnt), tint:new Float32Array(cnt*3)};
  for(let j=0;j<n;j++) for(let i=0;i<n;i++){
    const k=j*n+i, x=t.x0+i*HSF, z=t.z0+j*HSF, h=t.h[k];
    P[k*3]=x; P[k*3+1]=h; P[k*3+2]=z;
    const hl=t.ha[(j+1)*A+i], hr=t.ha[(j+1)*A+i+2], hd=t.ha[j*A+i+1], hu=t.ha[(j+2)*A+i+1];
    let nx=hl-hr, ny=2*HSF, nz=hd-hu; const L=Math.hypot(nx,ny,nz); N[k*3]=nx/L; N[k*3+1]=ny/L; N[k*3+2]=nz/L;
    groundW(x,z,h,O,k);
  }
  const edges=[[],[],[],[]]; for(let i=0;i<n;i++){ edges[0].push(i); edges[1].push((n-1)*n+i); edges[2].push(i*n); edges[3].push(i*n+n-1); }
  let v=n*n; const idx=[];
  for(let j=0;j<n-1;j++) for(let i=0;i<n-1;i++){ const a=j*n+i, b=a+1, c=a+n, d=c+1; idx.push(a,c,b, b,c,d); }
  edges.forEach((E,ei)=>{
    const s0=v;
    for(const k of E){ P[v*3]=P[k*3]; P[v*3+1]=P[k*3+1]-3; P[v*3+2]=P[k*3+2]; for(let q=0;q<3;q++){ N[v*3+q]=N[k*3+q]; O.tint[v*3+q]=O.tint[k*3+q]; } for(let q=0;q<4;q++) O.wA[v*4+q]=O.wA[k*4+q]; O.wB[v]=O.wB[k]; v++; }
    for(let q=0;q<n-1;q++){ const a=E[q], b=E[q+1], c=s0+q, d=s0+q+1; idx.push(a,b,c, b,d,c, a,c,b, b,c,d); }
  });
  const geo=new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(P,3)); geo.setAttribute('normal', new T.BufferAttribute(N,3));
  geo.setAttribute('aW', new T.BufferAttribute(O.wA,4)); geo.setAttribute('aS', new T.BufferAttribute(O.wB,1)); geo.setAttribute('color', new T.BufferAttribute(O.tint,3));
  geo.setIndex(idx); geo.computeBoundingSphere();
  const m=new T.Mesh(geo, G.tileMat); m.receiveShadow=true;
  return m;
}
function showTile(t){
  if(t.mesh) return; t.mesh=tileMesh(t); G.scene.add(t.mesh); G.tileMeshes.push(t);
  G.covData[t.id]=255; G.covTex.needsUpdate=true;
}
function hideTile(t){
  if(!t.mesh) return; G.scene.remove(t.mesh); t.mesh.geometry.dispose(); t.mesh=null;
  G.covData[t.id]=0; G.covTex.needsUpdate=true;
}
// Alles, was ganz im Nebel liegt, wird nicht gezeichnet (spart viel Leistung, sieht gleich aus)
function cullFar(){
  wallSweep();
  const s=G.camS, R=G.scene.fog.far+8, R2=R*R, cx=s.x, cz=s.z;
  const vis=(x,z,r)=>{ const dx=x-cx, dz=z-cz, rr=R+(r||0); return dx*dx+dz*dz < rr*rr; };
  batchesUpdate();
  if(G.coarse) for(const c of G.coarse) c.m.visible = vis(c.cx,c.cz,c.r);
  for(const t of G.tileMeshes) if(t.mesh){ const v=vis(t.x0+TILE/2, t.z0+TILE/2, TILE*.75); if(t.mesh.visible!==v){ t.mesh.visible=v; G.covData[t.id]=v?255:0; G.covTex.needsUpdate=true; } }
  const R7=R*.7; for(const r of G.res) if(r.alive && r.mesh && !r.mesh.inst){ const dx=r.x-cx, dz=r.z-cz; r.mesh.visible = !G.farView && dx*dx+dz*dz < R7*R7; }
  for(const d of G.deer) if(d.alive && d.mesh) d.mesh.visible = vis(d.x,d.z,2);
  const RU=R*(G.gfx===0?.55:.75), RU2=RU*RU;   // V4.11: Leute nur in der Nähe zeichnen – weiter weg sind sie auf dem Handy winzig
  for(const u of G.units){ if(u.dead || !u.mesh) continue; const dx=u.x-cx, dz=u.z-cz, v=!G.farView && dx*dx+dz*dz<RU2; u.mesh.visible=v;
    if(!v && u.mesh.parent===G.scene){ G.scene.remove(u.mesh); u.cullOut=true; } else if(v && u.cullOut && !u.mesh.parent){ G.scene.add(u.mesh); u.cullOut=false; } }
  for(const d of G.deer) if(d.alive && d.mesh){ const v=d.mesh.visible; if(!v && d.mesh.parent===G.scene){ G.scene.remove(d.mesh); d.cullOut=true; } else if(v && d.cullOut && !d.mesh.parent){ G.scene.add(d.mesh); d.cullOut=false; } }
  const R5=R*.5; for(const b of G.builds){ if(b.dead || !b.mesh) continue; let v; if(b.rb!=null || b.wRef) v=false; else if(b.kind==='torch'){ const dx=b.x-cx, dz=b.z-cz; v = !G.farView && dx*dx+dz*dz<R5*R5; } else v = vis(b.x,b.z,b.size+4);   // V4.07: Fackeln nur in der Nähe
    b.mesh.visible=v; if(v && !b.mesh.parent) G.scene.add(b.mesh); else if(!v && b.mesh.parent===G.scene) G.scene.remove(b.mesh); }   // V4.07: Unsichtbares ganz aus der Szene nehmen – sonst rechnet three.js jedes Bild trotzdem alle Teile durch
  if(G.rbC) for(const c of G.rbC.values()) if(c.meshes){ const v=vis(c.cx,c.cz,RB_CS*.75); for(const m of c.meshes) m.visible=v; }
}
function updateTiles(force){
  const s=G.camS, R=clamp(s.dist*2.4+70, 110, 300)*(G.gfx===0?.7:1);
  const ci=(s.x+G.NX/2)/TILE, cj=(s.z+G.NZ/2)/TILE, r=Math.ceil(R/TILE);
  const want=[];
  for(let dj=-r;dj<=r;dj++) for(let di=-r;di<=r;di++){
    const i=Math.floor(ci)+di, j=Math.floor(cj)+dj; if(i<0||j<0||i>=G.tnx||j>=G.tnz) continue;
    const d=Math.hypot(i+.5-ci, j+.5-cj)*TILE; if(d>R+TILE*.7) continue;
    const t=G.tiles[j*G.tnx+i]; if(t && t.mesh) continue;
    want.push([d,i,j]);
  }
  want.sort((a,b)=>a[0]-b[0]);
  const budget = force ? 1e9 : 3, t0=performance.now();
  for(let k=0;k<want.length && k<budget;k++){ const t=ensureTile(want[k][1],want[k][2]); if(t) showTile(t); if(!force && performance.now()-t0>5) break; }
  // weit entfernte Kacheln wieder freigeben (die Höhen bleiben gespeichert)
  if(G.tileMeshes.length>260){
    G.tileMeshes.sort((a,b)=>Math.hypot(b.ti+.5-ci,b.tj+.5-cj)-Math.hypot(a.ti+.5-ci,a.tj+.5-cj));
    while(G.tileMeshes.length>200){ const t=G.tileMeshes.shift(); if(Math.hypot(t.ti+.5-ci,t.tj+.5-cj)*TILE < R+TILE){ G.tileMeshes.push(t); break; } hideTile(t); }
  }
}
function waterNormalTex(){
  const S=512, h=fbmTileHD(S, 313), h2=tileNoise(S,24,517), cv=document.createElement('canvas'); cv.width=cv.height=S;
  const x=cv.getContext('2d'), img=x.createImageData(S,S);
  const H=(i,j)=>{ i=(i+S)%S; j=(j+S)%S; return h[j*S+i]*1.0 + h2[j*S+i]*.35; };
  for(let j=0;j<S;j++) for(let i=0;i<S;i++){ const dx=(H(i+1,j)-H(i-1,j))*6, dz=(H(i,j+1)-H(i,j-1))*6, L=Math.hypot(dx,1,dz), o=(j*S+i)*4;
    img.data[o]=(-dx/L*.5+.5)*255; img.data[o+1]=(-dz/L*.5+.5)*255; img.data[o+2]=(1/L*.5+.5)*255; img.data[o+3]=255; }
  x.putImageData(img,0,0);
  const t=new T.CanvasTexture(cv); t.wrapS=t.wrapT=T.RepeatWrapping; t.colorSpace=T.NoColorSpace; t.anisotropy=8;
  return t;
}
function waterDepthTex(){
  const W=G.hnx, H=G.hnz, d=new Uint8Array(W*H*4);
  for(let i=0;i<W*H;i++){ const dep=clamp((WATER_Y-G.hm[i])/6,0,1); d[i*4]=dep*255; d[i*4+3]=255; }
  const t=new T.DataTexture(d, W, H, T.RGBAFormat, T.UnsignedByteType);
  t.magFilter=t.minFilter=T.LinearFilter; t.needsUpdate=true; return t;
}
function buildWater(){
  const NX=G.NX, NZ=G.NZ;
  const geo = new T.PlaneGeometry(NX*1.4, NZ*1.6, 96, 48);
  geo.rotateX(-Math.PI/2);
  const U = T.UniformsUtils.merge([T.UniformsLib.fog, {
    uTime:{value:0}, tN:{value:null}, tD:{value:null}, uWorld:{value:new T.Vector2(NX,NZ)},
    uSun:{value:new T.Vector3(30,55,18).normalize()},
    cShallow:{value:new T.Color(0x35c6c0)}, cDeep:{value:new T.Color(0x0b3f74)}, cSkyH:{value:new T.Color(0xcfeaff)}, cSkyZ:{value:new T.Color(0x5aa6e6)}, cSun:{value:new T.Color(0xfff1d6)} }]);
  U.tN.value = waterNormalTex(); U.tD.value = waterDepthTex();
  const mt = new T.ShaderMaterial({ uniforms:U, transparent:true, fog:true, depthWrite:false, defines: G.gfx===0 ? {LOWQ:1} : {},
    vertexShader:`
      varying vec3 vW;
      #include <fog_pars_vertex>
      void main(){
        vec4 wp = modelMatrix * vec4(position,1.0); vW = wp.xyz;
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`
      uniform float uTime; uniform sampler2D tN, tD; uniform vec2 uWorld; uniform vec3 uSun;
      uniform vec3 cShallow, cDeep, cSkyH, cSkyZ, cSun;
      varying vec3 vW;
      #include <fog_pars_fragment>
      vec3 nmap(vec2 uv){ return texture2D(tN, uv).xyz*2.0-1.0; }
      void main(){
        vec2 p = vW.xz;
        float depth = texture2D(tD, (p + uWorld*.5)/uWorld).r * 6.0;
        // Wellen: zwei Normalen-Ebenen, die gegeneinander ziehen, dazu große Dünung
        vec3 n1 = nmap(p*.045 + vec2(uTime*.045, uTime*.028));
        #ifdef LOWQ
        vec3 n2 = vec3(0.0), n3 = vec3(0.0);
        #else
        vec3 n2 = nmap(p*.11 + vec2(-uTime*.06, uTime*.07));
        vec3 n3 = nmap(p*.012 + vec2(uTime*.012, -uTime*.016));
        #endif
        // laufende Wellenzüge (sichtbare Bewegung): drei Richtungen, Steigung als Normale
        vec2 d1=vec2(.83,.55), d2=vec2(-.42,.91), d3=vec2(.2,-.98);
        float k1=.55, k2=.9, k3=.33;
        vec2 sw = d1*cos(dot(p,d1)*k1 - uTime*1.6)*.32 + d2*cos(dot(p,d2)*k2 - uTime*2.1)*.2 + d3*cos(dot(p,d3)*k3 - uTime*1.2)*.26;
        float calm = .35 + .65*smoothstep(.1, 1.2, depth);   // am Ufer flacher
        vec3 N = normalize(vec3((n1.x+n2.x*.7+n3.x*1.2)*.55 + sw.x*calm, 1.0, (n1.y+n2.y*.7+n3.y*1.2)*.55 + sw.y*calm));
        vec3 V = normalize(cameraPosition - vW);
        float fres = .03 + .97*pow(1.0-max(dot(N,V),0.0), 5.0);
        vec3 Rf = reflect(-V, N);
        vec3 sky = mix(cSkyH, cSkyZ, clamp(Rf.y*1.6,0.0,1.0));
        float dk = smoothstep(.15, 1.35, depth);
        // Tropen (z. B. Malediven, Karibik): helles türkises Wasser, zum Rand der Tropen hin fließender Übergang
        float lat = 90.0 - (p.y + uWorld.y*.5)/uWorld.y*180.0;
        float trop = 1.0 - smoothstep(20.0, 30.0, abs(lat));
        vec3 shallowC = mix(cShallow, vec3(.42,.93,.9), trop);
        vec3 deepC = mix(cDeep, vec3(.05,.48,.72), trop*.85);
        dk = mix(dk, smoothstep(.4, 2.2, depth), trop);       // in den Tropen bleibt es länger hell
        vec3 body = mix(shallowC, deepC, dk);
        float sss = max(dot(N, uSun),0.0);
        vec3 col = body*(.55+.45*sss);
        col = mix(col, sky, clamp(fres*1.15,0.0,.85));
        float spec = pow(max(dot(Rf, uSun),0.0), 220.0)*3.0 + pow(max(dot(Rf, uSun),0.0), 28.0)*.18;
        col += cSun*spec;
        // Schaum auf flachem Wasser
        float fn = texture2D(tN, p*.07 + vec2(uTime*.02,0.0)).z;
        float foam = (1.0-smoothstep(.03, .3, depth)) * smoothstep(.62, .9, fn + .25*sin(uTime*1.5 + p.x*.3 + p.y*.2));
        // Brandung: Schaumstreifen laufen aufs Ufer zu und verlaufen
        float surf = sin(depth*16.0 + uTime*2.0 + fn*3.0);
        foam = max(foam, (1.0-smoothstep(.04, .3, depth)) * smoothstep(.8, .98, surf) * fn);
        col = mix(col, vec3(1.0), foam*.4);
        // klares Wasser: am Rand sieht man den Boden, in den Tropen besonders weit hinaus
        float a = mix(mix(.4, .12, trop), .95, smoothstep(.0, mix(1.2, 3.0, trop), depth));
        a = max(a, fres*mix(.9, .6, trop));
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  });
  G.waterU = U.uTime; G.waterUni = U;
  const w = new T.Mesh(geo, mt);
  w.position.y = WATER_Y; w.renderOrder = 2; G.scene.add(w); G.water = w;
}

/* ---------- Materialien & Modelle ---------- */
const MAT = {};
function mat(hex, extra){ const k=hex+(extra?JSON.stringify(extra):''); return MAT[k] || (MAT[k]=new T.MeshLambertMaterial(Object.assign({color:hex, flatShading:true}, extra||{}))); }
function mesh(geo, m, x,y,z){ const o=new T.Mesh(geo,m); o.position.set(x||0,y||0,z||0); o.castShadow=true; o.receiveShadow=true; return o; }
const GEO = {};
function geos(){
  if(GEO.ok) return; GEO.ok=1;
  GEO.trunk = new T.CylinderGeometry(.13,.2,1.2,6);
  GEO.cone = new T.ConeGeometry(.9,1.6,7);
  GEO.cone2 = new T.ConeGeometry(.68,1.3,7);
  GEO.ball = new T.IcosahedronGeometry(.85,0);
  GEO.bush = new T.IcosahedronGeometry(.62,0);
  GEO.berry = new T.SphereGeometry(.1,6,4);
  GEO.rock = new T.DodecahedronGeometry(.8,0);
  GEO.nug = new T.OctahedronGeometry(.16,0);
  GEO.box = new T.BoxGeometry(1,1,1);
  GEO.ring = new T.RingGeometry(.5,.56,32); GEO.ring.rotateX(-Math.PI/2);
  GEO.head = new T.IcosahedronGeometry(.19,1);
  GEO.limb = new T.CylinderGeometry(.065,.06,.42,5); GEO.limb.translate(0,-.21,0);
  GEO.body = new T.CylinderGeometry(.17,.23,.52,7);
  GEO.flame = new T.ConeGeometry(.22,.6,5);
}

function makeTree(R){
  geos();
  const g = new T.Group();
  const kind = R();
  g.add(mesh(GEO.trunk, mat(0x7a4d28), 0,.6,0));
  if(kind<.6){
    const c = [0x2f7a3a,0x3a8a3c,0x2a6b34][(R()*3)|0];
    g.add(mesh(GEO.cone, mat(c), 0,1.6,0));
    g.add(mesh(GEO.cone2, mat(c), 0,2.35,0));
  } else {
    const c = [0x5a9c3a,0x6aa842,0x4c8a30][(R()*3)|0];
    const b = mesh(GEO.ball, mat(c), 0,1.75,0); b.scale.set(1,1.1,1); g.add(b);
  }
  const s = .85+R()*.5; g.scale.set(s,s,s); g.rotation.y = R()*6.28;
  return g;
}
// Viele kleine Teile (Beeren, Goldnuggets) zu EINER Geometrie verschmelzen = 1 Zeichenaufruf statt 15
function mergeParts(parts){ const P=[], N=[];
  for(const [geo,m] of parts){ const g=geo.index?geo.toNonIndexed():geo.clone(); g.applyMatrix4(m); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); g.dispose(); }
  const out=new T.BufferGeometry(); out.setAttribute('position',new T.Float32BufferAttribute(P,3)); out.setAttribute('normal',new T.Float32BufferAttribute(N,3)); out.computeBoundingSphere(); return out; }
const PART_CACHE={};
function partsVariant(key, n, make){ const a=PART_CACHE[key]||(PART_CACHE[key]=[]); if(a.length<n){ a.push(make(a.length)); } return a[(Math.random()*n)|0] || a[0]; }
function makeBush(R){
  const F=flora(), g=new T.Group();
  const m=new T.Mesh(F.geo.bush[(R()*2)|0], F.mat); m.castShadow=true; m.receiveShadow=true; m.customDepthMaterial=F.depth;
  const sc=.62+R()*.16; m.scale.set(sc,sc*(.9+R()*.2),sc); g.add(m);
  const bg = partsVariant('berries', 6, ()=>{ const parts=[]; for(let c=0;c<9;c++){ const a=Math.random()*6.28, y=(.4+Math.random()*.6)*.7, r=(.5+Math.random()*.25)*.7; for(let i=0;i<3+(Math.random()*3|0);i++){ const s=.75+Math.random()*.5; parts.push([F.berryGeo, new T.Matrix4().compose(new T.Vector3(Math.cos(a)*r+(Math.random()-.5)*.09, y+(Math.random()-.5)*.08, Math.sin(a)*r+(Math.random()-.5)*.09), new T.Quaternion(), new T.Vector3(s,s,s))]); } } return mergeParts(parts); });
  g.add(new T.Mesh(bg, F.berryMat));
  g.rotation.y = R()*6.28; return g;
}
// Golderz: heller als normaler Stein, mit glänzenden Goldadern, die im Licht funkeln (läuft im Shader, kostet kaum Leistung)
function goldOreMat(base){
  const x=base.clone(); x.color.setRGB(1.38,1.24,.92); x.emissive=new T.Color(0x140c00);
  x.onBeforeCompile=sh=>{
    sh.uniforms.uTime=TERRAIN_T;
    sh.vertexShader='varying vec3 vOP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vOP = position;');
    sh.fragmentShader='uniform float uTime;\nvarying vec3 vOP;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      { vec3 q=vOP*3.1;
        float n=sin(q.x*1.7+sin(q.y*2.3)*1.6)+sin(q.z*1.9+sin(q.x*1.3)*1.4)+sin(q.y*2.1+q.z*.7);
        float vein=1.0-smoothstep(.0,.22,abs(n));                          // schmale Adern
        float spark=pow(max(0.0,sin(dot(floor(q*6.0),vec3(12.9,78.2,37.7))*43.7+uTime*2.2)),40.0);   // Funkeln
        vec3 gold=vec3(1.0,.74,.18);
        diffuseColor.rgb=mix(diffuseColor.rgb, gold*1.05, vein*.85);
        totalEmissiveRadiance += gold*(vein*.32 + spark*vein*1.6 + spark*.25); }`);
  };
  x.customProgramCacheKey=()=>'goldore'; return x;
}
function ironOreMat(base){   // V1.2: Eisenerz – derselbe Felsen mit silbernen Streifen
  const x=base.clone(); x.color.setRGB(.92,.9,.88);
  x.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 vOP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vOP = position;');
    sh.fragmentShader='varying vec3 vOP;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      { vec3 q=vOP*3.1;
        float n=sin(q.x*1.7+sin(q.y*2.3)*1.6)+sin(q.z*1.9+sin(q.x*1.3)*1.4)+sin(q.y*2.1+q.z*.7);
        float vein=1.0-smoothstep(.0,.2,abs(n));
        vec3 silv=vec3(.86,.89,.94);
        diffuseColor.rgb=mix(diffuseColor.rgb, silv, vein*.9);
        totalEmissiveRadiance += silv*vein*.12; }`);
  };
  x.customProgramCacheKey=()=>'ironore'; return x;
}
function makeRock(R, kind){
  geos();
  const g = new T.Group();
  const gold = kind==='gold';
  if(kind==='stone' && MODELS.rock){
    const big = MODELS.mono && R()<.25;
    const m = modelMesh(big?'mono':'rock', big?1.1:1.5+R()*.4); if(big) m.scale.multiplyScalar(1.4); g.add(m);
    g.rotation.y = R()*6.28; return g;
  }
  if((kind==='gold'||kind==='metal') && MODELS.ore){
    const m = modelMesh('ore', 1.5+R()*.3);
    if(gold){ m.material = MODELS.ore.goldMat || (MODELS.ore.goldMat = goldOreMat(MODELS.ore.mat)); }
    else if(kind==='metal'){ m.material = MODELS.ore.ironMat || (MODELS.ore.ironMat = ironOreMat(MODELS.ore.mat)); }
    g.add(m);
    // keine gelben Kugeln mehr auf dem Golderz (V1.55)
    g.rotation.y = R()*6.28; return g;
  }
  const r = mesh(GEO.rock, mat(gold?0x8a7a55:kind==='metal'?0x7a5a4a:0x9aa1a8), 0,.35,0); r.scale.set(1.1,.7,1); r.rotation.set(R(),R(),R()); g.add(r);
  const r2 = mesh(GEO.rock, mat(gold?0x7d6d48:0x868d94), .45,.2,.3); r2.scale.set(.55,.45,.55); g.add(r2);
  g.rotation.y = R()*6.28; return g;
}
function makeOil(R){
  geos();
  const g = new T.Group();
  const pool = new T.Mesh(new T.CircleGeometry(.75,20), new T.MeshPhongMaterial({color:0x07070a, specular:0x6a6a80, shininess:90}));
  pool.rotation.x=-Math.PI/2; pool.position.y=.05; pool.scale.set(1,.7,1); g.add(pool);
  const rim = new T.Mesh(new T.RingGeometry(.72,.95,20), new T.MeshLambertMaterial({color:0x2a2016}));
  rim.rotation.x=-Math.PI/2; rim.position.y=.04; rim.scale.set(1,.72,1); g.add(rim);
  g.rotation.y = R()*6.28;
  return g;
}
function makeDeer(kind){
  if(kind==='rabbit' && MODELS.rabbit){ const g=makeAnimal('rabbit',.32); if(g){ g.quad.hop=true; g.userData.deadY=.06; return g; } }
  if(kind==='horse' && MODELS.horse){ const g=makeAnimal('horse',1.62); if(g){ g.userData.deadY=.2; return g; } }
  // Neue Tiere mit automatischem Skelett: Beine und Hals (Vierbeiner), Krokodil schlängelt sich (Wirbelkette)
  const AN={ox:1.6, aurochs:1.65, sheep:1.0, wolf:.88, lion:1.18, lioness:1.0, cheetah:.95, turtle:.38, elephant:3.1, dog1:.7, dog2:.72, dog3:.68, cat:.32};
  if(kind==='lion' && MODELS.lion2 && G.rand()<.5) kind='lion2';
  if(AN[kind] || kind==='lion2'){ const k=kind, h=AN[kind]||1.2; const g=MODELS[k] && makeAnimal(k,h); if(g) g.userData.deadY=h*.14; if(g) return g; }
  if(kind==='croc' && MODELS.croc){ const g=makeSwimmer('croc', 3.0, false); if(g){ g.userData.croc=true; g.userData.deadY=.05; return g; } }
  if(MODELS.antelope){ const g=makeAnimal('antelope',1.4); if(g){ g.userData.deadY=.14; return g; } }
  geos();
  const g = new T.Group(), c = mat(0xa0643a), d = mat(0x6a3e1e);
  const body = mesh(GEO.box, c, 0,.62,0); body.scale.set(.32,.3,.78); g.add(body);
  const neck = mesh(GEO.box, c, 0,.85,.36); neck.scale.set(.16,.36,.16); neck.rotation.x=-.5; g.add(neck);
  const head = mesh(GEO.box, c, 0,1.02,.5); head.scale.set(.16,.15,.3); g.add(head);
  const ant1 = mesh(GEO.box, d, -.08,1.2,.45); ant1.scale.set(.03,.22,.03); ant1.rotation.z=.4; g.add(ant1);
  const ant2 = mesh(GEO.box, d, .08,1.2,.45); ant2.scale.set(.03,.22,.03); ant2.rotation.z=-.4; g.add(ant2);
  g.legs = [];
  for(const [x,z] of [[-.11,.28],[.11,.28],[-.11,-.28],[.11,-.28]]){
    const l = mesh(GEO.limb, d, x,.5,z); l.scale.set(.8,1.15,.8); g.add(l); g.legs.push(l);
  }
  g.scale.setScalar(1.3); // Rothirsch: Schulterhöhe etwa wie die Brust eines Menschen
  return g;
}
function makeWorker(color){
  geos();
  const sx = G && G.nextSex; if(G) G.nextSex=null;
  const an=(G&&G.era|0)>=1 && MODELS.antm && MODELS.antf, fem = sx==='f' ? true : sx==='m' ? false : Math.random()<.5;   // V4.31: ab der Antike Antike-Bauern
  const key = an ? (()=>{ const l=(fem?['antf','antf2','antf3','antf4']:['antm','antm2']).filter(k=>MODELS[k]); return l[(Math.random()*l.length)|0]; })() : (fem ? 'cavef' : 'cavem');
  if(MODELS[key]){ const g = makeRigged(key, (an?1.38:1.45)*HUMAN, color); if(g){ g.rig.hips.userData.y0 = g.rig.hips.position.y; g.userData.key=key; return g; } }
  const g = new T.Group();
  const skin = mat(0xe0b088), fur = mat(0x7d4f2a), hair = mat(0x3a2414), team = mat(color);
  const body = mesh(GEO.body, fur, 0,.72,0); g.add(body);
  const sash = mesh(GEO.box, team, 0,.8,0); sash.scale.set(.48,.09,.4); sash.rotation.z=.5; g.add(sash);
  const head = mesh(GEO.head, skin, 0,1.15,0); g.add(head);
  const hr = mesh(GEO.head, hair, 0,1.22,-.03); hr.scale.set(1.08,.75,1.08); g.add(hr);
  g.legs = [], g.arms = [];
  for(const x of [-.09,.09]){ const l=mesh(GEO.limb, skin, x,.47,0); g.add(l); g.legs.push(l); }
  for(const x of [-.25,.25]){ const a=mesh(GEO.limb, skin, x,.94,0); a.scale.set(.85,1,.85); g.add(a); g.arms.push(a); }
  const club = mesh(GEO.box, mat(0x6a4020), .26,.62,.12); club.scale.set(.07,.42,.07); club.rotation.x=.6; g.add(club); g.club=club;
  const load = mesh(GEO.box, mat(0x9a6232), 0,1.0,-.24); load.scale.set(.34,.22,.22); load.visible=false; g.add(load); g.load=load;
  g.scale.setScalar(1.4);
  return g;
}
const LOADCOL = {food:0xd8283a, wood:0x9a6232, stone:0x9aa3ad, gold:0xffd24a};

/* ============================================================
   AUTOMATISCHES SKELETT (Auto-Rig) für Meshy-Figuren ohne Knochen
   ============================================================ */
const RIGS = {};
function buildRig(key){
  const m = MODELS[key]; if(!m) return null;
  let geo = m.geo, pos = geo.attributes.position, n = pos.count;
  // V1.0: Waffe/Stab verschiebt die Bounding-Box – Figur nach ihrem Rumpf mittig setzen, damit Kopf und Knochen passen
  { const bb=geo.boundingBox, H=bb.max.y-bb.min.y, xs=[], zs=[];
    for(let i=0;i<n;i++){ const y=pos.getY(i)-bb.min.y; if(y>.55*H && y<.8*H && Math.abs(pos.getX(i))<.15*H){ xs.push(pos.getX(i)); zs.push(pos.getZ(i)); } }
    if(xs.length>20){ xs.sort((a,b)=>a-b); zs.sort((a,b)=>a-b); const cx=xs[xs.length>>1], cz=(zs[0]+zs[zs.length-1])/2;
      if(Math.hypot(cx,cz)>.01*H){ geo=geo.clone(); geo.translate(-cx,0,-cz); geo.computeBoundingBox(); geo.computeBoundingSphere(); pos=geo.attributes.position; } } }
  const bb = geo.boundingBox, H = bb.max.y-bb.min.y;
  const V = (x,y,z)=>new T.Vector3(x,y,z);
  // Hände finden: äußerste Punkte links/rechts
  const hand = [0,0].map(()=>V(0,0,0)), cnt=[0,0];
  let maxX=0; for(let i=0;i<n;i++) maxX=Math.max(maxX,Math.abs(pos.getX(i)));
  for(let i=0;i<n;i++){ const x=pos.getX(i); if(Math.abs(x)>maxX*.9){ const k=x<0?0:1; hand[k].add(V(x,pos.getY(i),pos.getZ(i))); cnt[k]++; } }
  hand.forEach((h,k)=>h.multiplyScalar(1/Math.max(1,cnt[k])));
  // V1.02: Figuren mit hängenden Armen (A-Pose): Hände seitlich auf Hüfthöhe suchen statt ganz außen
  const bb0=geo.boundingBox; if(hand.some(h=>(h.y-bb0.min.y)<.66*(bb0.max.y-bb0.min.y))){ const Hh=bb0.max.y-bb0.min.y;
    for(const k of [0,1]){ const sd=k?1:-1, ys=[], pts=[];
      for(let i=0;i<n;i++){ const x=pos.getX(i), y=pos.getY(i)-bb0.min.y; if(sd*x>.11*Hh && sd*x<.24*Hh && y>.30*Hh && y<.62*Hh){ pts.push(i); ys.push(y); } }
      if(pts.length<20) continue; ys.sort((a,b)=>a-b); const yh=ys[Math.floor(ys.length*.12)];
      const sel=pts.filter(i=>pos.getY(i)-bb0.min.y<yh+.06*Hh); const h=V(0,0,0); for(const i of sel) h.add(V(pos.getX(i),pos.getY(i),pos.getZ(i))); hand[k]=h.multiplyScalar(1/sel.length); } }
  // Körperpunkte (Anteile der Höhe)
  const J = {
    hips:V(0,.52*H,0), spine:V(0,.64*H,0), chest:V(0,.76*H,0), neck:V(0,.85*H,0), head:V(0,.9*H,0), top:V(0,H,0),
    shL:V(-.13*H,.81*H,0), shR:V(.13*H,.81*H,0),
    hipL:V(-.06*H,.5*H,0), hipR:V(.06*H,.5*H,0), kneeL:V(-.065*H,.27*H,.01*H), kneeR:V(.065*H,.27*H,.01*H),
    ankL:V(-.07*H,.045*H,0), ankR:V(.07*H,.045*H,0), toeL:V(-.07*H,.01*H,.09*H), toeR:V(.07*H,.01*H,.09*H),
    handL:hand[0], handR:hand[1]
  };
  J.elL = J.shL.clone().lerp(J.handL,.5).add(V(0,0,-.02*H)); J.elR = J.shR.clone().lerp(J.handR,.5).add(V(0,0,-.02*H));
  J.tipL = J.handL.clone().add(J.handL.clone().sub(J.elL).multiplyScalar(.35)); J.tipR = J.handR.clone().add(J.handR.clone().sub(J.elR).multiplyScalar(.35));
  // Knochen: [Name, Elternteil, Gelenk]
  const BONES = [['hips',-1,'hips'],['spine',0,'spine'],['chest',1,'chest'],['neck',2,'neck'],['head',3,'head'],
    ['shL',2,'shL'],['elL',5,'elL'],['handL',6,'handL'],['shR',2,'shR'],['elR',8,'elR'],['handR',9,'handR'],
    ['hipL',0,'hipL'],['kneeL',11,'kneeL'],['ankL',12,'ankL'],['hipR',0,'hipR'],['kneeR',14,'kneeR'],['ankR',15,'ankR']];
  // Segmente (Bereich, der einem Knochen folgt) mit Seite: 0 Mitte, -1 links, 1 rechts, Art
  const SEG = [[0,'hips','spine',0,'t'],[1,'spine','chest',0,'t'],[2,'chest','neck',0,'t'],[3,'neck','head',0,'t'],[4,'head','top',0,'t'],
    [5,'shL','elL',-1,'a'],[6,'elL','handL',-1,'a'],[7,'handL','tipL',-1,'a'],[8,'shR','elR',1,'a'],[9,'elR','handR',1,'a'],[10,'handR','tipR',1,'a'],
    [11,'hipL','kneeL',-1,'l'],[12,'kneeL','ankL',-1,'l'],[13,'ankL','toeL',-1,'l'],[14,'hipR','kneeR',1,'l'],[15,'kneeR','ankR',1,'l'],[16,'ankR','toeR',1,'l']];
  const skinI = new Uint16Array(n*4), skinW = new Float32Array(n*4);
  const p=V(0,0,0), ab=V(0,0,0), ap=V(0,0,0), q=V(0,0,0);
  const armX = Math.abs(J.shL.x)*.95;
  for(let i=0;i<n;i++){
    p.set(pos.getX(i),pos.getY(i),pos.getZ(i));
    const ds=[];
    for(const [bi,a,b,side,kind] of SEG){
      const A=J[a], B=J[b]; ab.subVectors(B,A); ap.subVectors(p,A);
      const t=clamp(ap.dot(ab)/ab.lengthSq(),0,1); q.copy(A).addScaledVector(ab,t);
      let d=p.distanceTo(q);
      if(kind==='a' && side*p.x < armX) d+=H;                       // Arme nur außen
      if(kind==='a' && d>.065*H) d+=H*.35;                           // V1.0: weit weg vom Arm (Fellumhang, Rock) folgt nicht dem Arm
      if(kind==='a' && (bi===7||bi===10) && p.y < J.handL.y-.035*H) d+=H*.4;   // V1.0: unter der Hand (Rock, Waffe am Gürtel) nicht mit der Hand schwingen
      if(kind==='l' && (p.y>.56*H || side*p.x < -.02*H)) d+=H;       // Beine nur unten und auf ihrer Seite
      if(kind==='l' && p.y>.30*H && (Math.abs(Math.abs(p.x)-.06*H)>.055*H || Math.abs(p.z)>.075*H)) d+=H*.35;   // V1.0: Fellrock/Kleidung um die Hüfte folgt der Hüfte, nicht dem Bein (sonst „Scheibe“ beim Laufen)
      if(kind==='t' && p.y<.30*H) d+=H*.5;                           // Rumpf nicht in den Unterschenkeln
      if(kind==='t' && Math.abs(p.x)>armX*1.25 && p.y<.84*H) d+=H*.5; // Rumpf nicht in den Armen
      ds.push([d,bi]);
    }
    ds.sort((a,b)=>a[0]-b[0]);
    const w0=1/Math.pow(ds[0][0]+.004,4), w1=1/Math.pow(ds[1][0]+.004,4), sw=w0+w1;
    skinI[i*4]=ds[0][1]; skinI[i*4+1]=ds[1][1]; skinW[i*4]=w0/sw; skinW[i*4+1]=w1/sw;
  }
  const g2 = geo.clone();
  g2.setAttribute('skinIndex', new T.Uint16BufferAttribute(skinI,4));
  g2.setAttribute('skinWeight', new T.Float32BufferAttribute(skinW,4));
  g2.computeBoundingSphere();
  const dL=J.handL.clone().sub(J.shL), dR=J.handR.clone().sub(J.shR);
  const restZ=[Math.atan2(-dL.x,-dL.y)-.18, -(Math.atan2(dR.x,-dR.y)-.18)];
  return RIGS[key] = {geo:g2, mat:m.mat, J, BONES, H, restZ};
}
let HEADBAND_Y = .042, PALM = .5;
const HUMAN = .8;   // Menschen kleiner, damit Türen und Hütten zur Körpergröße passen (V1.72)
// V1.0: Schärpe in Landesfarbe – im Shader auf die Kleidung gemalt, bewegt sich mit, schwebt nie
const SASH_MATS = {};
function sashMat(key, r, color){
  const id=key+':'+color; if(SASH_MATS[id]) return SASH_MATS[id];
  const H=r.H, m=r.mat.clone(), col=new T.Color(color);
  const ax=Math.abs(r.J.shL.x)*.9, p0=new T.Vector2(-ax*.95,.80*H), p1=new T.Vector2(ax*.85,.60*H);
  m.onBeforeCompile = sh=>{
    sh.uniforms.sashC={value:col}; sh.uniforms.sashA={value:p0}; sh.uniforms.sashB={value:p1}; sh.uniforms.sashW={value:.03*H}; sh.uniforms.sashX={value:ax}; sh.uniforms.sashDbg={value:window.EE_SASH_DBG?1:0};
    sh.vertexShader = sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRest; uniform vec3 sashC; uniform vec2 sashA; uniform vec2 sashB; uniform float sashW; uniform float sashX; uniform float sashDbg;')
      .replace('#include <color_fragment>',`#include <color_fragment>
      { vec2 ab=sashB-sashA, ap=vRest.xy-sashA; float t=clamp(dot(ap,ab)/dot(ab,ab),0.,1.); float d=length(ap-ab*t);
        float k=(1.-smoothstep(sashW*.75,sashW,d)) * (1.-smoothstep(sashX*.92,sashX,abs(vRest.x))) * step(.001,t) * step(t,.999);
        vec3 c=diffuseColor.rgb; float mx=max(c.r,max(c.g,c.b)), mn=min(c.r,min(c.g,c.b)), sat=(mx-mn)/max(mx,.001);
        float skin = step(c.b,c.g)*step(c.g,c.r) * smoothstep(.29,.39,sat) * smoothstep(.28,.38,mx) * step(c.r-c.g, (c.r-c.b)*.72+.02) * step(.12*mx, c.r-c.b);   // Haut: warmer, heller, gesättigter Ton – dort keine Schärpe
        if(sashDbg>.5){ diffuseColor.rgb=mix(c,vec3(1.,0.,1.),skin); }
        else { k*=1.-skin*smoothstep(sashX*.6,sashX*.8,abs(vRest.x)); float l=dot(c,vec3(.3,.59,.11)); diffuseColor.rgb=mix(c, sashC*(.8+.5*l), k); } }`);   // V1.0: Schärpe auf jeder Figur durchgehend (auch über nackter Brust), Arme und Gesicht bleiben frei
  };
  m.customProgramCacheKey=()=>'sash';
  return SASH_MATS[id]=m;
}
function makeRigged(key, height, color){
  const r = RIGS[key] || buildRig(key); if(!r) return null;
  const bones = r.BONES.map(([name,par,j])=>{ const b=new T.Bone(); b.name=name; return b; });
  r.BONES.forEach(([name,par,j],i)=>{ const jp=r.J[j]; if(par<0) bones[i].position.copy(jp); else { bones[i].position.copy(jp).sub(r.J[r.BONES[par][2]]); bones[par].add(bones[i]); } });
  const sk = new T.SkinnedMesh(r.geo, sashMat(key, r, color));
  sk.add(bones[0]); sk.bind(new T.Skeleton(bones));
  sk.castShadow=true; sk.receiveShadow=true; sk.frustumCulled=false;
  const g = new T.Group(); const sc = height/r.H; sk.scale.setScalar(sc); g.add(sk);
  const B = {}; r.BONES.forEach(([name],i)=>B[name]=bones[i]);
  // Teamfarbe: Band über der Brust, Keule in der rechten Hand, Last auf dem Rücken
  // Teamfarbe als Stirnband (statt Ring um die Brust)
  // V1.0: Teamfarbe als Schärpe auf die Kleidung gemalt (Schulter links → Hüfte rechts) statt Ring am Kopf
  const club = new T.Mesh(new T.CylinderGeometry(.012*r.H,.028*r.H,.28*r.H,6), new T.MeshLambertMaterial({color:0x6a4020}));
  club.position.set(0,-.06*r.H,.08*r.H); club.rotation.x=1.4; B.handR.add(club);
  const load = new T.Mesh(new T.BoxGeometry(.2*r.H,.12*r.H,.1*r.H), new T.MeshLambertMaterial({color:0x9a6232}));
  load.position.set(0,0,-.13*r.H); load.visible=false; B.chest.add(load);
  g.rig = B; g.load = load; g.club = club; g.isRigged = true; g.restZ = r.restZ;
  // Handflächen-Mitte (Griffpunkt) relativ zum Handgelenk-Knochen
  if(!r.palm){ // Mitte der echten Hand-Geometrie (Ecken, die am Hand-Knochen hängen) = Griffpunkt
    const si=r.geo.attributes.skinIndex, sw=r.geo.attributes.skinWeight, pos=r.geo.attributes.position, idx={}; r.BONES.forEach(([n],i)=>idx[n]=i);
    const cen=(name)=>{ const bi=idx[name], c=new T.Vector3(); let n=0; for(let v=0;v<pos.count;v++){ for(let k=0;k<4;k++){ if(si.getComponent(v,k)===bi && sw.getComponent(v,k)>.5){ c.x+=pos.getX(v); c.y+=pos.getY(v); c.z+=pos.getZ(v); n++; break; } } }
      return n ? c.divideScalar(n).sub(r.J[name]) : r.J[name==='handR'?'tipR':'tipL'].clone().sub(r.J[name]).multiplyScalar(PALM); };
    r.palm={R:cen('handR'), L:cen('handL')}; }
  g.palmR = r.palm.R.clone(); g.palmL = r.palm.L.clone();
  return g;
}
function poseRig(g, mode, ph){
  const B = g.rig, s=Math.sin(ph), c=Math.cos(ph);
  const set=(b,x,y,z)=>{ B[b].rotation.set(x||0,y||0,z||0); };
  set('hips'); set('spine'); set('chest'); set('neck'); set('head');
  set('elL'); set('elR'); set('hipL'); set('kneeL'); set('ankL'); set('hipR'); set('kneeR'); set('ankR');
  const zL=g.restZ[0], zR=g.restZ[1];
  const arm=(b,x,z)=>B[b].rotation.set(x||0,0,(b==='shL'?zL:zR)+(z||0));
  arm('shL'); arm('shR');
  if(mode==='walk'){
    set('hipL',-s*.42); set('hipR',s*.42);   // V1.0: ruhigerer, natürlicher Schritt (vorher zu weit – Kleidung verzog sich)
    set('kneeL',Math.max(0,s)*.7); set('kneeR',Math.max(0,-s)*.7);
    arm('shL',s*.22); arm('shR',-s*.22); set('elL',-.12); set('elR',-.12);
    set('spine',.06,0,0); set('chest',0,s*.08,0);
    B.hips.position.y = g.rig.hips.userData.y0 + Math.abs(c)*.02*g.children[0].geometry.boundingSphere.radius;
  } else if(mode==='shoot'){
    // Bogen schießen: linker Arm gestreckt nach vorn, rechte Hand zieht die Sehne zurück
    const draw = Math.min(1, ph*1.6);
    set('chest',0,-.35,0); set('spine',.05,0,0); set('head',0,.3,0);
    arm('shL',-1.5,.05); set('elL',0);
    arm('shR',-1.45,.25+draw*.2); set('elR',-.4-draw*1.5);
    set('hipL',-.15); set('kneeL',.1); set('hipR',.2); set('kneeR',.05);
  } else if(mode==='paddle'){
    // V2.52: kniend auf dem Floß paddeln – Oberkörper dreht mit, Arme ziehen das Paddel durchs Wasser
    set('hipL',-.35); set('kneeL',2.1); set('ankL',.6); set('hipR',-.35); set('kneeR',2.1); set('ankR',.6);
    set('spine',.18+c*.08,0,0); set('chest',0,s*.35,0); set('head',0,-s*.2,0);
    arm('shL',-.95+s*.45,.25); set('elL',-.7); arm('shR',-.95-s*.45,-.25); set('elR',-.7);
  } else if(mode==='work'){
    const t=(Math.sin(ph)+1)/2;
    set('spine',.25*t,0,0); set('chest',.15*t,0,0);
    arm('shR',-2.4+t*1.9,-.2); set('elR',-.4*(1-t));
    arm('shL',-.9+t*.5,.2); set('elL',-.6);
    set('hipL',-.15); set('kneeL',.25); set('hipR',.2); set('kneeR',.15);
  } else {
    set('chest',Math.sin(ph*.5)*.03,0,0); set('elL',-.15); set('elR',-.15); set('head',0,Math.sin(ph*.3)*.25,0);
  }
}


/* ---------- Tiere: automatisches Vierbeiner-Rig (Beine, Hals) für Meshy-Modelle ---------- */
const QRIGS = {};
function buildQuadRig(key){
  const m = MODELS[key]; if(!m) return null;
  const geo=m.geo, pos=geo.attributes.position, n=pos.count, bb=geo.boundingBox;
  const H=bb.max.y-bb.min.y, L=bb.max.z-bb.min.z;
  // Bauchhöhe: dort, wo die Zahl der Punkte pro Schicht stark ansteigt (über den Beinen beginnt der Körper)
  const NB=24, cnt=new Array(NB).fill(0);
  { const seen=new Set(); for(let i=0;i<n;i++){ const y=pos.getY(i), k=Math.round(pos.getX(i)*500)+','+Math.round(y*500)+','+Math.round(pos.getZ(i)*500); if(seen.has(k)) continue; seen.add(k); cnt[Math.min(NB-1, Math.floor(y/H*NB))]++; } }   // jede Stelle nur einmal zählen (gebackene Modelle haben je Dreieck eigene Ecken)
  let legTop=.42*H;
  for(let b=3;b<NB*.65;b++){ const base=cnt.slice(1,b).sort((a,c)=>a-c)[Math.floor((b-1)/2)]||1; if(cnt[b]>base*1.9){ legTop=b/NB*H; break; } }
  // Beine: vier Gruppen (vorne/hinten, links/rechts)
  let zmin=1e9, zmax=-1e9; for(let i=0;i<n;i++){ if(pos.getY(i)<legTop*.7){ const z=pos.getZ(i); zmin=Math.min(zmin,z); zmax=Math.max(zmax,z); } }
  const zMid=(zmin+zmax)/2, legs=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]]; // FL FR BL BR: sx, sz, n
  const legOf=(x,z)=>(z>zMid?0:2)+(x<0?0:1);
  for(let i=0;i<n;i++){ const y=pos.getY(i); if(y<legTop*.7){ const x=pos.getX(i), z=pos.getZ(i), k=legOf(x,z); legs[k][0]+=x; legs[k][1]+=z; legs[k][2]++; } }
  const hips=legs.map(l=>new T.Vector3(l[0]/Math.max(1,l[2]), legTop*1.05, l[1]/Math.max(1,l[2])));
  // Körper vorne -> Halsansatz
  let bzMax=-1e9; for(let i=0;i<n;i++){ const y=pos.getY(i); if(y>legTop && y<legTop+.2*H) bzMax=Math.max(bzMax,pos.getZ(i)); }
  const neck=new T.Vector3(0, legTop+(H-legTop)*.32, bzMax-.12*L);
  const skinI=new Uint16Array(n*4), skinW=new Float32Array(n*4);
  for(let i=0;i<n;i++){
    const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
    let bone=0, w=0;
    const wl=clamp((legTop*1.1-y)/(legTop*.35),0,1);
    if(wl>0){ bone=1+legOf(x,z); w=wl; }
    else { const wn=clamp((z-(neck.z-.04*L))/(.12*L),0,1)*clamp((y-(neck.y-.12*H))/(.12*H),0,1); if(wn>0){ bone=5; w=wn; } }
    skinI[i*4]=bone; skinW[i*4]=w; skinI[i*4+1]=0; skinW[i*4+1]=1-w;
  }
  const g2=geo.clone(); g2.setAttribute('skinIndex',new T.Uint16BufferAttribute(skinI,4)); g2.setAttribute('skinWeight',new T.Float32BufferAttribute(skinW,4)); g2.computeBoundingSphere();
  return QRIGS[key]={geo:g2, mat:m.mat, hips, neck, H, L, legTop};
}
function makeAnimal(key, height){
  const r=QRIGS[key]||buildQuadRig(key); if(!r) return null;
  const root=new T.Bone(); const bones=[root];
  r.hips.forEach(h=>{ const b=new T.Bone(); b.position.copy(h); root.add(b); bones.push(b); });
  const nb=new T.Bone(); nb.position.copy(r.neck); root.add(nb); bones.push(nb);
  const sk=new T.SkinnedMesh(r.geo, r.mat); sk.add(root); sk.bind(new T.Skeleton(bones));
  sk.castShadow=!G || G.gfx>=2; sk.receiveShadow=true;
  const inner=new T.Group(); inner.scale.setScalar(height/r.H); inner.add(sk);
  const g=new T.Group(); g.add(inner); g.quad={legs:bones.slice(1,5), neck:nb, inner}; g.userData.deadY=r.L*height/r.H*.0+.08;
  return g;
}
function poseAnimal(m, mode, ph){
  const q=m.quad; if(!q) return;
  if(q.hop){ // Hase: hüpfen
    const s=Math.abs(Math.sin(ph*.5)); q.inner.position.y = mode==='move' ? s*.12 : 0; q.inner.rotation.x = mode==='move' ? -Math.cos(ph*.5)*.25 : 0;
    q.inner.scale.y = q.inner.scale.x*(mode==='move' ? 1+.08*Math.sin(ph) : 1+.03*Math.sin(ph*.3)); return; }
  const s=Math.sin(ph), a=mode==='move'?.55:0;
  q.legs[0].rotation.x= s*a; q.legs[3].rotation.x= s*a; q.legs[1].rotation.x=-s*a; q.legs[2].rotation.x=-s*a;
  q.neck.rotation.x = mode==='graze' ? .85+Math.sin(ph*2)*.05 : mode==='move' ? -.05+Math.sin(ph*2)*.04 : Math.sin(ph*.4)*.06;
  q.inner.position.y = mode==='move' ? Math.abs(Math.cos(ph))*.03 : 0;
}

// Varianten: jedes Volk bekommt dauerhaft eine eigene Auswahl (Steinzeit: alle Modelle für alle gleich)
function variant(owner, keys){ const ok=keys.filter(k=>MODELS[k]); if(!ok.length) return null; return ok[((owner|0)*7 + (G?G.seed:0)) % ok.length]; }
function modelByHeight(k, h){ const m=MODELS[k]; const bb=m.geo.boundingBox; const o=new T.Mesh(m.geo,m.mat); o.scale.setScalar(h/(bb.max.y-bb.min.y)); o.castShadow=true; o.receiveShadow=true; return o; }
function addDecor(g, k, x, z, size, rotY, byHeight){ if(!MODELS[k]) return; const o = byHeight ? modelByHeight(k,size) : modelMesh(k,size); o.position.set(x,0,z); o.rotation.y=rotY||0; g.add(o); return o; }
function makeTC(color, civ, owner){
  geos();
  const g = new T.Group();
  const tk = variant(owner, ['tc','bigtc']);
  if(tk){
    g.add(modelMesh(tk, tk==='bigtc'?6.6:6.2));
    // Leben rund ums Stadtzentrum
    if(G.gfx>=1){ addDecor(g,'banner', -2.7, 2.9, 2.3, .3, true); addDecor(g,'banner', 2.9, -2.6, 2.3, 2.5, true);
    addDecor(g,'thron', -1.9, 4.4, 1.3, Math.PI*.85); addDecor(g,'bank', 1.9, 4.6, 1.4, -Math.PI*.15);
    addDecor(g,'fellgestell', -4.2, -1.2, 1.7, 1.2); addDecor(g,'trockengestell', 4.3, 1.1, 1.8, -1.3);
    addDecor(g,'werkzeuge', -3.8, 1.9, 1.3, .8); addDecor(g,'trog', 3.7, -.8+3, 1.3, -1.9); addDecor(g,'leiter', 2.6, 1.6, 2.4, -.7, true);
    addDecor(g,'fishrack', -4.7, 3.4, 1.5, .6, true); addDecor(g,'bushes', 4.9, 3.6, .8, -.5, true); addDecor(g,'blooms', -.6, -4.9, .6, .2, true); } else addDecor(g,'banner', -2.7, 2.9, 2.3, .3, true);
    g.flag = civ ? civFlag(g, civ, color, 2.2, 0, 2.0, 4.2) : teamFlag(g, color, 2.2, 0, 2.0, 3.6);
    const fire = makeCampfire(); fire.position.set(0,0,3.9);
    fire.noPool=true;   // V3.05: Licht kommt aus dem Boden-Shader
    g.add(fire); g.fire=fire.flames; g.fireFx=fire;
    return g;
  }
  const wall = mesh(new T.CylinderGeometry(1.7,1.85,1.3,10), mat(0x8a5a2e), 0,.65,0); g.add(wall);
  const roof = mesh(new T.ConeGeometry(2.25,1.9,10), mat(0xc9a14e), 0,2.25,0); g.add(roof);
  const roof2 = mesh(new T.ConeGeometry(1.2,1,10), mat(0xb08a3e), 0,3.1,0); g.add(roof2);
  const door = mesh(GEO.box, mat(0x3a2414), 0,.5,1.72); door.scale.set(.6,.9,.15); g.add(door);
  // Palisade
  for(let i=0;i<22;i++){ const a=i/22*Math.PI*2; if(Math.abs(Math.sin(a/2-Math.PI/4*0))<.0) continue;
    if(a>1.2 && a<1.95) continue;
    const p = mesh(GEO.box, mat(0x7a4d28), Math.cos(a)*2.85, .5, Math.sin(a)*2.85); p.scale.set(.18,1+((i*7)%3)*.12,.18); g.add(p); }
  // Banner
  const pole = mesh(GEO.box, mat(0x5a3818), 1.6,1.8,1.4); pole.scale.set(.08,3.6,.08); g.add(pole);
  const flag = mesh(GEO.box, mat(color), 1.95,3.2,1.4); flag.scale.set(.7,.5,.04); g.add(flag); g.flag = flag;
  // Lagerfeuer
  const fire = new T.Group(); fire.position.set(0,0,3.6);
  for(let i=0;i<5;i++){ const s=mesh(GEO.rock, mat(0x777777), Math.cos(i*1.26)*.42,.06,Math.sin(i*1.26)*.42); s.scale.set(.16,.12,.16); fire.add(s); }
  const f1 = new T.Mesh(GEO.flame, new T.MeshBasicMaterial({color:0xffa31a})); f1.position.y=.32; fire.add(f1);
  const f2 = new T.Mesh(GEO.flame, new T.MeshBasicMaterial({color:0xffe066})); f2.position.y=.25; f2.scale.set(.55,.6,.55); fire.add(f2);
  g.add(fire); g.fire=[f1,f2];
  return g;
}
function makeBarracks(color, owner){
  geos();
  const g = new T.Group();
  const bk = variant(owner, ['barr1','barr2','barr3','barracks']);
  if(bk){ g.add(modelMesh(bk, 4.6)); addDecor(g,'barrikade', 0, 2.9, 2.2, 0); return g; }
  const hut = mesh(new T.ConeGeometry(1.9,2.6,8), mat(0x7a5230), 0,1.3,0); g.add(hut); return g;
}
// Wachturm: Krieger stehen oben auf der Plattform, sind geschützt und schießen weiter
// Das kleine Dach über der Plattform weglassen, damit man die Krieger oben sieht
function towerGeo(){
  const M=MODELS.tower; if(M.cut) return M.cut;
  const g=M.geo, bb=g.boundingBox, cy=bb.min.y+(bb.max.y-bb.min.y)*.865, P=g.attributes.position.array, I=g.index?g.index.array:null, n=I?I.length:P.length/3, out=[];
  for(let i=0;i<n;i+=3){ const a=I?I[i]:i, b=I?I[i+1]:i+1, c=I?I[i+2]:i+2; if(Math.max(P[a*3+1],P[b*3+1],P[c*3+1])<cy) out.push(a,b,c); }
  const ng=g.clone(); ng.setIndex(out); ng.boundingBox=bb.clone(); ng.computeBoundingSphere(); M.cut=ng; return ng;
}
function makeTower(color, owner){
  geos();
  const g = new T.Group();
  if(MODELS.tower){ const m=modelMesh('tower', 3.0), bb=MODELS.tower.geo.boundingBox, s=m.scale.x; m.geometry=towerGeo(); g.add(m);
    g.platY = (bb.min.y + (bb.max.y-bb.min.y)*.75)*s; g.slotX=(bb.max.x-bb.min.x)*s*.2; g.slotZ=(bb.max.z-bb.min.z)*s*.22;
 return g; }
  for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ const p=mesh(GEO.box, mat(0x6b4a2a), x,2.4,z); p.scale.set(.25,4.8,.25); g.add(p); }
  const pl=mesh(GEO.box, mat(0x8a6238), 0,4.8,0); pl.scale.set(2.6,.2,2.6); g.add(pl);
  g.platY=4.9; g.slotX=.55; g.slotZ=.55; return g;
}
// Wohnhaus je Klima des Volkes: Asien Bambus, Tropen Strohrund, Europa Stroh, sonst die bisherigen Hütten
function houseStyle(owner){ const p=G.players && G.players[owner|0]; if(!p || !p.tc) return null; if(p.hStyle!==undefined) return p.hStyle;
  const c=climateAt(p.tc.x,p.tc.z); let st=null;
  if(c.jg>.3 || Math.abs(c.lat)<20) st='h_tropen'; else if(c.lon>65 && c.lat<55 && c.ds<.4) st='h_bambus'; else if(c.lon>-15 && c.lon<45 && c.lat>40 && c.cold<.5) st='h_stroh';
  p.hStyle = st && MODELS[st] ? st : null; return p.hStyle; }
function makeHouse(color, owner){
  geos();
  const g = new T.Group();
  const st=houseStyle(owner), hk = variant(((owner|0)*3+G.builds.length)%97, st ? [st,st,'house','tent'] : ['house','tent','tent2','hutskull']);
  if(hk){ g.add(modelMesh(hk, {tent:3.3, tent2:3.0, hutskull:3.8, h_bambus:3.6, h_stroh:3.8, h_tropen:3.8}[hk]||3.6)); return g; }   // Hütten ohne Fahne
  const tent = mesh(new T.ConeGeometry(1.05,1.9,7), mat(0xb98b56), 0,.95,0); g.add(tent);
  const hide = mesh(new T.ConeGeometry(.75,1.1,7,1,true,0,2.2), mat(0x8a5a2e,{side:T.DoubleSide}), 0,.7,0); hide.rotation.y=1; g.add(hide);
  for(let i=0;i<4;i++){ const a=i*1.57+.4; const p=mesh(GEO.box, mat(0x5a3818), Math.cos(a)*.18,2,Math.sin(a)*.18); p.scale.set(.05,.6,.05); p.rotation.set(Math.sin(a)*.4,0,-Math.cos(a)*.4); g.add(p); }
  const band = mesh(GEO.box, mat(color), 0,1.25,.62); band.scale.set(.35,.12,.05); g.add(band);
  return g;
}
// Marktplatz (Markt wie in Empire Earth 2): Preise in Gold je 100, Verkauf drückt den Preis, Kauf hebt ihn, pendelt sich wieder ein
const MKT_BASE = {food:30, wood:30, stone:40, metal:50};   // V1.1: Gold ist wertvoll – 1000 Holz ≈ 300 Gold
function mkt(){ const m=G.mkt || (G.mkt={food:1, wood:1, stone:1, metal:1}); if(m.metal==null) m.metal=1; return m; }
// V2.38: der Markt ist eine Notlösung – teuer kaufen (100 Nahrung = 80 Gold), billig verkaufen (35 Gold); Handel mit Völkern lohnt sich mehr
const mktSell = r => Math.max(5, Math.round(MKT_BASE[r]*mkt()[r]*.6));   // V2.66: Verkaufen bringt wenig …
const mktBuy  = r => Math.round(MKT_BASE[r]*mkt()[r]*1.4);              // … Kaufen ist teuer – bei Verbündeten fairer
// V3.89: Markt-Icons je Epoche (st = Steinzeit, ma = Mittelalter …) – später kommen weitere Sätze dazu
const MK_SET=['st','an','ma','ma','ma'];   // V4.31: Antike hat eigene Markt-Icons
const mkI = n => `ui/mk_${MK_SET[G.era|0]||'st'}_${n}.png`;
// Preis für N (in 100er-Paketen): jedes Paket verschiebt den Preis wie bisher – große Mengen werden also teurer bzw. bringen weniger
function mktQuote(r,N){ const k=Math.max(1,Math.round(N/100)); let mb=mkt()[r], ms=mb, buy=0, sell=0;
  for(let i=0;i<k;i++){ buy+=Math.round(MKT_BASE[r]*mb*1.4); mb=Math.min(3,mb*1.06); sell+=Math.max(5,Math.round(MKT_BASE[r]*ms*.6)); ms=Math.max(.3,ms*.94); }
  return {buy, sell, mBuy:mb, mSell:ms}; }
/* V1.1: Handel zwischen Märkten – eigene Angebote (nur aus dem Lager), Angebote der anderen Länder einkaufen.
   Verbündete handeln fair, Neutrale zahlen 20 % Zoll, mit Feinden gibt es keinen Handel. Träger bringen die Ware wirklich hin. */
const OF_RES=['food','wood','stone','metal'], OF_MAX=3, OF_LIFE=300, TARIFF=.2;
const relOf = i => G.dip && G.dip[i] ? G.dip[i].state : 'neutral';
const canTrade = i => i>0 && G.players[i] && !G.players[i].out && relOf(i)!=='enemy';
const fairP = r => MKT_BASE[r];   // fairer Preis in Gold je 100
function needOf(i, r){ const p=G.players[i], a=Math.max(1,adultsOf(i)), st=p.res[r]||0, want=(r==='stone'?350:500)+a*(r==='food'?40:r==='wood'?30:15);
  return clamp(1.6 - st/want, .5, 1.6); }   // > 1: braucht es, < 1: hat genug
function offersOf(o){ return (G.offers||[]).filter(f=>f.from===o && !f.busy); }
function ofPrice(f, buyer){ const t = (f.from===0 ? relOf(buyer) : relOf(f.from))==='ally' ? 0 : TARIFF;   // Zoll nur bei Neutralen
  return {pay: Math.round(f.price*(buyer===0?1+t:1)), get: Math.round(f.price*(f.from===0?1-t:1)), t}; }
function postOffer(o, r, a, price){ const p=G.players[o]; if(avail(o,r)<a) return 'Nicht genug freies '+RES_DE[r]+' im Lager';
  if(offersOf(o).length>=OF_MAX) return 'Höchstens '+OF_MAX+' Angebote gleichzeitig';
  (G.offers||(G.offers=[])).push({id:(G.ofId=(G.ofId|0)+1), from:o, r, a, price, t0:G.t}); return ''; }
function dropOffer(f){ G.offers=(G.offers||[]).filter(x=>x!==f); G.bids=(G.bids||[]).filter(b=>b.of!==f.id); }
// Kauf ausführen: Träger des Verkäufers bringen die Ware, Gold geht mit ihnen zurück
function doBuy(f, buyer, via, wish, esc){ const P=ofPrice(f, buyer), B=G.players[buyer];
  if(B.res.gold < P.pay) return buyer===0 ? 'Nicht genug Gold ('+P.pay+' nötig)' : 'gold';
  dropOffer(f);   // Sperre aufheben – sendGoods zieht die Ware jetzt wirklich ab
  const S=sendGoods({from:f.from, to:buyer, give:{r:f.r,a:f.a}, back:{r:'gold',a:P.get}, kind:'offer', via:via||undefined, escort:esc|0, escFix:buyer===0, tfee:via?transFee(via,f.a,!!wish):undefined, cap:Math.max(tport().cap, Math.ceil(f.a/4))});   // Markt-Händler: höchstens 4 Träger mit großen Bündeln
  if(S.err){ G.offers.push(f); return S.err; }
  B.res.gold -= P.pay - P.get;   // Zoll geht verloren
  const other = buyer===0 ? f.from : buyer, d=G.dip[other]; if(d) d.mood=Math.min(100,d.mood+3);   // Handel macht Freunde
  return ''; }
// KI: kauft, was sie braucht (auch deine Angebote), und bietet an, was sie übrig hat
/* V1.02: Gebote – Länder bieten auf dein Angebot, überbieten sich, du nimmst das beste an */
const BID_LIFE=150;
function bidsOf(f){ return (G.bids||[]).filter(b=>b.of===f.id).sort((x,y)=>y.gold-x.gold); }
function bidNet(b){ const t=relOf(b.by)==='ally'?0:TARIFF; return Math.round(b.a*(1-t)); }   // was nach Zoll bei dir ankommt (in der Bezahl-Ware)
const GOLD_RES=40, NO_BARTER=true;   // so viel Gold behält jedes Land immer
// Womit kann ein Land bezahlen? Gold, wenn es genug hat – sonst Ware, die es übrig hat (Tauschhandel wie in der Steinzeit)
function payOpts(i,f){ const p=G.players[i], o=[];
  const gb=Math.max(0,(p.res.gold-GOLD_RES)*.8);   /* V1.1: bis 80 % fürs Gebot */ if(gb>=20) o.push({r:'gold', cap:gb});
  if(NO_BARTER) return o;   // V1.1: keine Tauschangebote mehr – Gebote nur in Gold (Nutzer 12.12.)
  for(const r of OF_RES){ if(r===f.r || needOf(i,r)>.85) continue; const keep=r==='food'?300:200, sp=Math.max(0,((p.res[r]||0)-keep)*.7);
    if(sp>=50) o.push({r, cap:sp*fairP(f.r)/100}); }   // cap in Gold-Wert – V1.1: Tausch 1:1 (1 Stück gegen 1 Stück)
  return o.sort((x,y)=>(y.r==='gold')-(x.r==='gold')||y.cap-x.cap); }
function bidMax(i,f){   // realistischer Höchstpreis (in Gold-Wert) – Bedarf, Marktwert, Entfernung, Beziehung, Menge
  const p=G.players[i], M=mkt()||{}, unit=fairP(f.r)*(M[f.r]||1), need=needOf(i,f.r);
  if(need<.9) return {v:0};
  const A=G.players[0].tc, B=p.tc, d=A&&B?Math.hypot(A.x-B.x,A.z-B.z):0;
  const v=unit*f.a/100*need*(1-Math.min(.15,d/4000))*(relOf(i)==='ally'?1.05:1)*(f.a>=1000?.94:f.a>=500?.97:1)*(.92+((i*37+f.r.length*13)%17)/100);
  const o=payOpts(i,f)[0]; if(!o) return {v:0};
  return {v:Math.min(v,o.cap), r:o.r}; }
function setBid(b,g){ b.gold=Math.max(5,Math.round(g/5)*5); const f=(G.offers||[]).find(x=>x.id===b.of), pr=f?fairP(f.r):fairP(b.r);   // V1.1: Tausch 1:1 – zum fairen Preis gleich viel Ware zurück
  b.a = b.r==='gold' ? b.gold : Math.max(10,Math.round(b.gold/pr*100/10)*10); }
// V1.05: Kommt die Ware übers Wasser hin? ('' = ja, sonst Grund) – 5 s zwischengespeichert
function seaBlock(from,to){ const k=from+'>'+to, C=G.sbC||(G.sbC={}), c=C[k]; if(c && G.t-c.t<5) return c.v;
  const R=tradeRoute(from,to); const v = R.sea ? (R.A&&R.B ? (raftFor(from,R.A,R.B).err||'') : (R.err||'')) : ''; C[k]={t:G.t,v}; return v; }
function bidTick(f){ const L=G.bids||(G.bids=[]);
  G.bids=L.filter(b=>b.of!==f.id || (G.t-b.t<BID_LIFE && canTrade(b.by) && (G.players[b.by].res[b.r]||0)>=b.a));
  const mine=bidsOf(f), step=Math.max(5,Math.round(f.price*.04/5)*5);
  for(let i=1;i<G.players.length;i++){ if(!canTrade(i) || seaBlock(0,i)) continue; const cur=mine.find(b=>b.by===i), M=bidMax(i,f), top=bidsOf(f)[0];
    if(cur){ if(top && top.by!==i && G.rand()<.45 && M.r===cur.r){ const ng=Math.min(M.v, top.gold+step); if(ng>top.gold){ setBid(cur,ng); cur.t=G.t; bidNote(f,cur,true); } } continue; }
    if(!M.r || M.v<f.price*.5 || G.rand()>.3) continue;
    const open=Math.min(M.v*(.8+G.rand()*.1), Math.max(f.price*.85, top?top.gold+step:0));
    if(open<f.price*.5 || (top && open<=top.gold && open<M.v-step)) continue;
    const b={id:(G.bidId=(G.bidId|0)+1), of:f.id, by:i, r:M.r, t:G.t}; setBid(b,open); G.bids.push(b); mine.push(b); bidNote(f,b,false); } }
function bidNote(f,b,up){ if(G.t-(G.bidNoteT||-99)<12) return; G.bidNoteT=G.t;
  EE.toast((up?'⬆ ':'📜 ')+NM(G.players[b.by])+(up?' erhöht auf ':' bietet ')+b.a+' '+RES_DE[b.r]+' für '+f.a+' '+RES_DE[f.r]); EE.sfx('click',.5); }
function acceptBid(id, esc, via, tfee){ const b=(G.bids||[]).find(x=>x.id===id); if(!b) return 'Gebot ist abgelaufen';
  const f=(G.offers||[]).find(x=>x.id===b.of); if(!f){ G.bids=G.bids.filter(x=>x!==b); return 'Angebot gibt es nicht mehr'; }
  const p=G.players[b.by]; if(!canTrade(b.by)){ G.bids=G.bids.filter(x=>x!==b); return 'Mit '+NM(p)+' kann gerade nicht gehandelt werden'; }
  if((p.res[b.r]||0)<b.a){ G.bids=G.bids.filter(x=>x!==b); return NM(p)+' kann nicht mehr bezahlen'; }
  const net=bidNet(b); dropOffer(f);
  const S=sendGoods({from:0, to:b.by, give:{r:f.r,a:f.a}, back:{r:b.r,a:net}, kind:'offer', escort:esc|0, via, tfee, cap:Math.max(tport().cap, Math.ceil(f.a/4))});
  if(S.err){ G.offers.push(f); return S.err; }
  p.res[b.r]-=b.a-net;   // Zoll geht verloren
  const d=G.dip[b.by]; if(d) d.mood=Math.min(100,d.mood+3);
  return ''; }
function mktTick(dt){ G.mkT=(G.mkT??8)-dt; if(G.mkT>0) return; G.mkT=6+G.rand()*4;
  G.offers=(G.offers||[]).filter(f=>f.from===0||G.t-f.t0<OF_LIFE);
  // Fällt der Vorrat unter die gesperrte Menge (z. B. weil gegessen wird), werden Angebote gekürzt
  for(const f of [...G.offers].reverse()){ const ex=resv(f.from,f.r)-(G.players[f.from].res[f.r]||0); if(ex<=0) continue;
    f.a=Math.floor((f.a-ex)/100)*100; if(f.a<100){ dropOffer(f); if(f.from===0) EE.toast('Angebot gestrichen – zu wenig '+RES_DE[f.r]+' im Lager'); } }
  for(const f of [...G.offers]){ if(!G.offers.includes(f)) continue;
    if(f.from===0){ bidTick(f); continue; }   // V1.02: auf deine Angebote wird geboten – du nimmst das beste an
    for(let i=1;i<G.players.length;i++){ if(i===f.from || !canTrade(i) || (f.from!==0 && aiRel(i,f.from)==='enemy')) continue;
      const p=G.players[i], per=ofPrice(f,i).pay/f.a*100, worth=fairP(f.r)*needOf(i,f.r);
      if(per<=worth*1.05 && p.res.gold>=ofPrice(f,i).pay*1.5 && G.rand()<.35){ const e=doBuy(f,i);
        if(!e){ if(f.from===0){ EE.toast('🛒 '+NM(p)+' kauft '+f.a+' '+RES_DE[f.r]+' – deine Träger bringen '+ofPrice(f,i).get+' Gold heim'); EE.sfx('confirm',.6); }
          if($('#panel') && G.selB && G.selB.kind==='market') drawPanelSoon(); break; } } } }
  for(let i=1;i<G.players.length;i++){ const p=G.players[i]; if(p.out || offersOf(i).length>=2 || G.rand()<.5) continue;
    const r=OF_RES.slice().sort((x,y)=>needOf(i,x)-needOf(i,y))[0]; if(needOf(i,r)>.8 || p.res[r]<400) continue;
    const a=Math.min(1000, Math.floor((p.res[r]-250)/100)*100); if(a<100) continue;
    postOffer(i, r, a, Math.round(fairP(r)*(.8+needOf(i,r)*.4+G.rand()*.15)*a/100)); }
  if(G.selB && G.selB.kind==='market' && G.selB.owner===0) drawPanelSoon(); if(G.mkOpen) renderMkt(); }
/* V1.0: Marktplatz als großes Fenster – Waage zum Anbieten, Gebote als Karten, Einkaufen als Kacheln */
const MK_IMG={food:'nahrung',wood:'holz',stone:'stein',gold:'gold',metal:'eisen'};
function mkRedraw(){ if(G.mkOpen) renderMkt(); drawPanel(); }
function mktSummary(){ const mine=(G.offers||[]).filter(f=>f.from===0), nB=(G.bids||[]).filter(b=>mine.some(f=>f.id===b.of)).length, nO=(G.offers||[]).filter(f=>f.from!==0&&canTrade(f.from)).length;
  return `<div class="mksum"><button class="mkopen" data-a="mkopen"><img src="${mkI('markt')}" alt=""><span><b>Marktplatz öffnen</b><small>${mine.length?mine.length+' '+(mine.length===1?'Angebot':'Angebote'):'Nichts angeboten'} · ${nB?`<em>${nB} ${nB===1?'Gebot':'Gebote'}</em>`:'keine Gebote'} · ${nO} zu kaufen</small></span></button></div>`; }
// V1.02: großes Forschungsfenster
// V1.0: zu lange Beschriftungen (andere Sprachen) werden kleiner statt abgeschnitten oder überlagert
function fitTxt(list){ for(const e of list){ e.style.fontSize=''; let f=parseFloat(getComputedStyle(e).fontSize)||12; while(e.scrollWidth>e.clientWidth+1 && f>7.5){ f-=.5; e.style.fontSize=f+'px'; } } }
function openRes(){ const b=G.selB; if(!b||b.kind!=='elder'||b.owner!==0||b.built<1) return; G.rsOpen=true; $('#rsw').classList.remove('hidden'); renderRes(); EE.click(); }
function closeRes(){ G.rsOpen=false; const el=$('#rsw'); if(el) el.classList.add('hidden'); EE.click(); drawPanel(); }
function renderRes(){ const el=$('#rsw'), b=G.selB; if(!el||!G.rsOpen) return; if(!b||b.dead||b.kind!=='elder'||b.owner!==0){ G.rsOpen=false; el.classList.add('hidden'); return; }
  const P=G.players[0], nr=nextRec(0), tab=G.resTab||(nr?TECH[nr].t:'eco'), n=elders(b).length, rate=researchRate(b), tc=techCount(0);
  const cnt=t=>Object.keys(TECH).filter(k=>TECH[k].t===t&&P.tech&&P.tech[k]).length;
  const tabs=TECH_TREES.map(([t,tn])=>`<button class="rst${tab===t?' on':''}${nr&&TECH[nr].t===t?' rec':''}" data-a="rt-${t}"><img src="ui/tab_${t}.png" alt=""><span>${tn}</span><i>${cnt(t)}/4</i></button>`).join('');
  let h=`<div class="mwc rwc"><div class="mwh"><img class="mwi" src="ui/ic_forschung.png" alt=""><b class="mwtt">Forschung</b><div class="rsts">${tabs}</div><button class="mwx" data-a="rsclose" aria-label="Schließen">✕</button></div><div class="rgrid">`;
  for(const k of Object.keys(TECH).filter(k=>TECH[k].t===tab)){ const T0=TECH[k], done=P.tech&&P.tech[k], run=b.rk===k, pc=run?Math.min(99,Math.floor((b.rp||0)/T0.time*100)):0, rn=TECH_REC.indexOf(k)+1;
    const foot = done ? `<span class="rok">✔ erforscht</span>` : run ? `<span class="rbar2"><i style="width:${pc}%"></i></span><span class="rtm">${pc} % · noch ${Math.ceil((T0.time-(b.rp||0))/rate)} s</span>` : `<span class="ac">${costText(T0.cost)}</span><span class="rtm">⏱ ${Math.ceil(T0.time/rate)} s</span>`;
    h += `<button class="rc2${done?' done':run?' run':b.rk?' wait':''}${k===nr&&!run?' rec':''}" data-a="r-${k}"><img src="ui/${({poison:'einheiten/heiler_01',paint:'einheiten/fuehrer_01'})[k]||'tech_'+k}.png" alt=""><span class="rtx"><b>${T0.n}</b><small>${T0.d.replace(' · ','<br>')}</small><span class="rft2">${foot}</span></span>${!done?`<i class="rnum">${'①②③④⑤⑥⑦⑧⑨⑩⑪⑫'[rn-1]||rn}</i>`:''}</button>`; }
  h += `</div><div class="rfoot"><span class="rsum"><img src="ui/ic_forschung.png" alt=""><b>${tc}/12</b> <span>erforscht</span> · <span>${tc>=AGE_NEED?'Antike bereit':'Antike ab '+AGE_NEED}</span>${P.warBoost?' · <b class="rboost">⚔ +30 %</b>':''}</span></div></div>`;
  el.innerHTML=h; fitTxt(el.querySelectorAll('.rst span'));
  if(window.EE_I18N && EE_I18N.lang!=='de') EE_I18N.now(el);
  el.querySelectorAll('[data-a]').forEach(x=>{ x.onclick=ev=>{ ev.stopPropagation(); action(x.dataset.a); }; });
  el.onclick=ev=>{ if(ev.target===el) closeRes(); }; }
function openMkt(){ if(!marketOf(0)){ EE.toast('Du hast noch keinen Marktplatz'); return; } G.mkOpen=true; $('#mkw').classList.remove('hidden'); renderMkt(); EE.click(); }
function closeMkt(){ G.mkOpen=false; $('#mkw').classList.add('hidden'); EE.click(); drawPanel(); }
function renderMkt(){ const el=$('#mkw'); if(!el||!G.mkOpen) return; if(!marketOf(0)){ closeMkt(); return; }
  const P0=G.players[0], IMG=MK_IMG, mine=(G.offers||[]).filter(f=>f.from===0), nB=(G.bids||[]).filter(b=>mine.some(f=>f.id===b.of)).length;
  let tab=G.mkTab||'sell'; if(tab==='fast') tab=G.mkTab='sell';
  const gI=`<img src="${mkI('gold')}" alt="">`;
  const tabs=[['sell','⚖','Anbieten'],['bids','📜','Gebote'],['buy','🛒','Einkaufen']].map(([k,ic,n])=>`<button class="mwt${tab===k?' on':''}" data-a="mkt-${k}"><span>${ic}</span>${n}${k==='bids'&&nB?`<i>${nB}</i>`:''}</button>`).join('');
  let h=`<div class="mwc"><div class="mwh"><img class="mwi" src="${mkI('markt')}" alt=""><b class="mwtt">Marktplatz</b><div class="mwtabs">${tabs}</div><span class="mwg">${gI}${Math.floor(P0.res.gold)}</span><button class="mwx" data-a="mkclose" aria-label="Schließen">✕</button></div><div class="mwb">`;
  if(tab==='sell'){ const r=G.ofR||'wood', av=Math.floor(avail(0,r)), a=Math.min(G.ofA||250,5000), L=G.ofL??1, fp=fairP(r)*a/100, PL=[.8,1,1.25].map(k=>Math.max(5,Math.round(fp*k/5)*5)), pr=PL[L], can=av>=a && mine.length<OF_MAX;
    h+=`<div class="mws">
      <div class="mwside"><small class="mwlab">Du gibst</small>
        <div class="mwres">${OF_RES.map(x=>`<button class="mwr${x===r?' on':''}" data-a="ofr-${x}"><img src="${mkI(IMG[x])}" alt=""><b>${RES_DE[x]}</b><small>${Math.floor(avail(0,x))} frei</small></button>`).join('')}</div>
        <div class="mwamt">${[100,250,500,1000].map(n=>`<button class="${!G.ofAll&&a===n?'on':''}${avail(0,r)<n?' off':''}" data-a="ofa-${n}">${n}</button>`).join('')}<button class="${G.ofAll?'on':''}" data-a="ofa-all">Alles</button></div></div>
      <div class="mwmid"><div class="mwscale">⚖</div><div class="mwsum"><b>${a}</b><img src="${mkI(IMG[r])}" alt=""></div><div class="mwarr">⟶</div><div class="mwsum g"><b>${pr}</b>${gI}</div></div>
      <div class="mwside"><small class="mwlab">Du möchtest</small>
        <div class="mwgold">${gI}<b>${pr}</b><small>Gold</small></div>
        <div class="mwpl">${['Günstig','Fair','Teuer'].map((n,k)=>`<button class="${k===L?'on':''}" data-a="ofl-${k}"><small>${n}</small><b>${PL[k]}</b></button>`).join('')}</div>
        <small class="mwnote">${['Schnell weg – viele bieten','Fairer Preis – gern geboten','Teuer – nur wer es dringend braucht'][L]}</small></div></div>
      <div class="mwfoot"><button class="mwgo${can?'':' off'}" data-a="ofpost">${mine.length>=OF_MAX?'Höchstens '+OF_MAX+' Angebote gleichzeitig':av<a?'Nicht genug '+RES_DE[r]+' frei':`${a} ${RES_DE[r]} für ${pr} Gold anbieten`}</button>
        <small class="mwhint">🔒 Die Ware bleibt gesperrt im Lager, bis du ein Gebot annimmst · Neutrale zahlen 20 % Zoll</small></div>`; }
  else if(tab==='bids'){
    h+=`<div class="mwgrid">`+[0,1,2].map(k=>{ const f=mine[k]; if(!f) return `<div class="mwoc empty" data-a="mkt-sell"><span>＋</span><small>Freier Platz<br>Ware anbieten</small></div>`;
      const B=bidsOf(f).slice(0,4);
      return `<div class="mwoc"><div class="mwoh"><img src="${mkI(IMG[f.r])}" alt=""><span><b>${f.a} ${RES_DE[f.r]}</b><small>Wunsch ${f.price} Gold</small></span><button class="mwdel" data-a="ofdel-${f.id}" aria-label="zurückziehen">✕</button></div>`
        +(B.length?B.map((b,n)=>{ const p=G.players[b.by], ki=kingImg(p), al=relOf(b.by)==='ally';
          return `<div class="mwbid${n===0?' best':''}">${ki?`<img class="mwk" src="${ki}" alt="">`:''}<span class="mwbn"><b>${NM(p)}</b><small class="${al?'al':'ne'}">${al?'Verbündet':'Neutral · −20 % Zoll'}</small></span><span class="mwbg"><img src="${mkI(IMG[b.r])}" alt=""><b>${b.a}</b>${b.r!=='gold'?`<small>≈ ${b.gold} Gold</small>`:''}</span><button class="mwok" data-a="bidok-${b.id}">${n===0?'★':'✓'}</button></div>`; }).join('')
          :`<p class="mwwait">⏳ Die Länder schauen sich dein Angebot an …</p>`)+`</div>`; }).join('')+`</div>`; }
  else { const fr=G.ofF||'all', L=(G.offers||[]).filter(f=>f.from!==0 && canTrade(f.from) && (fr==='all'||f.r===fr)).sort((x,y)=>ofPrice(x,0).pay/x.a-ofPrice(y,0).pay/y.a).slice(0,6);
    h+=`<div class="mwflt">${['all',...OF_RES].map(x=>`<button class="${x===fr?'on':''}" data-a="off-${x}">${x==='all'?'Alle':`<img src="${mkI(IMG[x])}" alt="">${RES_DE[x]}`}</button>`).join('')}</div>`
      +(L.length?`<div class="mwgrid six">`+L.map(f=>{ const p=G.players[f.from], P=ofPrice(f,0), ki=kingImg(p), fair=Math.round(fairP(f.r)*f.a/100), d=Math.round((P.pay/fair-1)*100);
        return `<div class="mwbuy"><div class="mwbt">${ki?`<img class="mwk" src="${ki}" alt="">`:''}<span class="mwbn"><b>${NM(p)}</b><small class="${P.t?'ne':'al'}">${P.t?'Neutral · +20 % Zoll':'Verbündet'}</small></span></div>
          <div class="mwbw"><img src="${mkI(IMG[f.r])}" alt=""><b>${f.a}</b><small>${RES_DE[f.r]}</small><em class="${d<=0?'up':'dn'}">${d<=0?'günstig':d<15?'fair':'teuer'}</em></div>
          ${(sb=>sb?`<div class="mwsea">🛶 ${sb}${!dockOf(f.from)&&G.dip[f.from]&&G.dip[f.from].state!=='enemy'?` <button class="mwgo sm ask" data-a="askdock-${f.from}">${G.dip[f.from].wantDock?'⏳ baut schon':'Fischerhütte erbitten'}</button>`:''}</div>`:`<button class="mwgo sm${P0.res.gold<P.pay?' off':''}" data-a="ofbuy-${f.id}">${gI}${P.pay} · Kaufen</button>`)(seaBlock(f.from,0))}</div>`; }).join('')+`</div>`
      : `<p class="mwempty">Gerade bietet niemand etwas an. Verbündete und neutrale Länder stellen von Zeit zu Zeit ihre Überschüsse ein – schau später wieder vorbei.</p>`); }
  el.innerHTML=h+`</div></div>`;
  el.querySelectorAll('[data-a]').forEach(b=>{ b.onclick=ev=>{ ev.stopPropagation(); if(b.classList.contains('off')) { EE.sfx('error',.4); return; } action(b.dataset.a); }; });
  el.onclick=ev=>{ if(ev.target===el) closeMkt(); }; }
const OX_SVG = '<svg viewBox="0 0 24 24"><path d="M4 11c0-3 3-4 8-4s8 1 8 4v3h-2v4h-2v-4H8v4H6v-4H4z" fill="#8a5a2b"/><path d="M3 8c1-2 3-2 4-1M21 8c-1-2-3-2-4-1" stroke="#e8dcc0" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="12" cy="15.5" r="1.4" fill="#e8b64a"/></svg>';
/* ---------- OCHSE als Hilfstier: steht als Sammelstelle bei den Bürgern, sie laden bei ihm ab statt weit zum Lager zu laufen;
   ist er voll (60), bringt er alles zum Lager und kommt zurück ---------- */
function oxLoad(o){ return o.load ? o.load.food+o.load.wood+o.load.stone+o.load.gold : 0; }
/* V1.10: Ochsen arbeiten automatisch – jeder freie Ochse stellt sich zu einer Arbeitsgruppe (Bürger, Holzfäller, Steinmetze, Jäger, Goldsucher …),
   mehrere Ochsen verteilen sich auf mehrere Gruppen; ist an einer Stelle nichts mehr zu tun, zieht er weiter. Nie untätig. */
function oxPickSite(u){
  const cl=new Map();
  for(const w of G.units){ if(w.owner!==u.owner||w.dead||w.kind==='ox'||w.state!=='gather'||!w.target||!w.target.alive) continue;
    const r=w.target, k=Math.round(r.x/14)+','+Math.round(r.z/14); let c=cl.get(k); if(!c){ c={n:0,x:0,z:0}; cl.set(k,c); } c.n++; c.x+=r.x; c.z+=r.z; }
  if(!cl.size) return null;
  let best=null, bs=-1e9;
  for(const c of cl.values()){ c.x/=c.n; c.z/=c.n;
    let dd=1e9; for(const b of G.builds){ if(b.owner!==u.owner||b.built<1||b.dead||!BUILD[b.kind].drop) continue; dd=Math.min(dd,Math.hypot(b.x-c.x,b.z-c.z)); }
    let taken=0; for(const o of G.units){ if(o===u||o.kind!=='ox'||o.owner!==u.owner||o.dead) continue; const s2=o.station||o.goal; if(s2 && Math.hypot(s2.x-c.x,s2.z-c.z)<12) taken++; }
    const sc=c.n*3 + Math.min(dd,60)*.25 - taken*12;
    if(sc>bs){ bs=sc; best=c; } }
  return best; }
function oxAuto(u){ if(u.manualT && G.t-u.manualT<90) return false; const c=oxPickSite(u); if(!c) return false;
  const tx=c.x+1.6, tz=c.z+1.2; if(u.station && Math.hypot(u.station.x-tx,u.station.z-tz)<6) return false;
  // V1.0: realistisch – ein Arbeiter der Gruppe holt den freien Ochsen ab und führt ihn zur Arbeitsstelle
  if(Math.hypot(u.x-tx,u.z-tz)>8){ let w=null, wd=1e9;
    for(const v of G.units){ if(v.owner!==u.owner||v.dead||v.kind!=='worker'||v.ageSt==='greis'||v.state!=='gather'||!v.target||!v.target.alive||v.inside) continue;
      if(Math.hypot(v.target.x-c.x,v.target.z-c.z)>14) continue; const d=Math.hypot(v.x-u.x,v.z-u.z); if(d<wd){ wd=d; w=v; } }
    if(w){ w.oxRes=w.target; w.fox=u; w.oxPh=0; w.oxGoal={x:tx,z:tz}; w.state='oxlead'; w.path=null; moveTo(w,u.x,u.z);
      u.caller=w; u.calledT=G.t; u.state='called'; u.path=null; u.siteGoal={x:tx,z:tz}; return true; } }
  u.goal={x:tx,z:tz,tries:0}; u.state='move'; u.path=null; moveTo(u,tx,tz); return true; }
function updateOx(u,dt){
  const m=u.mesh, p=G.players[u.owner]; u.moving=false; if(!u.load) u.load={food:0,wood:0,stone:0,gold:0};
  if(u.state==='move'){ if(followPath(u,dt)){ const gl=u.goal; if(gl && Math.hypot(gl.x-u.x,gl.z-u.z)>2 && gl.tries++<40) moveTo(u,gl.x,gl.z); else { u.station={x:u.x,z:u.z}; u.state='wait'; u.idleLoadT=0; } } }
  else if(u.state==='wait'){ const L=oxLoad(u); if(L>=oxCap() || (L>0 && (u.idleLoadT=(u.idleLoadT||0)+dt)>25)){ u.state='haul'; u.path=null; } }
  else if(u.state==='haul'){ let b=null, bd=1e9; for(const o of G.builds){ if(o.owner!==u.owner||o.built<1||!BUILD[o.kind].drop) continue; const d=Math.hypot(o.x-u.x,o.z-u.z); if(d<bd){ bd=d; b=o; } }
    if(!b){ u.state='wait'; }
    else if(near(u,b.x,b.z,b.size*.5+1.6)){ for(const k in u.load){ u.load[k]=putRes(u.owner,k,u.load[k]); } if(u.owner===0) updateHUD(); u.path=null;   // V1.7: Lager-Limit – was nicht passt, bleibt geladen
      if(u.station){ u.state='back'; moveTo(u,u.station.x,u.station.z); } else u.state='idle'; }
    else { if(!u.path || u.pi>=u.path.length) moveTo(u,b.x,b.z); followPath(u,dt); } }
  else if(u.state==='back'){ if(followPath(u,dt)){ u.state='wait'; u.idleLoadT=0; } }
  else if(u.state==='called'||u.state==='led'){ const w=u.caller;
    if(!w||w.dead||w.state!=='oxlead'||w.fox!==u||G.t-u.calledT>90){ if(w&&w.oxSpd){ w.speed=w.oxSpd; w.oxSpd=null; } u.caller=null; const g=u.siteGoal;
      if(g){ u.goal={x:g.x,z:g.z,tries:0}; u.state='move'; moveTo(u,g.x,g.z); } else u.state='idle'; }
    else if(u.state==='led'){ const dx=w.x-u.x, dz=w.z-u.z, d=Math.hypot(dx,dz);   // geht am Strick hinter dem Arbeiter her
      if(d>1.5){ const st=Math.min(d-1.5,u.speed*dt*1.15); u.x+=dx/d*st; u.z+=dz/d*st; u.face=Math.atan2(dx,dz); u.moving=true; } } }
  else if(u.state!=='idle'){ u.state='idle'; }
  // nie untätig: freie Ochsen suchen sich Arbeit; wartende prüfen, ob an ihrer Stelle noch jemand arbeitet
  u.autoT=(u.autoT||0)-dt;
  if(u.autoT<=0){ u.autoT=3+Math.random()*2;
    if(u.state==='idle'){ if(oxLoad(u)>0){ u.state='haul'; u.path=null; } else oxAuto(u); }
    else if(u.state==='wait'){ const st=u.station||u; const busy=G.units.some(w=>w.owner===u.owner&&!w.dead&&w.kind!=='ox'&&w.state==='gather'&&w.target&&Math.hypot(w.target.x-st.x,w.target.z-st.z)<14);
      if(!busy){ u.lonely=(u.lonely||0)+1; if(u.lonely>=3){ u.lonely=0; if(oxLoad(u)>0){ u.state='haul'; u.path=null; u.station=null; } else oxAuto(u); } } else u.lonely=0; } }
  m.position.set(u.x, getH(u.x,u.z), u.z); let df=u.face-m.rotation.y; df=Math.atan2(Math.sin(df),Math.cos(df)); m.rotation.y+=df*Math.min(1,dt*6);
  u.phase=(u.phase||0)+dt*(u.moving?8*WALK_K:1); if(m.quad && m.visible && !G.farView) poseAnimal(m, u.moving?'move':'idle', u.phase);
  u.ring.position.set(u.x, m.position.y+.06, u.z); u.ring.scale.setScalar(1.6); updateBar(u);
}
// Forschungshaus: große Hornschädel-Hütte mit Thron und Fellgestell davor
function makeElder(color, owner){ const g=new T.Group(); if(MODELS.hutskull){ g.add(modelMesh('hutskull', 4.6)); addDecor(g,'thron', 1.7, 2.1, 1.1, Math.PI*.9); addDecor(g,'fellgestell', -1.9, 1.9, 1.4, .5); return g; } return makeStore(color, owner); }
function makeHunter(color, owner){ const g=new T.Group(); if(MODELS.hunter){ g.add(modelMesh('hunter', 4.0)); addDecor(g,'fellgestell', 1.9, 1.6, 1.3, .6); return g; } return makeStore(color, owner); }
function makeFisher(color, owner){ const g=new T.Group(); if(MODELS.fisher){ g.add(modelMesh('fisher', 4.2)); return g; } return makeStore(color, owner); }
function makePen(color, owner){ const g=new T.Group(); if(MODELS.pen){ g.add(modelMesh('pen', 5.2)); return g; } return makeStore(color, owner); }
// Heiligtum: Steinthron in der Mitte, ringsum ein Kreis aus aufrechten Steinen
function makeShrine(color, owner){ const g=new T.Group();
  if(MODELS.throne2){ const t=modelMesh('throne2', 1.6); g.add(t); }
  if(MODELS.rock){ for(let i=0;i<7;i++){ const a=i/7*6.283+.3, st=modelMesh('rock', .9); st.scale.y*=2.4; st.position.set(Math.cos(a)*1.9,0,Math.sin(a)*1.9); st.rotation.y=a*2; g.add(st); } }
  else { for(let i=0;i<7;i++){ const a=i/7*6.283; g.add(mesh(new T.BoxGeometry(.45,1.6,.35), mat(0x8a8478), Math.cos(a)*1.9,.8,Math.sin(a)*1.9)); } }
  return g; }
function makeMine(kind){ const g=new T.Group(); if(kind==='ironmine' && MODELS.goldmine){ const m=modelMesh('goldmine',4.4); m.rotation.y=Math.PI; m.traverse(o=>{ if(o.isMesh && o.material){ o.material=o.material.clone(); if(o.material.color) o.material.color.multiplyScalar(.82); } }); g.add(m); return g; }   // V1.2: Eisenmine = Minen-Eingang, etwas dunkler
  if(MODELS[kind]){ const m=modelMesh(kind, kind==='quarry'?4.6:4.4); if(kind==='goldmine') m.rotation.y=Math.PI; g.add(m); } else { const r=makeRock(Math.random, MINE_TYPE[kind]||'stone'); r.scale.multiplyScalar(1.6); g.add(r); } return g; }
function makeLumber(color, owner){ const g=new T.Group();
  if(MODELS.h_stroh){ const h=modelMesh('h_stroh', 3.4); h.position.x=-.4; g.add(h); }
  const lm=mat(0x7a5232), cm=mat(0xc9a77a);   // Holzstapel neben der Hütte
  for(let i=0;i<6;i++){ const r=i<3?0:i<5?1:2, k=i<3?i:i<5?i-3:0; const c=mesh(new T.CylinderGeometry(.22,.22,2.2,8), lm, 1.55, .22+r*.38, -.9+k*.46+r*.23); c.rotation.x=Math.PI/2; g.add(c);
    const e=mesh(new T.CircleGeometry(.2,8), cm, 1.55, .22+r*.38, .2-.9+k*.46+r*.23+.9); e.visible=false; g.add(e); }
  addDecor(g,'werkzeuge', 1.5, 1.4, .9, .4); return g; }
function makeGoldhut(color, owner){ const g=new T.Group();
  if(MODELS.tent2){ g.add(modelMesh('tent2', 3.3)); } else if(MODELS.h_tropen){ g.add(modelMesh('h_tropen', 3.3)); }
  addDecor(g,'ore', 1.6, 1.3, 1.0, .7); addDecor(g,'werkzeuge', -1.5, 1.4, .8, -.5); return g; }
function makeForester(color, owner){ const g=new T.Group(); if(MODELS.forester){ g.add(modelMesh('forester', 4.2)); return g; } return makeStore(color, owner); }
function makeMason(color, owner){ const g=new T.Group(); if(MODELS.mason){ g.add(modelMesh('mason', 4.2)); return g; } return makeStore(color, owner); }
function makeMarket(color, owner){ const g=new T.Group(); if(MODELS.market){ g.add(modelMesh('market', 4.4)); addDecor(g,'trog', 1.6, 1.8, 1.1, .4); return g; } return makeStore(color, owner); }
function makeStore(color, owner){
  geos();
  const g = new T.Group();
  const sk = variant(((owner|0)*5+G.builds.length)%97, ['store','store2','store3']);
  if(sk){ const m=modelMesh(sk, 4.3); g.add(m); return g; }
  const base = mesh(GEO.box, mat(0x7a4d28), 0,.15,0); base.scale.set(2.6,.3,2.4); g.add(base);
  for(let i=0;i<4;i++){ const l=mesh(new T.CylinderGeometry(.16,.16,1.6,6), mat(0x9a6232), -.4,.48+i*.0,-.7+i*.34); l.rotation.z=Math.PI/2; g.add(l); }
  for(let i=0;i<3;i++){ const l=mesh(new T.CylinderGeometry(.16,.16,1.6,6), mat(0x8a5428), -.4,.78,-.53+i*.34); l.rotation.z=Math.PI/2; g.add(l); }
  const r = mesh(GEO.rock, mat(0x9aa1a8), .75,.55,.4); r.scale.set(.55,.45,.5); g.add(r);
  const r2 = mesh(GEO.rock, mat(0x8a7a55), .8,.5,-.5); r2.scale.set(.4,.35,.4); g.add(r2);
  for(const [x,z] of [[-1.2,-1.1],[1.2,-1.1],[-1.2,1.1],[1.2,1.1]]){ const p=mesh(GEO.box, mat(0x5a3818), x,1,z); p.scale.set(.12,1.7,.12); g.add(p); }
  const roof = mesh(GEO.box, mat(0xc9a14e), 0,1.9,0); roof.scale.set(2.8,.12,2.6); roof.rotation.z=.08; g.add(roof);
  const band = mesh(GEO.box, mat(color), 0,1.75,1.32); band.scale.set(.6,.18,.04); g.add(band);
  return g;
}


/* ============================================================
   3D-MODELLE (eigene, verkleinerte GLB-Dateien)
   ============================================================ */
const SE_HD = !!(window.SE_DESKTOP || /[?&]hd=1/.test(location.search));   // window.SE_DESKTOP kommt aus preload.js der PC-Fassung   // V1.0: PC/Steam-Fassung lädt Original-Modelle aus models_hd/
const MODEL_FILES = { chief:'models/haeuptling.glb', shaman:'models/schamane.glb', healer:'models/heiler.glb', torSt:'models/tor_steinzeit.glb', staff:'models/kronenstab.glb', torchSt:'models/fackel_steinzeit.glb', quarry:'models/steinbruch.glb', goldmine:'models/goldmine.glb', floss:'models/floss.glb', forester:'models/foerster.glb', mason:'models/steinmetz.glb', hunter:'models/jaegerhuette.glb', fisher:'models/fischerhuette.glb', pen:'models/viehgehege.glb', throne2:'models/steinthron.glb', h_bambus:'models/haus_bambus.glb', h_stroh:'models/haus_stroh.glb', h_tropen:'models/haus_tropen.glb', aurochs:'models/stier.glb', ox:'models/ochse.glb', tent2:'models/zelt2.glb', hutskull:'models/hornschaedel_huette.glb', market:'models/fellunterstand.glb', fishrack:'models/fischgestell.glb', bushes:'models/buesche.glb', blooms:'models/blumen.glb', lioness:'models/loewin.glb', lion2:'models/loewe2.glb', cheetah:'models/gepard.glb', turtle:'models/schildkroete.glb', dog1:'models/hund_schwarz.glb', dog2:'models/hund_berner.glb', dog3:'models/hund_braunweiss.glb', cat:'models/katze.glb', shark1:'models/bullenhai.glb', shark2:'models/weisser_hai.glb', sheep:'models/schaf.glb', wolf:'models/wolf.glb', lion:'models/loewe.glb', elephant:'models/elefant.glb', croc:'models/krokodil.glb', tc:'models/rundhuette.glb', house:'models/rundhuette.glb', store:'models/steinhaus.glb', barracks:'models/zahnhaus.glb', fence:'models/zaun.glb', rock:'models/monolith.glb', ore:'models/erz.glb', mono:'models/monolith.glb', cavem:'models/hoehlenmann.glb', bigtc:'models/grosse_huette.glb', tent:'models/zelt.glb', store2:'models/vorratshuette.glb', store3:'models/kornspeicher.glb', barr1:'models/festung.glb', barr2:'models/aussenposten.glb', barr3:'models/zahnhaus2.glb', w_spear:'models/speer.glb', w_axe:'models/steinaxt.glb', w_bow:'models/langbogen.glb', banner:'models/banner.glb', bank:'models/bank.glb', thron:'models/thron.glb', werkzeuge:'models/werkzeuge.glb', leiter:'models/leiter.glb', trog:'models/trog.glb', fellgestell:'models/fellgestell.glb', barrikade:'models/barrikade.glb', antelope:'models/antilope.glb', rabbit:'models/hase.glb', horse:'models/pferd.glb', cavef:'models/hoehlenfrau.glb', warrior:'models/krieger.glb', palisade:'models/zaun_knochen.glb', fire:'models/lagerfeuer.glb', tower:'models/wachturm.glb', dolphin:'models/delfin.glb', fish:'models/fisch.glb', bird:'models/vogel.glb' };
const MODELS = {};
let modelsReady = null;
const TEX_Q=()=>[{max:1024,an:2},{max:2048,an:4},{max:4096,an:8}][((window.EE&&EE.S&&EE.S.tex)??1)|0]||{max:2048,an:4};
function parseGLB(buf){
  const dv = new DataView(buf), jl = dv.getUint32(12,true);
  const j = JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl)));
  const binOff = 20+jl+8;
  const view = i => { const bv=j.bufferViews[i]; return {off:binOff+(bv.byteOffset||0), len:bv.byteLength}; };
  const accArr = i => { const a=j.accessors[i], v=view(a.bufferView), n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type];
    const C = a.componentType===5126?Float32Array:a.componentType===5125?Uint32Array:Uint16Array;
    return new C(buf.slice(v.off, v.off + a.count*n*C.BYTES_PER_ELEMENT)); };
  const pr = j.meshes[0].primitives[0], at = pr.attributes;
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(accArr(at.POSITION),3));
  if(at.NORMAL!=null) geo.setAttribute('normal', new T.BufferAttribute(accArr(at.NORMAL),3));
  if(at.COLOR_0!=null){ const col=accArr(at.COLOR_0);
    // V2.64: Farbmodelle (Farbe je Ecke) wirkten aus der Ferne krümelig – Farben mit den Nachbarecken weich mischen
    if(!(j.images && j.images.length) && pr.indices!=null){ const idx=accArr(pr.indices), nv=col.length/3, C=new Float32Array(col);
      for(let it=0; it<2; it++){ const S=new Float32Array(C), N=new Float32Array(nv).fill(1);
        for(let i=0;i<idx.length;i+=3){ const a=idx[i], b=idx[i+1], c=idx[i+2];
          for(const [p,q] of [[a,b],[b,c],[c,a]]){ S[p*3]+=C[q*3]; S[p*3+1]+=C[q*3+1]; S[p*3+2]+=C[q*3+2]; S[q*3]+=C[p*3]; S[q*3+1]+=C[p*3+1]; S[q*3+2]+=C[p*3+2]; N[p]++; N[q]++; } }
        for(let v=0;v<nv;v++){ C[v*3]=S[v*3]/N[v]; C[v*3+1]=S[v*3+1]/N[v]; C[v*3+2]=S[v*3+2]/N[v]; } }
      geo.setAttribute('color', new T.BufferAttribute(C,3)); }
    else geo.setAttribute('color', new T.BufferAttribute(col,3)); }
  if(at.TEXCOORD_0!=null) geo.setAttribute('uv', new T.BufferAttribute(accArr(at.TEXCOORD_0),2));
  geo.setIndex(new T.BufferAttribute(accArr(pr.indices),1));
  if(at.NORMAL==null) geo.computeVertexNormals();
  geo.computeBoundingBox();
  const bb = geo.boundingBox, c = new T.Vector3(); bb.getCenter(c);
  geo.translate(-c.x, -bb.min.y, -c.z); geo.computeBoundingBox();
  const mat = new T.MeshLambertMaterial({side:T.DoubleSide, vertexColors: at.COLOR_0!=null});
  let texP = Promise.resolve();
  if(j.images && j.images.length){
    const v = view(j.images[0].bufferView);
    const blob = new Blob([new Uint8Array(buf, v.off, v.len)], {type:j.images[0].mimeType||'image/jpeg'});
    texP = new Promise(res=>{ const img=new Image(); img.onload=()=>{ const tq=TEX_Q(); let src=img;
      // V1.0: Einstellung „Texturen“ – Niedrig 1024 (gut erkennbar), Mittel/Hoch volle 2048
      if(Math.max(img.width,img.height)>tq.max){ const f=tq.max/Math.max(img.width,img.height), c=document.createElement('canvas'); c.width=Math.round(img.width*f); c.height=Math.round(img.height*f); const x=c.getContext('2d'); x.imageSmoothingQuality='high'; x.drawImage(img,0,0,c.width,c.height); src=c; }
      const t=new T.Texture(src); t.flipY=false; t.colorSpace=T.SRGBColorSpace; t.anisotropy=tq.an; t.needsUpdate=true; mat.map=t; mat.needsUpdate=true; res(); }; img.onerror=res; img.src=URL.createObjectURL(blob); });
  }
  return texP.then(()=>({geo, mat}));
}
// Grafik „Niedrig“: Gebäude in einfacher Fassung (models/niedrig/), ab „Mittel“ volle Qualität
const MODEL_LOW = new Set(['torSt','ore','aurochs','ox','tent2','hutskull','market','fishrack','bushes','blooms','lioness','lion2','cheetah','turtle','dog1','dog2','dog3','cat','shark1','shark2','sheep','wolf','lion','elephant','croc','antelope','bank','banner','barr1','barr2','barr3','barrikade','bigtc','bird','cavef','cavem','dolphin','fellgestell','fence','fire','fish','horse','house','leiter','palisade','rabbit','store','store2','store3','tc','tent','thron','tower','trog','warrior','werkzeuge']);   // Niedrig = einfache Fassung, sonst HD-Texturen (V1.78)
let modelsLow = null, modelsTex = null;
window.EE_MODEL_LIST=()=>{ const l=Object.values(ANT_FILES).flatMap(f=>['models/antike/'+f+'.glb','models/antike/niedrig/'+f+'.glb']); for(const [k,f] of Object.entries(MODEL_FILES)){ l.push(f); if(MODEL_LOW.has(k)) l.push(f.replace('models/','models/niedrig/')); } return [...new Set(l)]; };   // für das Offline-Spielen
// Auf „Mittel“ nehmen Tiere, Erz und Deko die schlanke Fassung (viele davon gleichzeitig im Bild), Gebäude bleiben voll
const MID_LOW = new Set(['ore','sheep','wolf','lion','lion2','lioness','cheetah','turtle','elephant','croc','aurochs','ox','dog1','dog2','dog3','cat','shark1','shark2','horse','antelope','rabbit','bird','fish','dolphin','bushes','blooms','fishrack','fellgestell','werkzeuge','trog','leiter','bank','thron','banner']);
const lowFor = (k, gfx) => MODEL_LOW.has(k) && (gfx===0 || (gfx===1 && MID_LOW.has(k)));
function loadModels(gfx){
  const low = gfx===0 ? 0 : gfx===1 ? 1 : 2;
  const tx=((window.EE&&EE.S&&EE.S.tex)??1)|0; if(modelsReady && modelsTex!==tx){ modelsReady=null; modelsLow=null; antReady=null; }   // Texturstufe geändert → neu laden
  modelsTex=tx;
  if(modelsReady && modelsLow===low) return modelsReady;
  const src = window.EE_MODELS || {}, again = modelsReady && modelsLow!==low;
  modelsLow = low;
  const list = Object.entries(MODEL_FILES).filter(([k])=> !again || MODEL_LOW.has(k));
  modelsReady = Promise.all(list.map(([k,f]) => {
    const useLow = lowFor(k, gfx), url = useLow ? (src[k+'_low'] || src[k] || f.replace('models/','models/niedrig/')) : (src[k] || f);   // Einzeldatei ohne niedrige Fassung: volle nehmen
    const hd = SE_HD && !useLow && !src[k] ? f.replace('models/','models_hd/') : null;   // PC-Fassung (.exe): Original-Modelle in voller Qualität, sonst die normalen
    const get = u => fetch(u).then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); });
    return (hd ? get(hd).catch(()=>get(url)) : get(url)).then(parseGLB).then(m=>{ MODELS[k]=m; }).catch(()=>{});
  }));
  return modelsReady;
}
/* V4.33: ANTIKE – Modelle werden erst geladen, wenn ein Volk die Antike erreicht (oder das Spiel dort beginnt) */
const ANT_FILES = { antm:'bauer', antm2:'wanderer', antf:'aegypterin', antf2:'baeuerin', antf3:'roemerin', antf4:'griechin',
  a_tc:'stadtzentrum', a_house:'wohnhaus', a_house2:'wohnhaus2', a_barr:'kaserne', a_tower:'wachturm', a_temple:'tempel', a_lumber:'holzfaeller', a_mason:'steinmetz',
  a_goldmine:'goldmine', a_hunter:'jaeger', a_fisher:'fischer', a_market:'markt', a_forester:'foerster', a_goldhut:'goldsucher', a_store:'lager', a_pen:'stall', a_quarry:'steinbruch' };
let antReady=null;
let antKey='';
function loadAntike(){ const ky=(((window.EE&&EE.S&&EE.S.gfx)|0)===0)+'/'+(((window.EE&&EE.S&&EE.S.tex)??1)|0); if(antReady && antKey!==ky) antReady=null; antKey=ky; if(antReady) return antReady;
  const low=((window.EE&&EE.S&&EE.S.gfx)|0)===0;   // Grafik „Niedrig“: schlanke Fassung, sonst volle Qualität wie die Steinzeit
  antReady=Promise.all(Object.entries(ANT_FILES).map(([k,f])=>fetch('models/antike/'+(low?'niedrig/':'')+f+'.glb').then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(parseGLB).then(m=>{ MODELS[k]=m; }).catch(()=>{})));
  return antReady; }
const ANT_KIND = { tc:[['a_tc'],6.4], house:[['a_house','a_house2'],3.7], barracks:[['a_barr'],4.6], tower:[['a_tower'],3.0], elder:[['a_temple'],4.8], shrine:[['a_temple'],4.2],
  lumber:[['a_lumber'],4.0], mason:[['a_mason'],4.2], goldmine:[['a_goldmine'],4.4], hunter:[['a_hunter'],4.0], fisher:[['a_fisher'],4.2], market:[['a_market'],4.4],
  forester:[['a_forester'],4.2], goldhut:[['a_goldhut'],3.6], store:[['a_store'],4.3], pen:[['a_pen'],5.2], quarry:[['a_quarry'],4.6] };
function makeAnt(kind, color, owner, seed){
  const e=ANT_KIND[kind]; if(!e || (G.era|0)<1) return null;
  const k=e[0][((seed==null?((owner|0)*3+G.builds.length):seed)>>>0)%e[0].length]; if(!MODELS[k]) return null;
  const g=new T.Group(), m=modelMesh(k, e[1]); g.add(m);
  if(kind==='goldhut' && !MODELS[k].lit){ MODELS[k].lit=1; MODELS[k].mat=MODELS[k].mat.clone(); MODELS[k].mat.color=new T.Color(1.9,1.8,1.65); m.material=MODELS[k].mat; }   // Minentor ist sehr dunkel
  if(kind==='tower'){ const bb=MODELS[k].geo.boundingBox, sc=m.scale.x; g.platY=(bb.min.y+(bb.max.y-bb.min.y)*.72)*sc; g.slotX=(bb.max.x-bb.min.x)*sc*.2; g.slotZ=(bb.max.z-bb.min.z)*sc*.22; }
  if(kind==='tc'){ const civ=G.players[owner] && G.players[owner].civ;
    g.flag = civ ? civFlag(g, civ, color, 2.6, 0, 2.4, 4.6) : teamFlag(g, color, 2.6, 0, 2.4, 4.0);
    const fire=makeCampfire(); fire.position.set(0,0,4.2); fire.noPool=true; g.add(fire); g.fire=fire.flames; g.fireFx=fire; }
  return g; }
// Beim Wechsel in die Antike bekommen alle bestehenden Gebäude ihr Antike-Aussehen
function antSwap(){ if((G.era|0)<1) return; loadAntike().then(()=>{ if(!G || !G.builds || (G.era|0)<1) return;
  for(const b of G.builds){ if(b.dead || b.antM || !ANT_KIND[b.kind] || !b.mesh) continue;
    const old=b.mesh, nm=makeAnt(b.kind, COLORS[b.owner], b.owner, (b.owner|0)*3+Math.round(b.x*7+b.z*13)); if(!nm) continue;
    nm.position.copy(old.position); nm.rotation.copy(old.rotation); nm.visible=old.visible; nm.scale.y=old.scale.y;
    if(b.built<1) nm.traverse(o=>{ if(o.material && o.isMesh){ o.material=o.material.clone(); o.material.transparent=true; o.material.opacity=.55; } });
    const par=old.parent; if(par){ par.remove(old); par.add(nm); }
    if(old.fireFx && old.fireFx.light && old.fireFx.light.parent) old.fireFx.light.parent.remove(old.fireFx.light);
    for(const k of ['doors','open']) if(old[k]!==undefined && nm[k]===undefined) nm[k]=old[k];
    nm.userData=old.userData; b.mesh=nm; b.antM=true; }
  try{ drawPanel(); }catch(_){} }); }
function modelMesh(k, width){
  const m = MODELS[k]; const bb = m.geo.boundingBox;
  const s = width / Math.max(bb.max.x-bb.min.x, bb.max.z-bb.min.z);
  const o = new T.Mesh(m.geo, m.mat); o.scale.setScalar(s); o.castShadow=true; o.receiveShadow=true;
  return o;
}
/* ============================================================
   PFLANZEN: Laubbaum, Nadelbaum, Palme, Beerenbusch (selbst gebaut, mit Blätter-Textur und Wind)
   ============================================================ */
let FLORA = null;
function floraAtlas(){
  const W=1024, H=512, cv=document.createElement('canvas'); cv.width=W; cv.height=H; const x=cv.getContext('2d');
  const R=rng(4711);
  // Rinde (0..256)
  let gr=x.createLinearGradient(0,0,256,0); gr.addColorStop(0,'#4a3222'); gr.addColorStop(.5,'#6e4a30'); gr.addColorStop(1,'#4a3222');
  x.fillStyle=gr; x.fillRect(0,0,256,512);
  for(let i=0;i<260;i++){ const px=R()*256, w=1+R()*3; x.strokeStyle=`rgba(${30+R()*30|0},${20+R()*20|0},${12},${.35+R()*.4})`; x.lineWidth=w; x.beginPath(); x.moveTo(px,0); let yy=0; while(yy<512){ yy+=10+R()*30; x.lineTo(px+(R()-.5)*6,yy); } x.stroke(); }
  for(let i=0;i<120;i++){ x.fillStyle=`rgba(${140+R()*40|0},${110+R()*30|0},${80},.18)`; x.fillRect(R()*256,R()*512,2+R()*5,6+R()*16); }
  // Palmenstamm (256..512): Ringe
  x.fillStyle='#8a6a44'; x.fillRect(256,0,256,512);
  for(let y=0;y<512;y+=16){ const g=x.createLinearGradient(0,y,0,y+16); g.addColorStop(0,'#5a4128'); g.addColorStop(.35,'#9c7a50'); g.addColorStop(1,'#6e5233'); x.fillStyle=g; x.fillRect(256,y,256,16);
    for(let k=0;k<14;k++){ x.fillStyle='rgba(50,34,20,.35)'; x.fillRect(256+R()*256, y+R()*4, 6+R()*14, 2); } }
  // Laubbüschel (512..768, oben) und kleinblättriges Büschel (512..768, unten)
  const clump=(ox,oy,S,cols,leafL,leafW,count)=>{
    for(let i=0;i<count;i++){
      const a=R()*6.283, rr=Math.pow(R(),.65)*S*.46, cx=ox+S/2+Math.cos(a)*rr, cy=oy+S/2+Math.sin(a)*rr*.95;
      const c=cols[(R()*cols.length)|0], sh=.75+ (1-rr/(S*.46))*.35 + (R()-.5)*.15;
      x.save(); x.translate(cx,cy); x.rotate(R()*6.283);
      x.fillStyle=`rgb(${c[0]*sh|0},${c[1]*sh|0},${c[2]*sh|0})`;
      const L=leafL*(.7+R()*.6), Wd=leafW*(.7+R()*.6);
      x.beginPath(); x.moveTo(-L/2,0); x.quadraticCurveTo(0,-Wd,L/2,0); x.quadraticCurveTo(0,Wd,-L/2,0); x.fill();
      x.strokeStyle='rgba(20,40,10,.35)'; x.lineWidth=.8; x.beginPath(); x.moveTo(-L/2,0); x.lineTo(L/2,0); x.stroke();
      x.restore();
    }
  };
  clump(512,0,256,[[62,120,40],[78,140,46],[52,104,36],[92,152,58],[70,128,44]],24,10,900);
  clump(512,256,256,[[70,130,46],[88,150,56],[60,116,40],[104,160,66]],15,7,1300);
  // Tannen-Nadeln (768..1024, oben): dichte Nadeln, unten gezackter Rand
  { x.fillStyle='#24502c'; x.fillRect(768,0,256,200);
    for(let i=0;i<2600;i++){ const px=768+R()*256, py=R()*200, L=5+R()*9, g=60+R()*60|0;
      x.strokeStyle=`rgb(${20+R()*25|0},${g},${30+R()*20|0})`; x.lineWidth=1.5; x.beginPath(); x.moveTo(px,py); x.lineTo(px+(R()-.5)*4, py+L); x.stroke(); }
    for(let k=0;k<16;k++){ const cx=768+k*16+8, d=200+18+R()*30; x.fillStyle='#2a5a30'; x.beginPath(); x.moveTo(cx-9,198); x.lineTo(cx,d); x.lineTo(cx+9,198); x.fill();
      for(let i=0;i<30;i++){ const py=198+R()*(d-200), w=(1-(py-198)/(d-198))*8; x.strokeStyle=`rgb(${26+R()*20|0},${70+R()*50|0},${34})`; x.lineWidth=1.3; x.beginPath(); x.moveTo(cx+(R()-.5)*w*2,py); x.lineTo(cx+(R()-.5)*w*2,py+5); x.stroke(); } } }
  // Palmwedel (768..1024, unten): Mittelrippe entlang u
  { const oy=256+128; x.strokeStyle='#6a7a2a'; x.lineWidth=4; x.beginPath(); x.moveTo(770,oy); x.lineTo(1020,oy); x.stroke();
    for(let i=0;i<70;i++){ const t=i/70, px=772+t*246, L=(1-Math.pow(t,1.4)*.8)*(60+R()*18);
      for(const side of [-1,1]){ const g=110+R()*40|0; x.strokeStyle=`rgb(${50+R()*20|0},${g},${36})`; x.lineWidth=4.5*(1-t*.5);
        x.beginPath(); x.moveTo(px,oy); x.quadraticCurveTo(px+L*.35, oy+side*L*.45, px+L*.55, oy+side*L*.95); x.stroke(); } } }
  const t=new T.CanvasTexture(cv); t.colorSpace=T.SRGBColorSpace; t.anisotropy=8; t.flipY=false;
  return t;
}
// Geometrie-Baukasten
function GB(){ return {p:[],n:[],u:[],c:[],i:[]}; }
function gbAdd(g,p,n,u,c){ g.p.push(p[0],p[1],p[2]); g.n.push(n[0],n[1],n[2]); g.u.push(u[0],u[1]); g.c.push(c,c,c); return g.p.length/3-1; }
function gbCyl(g, pts, rads, seg, u0, u1, vRep, shade){
  const base=g.p.length/3;
  for(let s=0;s<pts.length;s++){
    const [px,py,pz]=pts[s], r=rads[s], v=s/(pts.length-1)*vRep;
    for(let k=0;k<=seg;k++){ const a=k/seg*6.283, cx=Math.cos(a), cz=Math.sin(a);
      gbAdd(g,[px+cx*r,py,pz+cz*r],[cx,.15,cz],[u0+(u1-u0)*k/seg, v], shade*(s===0?.7:1)); }
  }
  for(let s=0;s<pts.length-1;s++) for(let k=0;k<seg;k++){ const a=base+s*(seg+1)+k, b=a+1, c=a+seg+1, d=c+1; g.i.push(a,c,b, b,c,d); }
}
// Blätterkarte: Quadrat um Mittelpunkt, Normalen zeigen kugelig vom Kronenzentrum weg (weiches Licht)
function gbCard(g, ctr, axU, axV, size, uv, crown, shade){
  const [u0,v0,u1,v1]=uv, idx=[];
  for(const [su,sv,uu,vv] of [[-1,-1,u0,v0],[1,-1,u1,v0],[1,1,u1,v1],[-1,1,u0,v1]]){
    const p=[ctr[0]+(axU[0]*su+axV[0]*sv)*size/2, ctr[1]+(axU[1]*su+axV[1]*sv)*size/2, ctr[2]+(axU[2]*su+axV[2]*sv)*size/2];
    let n=[p[0]-crown[0], (p[1]-crown[1])*1.3+.4, p[2]-crown[2]]; const L=Math.hypot(...n)||1; n=n.map(v=>v/L);
    idx.push(gbAdd(g,p,n,[uu,vv],shade*(.82+.3*Math.max(0,(p[1]-crown[1])/size+.3))));
  }
  g.i.push(idx[0],idx[1],idx[2], idx[0],idx[2],idx[3]);
}
function randAxes(R){
  const a=R()*6.283, b=(R()-.5)*2.2, n=[Math.cos(a)*Math.cos(b), Math.sin(b), Math.sin(a)*Math.cos(b)];
  let u=[-n[2],0,n[0]]; let L=Math.hypot(...u)||1; u=u.map(v=>v/L);
  const v=[n[1]*u[2]-n[2]*u[1], n[2]*u[0]-n[0]*u[2], n[0]*u[1]-n[1]*u[0]];
  const r=R()*6.283, c=Math.cos(r), s=Math.sin(r);
  return [[u[0]*c+v[0]*s,u[1]*c+v[1]*s,u[2]*c+v[2]*s],[v[0]*c-u[0]*s,v[1]*c-u[1]*s,v[2]*c-u[2]*s]];
}
function gbBlob(g, c, r, C, det){
  const ico=new T.IcosahedronGeometry(1,det==null?1:det), p=ico.attributes.position, base=g.p.length/3, [u0,v0,u1,v1]=UV_LEAF;
  for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i), k=.85+hash2(x*3,z*3,y*5)*.3;
    const pp=[c[0]+x*r*k, c[1]+y*r*.85*k, c[2]+z*r*k]; let n=[pp[0]-C[0],(pp[1]-C[1])*1.3+.4,pp[2]-C[2]]; const L=Math.hypot(...n)||1;
    gbAdd(g, pp, n.map(v=>v/L), [u0+(u1-u0)*(.35+.3*(x*.5+.5)), v0+(v1-v0)*(.35+.3*(z*.5+.5))], .62+.25*(y*.5+.5)); }
  const ix=ico.index ? ico.index.array : [...Array(p.count).keys()];
  for(let i=0;i<ix.length;i++) g.i.push(base+ix[i]);
  ico.dispose();
}
function gbGeo(g){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(g.p,3)); geo.setAttribute('normal', new T.Float32BufferAttribute(g.n,3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(g.u,2)); geo.setAttribute('color', new T.Float32BufferAttribute(g.c,3));
  geo.setIndex(g.i); geo.computeBoundingBox(); geo.computeBoundingSphere(); return geo;
}
const UV_BARK=[0,0,.25,1], UV_PALMT=[.25,0,.5,1], UV_LEAF=[.5,0,.75,.5], UV_LEAF2=[.5,.5,.75,1], UV_FIR=[.75,0,1,.5], UV_FROND=[.75,.5,1,1];
function makeBroadleaf(R, small, lod){
  const g=GB(), H=small?2.4:3.4;
  const tr=[[0,0,0],[.05,H*.35,.03],[-.04,H*.7,.06],[.08,H,0]];
  gbCyl(g, lod?[[0,0,0],[0,H,0]]:tr, lod?[.3,.15]:[.34,.26,.2,.15], lod?5:8, 0,.25, 1, .9);
  const crowns=[[0,H+1.6,0,1.9]];
  for(let b=0;b<4;b++){ const a=b/4*6.283+R()*.8, y=H*.75+R()*H*.25, L=1.3+R()*.5, ex=Math.cos(a)*L, ez=Math.sin(a)*L, ey=y+.9+R()*.6;
    if(!lod) gbCyl(g, [[0,y,0],[ex*.5,y+.45,ez*.5],[ex,ey,ez]], [.13,.09,.05], 5, 0,.25, 1, .85);
    crowns.push([ex*1.05, ey+.5, ez*1.05, 1.35+R()*.4]); }
  const C=[0,H+1.2,0];
  const LQ=G.gfx===0;
  for(const [cx,cy,cz,r] of crowns){ const n=lod?3:LQ?7:small?10:14;
    for(let k=0;k<n;k++){ const [au,av]=randAxes(R); const a=R()*6.283, e=(R()-.3)*1.4, d=r*(.35+R()*.45);
      const o=[cx+Math.cos(a)*Math.cos(e)*d, cy+Math.sin(e)*d*.8, cz+Math.sin(a)*Math.cos(e)*d];
      gbCard(g, o, au, av, r*(.9+R()*.4), R()<.7?UV_LEAF:UV_LEAF2, C, .9+R()*.2); }
    gbBlob(g, [cx,cy,cz], r*.78, C, (LQ||lod)?0:1); }
  return gbGeo(g);
}
function makeFir(R, lod){
  const g=GB(), H=8.8;
  gbCyl(g, [[0,0,0],[0,H*.5,0],[0,H,0]], [.3,.18,.04], 7, 0,.25, 1, .85);
  const tiers=lod?4:G.gfx===0?5:7, seg=lod?6:G.gfx===0?8:10, [u0,v0,u1,v1]=UV_FIR;
  for(let t=0;t<tiers;t++){
    const f=t/(tiers-1), yb=1.4+f*(H-2.6), r=2.6*(1-f)+.6, th=2.3-f*.9, yt=yb+th;
    const base=g.p.length/3, rings=[[.06,yt,0],[.55,yt-th*.5,.45],[1,yb,1]];
    for(let ri=0;ri<3;ri++){ const [rf,y,vv]=rings[ri];
      for(let k=0;k<=seg;k++){ const a=k/seg*6.283+t*.5, ca=Math.cos(a), sa=Math.sin(a), wob=ri===2?(.85+R()*.3):1;
        const rr=r*rf*wob, yy=y-(ri===2?R()*.25:0);
        const n=[ca,.75,sa], L=Math.hypot(...n);
        gbAdd(g,[ca*rr,yy,sa*rr],n.map(v=>v/L),[u0+(u1-u0)*(k/seg*2%1||(k?1:0)), v0+(v1-v0)*vv*.99], (.62+.38*ri/2)*(.8+.35*f)); } }
    for(let ri=0;ri<2;ri++) for(let k=0;k<seg;k++){ const a=base+ri*(seg+1)+k, b=a+1, c=a+seg+1, d=c+1; g.i.push(a,b,c, b,d,c); }
  }
  return gbGeo(g);
}
function makePalm(R, lod){
  const g=GB(), H=6.4, lean=.9+R()*.8, pts=[], rads=[];
  for(let s=0;s<=7;s++){ const t=s/7; pts.push([lean*t*t, H*t, 0]); rads.push(.24-.08*t); }
  gbCyl(g, pts, rads, 7, .25,.5, 1, .95);
  const top=pts[7], C=[top[0],top[1],top[2]];
  const fr=lod?6:9;
  for(let f=0;f<fr;f++){ const a=f/fr*6.283+R()*.3, ca=Math.cos(a), sa=Math.sin(a), L=3+R()*.7, seg=lod?2:6, ups=.5+R()*.5;
    const base=g.p.length/3;
    for(let s=0;s<=seg;s++){ const t=s/seg, d=L*t, y=top[1]+ups*Math.sin(t*2.2)*1.0 - t*t*1.9, w=.75*(1-t*.6)+.1;
      const cx=top[0]+ca*d, cz=top[2]+sa*d, sx=-sa*w, sz=ca*w;
      const [u0,v0,u1,v1]=UV_FROND, uu=u0+(u1-u0)*t;
      gbAdd(g,[cx+sx,y-.08*t,cz+sz],[ca*.3,1,sa*.3],[uu,v0],1); gbAdd(g,[cx-sx,y-.08*t,cz-sz],[ca*.3,1,sa*.3],[uu,v1],1); }
    for(let s=0;s<seg;s++){ const a0=base+s*2; g.i.push(a0,a0+1,a0+2, a0+1,a0+3,a0+2); }
  }
  return gbGeo(g);
}
function makeBushGeo(R){
  const g=GB(), C=[0,.55,0];
  for(let k=0;k<16;k++){ const [au,av]=randAxes(R); const a=R()*6.283, r=R()*.55;
    gbCard(g,[Math.cos(a)*r, .5+R()*.45, Math.sin(a)*r], au, av, 1.05+R()*.4, UV_LEAF2, C, .95); }
  return gbGeo(g);
}
function floraMat(tex){
  const m=new T.MeshLambertMaterial({map:tex, vertexColors:true, alphaTest:.45, side:T.DoubleSide});
  const fk='flora'+G.gfx; m.customProgramCacheKey=()=>fk;
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = TERRAIN_T; sh.uniforms.uYear = YEAR_U; sh.uniforms.uNZ = NZ_U; sh.uniforms.uSnow = SNOW_U; sh.uniforms.uFade = FADE_U;
    // Jahreszeiten an den Bäumen: Laubbäume färben sich im Herbst und werden bei Frost kahl, Nadelbäume bekommen Schnee
    sh.fragmentShader = 'uniform vec2 uFade;\nvarying vec3 vSea;\nvarying float vHs;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      {
        float bl = step(.5, vMapUv.x) * step(vMapUv.x, .75);
        if(bl > .5){
          vec3 au = mix(vec3(.95,.55,.12), vec3(.78,.2,.08), vHs); au = mix(au, vec3(.96,.82,.22), step(.72, vHs));
          float lum = dot(diffuseColor.rgb, vec3(.3,.59,.11));
          diffuseColor.rgb = mix(diffuseColor.rgb, au*(.45 + lum*1.4), vSea.x*(.6 + .4*vHs));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.36,.30,.24), vSea.y*.55);   // V3.70: kahle Bäume werden braun statt gepunktet durchsichtig
        }
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93,.96,1.0), vSea.z * step(.75, vMapUv.x) * .55);
      }`);
    // nah an der Kamera werden Baumkronen durchsichtig, damit man beim Heranzoomen etwas sieht
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `void main() {
      float cdist = length(vViewPosition);
      if(cdist < uFade.y){ float a = smoothstep(uFade.x, uFade.y, cdist); float ign = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715)))); if(ign > a) discard; }`);
    sh.vertexShader = 'uniform float uTime, uYear, uNZ, uSnow;\nvarying vec3 vSea;\nvarying float vHs;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec2 ip = vec2(instanceMatrix[3][0], instanceMatrix[3][2]); float iy = instanceMatrix[3][1];
      #else
        vec2 ip = vec2(modelMatrix[3][0], modelMatrix[3][2]); float iy = modelMatrix[3][1];
      #endif
      {
        float lat = 90.0 - (ip.y + uNZ*.5)/uNZ*180.0, al = abs(lat);
        float ph = fract(uYear + (lat < 0.0 ? .5 : 0.0));
        float Tp = 27.5 - .0072*lat*lat + al*.2*sin(6.2832*(ph-.08)) - 1.24*max(iy - (${WATER_Y.toFixed(2)}), 0.0);
        vHs = fract(sin(dot(ip, vec2(12.9898, 78.233)))*43758.5453);
        float temperate = step(26.0, al);
        float aut = temperate * smoothstep(.47 + vHs*.06, .62, ph) * (1.0 - smoothstep(.96, 1.0, ph));
        // Laub fällt im Spätherbst, treibt im Frühling wieder aus – nur wo der Winter kalt genug ist (Mittelmeer bleibt grüner)
        float win = clamp(smoothstep(.69 + vHs*.05, .8, ph) + 1.0 - smoothstep(.03, .13 + vHs*.04, ph), 0.0, 1.0);
        float bare = temperate * win * smoothstep(14.0, 7.0, Tp + 6.0*win);
        vSea = vec3(max(aut, bare*.7), bare, max(smoothstep(.5, -3.0, Tp), uSnow*smoothstep(8.0, 2.0, Tp)));
      }
      float bend = ${G.gfx===0 ? '0.0' : 'max(0.0, position.y-1.2) * .018'};
      transformed.x += sin(uTime*1.7 + ip.x*.37 + ip.y*.21 + position.y*.4) * bend;
      transformed.z += cos(uTime*1.3 + ip.x*.23 - ip.y*.3) * bend * .7;`);
  };
  return m;
}
function flora(){
  if(FLORA && FLORA.gfx===G.gfx) return FLORA;
  const tex=floraAtlas(), R=rng(99);
  const mat=floraMat(tex);
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking, map:tex, alphaTest:.45, side:T.DoubleSide});
  FLORA={tex, mat, depth,
    geo:{ oak:[makeBroadleaf(R),makeBroadleaf(R),makeBroadleaf(R,true)], fir:[makeFir(R),makeFir(R)], palm:[makePalm(R),makePalm(R)], bush:[makeBushGeo(R),makeBushGeo(R)] },
    lod:{ oak:makeBroadleaf(R,false,true), fir:makeFir(R,true), palm:makePalm(R,true) },
    gfx:G.gfx, berryGeo:new T.IcosahedronGeometry(.032,1), berryMat:new T.MeshLambertMaterial({color:0xb3121f, emissive:0x220000})};
  return FLORA;
}
function treeKind(x,z,h,R){
  const lon=toLon(x), lat=toLat(z), al=Math.abs(lat), cold=coldAt(lat), mt=mountainAt(lon,lat), ds=desertAt(lon,lat);
  if(al<33 && (h<WATER_Y+1.2 || ds>.3) && R()<.85) return 'palm';
  if(al<16 && R()<.25) return 'palm';
  if(cold>.1 || mt>.5 || al>55) return R()<.9?'fir':'oak';
  if(al>44) return R()<.45?'fir':'oak';
  return R()<.12?'fir':'oak';
}
/* ---------- Sammel-Zeichnen: alle Bäume / alles Gras einer Sorte in EINEM Zeichenaufruf ----------
   Jede Sorte hat Daten pro Weltstück; gezeichnet wird nur, was nahe der Kamera liegt. */
function makeBatch(geo, mat, opt){ return {geo, mat, opt:opt||{}, chunks:new Map(), im:null, cap:0, dirty:true}; }
function batchAdd(B, ck, matrix, color){
  let c=B.chunks.get(ck); if(!c){ c={m:new Float32Array(16*32), c:new Float32Array(3*32), n:0, cx:0, cz:0}; const [i,j]=ck.split(',').map(Number), CS=B.opt.cs||TILE; c.cx=(i+.5)*CS-G.NX/2; c.cz=(j+.5)*CS-G.NZ/2; B.chunks.set(ck,c); }
  if(c.n*16>=c.m.length){ const m2=new Float32Array(c.m.length*2); m2.set(c.m); c.m=m2; const c2=new Float32Array(c.c.length*2); c2.set(c.c); c.c=c2; }
  matrix.toArray(c.m, c.n*16); if(color) color.toArray(c.c, c.n*3); else c.c.fill(1, c.n*3, c.n*3+3);
  B.dirty=true; return {B, c, i:c.n++};
}
function batchHide(ref){ ref.c.m.fill(0, ref.i*16, ref.i*16+16); ref.B.dirty=true; }
const _fr=new T.Frustum(), _fm=new T.Matrix4(), _sp=new T.Sphere();
function batchFill(im, list){ const M=im.instanceMatrix.array, C=im.instanceColor.array; let o=0;
  for(const c of list){ M.set(c.m.subarray(0,c.n*16), o*16); C.set(c.c.subarray(0,c.n*3), o*3); o+=c.n; }
  im.count=o; im.instanceMatrix.needsUpdate=true; im.instanceColor.needsUpdate=true; }
function batchRefill(B, cx, cz, R){
  let n=0, nl=0; const list=[], far=[], shl=[]; let sn=0; const LR=(B.opt.lr||[45,65,95,130])[G.gfx], CS=B.opt.cs||TILE;   // V1.1: Mauern mit feineren Feldern und eigener Detail-Grenze
  G.cam.updateMatrixWorld(); _fm.multiplyMatrices(G.cam.projectionMatrix, G.cam.matrixWorldInverse); _fr.setFromProjectionMatrix(_fm);
  for(const c of B.chunks.values()){ if(!c.n) continue; const dx=c.cx-cx, dz=c.cz-cz, rr=R+CS*.75, d2=dx*dx+dz*dz; if(d2>=rr*rr) continue;
    _sp.center.set(c.cx, getH(c.cx,c.cz)+4, c.cz); _sp.radius=CS*.75+8;
    if(_fr.intersectsSphere(_sp)){ if(B.opt.lod && d2 > LR*LR){ far.push(c); nl+=c.n; } else { list.push(c); n+=c.n; } }
    if(B.opt.shadow && G.gfx>=1 && d2 < (56+CS*.75)**2){ shl.push(c); sn+=c.n; } }
  // eigene, unsichtbare Schattenwerfer nur nahe der Kamera (Schatten reichen ohnehin nur ~40 Einheiten)
  if(B.opt.shadow && G.gfx>=1){
    if(!B.sh || sn>B.shCap){ if(B.sh){ G.scene.remove(B.sh); B.sh.dispose(); } B.shCap=Math.max(128,Math.ceil(sn*1.5));
      B.sh=new T.InstancedMesh(B.geo, B.shMat||(B.shMat=new T.MeshBasicMaterial({colorWrite:false, depthWrite:false})), B.shCap);
      B.sh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(B.shCap*3),3); B.sh.frustumCulled=false; B.sh.castShadow=true; B.sh.customDepthMaterial=B.opt.depth; B.sh.layers.set(1); G.sun.shadow.camera.layers.enable(1); G.scene.add(B.sh); }
    batchFill(B.sh, shl);
  }
  if(!B.im || n>B.cap){
    if(B.im){ G.scene.remove(B.im); B.im.dispose(); }
    B.cap=Math.max(256, Math.ceil(n*1.5)); const im=new T.InstancedMesh(B.geo, B.mat, B.cap);
    im.instanceColor=new T.InstancedBufferAttribute(new Float32Array(B.cap*3),3); im.frustumCulled=false;
    im.castShadow=false; im.receiveShadow=true;
    G.scene.add(im); B.im=im;
  }
  batchFill(B.im, list); B.dirty=false;
  if(B.opt.lod){
    if(!B.imL || nl>B.capL){ if(B.imL){ G.scene.remove(B.imL); B.imL.dispose(); } B.capL=Math.max(256,Math.ceil(nl*1.5));
      B.imL=new T.InstancedMesh(B.opt.lod, B.opt.lodMat||B.mat, B.capL); B.imL.instanceColor=new T.InstancedBufferAttribute(new Float32Array(B.capL*3),3); B.imL.frustumCulled=false; B.imL.receiveShadow=true; G.scene.add(B.imL); }
    batchFill(B.imL, far);
  }
}
function batchesUpdate(force){
  if(!G.batches) return;
  const s=G.camS, ci=Math.floor((s.x+G.NX/2)/TILE), cj=Math.floor((s.z+G.NZ/2)/TILE);
  const fogR=G.scene.fog.far+8, key=ci+','+cj+','+Math.round(fogR/32)+','+Math.round(s.yaw*6)+','+(G.farView?1:0)+','+(G.follow?1:0);
  const moved = key!==G.batchKey; G.batchKey=key;
  const keyF=Math.floor(s.x/8)+','+Math.floor(s.z/8)+','+Math.round(fogR/16)+','+Math.round(s.yaw*8)+','+(G.farView?1:0), movedF0=keyF!==G.batchKeyF; G.batchKeyF=keyF; if(movedF0) G.bAgainF=3; const movedF=movedF0 || (G.bAgainF>0 && G.bAgainF--);   // Kamera-Matrix ist erst ein Bild später aktuell → kurz nachprüfen   // V1.1: feine Bündel (Mauern) schon bei kleinen Kamerabewegungen nachziehen
  for(const k in G.batches){ const B=G.batches[k]; if(!((B.opt.cs?movedF:moved)||B.dirty||force)) continue;
    const R = B.opt.decor ? Math.min(fogR*(G.follow?.4:.6), TILE*[1.6,2.6,3.2,4.4][G.gfx]) : B.opt.full ? fogR : Math.min(fogR, TILE*6);   // V1.1: Mauern bis zum Nebel wie vorher · Schulterperspektive: Gras/Blumen nur in der Nähe
    batchRefill(B, s.x, s.z, R);
    if(B.im) B.im.visible = !(G.farView && B.opt.decor); }
}
function batch(key, geo, mat, opt){ if(!G.batches) G.batches={}; return G.batches[key] || (G.batches[key]=makeBatch(geo, mat, opt)); }
const chunkKeyOf = (x,z) => Math.floor((x+G.NX/2)/TILE)+','+Math.floor((z+G.NZ/2)/TILE);
function treeInstance(x,z,force){
  const R=G.rand, h=getH(x,z), F=flora();
  const kind=force||treeKind(x,z,h,R), variants=F.geo[kind], vi=(R()*variants.length)|0;
  // V4.32: echte Palmen-Modelle (Dattelpalme/Palme) – gleiche Höhe wie die gebauten Palmen
  const pm = false && kind==='palm' && MODELS.palmA && MODELS.palmB ? (vi%2 ? MODELS.palmB : MODELS.palmA) : null;
  if(pm && !pm.k){ pm.geo.computeBoundingBox(); const pb=variants[0]; pb.computeBoundingBox(); const bb=pm.geo.boundingBox; pm.k=(pb.boundingBox.max.y-pb.boundingBox.min.y)*1.05/(bb.max.y-bb.min.y); pm.g=pm.geo.clone(); pm.g.translate(0,-bb.min.y,0); pm.g.scale(pm.k,pm.k,pm.k); }
  const B = pm ? batch('tree:palmM'+(vi%2), pm.g, pm.mat, {shadow:true, lod:F.lod.palm}) : batch('tree:'+kind+vi, variants[vi], F.mat, {shadow:true, depth:F.depth, lod:F.lod[kind]});
  const sc=(kind==='fir'?.72:kind==='palm'?.85:.8)+R()*.35;
  const o=new T.Object3D(); o.position.set(x,h-.1,z); o.rotation.y=R()*6.28; o.scale.setScalar(sc); o.updateMatrix();
  const c=new T.Color(), v=.85+R()*.25; c.setRGB(v*(.95+R()*.12), v, v*(.9+R()*.1));
  const d=new T.Object3D(); d.inst=batchAdd(B, chunkKeyOf(x,z), o.matrix, c); d.o=o; d.sc=sc; d.tk=kind; return d;
}
const civTexCache = {};
/* Steinzeit: keine Länderflaggen, sondern ein Fell-Banner mit dem Stammeszeichen der Zivilisation (mit Ocker/Farbe aufgemalt) */
const stoneAge = () => !G || !G.age || G.age<=1;
function hideCanvas(W,H,seed){
  const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); let s=seed||7; const rnd=()=>((s=(s*16807)%2147483647)/2147483647);
  // unregelmäßiger Fellumriss
  x.beginPath(); const pts=[]; const N=28;
  for(let i=0;i<N;i++){ const t=i/N, edge=Math.floor(t*4); let px,py; const k=(t*4)%1;
    if(edge===0){ px=6+k*(W-12); py=4; } else if(edge===1){ px=W-6; py=4+k*(H-8); } else if(edge===2){ px=W-6-k*(W-12); py=H-4; } else { px=6; py=H-4-k*(H-8); }
    const j=edge===0?2:9; pts.push([px+(rnd()-.5)*j*(edge%2?2:1), py+(rnd()-.5)*j*(edge%2?1:2)]); }
  pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath();
  const gr=x.createLinearGradient(0,0,W,H); gr.addColorStop(0,'#c39a66'); gr.addColorStop(.5,'#b08452'); gr.addColorStop(1,'#8e6438');
  x.fillStyle=gr; x.fill(); x.save(); x.clip();
  for(let i=0;i<900;i++){ x.fillStyle=`rgba(${rnd()<.5?'70,45,20':'235,210,170'},${.05+rnd()*.08})`; const r=1+rnd()*5; x.beginPath(); x.ellipse(rnd()*W,rnd()*H,r*2,r,rnd()*3,0,6.3); x.fill(); }
  const vg=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.65); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(40,22,8,.55)'); x.fillStyle=vg; x.fillRect(0,0,W,H);
  x.restore();
  x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath();   // Umriss neu (sonst wird der letzte Fellfleck als Ring nachgezogen)
  x.strokeStyle='rgba(60,36,14,.9)'; x.lineWidth=3; x.stroke();
  // Lederschnüre am Mast
  x.fillStyle='#3a2410'; for(let i=0;i<4;i++){ x.fillRect(2,14+i*(H-28)/3,10,4); }
  return [c,x];
}
function civFlagTex(civ, color){
  const key = (stoneAge()?'S':'')+civ[0]+color;
  if(civTexCache[key]) return civTexCache[key];
  if(stoneAge()){
    const W=256, H=184, [c,x]=hideCanvas(W,H,(civ[0].charCodeAt(0)*131+civ[0].length*17)|0);
    const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.anisotropy=8; civTexCache[key]=t;
    const hex='#'+color.toString(16).padStart(6,'0');
    // Farbstreifen oben und unten wie aufgemalt
    x.globalAlpha=.85; x.fillStyle=hex; x.fillRect(16,14,W-34,9); x.fillRect(16,H-24,W-34,9); x.globalAlpha=1;
    // Stammeszeichen der Steinzeit-Kultur (Stierkopf, Speerspitze, Steinkreis …) mit Ocker und Kohle aufs Fell gemalt – keine moderne Flagge
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="5 6 30 21" width="186" height="130"><filter id="p"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0.9" xChannelSelector="R" yChannelSelector="G"/></filter><g filter="url(#p)">'+(EE.stoneSym?EE.stoneSym(civ):'')+'</g></svg>';
    const img=new Image(); img.onload=()=>{
      x.save(); x.globalAlpha=.9; x.shadowColor='rgba(30,15,5,.5)'; x.shadowBlur=2; x.drawImage(img, W/2-93, H/2-65, 186, 130); x.restore();
      t.needsUpdate=true; };
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    return t;
  }
  if(civTexCache[key]) return civTexCache[key];
  const c=document.createElement('canvas'); c.width=128; c.height=96; const x=c.getContext('2d');
  x.fillStyle='#'+color.toString(16).padStart(6,'0'); x.fillRect(0,0,128,96);
  const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; civTexCache[key]=t;
  const body=civ[2].replace(/cp/g,'cpf').split('M0 0H30V34L15 27L0 34Z').join('M0 0H30V36H0Z').replace(/<path d="M0 0H30V36H0Z" fill="none"[^>]*\/>/,'');
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 3 30 27" preserveAspectRatio="none">'+body+'</svg>';
  const img=new Image(); img.onload=()=>{ x.clearRect(0,0,128,96); x.drawImage(img,0,0,128,96); t.needsUpdate=true; };
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  return t;
}
const FLAG_T = {value:0};
function clothMat(opts){
  const m = new T.MeshLambertMaterial(Object.assign({side:T.DoubleSide}, opts));
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = FLAG_T;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader
      .replace('#include <beginnormal_vertex>', `
        float fx = uv.x;                                  // 0 = am Mast, 1 = frei
        float ph = position.x*4.2 - uTime*6.0 + position.y*1.3;
        float amp = .16*fx*fx + .03*fx;
        float dz = cos(ph)*4.2*amp;
        vec3 objectNormal = normalize(vec3(-dz, 0.0, 1.0));
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3( tangent.xyz );
        #endif`)
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position);
        transformed.z += sin(ph)*amp + sin(position.x*9.0 - uTime*11.0)*.025*fx;
        transformed.y -= fx*fx*.06*(1.0+.5*sin(uTime*2.3));`);
  };
  return m;
}
function clothGeo(w,h){ const g=new T.PlaneGeometry(w,h,14,8); g.translate(w/2,0,0); return g; }
function civFlag(g, civ, color, x, y, z, h){
  const pole = mesh(GEO.box, mat(0x5a3818), x, y+h/2, z); pole.scale.set(.1,h,.1); g.add(pole);
  const fl = new T.Mesh(clothGeo(1.6,1.15), clothMat(stoneAge()?{map:civFlagTex(civ,color), alphaTest:.5}:{map:civFlagTex(civ,color)}));
  if(stoneAge()){ const top=mesh(GEO.box, mat(0xe8dcc4), x, y+h+.08, z); top.scale.set(.18,.16,.18); g.add(top); }   // Knochenkappe oben
  fl.position.set(x+.05, y+h-.62, z); fl.castShadow=true; g.add(fl);
  return fl;
}
let GLOW_TEX=null, SMOKE_TEX=null, FLAME_TEX=null, POOL_TEX=null;
function radialTex(inner, outer){ const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'); const gr=x.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,inner); gr.addColorStop(1,outer); x.fillStyle=gr; x.fillRect(0,0,64,64); return new T.CanvasTexture(c); }
function makeCampfire(bare, mini){
  geos();
  const g = new T.Group();
  const nF=mini?4:bare?8:16, nS=mini?0:bare?3:10, nM=mini?0:bare?2:5;   // V4.07: Fackel = Mini-Feuer (5 statt 14 Teile)
  if(bare){}
  else if(MODELS.fire){ const m=modelMesh('fire', 1.7); m.material = MODELS.fire.glowMat || (MODELS.fire.glowMat=(()=>{ const x=MODELS.fire.mat.clone(); x.emissive=new T.Color(0x3a1200); return x; })()); g.add(m); }
  else for(let i=0;i<5;i++){ const s2=mesh(GEO.rock, mat(0x777777), Math.cos(i*1.26)*.42,.06,Math.sin(i*1.26)*.42); s2.scale.set(.16,.12,.16); g.add(s2); }
  // Echtes Feuer aus vielen leuchtenden Flammen-Partikeln statt fester Kegel (V1.78)
  if(!FLAME_TEX){ const c=document.createElement('canvas'); c.width=64; c.height=128; const x=c.getContext('2d');
    const gr=x.createRadialGradient(32,92,2,32,80,44); gr.addColorStop(0,'rgba(255,250,220,1)'); gr.addColorStop(.25,'rgba(255,210,90,.95)'); gr.addColorStop(.55,'rgba(255,120,20,.55)'); gr.addColorStop(1,'rgba(200,40,0,0)');
    x.fillStyle=gr; x.beginPath(); x.moveTo(32,4); x.bezierCurveTo(52,48,62,86,32,124); x.bezierCurveTo(2,86,12,48,32,4); x.fill();
    FLAME_TEX=new T.CanvasTexture(c); FLAME_TEX.colorSpace=T.SRGBColorSpace; }
  const flames=[]; for(let i=0;i<nF;i++){ const sp=new T.Sprite(new T.SpriteMaterial({map:FLAME_TEX, blending:T.AdditiveBlending, depthWrite:false, transparent:true}));
    sp.userData={t:i/nF, a:Math.random()*6.28, r:.05+Math.random()*.28, s:.55+Math.random()*.5}; g.add(sp); flames.push(sp); }
  const sparks=[]; for(let i=0;i<nS;i++){ const sp=new T.Sprite(new T.SpriteMaterial({color:0xffc060, blending:T.AdditiveBlending, depthWrite:false, transparent:true}));
    sp.userData={t:Math.random(), a:Math.random()*6.28, v:.6+Math.random()}; sp.scale.set(.05,.05,1); g.add(sp); sparks.push(sp); }
  if(!GLOW_TEX){ GLOW_TEX=radialTex('rgba(255,170,60,.85)','rgba(255,120,20,0)'); SMOKE_TEX=radialTex('rgba(90,90,90,.55)','rgba(90,90,90,0)'); }
  const glow = new T.Sprite(new T.SpriteMaterial({map:GLOW_TEX, blending:T.AdditiveBlending, depthWrite:false, transparent:true}));
  glow.scale.set(3.2,3.2,1); glow.position.y=.6; g.add(glow);
  const smoke=[]; for(let i=0;i<nM;i++){ const sp=new T.Sprite(new T.SpriteMaterial({map:SMOKE_TEX, depthWrite:false, transparent:true, opacity:.5})); sp.userData.t=i/nM; g.add(sp); smoke.push(sp); }
  g.flames=flames; g.sparks=sparks; g.glow=glow; g.smoke=smoke;
  return g;
}
function animateFire(fx, t, dt){
  // Flammen steigen auf, werden schmaler und verblassen; Funken fliegen hoch
  for(const sp of fx.flames){ const u=sp.userData; u.t+=dt*(1.6+u.s*.6); if(u.t>=1){ u.t-=1; u.a=Math.random()*6.28; u.r=.04+Math.random()*.26; u.s=.55+Math.random()*.5; }
    const k=u.t, w=u.s*(1-k*.75)*(.9+Math.sin(t*23+u.a*7)*.12), h=w*1.9;
    sp.position.set(Math.cos(u.a)*u.r*(1-k)+Math.sin(t*6+u.a)*.06*k, .22+k*1.15+h*.4, Math.sin(u.a)*u.r*(1-k));
    sp.scale.set(w,h,1); sp.material.opacity=Math.min(1,k*8)*(1-k)*.95;
    sp.material.color.setRGB(1, .75-.35*k, .45-.4*k); }
  for(const sp of fx.sparks){ const u=sp.userData; u.t+=dt*u.v*.5; if(u.t>=1){ u.t=0; u.a=Math.random()*6.28; }
    sp.position.set(Math.cos(u.a)*.25+Math.sin(t*3+u.a)*.2*u.t, .4+u.t*3.2, Math.sin(u.a)*.25+Math.cos(t*2.6+u.a)*.2*u.t); sp.material.opacity=(1-u.t)*(.5+.5*Math.sin(t*30+u.a*9)); }
  const nk = G.dn ? G.dn.night : 0, fl=.75+Math.sin(t*17)*.12+Math.sin(t*5.3)*.1; fx.glow.material.opacity = fl;
  // nachts wirft das Feuer einen warmen Lichtkreis auf den Boden
  if(nk>.05 && !fx.pool && !fx.noPool){ const m=new T.Mesh(new T.PlaneGeometry(1,1), new T.MeshBasicMaterial({map:POOL_TEX||(POOL_TEX=radialTex('rgba(255,160,70,.75)','rgba(255,110,30,0)')), blending:T.AdditiveBlending, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-4, fog:false}));
    m.rotation.x=-Math.PI/2; m.position.y=.08; m.scale.set(11,11,1); m.renderOrder=3; fx.add(m); fx.pool=m; }
  if(fx.pool){ fx.pool.visible=nk>.05; fx.pool.material.opacity=nk*(1-.5*(G.snowAcc||0))*(.4+fl*.12); }   // V2.99: Lagerfeuer-Lichtkreis schwächer
  for(const sp of fx.smoke){ sp.userData.t=(sp.userData.t+dt*.22)%1; const k=sp.userData.t;
    sp.position.set(Math.sin(k*5+sp.id)*.35*k, 1+k*4.5, Math.cos(k*4)*.25*k); const sc=.6+k*2.4; sp.scale.set(sc,sc,1); sp.material.opacity=.45*(1-k)*Math.min(1,k*5); }
}
/* ===== V2.58 Steinzeit-Fackel: Kronenstab (Meshy „Crowned Staff“) mit kleiner Flamme in der Krone.
   Brennt immer; nachts wirft sie einen warmen Lichtkreis auf den Boden (wie das Lagerfeuer, nur kleiner). ===== */
const TORCH_H = 1.25;                      // V2.90: Steinzeit-Fackel etwa brusthoch (vorher 1,9 m – zu groß)
let TPOOL_TEX=null;
/* V3.05: Fackellicht direkt im Boden- und Weg-Shader: der Untergrund wird um die Fackel herum heller
   (Licht × Bodenfarbe) – der Weg behält seine Struktur, nichts liegt als Folie darüber, es kann nicht weiß werden. */
const TLS_N = 16, TLS_U = {value: Array.from({length:TLS_N}, ()=>new T.Vector4(0,0,1,0))};
function torchLitShader(sh){
  sh.uniforms.uTL = TLS_U;
  sh.vertexShader = 'varying vec3 vTW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vTW = (modelMatrix*vec4(transformed,1.0)).xyz;');
  sh.fragmentShader = 'uniform vec4 uTL['+TLS_N+'];\nvarying vec3 vTW;\n' + sh.fragmentShader.replace('#include <tonemapping_fragment>',
    '{ float k=0.0; for(int i=0;i<'+TLS_N+';i++){ vec4 L=uTL[i]; if(L.w>0.0){ float d=length(vTW.xz-L.xy)/L.z; k+=L.w*exp(-d*d*2.3); } }\n'+
    '  if(!(k>=0.0 && k<100.0)) k=0.0; gl_FragColor.rgb += diffuseColor.rgb*vec3(1.0,.55,.22)*clamp(k,0.0,.8); }\n#include <tonemapping_fragment>');
}
function updateTorchShaderLight(){
  const nk=G.dn?G.dn.night:0, A=TLS_U.value;
  if(nk<.04 || G.farView){ for(const v of A) v.w=0; return; }
  G.tlsT=(G.tlsT||0)-(G.dtW||.016);
  if(G.tlsT<=0){ G.tlsT=.3; const cx=G.camS.x, cz=G.camS.z;
    G.tlsSrc=G.builds.filter(b=>!b.dead&&b.built>=1&&(b.kind==='torch'||(b.kind==='tc'&&b.mesh&&b.mesh.fireFx))).map(b=>[b,Math.hypot(b.x-cx,b.z-cz)]).filter(a=>a[1]<Math.max(50,G.camS.dist*2.4)).sort((a,b)=>a[1]-b[1]).slice(0,TLS_N).map(a=>a[0]); }
  for(let i=0;i<TLS_N;i++){ const b=G.tlsSrc&&G.tlsSrc[i], v=A[i];
    if(!b||b.dead){ v.w=0; continue; }
    const t=G.t+b.x*1.7+b.z, fl=.9+Math.sin(t*13)*.05+Math.sin(t*4.1)*.05, tc=b.kind==='tc';
    if(tc){ b.mesh.fireFx.getWorldPosition(_tlv); v.set(_tlv.x, _tlv.z, 8, nk*.7*fl); } else v.set(b.x, b.z, 5.5, nk*.5*fl);
    if(!(isFinite(v.x)&&isFinite(v.y)&&isFinite(v.w))) v.set(0,0,1,0); } }   // V3.12: kaputte Werte (NaN) machten den ganzen Boden weiß   // V3.06: weich auslaufend, kein runder Rand
const _tlv = new T.Vector3();
/* V2.98: Echtes Fackellicht (Grafik Hoch/Ultra): die 8 Fackeln nahe der Kamera sind richtige Lichtquellen –
   Boden, Hütten, Menschen und Palisade werden zur Flamme hin warm angeleuchtet, das Licht wird nach außen schwächer.
   Weiter entfernte Fackeln zeigen nur ihre Flamme. Feste Anzahl Lichter (kein Neu-Übersetzen der Shader beim Kamerafahren). */
const TL_N = 8, TL_I = 18, TL_R = 10;   // V2.99: deutlich schwächer (auf dem Handy war es zu hell)
function torchLights(dt){
  const hi=false, nk=G.dn?G.dn.night:0;   // V3.01: echte Lichter aus – überall nur der kleine Lichtkreis (Wunsch: einfach)
  const n=(G.gfx|0)>=3?TL_N:5;   // Hoch: 5 echte Lichter, Ultra: 8 (Leistung auf dem Handy)
  if(G.tl && (!hi || G.tl.length!==n)){ for(const l of G.tl) G.scene.remove(l); G.tl=null; }
  if(!hi) return;
  if(!G.tl){ G.tl=[]; for(let i=0;i<n;i++){ const l=new T.PointLight(0xff8034,0,TL_R,2); l.castShadow=false; G.scene.add(l); G.tl.push(l); } }
  if(nk<.04){ for(const l of G.tl) l.intensity=0; return; }
  G.tlT=(G.tlT||0)-dt;
  if(G.tlT<=0){ G.tlT=.35; const cx=G.camS.x, cz=G.camS.z, far=Math.max(40,G.camS.dist*2.2);
    G.tlSrc=G.builds.filter(b=>b.kind==='torch'&&!b.dead&&b.built>=1&&b.mesh&&b.mesh.fireFx).map(b=>[b,Math.hypot(b.x-cx,b.z-cz)]).filter(a=>a[1]<far).sort((a,b)=>a[1]-b[1]).slice(0,n).map(a=>a[0]); }
  for(let i=0;i<n;i++){ const l=G.tl[i], b=G.tlSrc&&G.tlSrc[i];
    if(!b||b.dead){ l.intensity=0; continue; }
    const fx=b.mesh.fireFx; if(b.flameP) l.position.copy(b.flameP); else fx.getWorldPosition(l.position); l.position.y+=1.4;   // V3.00: Licht etwas über der Flamme – sonst glüht der Fackelkopf selbst als weiße Kugel
    const t=G.t+b.x*1.7+b.z; l.intensity = nk*TL_I*(1-.55*(G.snowAcc||0))*(.86+Math.sin(t*17)*.07+Math.sin(t*5.3)*.06+Math.sin(t*31)*.03); } }
function makeTorch(){
  geos();
  const g = new T.Group();
  // V2.91: Steinzeit-Fackel – Holzstab mit umwickeltem Kopf, leicht schräg in den Boden gesteckt
  if(MODELS.torchSt){ const m=modelByHeight('torchSt', TORCH_H); m.rotation.z=.06; g.add(m); } else if(MODELS.staff) g.add(modelByHeight('staff', TORCH_H));
  const fx = new T.Group(); fx.visible=false; /* V4.08: nur noch Ankerpunkt – die Flamme zeichnet das gemeinsame Fackel-Punkte-Objekt */ /* V3.00: Schein orange statt weiß */ fx.traverse(o=>{ o.renderOrder=6; }); /* V3.05: Flamme nach dem Weg zeichnen, sonst verdeckt der Weg sie */ fx.position.y=TORCH_H-.06; if(MODELS.torchSt) fx.position.x=-Math.sin(.06)*TORCH_H; g.add(fx); g.fireFx=fx;
  return g;
}
/* V4.08: Alle Fackelflammen in EINEM Zeichenaufruf (ein Punkte-Objekt mit Flammen-Shader) statt 5–14 Sprites pro Fackel */
function tfxInit(){ if(G.tfx) return G.tfx; const N=1024, geo=new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array(N*3),3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute('aPh', new T.BufferAttribute(new Float32Array(N),1).setUsage(T.DynamicDrawUsage));
  geo.setDrawRange(0,0); geo.boundingSphere=new T.Sphere(new T.Vector3(),1e7);
  const mt=new T.ShaderMaterial({ transparent:true, depthWrite:false, blending:T.AdditiveBlending,
    uniforms:{ uT:{value:0}, uVH:{value:400}, uSz:{value:1}, uNk:{value:0} },
    vertexShader:`attribute float aPh; uniform float uVH, uSz; varying float vPh; void main(){ vPh=aPh; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=min(256., uSz*projectionMatrix[1][1]*uVH/max(.1,-mv.z)); }`,
    fragmentShader:`uniform float uT, uNk; varying float vPh; void main(){ vec2 p=gl_PointCoord*2.-1.; p.y=-p.y; float t=uT*1.+vPh;
      float fl=.85+.1*sin(t*17.)+.07*sin(t*5.3+1.);
      float g=exp(-dot(p,p)*4.)*(.10+.32*uNk)*fl;
      float yy=(p.y+.25)/.55; float w=.28*(1.-clamp(yy,-1.,1.)*.55)*(.9+.12*sin(t*23.+p.y*6.)); float xx=(p.x+.04*sin(t*9.+p.y*5.))/max(.02,w);
      float f=clamp(1.-(xx*xx+ (yy<0.? yy*yy*2.2 : yy*yy*.9)),0.,1.); f=pow(f,1.3)*fl;
      vec3 c=mix(vec3(1.,.35,.05), vec3(1.,.93,.65), f)*f*1.15 + vec3(1.,.55,.18)*g;
      float a=max(f,g); if(a<.01) discard; gl_FragColor=vec4(c,a); }` });
  const pts=new T.Points(geo, mt); pts.frustumCulled=false; pts.renderOrder=6; G.scene.add(pts); G.tfx={pts,geo,mt,N,n:0}; return G.tfx; }
const _tv=new T.Vector3();
function animateTorch(b, dt){
  const m=b.mesh, fx=m.fireFx; if(!fx) return; fx.visible=false;
  const fr=G.gfx===0?60:90, dx=b.x-G.camS.x, dz=b.z-G.camS.z;
  if(!(b.built>=1 && (b.rb!=null || (m.visible && m.parent)) && dx*dx+dz*dz<fr*fr)) return;
  const F=tfxInit(); if(F.n>=F.N) return; if(b.flameP) _tv.copy(b.flameP); else fx.getWorldPosition(_tv); const i=F.n++, P=F.geo.attributes.position.array;
  P[i*3]=_tv.x; P[i*3+1]=_tv.y+.12; P[i*3+2]=_tv.z; F.geo.attributes.aPh.array[i]=b.x*1.7+b.z;
}
function tfxFlush(){ const F=G.tfx; if(!F) return; const nk=G.dn?G.dn.night:0;
  F.geo.setDrawRange(0,F.n); F.pts.visible=F.n>0 && !G.farView;
  if(F.n){ F.geo.attributes.position.needsUpdate=true; F.geo.attributes.aPh.needsUpdate=true; }
  F.mt.uniforms.uT.value=G.t; F.mt.uniforms.uNk.value=nk; F.mt.uniforms.uSz.value=.95+nk*.5; F.mt.uniforms.uVH.value=G.renderer.domElement.height*.5; F.n=0; }
// kleiner Fellwimpel in der Volksfarbe (Steinzeit)
function teamHideTex(color){ const key='H'+color; if(civTexCache[key]) return civTexCache[key];
  const [c,x]=hideCanvas(128,80,color%997+3); const hex='#'+color.toString(16).padStart(6,'0');
  x.globalAlpha=.88; x.fillStyle=hex; x.fillRect(14,24,104,32); x.globalAlpha=1;
  const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; civTexCache[key]=t; return t; }
function teamFlag(g, color, x, y, z, h){
  const pole = mesh(GEO.box, mat(0x5a3818), x, y+h/2, z); pole.scale.set(.08,h,.08); g.add(pole);
  const flag = new T.Mesh(clothGeo(.75,.45), stoneAge()?clothMat({map:teamHideTex(color), alphaTest:.5}):clothMat({color})); flag.position.set(x+.04, y+h-.27, z); flag.castShadow=true; g.add(flag);
  return flag;
}

/* ---------- Objekte anlegen ---------- */
const cellIdx = (x,z) => { const i=Math.floor(x+G.NX/2), j=Math.floor(z+G.NZ/2); if(i<0||j<0||i>=G.NX||j>=G.NZ) return -1; const ti=(i/TILE)|0, tj=(j/TILE)|0; if(!G.tiles[tj*G.tnx+ti]) ensureTile(ti,tj); return j*G.NX+i; };
function freeCell(x,z){ if(!isFinite(x)||!isFinite(z)) return false; const k=cellIdx(x,z); return k>=0 && !G.grid[k]; }   /* V1.04: ungültige Zahl (NaN) = nie frei */

// Bäume brauchen Abstand zueinander (Lücken im Wald, Kronen überlappen nicht zu stark)
const TREE_GAP = 3.4;
function treeTooClose(x,z){ if(!G.treeHash) G.treeHash=new Map(); const ci=Math.floor(x/4), cj=Math.floor(z/4);
  for(let j=cj-1;j<=cj+1;j++) for(let i=ci-1;i<=ci+1;i++){ const a=G.treeHash.get(i+','+j); if(a) for(let k=0;k<a.length;k+=2){ if(Math.hypot(a[k]-x,a[k+1]-z)<TREE_GAP) return true; } } return false; }
function treeMark(x,z){ const key=Math.floor(x/4)+','+Math.floor(z/4); let a=G.treeHash.get(key); if(!a) G.treeHash.set(key,a=[]); a.push(x,z); }
function placeCluster(type, cx, cz, count, spread, minB){
  const R = G.rand;
  for(let i=0,tries=0;i<count && tries<count*6;tries++){
    const a=R()*6.28, r=Math.sqrt(R())*spread;
    const x=Math.round(cx+Math.cos(a)*r)+.5, z=Math.round(cz+Math.sin(a)*r)+.5;
    if(!freeCell(x,z) && !(type==='tree' && getH(x,z)>WATER_Y+3.5)) continue;   // Bergwald auch am unbegehbaren Hang
    if(G.bases.some(b=>Math.hypot(b.x-x,b.z-z)<(minB||6.5))) continue;
    if(getH(x,z)<WATER_Y+.3) continue;
    if(type==='tree' && treeTooClose(x,z)) continue;
    addRes(type,x,z); i++;
    if(type==='tree') treeMark(x,z);
  }
}
/* ===== Nachwachsender Wald (V2.25): gefällter Baum → Stumpf → nach 1–2 min ein Setzling → wächst in ~3 min zum vollen Baum.
   Nur wo vorher Wald war: nie in der Nähe von Häusern (7 m), Mauern (5 m) oder Wegen (2 m) – in Dorf und Burg wächst kein Wald. Dichter Wald wächst schneller. ===== */
let STUMP_GEO=null, STUMP_MAT=null;
function nearBuilt(x,z){ return G.builds.some(b=>!b.dead && Math.hypot(b.x-x,b.z-z)<(b.kind==='road'?2:b.seg?5:b.size*.5+7)) || insideWalls(x,z); }
// Liegt der Punkt in einem von Palisaden/Mauern umschlossenen Gebiet? (Flutfüllung über freie Felder; kommt sie nicht weit heraus → innen)
const wallInCache=new Map();
function insideWalls(x,z){
  if(!G.wallVer) return false;
  const k0=cellIdx(x,z); if(k0<0) return false;
  const key=k0+'@'+G.wallVer; if(wallInCache.has(key)) return wallInCache.get(key);
  if(wallInCache.size>4000) wallInCache.clear();
  const NX=G.NX, i0=k0%NX, j0=(k0/NX)|0, R=70, seen=new Set([k0]), q=[k0]; let out=false;
  while(q.length){ const k=q.pop(), i=k%NX, j=(k/NX)|0;
    if(Math.abs(i-i0)>=R || Math.abs(j-j0)>=R || seen.size>9000){ out=true; break; }
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){ const a=i+di, b=j+dj; if(a<0||b<0||a>=NX||b>=G.NZ){ out=true; break; } const n=b*NX+a; if(seen.has(n)) continue;
      if(wallCell(n)) continue; seen.add(n); q.push(n); }   // Tore zählen auch als Grenze
    if(out) break; }
  wallInCache.set(key,!out); return !out;
}
// nur Mauer-/Palisaden-/Turm-/Torfelder zählen als Grenze (Wasser und Häuser nicht)
let wallCellSet=null, wallCellVer=-1;
function wallCell(n){ if(wallCellVer!==G.wallVer){ wallCellSet=new Set(); for(const b of G.builds) if(!b.dead && b.seg && b.kind!=='road') for(const k of (b.seg.ks||b.cells||[])) if(k>=0) wallCellSet.add(k); wallCellVer=G.wallVer; } return wallCellSet.has(n); }
function treeFelled(r){
  if(nearBuilt(r.x,r.z)) return;   // im Dorf: kein Stumpf, nichts wächst nach
  if(!STUMP_GEO){ STUMP_GEO=new T.CylinderGeometry(.16,.22,.28,9); STUMP_MAT=new T.MeshLambertMaterial({color:0x6e4a2a}); }
  const st=new T.Mesh(STUMP_GEO, STUMP_MAT); st.position.set(r.x, getH(r.x,r.z)+.1, r.z); st.receiveShadow=true; G.scene.add(st);
  let near=0; for(const o of G.res){ if(o.alive && o.type==='tree' && Math.abs(o.x-r.x)<6 && Math.abs(o.z-r.z)<6) near++; }
  // Variante B (wie Anno/Siedler): Wald wächst nicht von selbst nach – nur ein Förster pflanzt. Der Stumpf verrottet nach ~3 min.
  (G.regrow||(G.regrow=[])).push({x:r.x, z:r.z, k:r.mesh&&r.mesh.tk, st, rot:G.t+170+G.rand()*40, t:1e9});
}
function updateRegrow(dt){
  G.rgT=(G.rgT||0)-dt; if(G.rgT>0) return; G.rgT=1;
  if(G.fishRe && G.fishRe.length){ for(const e of G.fishRe.slice()){ if(G.t<e.t) continue; G.fishRe.splice(G.fishRe.indexOf(e),1);   // V1.1: Fischschwärme wachsen nach
      for(let k=0;k<14;k++){ const a=G.rand()*6.283, d=4+G.rand()*22, x=e.x+Math.cos(a)*d, z=e.z+Math.sin(a)*d, h=getH(x,z); if(h>WATER_Y-.4 || (!e.deep && h<WATER_Y-3.5)) continue; if(addFish(x,z,x,z,e.deep)) break; } } }
  // Förster: alle ~12 s einen Setzling in 8–15 m Umkreis, am liebsten auf einen Stumpf; höchstens ~28 Bäume um sein Haus
  for(const b of G.builds){ if(true || b.kind!=='forester' || b.dead || b.built<1) continue; b.plT=(b.plT||G.rand()*6)-1; if(b.plT>0) continue; b.plT=12;   // V2.48: pflanzen nur noch Förster
    let trees=0; for(const r of G.res) if(r.alive && r.type==='tree' && Math.abs(r.x-b.x)<16 && Math.abs(r.z-b.z)<16) trees++;
    if(trees>=28) continue;
    let spot=null; const st=(G.regrow||[]).find(e=>e.t>=1e9 && Math.hypot(e.x-b.x,e.z-b.z)<16 && Math.hypot(e.x-b.x,e.z-b.z)>7);
    if(st) spot=st; else for(let k=0;k<14 && !spot;k++){ const a=G.rand()*6.283, d=8+G.rand()*7, x=b.x+Math.cos(a)*d, z=b.z+Math.sin(a)*d, c=cellIdx(x,z);
      if(c<0 || G.grid[c] || (G.road&&G.road[c]) || getH(x,z)<WATER_Y+.3) continue;
      if(G.builds.some(o=>o!==b && !o.dead && Math.hypot(o.x-x,o.z-z)<(o.kind==='road'?2:o.seg?5:o.size*.5+5)) || insideWalls(x,z)) continue;
      if(G.res.some(r=>r.alive && Math.abs(r.x-x)<1.4 && Math.abs(r.z-z)<1.4)) continue;
      spot={x,z,k:null}; }
    if(spot){ spot.t=0; spot.forester=true; b.planted=(b.planted||0)+1; if(!spot.st) (G.regrow||(G.regrow=[])).push(spot); } }
  if(G.regrow) for(let i=G.regrow.length-1;i>=0;i--){ const e=G.regrow[i];
    const k=cellIdx(e.x,e.z);
    // sobald in der Nähe gebaut wird: Stumpf sofort weg, hier wächst kein Wald mehr
    if(k<0 || G.grid[k]===1 || (G.road && G.road[k]) || (!e.forester && nearBuilt(e.x,e.z))){ if(e.st) G.scene.remove(e.st); G.regrow.splice(i,1); continue; }
    if(G.t>e.rot && e.t>=1e9){ G.scene.remove(e.st); G.regrow.splice(i,1); continue; }   // Stumpf verrottet
    if(G.t<e.t) continue;
    if(G.units.some(u=>!u.dead && Math.abs(u.x-e.x)<.7 && Math.abs(u.z-e.z)<.7)){ e.t=G.t+5; continue; }
    if(e.st) G.scene.remove(e.st); G.regrow.splice(i,1);
    if(G.resMod){ const q=resKey(e.x,e.z); delete G.resMod[q]; }
    if(G.grid[k]===2) G.grid[k]=0;
    const r=addRes('tree'+(e.k?':'+e.k:''), e.x, e.z); r.amt=0; r.grow=0; growTree(r,0);
    (G.growing||(G.growing=[])).push(r); }
  if(G.growing) for(let i=G.growing.length-1;i>=0;i--){ const r=G.growing[i]; if(!r.alive){ G.growing.splice(i,1); continue; }
    r.grow=Math.min(1, r.grow + 1/180); growTree(r, r.grow);
    if(r.grow>=1){ r.amt=r.max; G.growing.splice(i,1); } }
}
function growTree(r,g){ const d=r.mesh; if(!d || !d.o || !d.inst) return; const k=.12+.88*g;
  d.o.scale.setScalar(d.sc*k); d.o.updateMatrix(); d.o.matrix.toArray(d.inst.c.m, d.inst.i*16); d.inst.B.dirty=true; }
function addRes(type,x,z){
  let m, kind, amt;
  if(type.startsWith('tree')){ m=treeInstance(x,z,type.split(':')[1]); kind='wood'; amt=100; type='tree'; }
  else if(type==='bush'){ m=makeBush(G.rand); kind='food'; amt=125; }
  else if(type==='stone'){ m=makeRock(G.rand,'stone'); kind='stone'; amt=600; }   // V2.65
  else if(type==='gold'){ m=makeRock(G.rand,'gold'); kind='gold'; amt=400; }
  else if(type==='metal'){ m=makeRock(G.rand,'metal'); kind='metal'; amt=400; }
  else { m=makeOil(G.rand); kind='oil'; amt=1000; }
  m.position.set(x, getH(x,z), z);
  if(!m.inst) G.scene.add(m);
  amt = Math.round(amt*harvK());
  const r = {type, kind, amt, max:amt, x, z, mesh:m, alive:true, r:.6};
  if(G.gfx<2 && m && m.traverse) m.traverse(o=>{ if(o.isMesh) o.castShadow=false; });   // Büsche, Steine, Erz: keine eigenen Schatten (spart den Schatten-Durchgang)
  { const k=cellIdx(x,z); if(k>=0 && !G.grid[k]) G.grid[k] = 2; }   // 2 = Baum/Stein: weich – Leute zwängen sich notfalls vorbei (V2.16)
  G.res.push(r);
  if(G.resMod){ const k=resKey(x,z); if(k in G.resMod){ r.amt=G.resMod[k]; if(r.amt<=0){ G.noFell=1; removeRes(r); G.noFell=0; } } }
  return r;
}
/* ---------- Wilde Tiere: Schafe (Europa/Asien), Elefanten (Afrika), Raubtiere Wolf, Löwe, Krokodil.
   Raubtiere greifen Menschen in ihrer Nähe an, Elefanten nur, wenn man sie angreift. Soldaten wehren sich;
   Jäger und Soldaten können sie erlegen (viel Nahrung). ---------- */
const ANIMAL = {
  sheep:   {food:140, speed:1.5},
  wolf:    {food:70,  speed:3.1, hp:45,  pred:true, aggro:8, leash:28, bite:6,  bcd:1.1, r:.4, name:'Wolf'},
  lion:    {food:130, speed:3.4, hp:95,  pred:true, aggro:9, leash:32, bite:12, bcd:1.4, r:.6, name:'Löwe'},
  croc:    {food:150, speed:2.4, hp:120, pred:true, aggro:4.5, leash:7, bite:16, bcd:1.8, r:.7, name:'Krokodil'},
  aurochs: {food:320, speed:2.2, hp:170, pred:false, aggro:0, leash:30, bite:13, bcd:1.5, r:.75, name:'Auerochse'},
  lioness: {food:110, speed:3.5, hp:75,  pred:true, aggro:9, leash:32, bite:10, bcd:1.3, r:.55, name:'Löwe'},
  cheetah: {food:60,  speed:4.6},
  turtle:  {food:50,  speed:.35},
  elephant:{food:700, speed:1.6, hp:420, pred:false, aggro:0, leash:40, bite:20, bcd:1.6, r:1.3, name:'Elefant'}
};
const PACKS = {}; let packN=0;
// Rudel wie in echt: Wölfe 3–6 Tiere, Löwen ein Löwe mit mehreren Löwinnen; sie bleiben zusammen und greifen gemeinsam an
function spawnPack(x,z,kind,n){ const id=++packN; const list=[];
  for(let i=0;i<n;i++){ const k = kind==='lion' && i>0 ? 'lioness' : kind; const a=G.rand()*6.28, r=G.rand()*3; const d=spawnDeer(x+Math.cos(a)*r, z+Math.sin(a)*r, k); if(d){ d.pack=id; d.hx=x; d.hz=z; list.push(d); } }
  PACKS[id]={list, tgt:null}; }
function animalHit(d, dmg, src){
  if(d.dead || d.hp==null) return;
  d.hp-=dmg; bloodFx(d.x,d.z,4,G.rand()<.3?.3:0); if(d.shy) d.hunted=2; else if(src && !src.dead) d.angry=src;
  if(d.hp<=0) animalDie(d);
}
function animalDie(d){
  d.hp=0; d.dead=true; d.angry=null; const m=d.mesh; sfxAt('deer',d.x,d.z);
  if(m.userData.croc){ m.rotation.z=Math.PI; m.position.y=getH(d.x,d.z)+.25; }
  else { m.rotation.z=Math.PI/2; m.position.y=getH(d.x,d.z)+(m.userData.deadY!=null?m.userData.deadY:.25); if(m.quad) poseAnimal(m,'idle',0); }
}
function updateBeast(d,dt){
  const PK=d.pack&&PACKS[d.pack]; if(PK && PK.list[0]===d){ PK.dr=(PK.dr||G.rand()*6.28)+(G.rand()-.5)*dt*.3; const nx=d.hx+Math.cos(PK.dr)*dt*.25, nz=d.hz+Math.sin(PK.dr)*dt*.25; if(freeCell(nx,nz)) for(const o of PK.list){ o.hx=nx; o.hz=nz; } }
  const ST=ANIMAL[d.animal], m=d.mesh; let tgt=null;
  d.bt=(d.bt||0)-dt; d.scanT=(d.scanT||0)-dt;
  if(d.angry && (d.angry.dead || !alive(d.angry) || d.angry.inside || Math.hypot(d.angry.x-d.x,d.angry.z-d.z)>ST.leash)) d.angry=null;
  if(d.angry) tgt=d.angry;
  const P=d.pack && PACKS[d.pack]; if(!tgt && P && P.tgt && !P.tgt.dead && alive(P.tgt) && !P.tgt.inside && Math.hypot(P.tgt.x-d.hx,P.tgt.z-d.hz)<ST.leash) tgt=P.tgt;
  else if(d.pred && d.hp>d.maxHp*.3){
    if(d.scanT<=0){ d.scanT=.6; d.prey=null; let bd=ST.aggro;
      for(const u of G.units){ if(u.dead || u.inside) continue; const dd=Math.hypot(u.x-d.x,u.z-d.z); if(dd<bd && Math.hypot(u.x-d.hx,u.z-d.hz)<ST.leash){ bd=dd; d.prey=u; } } }
    if(d.prey && !d.prey.dead && !d.prey.inside) tgt=d.prey;
  }
  if(P) P.tgt = tgt || (P.tgt && !P.tgt.dead && alive(P.tgt) ? P.tgt : null);
  let moving=false;
  if(tgt){
    const dx=tgt.x-d.x, dz=tgt.z-d.z, dist=Math.hypot(dx,dz), reach=ST.r+.7;
    if(dist>reach){ const sp=ST.speed*dt; d.x+=dx/dist*Math.min(sp,dist-reach); d.z+=dz/dist*Math.min(sp,dist-reach); moving=true; }
    else if(d.bt<=0){ d.bt=ST.bcd; damage(tgt, ST.bite*(.8+G.rand()*.4), null); sfxAt('deer',d.x,d.z,.8);
      if(tgt.owner===0 && !G.beastT){ G.beastT=10; EE.toast('⚠️ Ein '+ST.name+' greift deine Leute an!'); EE.vib(40); } }
    m.rotation.y=Math.atan2(dx,dz); d.tx=d.x; d.tz=d.z; d.wait=1;
  } else if(Math.hypot(d.hx-d.x,d.hz-d.z)>ST.leash*.6){ d.tx=d.hx; d.tz=d.hz; d.wait=0; }   // zurück ins Revier
  if(G.beastT) G.beastT=Math.max(0,G.beastT-dt);
  if(!tgt) return false;                          // sonst normal umherstreifen
  d.phase += dt*(moving?10:2);
  m.position.set(d.x, getH(d.x,d.z), d.z);
  if(m.quad && m.visible) poseAnimal(m, moving?'move':'idle', d.phase);
  if(m.userData.swim) m.userData.swim.ph += dt*(moving?6:1);
  return true;
}
function spawnDeer(x,z,kind){
  if(!freeCell(x,z) || getH(x,z)<WATER_Y+.3) return;
  if(!kind){ const lon=toLon(x), lat=toLat(z), africa = lon>-20 && lon<55 && lat<33, warm = Math.abs(lat)<28;
    const rr=G.rand(), temperate=Math.abs(lat)>=28 && Math.abs(lat)<58, asiaEu=lon>-15 && lon<140;
    kind = rr<.3 ? 'rabbit' : (africa||warm) ? (africa && rr>.9 ? 'elephant' : 'antelope') : (temperate && asiaEu && rr>.62) ? 'sheep' : 'horse'; }
  const m = makeDeer(kind); m.position.set(x,getH(x,z),z); m.rotation.y = G.rand()*6.28;
  G.scene.add(m);
  const rab = kind==='rabbit', ST=ANIMAL[kind]||{}, amt = Math.round((ST.food || (rab?35:kind==='horse'?160:120))*harvK());
  const d = {type:'deer', animal:kind, kind:'food', amt, max:amt, x, z, mesh:m, alive:true, dead:false, r:ST.r||(rab?.3:.5),
             tx:x, tz:z, wait:G.rand()*4, phase:G.rand()*6, deer:true, speed:ST.speed||(rab?2.4:kind==='horse'?1.9:1.5), hx:x, hz:z};
  if(ST.hp){ d.hp=d.maxHp=ST.hp; d.pred=!!ST.pred; d.big=true; }
  else { d.hp=d.maxHp=rab?8:20; d.shy=true; }   // V2.51: kleines Wild hat Leben, greift aber nie an – es flieht
  G.deer.push(d); G.res.push(d); return d;
}
/* V1.01: Anführer (Aura: Krieger in der Nähe +25 % Schaden) und Heiler (heilt Verwundete in der Nähe) */
const AURA_R=8, HEAL_R=7, CHIEF_WAIT=120;
/* V1.1x: Glaubensfigur – Bekehren (eine feindliche Einheit, 5 s beten, dann Pause) und Segen (Soldaten in der Nähe sterben 15 s lang nicht) */
const CONV_R=9, CONV_T=5, CONV_CD=45, BLESS_R=10, BLESS_T=15, BLESS_CD=90;
const noConv = u => u.kind==='chief'||u.kind==='shaman'||u.kind==='healer'||u.kind==='kid';
function convTarget(s){ let best=null, bd=CONV_R*CONV_R; for(const u of G.units){ if(u.dead||u.inside||noConv(u)||!hostile(s.owner,u.owner)) continue; const d=(u.x-s.x)**2+(u.z-s.z)**2; if(d<bd){ bd=d; best=u; } } return best; }
function startConvert(s){ if(!s||s.dead||s.conv) return 'busy'; if((s.convCD||0)>G.t) return 'cd'; const t=convTarget(s); if(!t) return 'none';
  s.conv={t, end:G.t+CONV_T}; s.state='idle'; s.path=null; s.target=null; s.face=Math.atan2(t.x-s.x,t.z-s.z); return 'ok'; }
function startBless(s){ if(!s||s.dead) return 'busy'; if((s.blessCD||0)>G.t) return 'cd'; let n=0;
  for(const u of G.units) if(!u.dead && u.owner===s.owner && isSoldier(u) && (u.x-s.x)**2+(u.z-s.z)**2<BLESS_R*BLESS_R){ u.blessT=G.t+BLESS_T; n++; }
  if(!n) return 'none'; s.blessCD=G.t+BLESS_CD; s.blessOn=G.t+BLESS_T; return n; }
function convertUnit(t, o){ G.nextName=t.name; G.nextSex=t.sex; const nu=spawnWorker(o, t.x, t.z, t.kind); nu.hp=Math.max(1, t.hp/t.maxHp*nu.maxHp); nu.face=t.face;
  quietRemoveUnit(t); popRecount(); return nu; }
function faithTick(s){
  if(s.conv){ const t=s.conv.t;
    if(!t || t.dead || !hostile(s.owner,t.owner) || (t.x-s.x)**2+(t.z-s.z)**2>(CONV_R+3)**2){ s.conv=null; s.convCD=G.t+8; if(s.owner===0) EE.toast('🙏 Bekehren abgebrochen – das Ziel ist weg'); }
    else { s.state='idle'; s.path=null; s.face=Math.atan2(t.x-s.x,t.z-s.z);
      if(G.t>=s.conv.end){ const nu=convertUnit(t, s.owner); s.conv=null; s.convCD=G.t+CONV_CD;
        if(s.owner===0){ EE.toast('🙏 '+UNIT.shaman.name+' hat einen '+(UNIT[nu.kind]?UNIT[nu.kind].name:'Feind')+' bekehrt – er kämpft jetzt für dich'); EE.sfx('trained',.7); }
        else if(t.owner===0){ EE.toast('😟 Ein '+UNIT.shaman.name+' des Feindes hat einen deiner Leute bekehrt'); EE.sfx('error',.6); } } } }
  if(s.auraRing){ const on=s.blessOn>G.t; s.auraRing.material.color.setHex(s.conv?0xb48cff:on?0xffd35a:0xfff1b0); s.auraRing.material.opacity = s.conv||on ? .45+.25*Math.sin(G.t*6) : .15; } }
const chiefFree=(o,training)=> !G.units.some(u=>u.owner===o&&!u.dead&&u.kind==='chief') && G.t>=(G.players[o].chiefT||0) && (training || true);
const HEALER_PER_B=2, healerCap=o=>G.builds.filter(b=>b.owner===o&&b.kind==='barracks'&&b.built>=1&&!b.dead).length*HEALER_PER_B;
const shamanCap=o=>Math.max(1,G.builds.filter(b=>b.owner===o&&b.kind==='shrine'&&b.built>=1&&!b.dead).length);
function heroDeco(u){ const hero=u.kind==='chief', fa=u.kind==='shaman', r=hero?AURA_R:fa?BLESS_R:HEAL_R;
  const ring=new T.Mesh(new T.RingGeometry(r-.12,r,48), new T.MeshBasicMaterial({color:hero?0xffd35a:fa?0xfff1b0:0x6dff8a, transparent:true, opacity:.35, depthWrite:false, side:T.DoubleSide}));
  ring.rotation.x=-Math.PI/2; ring.position.y=.06; u.mesh.add(ring); u.auraRing=ring;
  if(hero) u.mesh.scale.multiplyScalar(1.02); }   // Anführer nur minimal größer als die anderen
/* V1.01: Verpflegung – alle essen. Bürger 5, Kind 3, Krieger 7, Anführer 8, Ochse 6 Nahrung pro Minute.
   Ist die Nahrung leer, sinkt die Zufriedenheit, es gibt keine Kinder mehr, und nach 2 Minuten verlassen die ersten Leute das Volk. */
const EAT_PM = {worker:4, kid:2.5, ox:5, chief:7, shaman:4, healer:4}, EAT_SOL=6,   // V1.0: Verbrauch minimal gesenkt (vorher Bürger 5, Krieger 7)
  HUNGER_LEAVE=120;
function eatPM(o){ let e=0; for(const u of G.units) if(u.owner===o && !u.dead) e += EAT_PM[u.kind] ?? (isSoldier(u)?EAT_SOL:5); return e; }
function foodTick(dt){ G.eatT=(G.eatT||0)-dt; if(G.eatT>0) return; const step=1-G.eatT; G.eatT=1;
  for(const p of G.players){ if(!p || p.out) continue; const e=eatPM(p.id); p.eatPM=e;
    p.eatAcc=(p.eatAcc||0)+e*step/60; const take=Math.min(p.res.food, p.eatAcc); p.res.food-=take; p.eatAcc-=take;
    // Einnahmen pro Minute (für die Anzeige oben), alle 15 s neu gemessen
    p.inWin=(p.inWin||0)+step; if(p.inWin>=15){ p.inPM=Math.round((p.inAcc||0)*60/p.inWin); p.inAcc=0; p.inWin=0; }
    if(p.res.food<1 && e>0){ p.hungerT=(p.hungerT||0)+step;
      if(p.id===0 && p.hungerT<1.5){ EE.toast('🍖 Die Nahrung ist leer – dein Volk hungert! Stelle Jäger, Fischer oder Sammler ein.'); EE.sfx('error',.7); }
      if(p.hungerT>=HUNGER_LEAVE){ p.hungerT=HUNGER_LEAVE-30;   // alle 30 s geht einer
        const w=G.units.filter(u=>u.owner===p.id && !u.dead && u.kind==='worker' && !u.train).sort((a,b)=>(b.age||0)-(a.age||0))[0];
        if(w){ killUnit(w,true); popRecount(); if(p.id===0){ EE.toast('😞 Hunger: Ein Bürger hat dein Volk verlassen. Ohne Nahrung gehen weitere.'); EE.sfx('error',.8); } } } }
    else p.hungerT=0; } }
// V1.01: Bau-Reihenfolge – führen, nicht zwingen
const BUILD_REC=['lumber','hunter','house','mason','elder','store','barracks','goldhut','market','shrine','pen'];
function nextBuildRec(){ return BUILD_REC.find(k=>isUnlocked(0,k) && !G.builds.some(b=>b.owner===0 && !b.dead && b.kind===k)); }
// V1.01: Notholz – ohne Holzfällerhütte und ohne Holz für eine bringen die Bürger ein wenig Holz, damit man nie festsitzt
function emergencyWood(dt){ const p=G.players[0]; if(!p || G.builds.some(b=>b.owner===0 && !b.dead && b.kind==='lumber')) { G.nwNote=false; return; }
  const need=BUILD.lumber.cost.wood; if(avail(0,'wood')>=need) return;
  p.res.wood=Math.min(need, p.res.wood + dt*1.5);
  if(!G.nwNote){ G.nwNote=true; EE.toast('🪵 Deine Leute sammeln Notholz für die erste Holzfällerhütte'); } }
function heroTick(dt){ emergencyWood(dt); G.heroT=(G.heroT||0)-dt; if(G.heroT>0) return; G.heroT=.5;
  for(const h of G.units){ if(h.dead) continue;
    if(h.kind==='chief'){ for(const u of G.units) if(u.owner===h.owner && !u.dead && isSoldier(u) && u!==h && Math.abs(u.x-h.x)<AURA_R && Math.abs(u.z-h.z)<AURA_R && (u.x-h.x)**2+(u.z-h.z)**2<AURA_R*AURA_R) u.aura=G.t+.8;
      if(h.auraRing) h.auraRing.material.opacity=.25+.15*Math.sin(G.t*3); }
    else if(h.kind==='shaman') faithTick(h);
    else if(h.kind==='healer'){ let healed=false;
      for(const u of G.units) if(!u.dead && u.hp<u.maxHp && u.kind!=='ox' && !hostile(h.owner,u.owner) && (u.x-h.x)**2+(u.z-h.z)**2<HEAL_R*HEAL_R){ u.hp=Math.min(u.maxHp,u.hp+1.5); healed=true; }
      if(h.auraRing) h.auraRing.material.opacity=healed?.45+.2*Math.sin(G.t*6):.18; } } }
// V1.0: Vornamen nach Herkunft des Volkes (namen.js), Männer und Frauen getrennt, möglichst ohne Doppelte im eigenen Volk
const NAME_L={};
function pickName(o, sx){ const N=window.EE_NAMEN; if(!N) return ''; const c=G.players[o]&&G.players[o].civ, g=N.land[c&&c[0]]||'en', k=g+sx;
  const L=NAME_L[k]||(NAME_L[k]=(N.g[g]||N.g.en)[sx==='f'?'f':'m'].split(' '));
  const used=new Set(G.units.filter(u=>u.owner===o&&!u.dead&&u.name).map(u=>u.name));
  for(let i=0;i<12;i++){ const n=L[(G.rand()*L.length)|0]; if(!used.has(n)) return n; }
  return L[(G.rand()*L.length)|0]; }
function spawnWorker(owner,x,z,kind){
  kind = kind||'worker';
  const m = (kind==='worker'||kind==='kid'||(kind==='healer'&&!MODELS.healer)) ? makeWorker(COLORS[owner]) : kind==='ox' ? (makeDeer('ox')||makeWorker(COLORS[owner])) : makeSoldier(kind, COLORS[owner]);
  G.nextSex=null; m.position.set(x,getH(x,z),z);
  G.scene.add(m);
  const ring = new T.Mesh(GEO.ring, new T.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.6, depthWrite:false}));
  ring.visible=false; G.scene.add(ring);
  const U = UNIT[kind];
  const sx0 = (m.userData.key==='cavef'||/^antf/.test(m.userData.key||''))?'f':'m', nm0=G.nextName||pickName(owner, sx0); G.nextName=null;   // V1.0: jeder Mensch hat einen Vornamen passend zur Herkunft
  const u = {kind, name:kind==='ox'?undefined:nm0, hp:U.hp, maxHp:U.hp, cd:0, sex:sx0, owner, x, z, mesh:m, ring, state:'idle', path:null, pi:0, carry:{type:null,amt:0},
             target:null, site:null, speed:U.speed, phase:Math.random()*6, face:0, repath:0, gt:0, lastType:null};
  if(kind==='worker') u.age = G.rand()*AGE_OLD*.45;          // Erwachsene starten verschieden alt
  if(kind==='chief'||kind==='shaman'||kind==='healer') heroDeco(u);
  if(G.farView) m.visible=false;
  G.units.push(u);
  if(!isSoldier(u)) G.players[owner].pop++;
  return u;
}
function footprint(kind,x,z){
  if(kind==='torch') return {cells:[cellIdx(x,z)], cx:x, cz:z};   // V2.89: Fackeln genau dort, wo sie hingehören (nicht aufs Raster gerundet) – z. B. am Wegrand
  const s = BUILD[kind].size, cells=[];
  const x0 = Math.round(x - s/2), z0 = Math.round(z - s/2);
  for(let j=0;j<s;j++) for(let i=0;i<s;i++) cells.push(cellIdx(x0+i+.5, z0+j+.5));
  return {cells, cx:x0+s/2, cz:z0+s/2};
}
// Teile, die über die Grundfläche hinausragen (Felle, Gestelle, Feuer, Vordächer), sperren ihre Felder auch –
// sonst laufen Bürger mitten hindurch und bleiben daran hängen
function meshCells(m, own){
  m.updateMatrixWorld(true); const set=new Set(own), out=[], bb=new T.Box3(), y0=m.position.y;
  m.traverse(o=>{ if(!o.isMesh || !o.geometry) return;
    bb.setFromObject(o); if(bb.isEmpty() || bb.min.y-y0>1.2) return;               // hoch hängende Teile (Fahnentuch) sperren nichts
    const x0=Math.floor(bb.min.x+.25), x1=Math.floor(bb.max.x-.25), z0=Math.floor(bb.min.z+.25), z1=Math.floor(bb.max.z-.25);
    if(x1<x0 || z1<z0 || (x1-x0+1)*(z1-z0+1)>400) return;
    for(let z=z0;z<=z1;z++) for(let x=x0;x<=x1;x++){ const k=cellIdx(x+.5,z+.5); if(k>=0 && !set.has(k) && !G.grid[k]){ set.add(k); out.push(k); G.grid[k]=1; } } });
  return out;
}
// freier Platz in der Nähe (für Marschziele, die mitten in einem Gebäude liegen); used = schon vergebene Felder
function freeSpot(x,z,used){
  const k0=cellIdx(x,z); if(k0>=0 && !G.grid[k0] && !(used&&used.has(k0))){ used&&used.add(k0); return [x,z]; }
  const NX=G.NX, i=Math.floor(x+NX/2), j=Math.floor(z+G.NZ/2);
  for(let r=1;r<16;r++){ let best=-1, bd=1e9;
    for(let dj=-r;dj<=r;dj++) for(let di=-r;di<=r;di++){ if(Math.max(Math.abs(di),Math.abs(dj))!==r) continue;
      const k=cellIdx(i+di-NX/2+.5, j+dj-G.NZ/2+.5); if(k<0 || G.grid[k] || (used&&used.has(k))) continue; const d=di*di+dj*dj; if(d<bd){ bd=d; best=k; } }
    if(best>=0){ used&&used.add(best); return [best%NX-NX/2+.5, ((best/NX)|0)-G.NZ/2+.5]; } }
  return [x,z];
}
function addBuilding(kind, owner, x, z, done){
  const fp = footprint(kind,x,z);
  let mQ=null, mMax=null;
  if(isMineK(kind)){ const ty=MINE_TYPE[kind], dp=depositAt(fp.cx,fp.cz,ty,4) || veinAt(fp.cx,fp.cz,ty,5); if(dp){ mQ=mineQ(dp.x,dp.z); mMax=mineYield(kind,dp.x,dp.z); } }
  if(isMineK(kind)){ const hs=BUILD[kind].size/2+.3; G.noVein=1;
    for(const r of G.res) if(r.alive && !r.deer && !r.fish && !r.mine && Math.abs(r.x-fp.cx)<hs && Math.abs(r.z-fp.cz)<hs){ G.noFell=1; removeRes(r); G.noFell=0; }
    G.noVein=0; const v=veinAt(fp.cx,fp.cz,MINE_TYPE[kind],5); if(v){ G.scene.remove(v.mesh); v.used=true; } }
  const d = BUILD[kind], col = COLORS[owner];
  const am = makeAnt(kind, col, owner);
  const m = am ? am : kind==='tc'?makeTC(col, G.players[owner] && G.players[owner].civ, owner):kind==='house'?makeHouse(col, owner):kind==='barracks'?makeBarracks(col, owner):kind==='tower'?makeTower(col, owner):kind==='market'?makeMarket(col, owner):kind==='elder'?makeElder(col, owner):kind==='lumber'?makeLumber(col, owner):isMineK(kind)?makeMine(kind):kind==='goldhut'?makeGoldhut(col, owner):kind==='forester'?makeForester(col, owner):kind==='mason'?makeMason(col, owner):kind==='hunter'?makeHunter(col, owner):kind==='fisher'?makeFisher(col, owner):kind==='pen'?makePen(col, owner):kind==='shrine'?makeShrine(col, owner):kind==='torch'?makeTorch():makeStore(col, owner);
  let hy = 0; for(const [dx,dz] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,0]]) hy += getH(fp.cx+dx*d.size/2*.8, fp.cz+dz*d.size/2*.8);
  m.position.set(fp.cx, kind==='fisher' ? Math.max(hy/5-.05, WATER_Y+.35) : hy/5-.05, fp.cz);   // V1.05: Fischerhütte steht auf Stelzen über dem Wasser
  G.scene.add(m);
  for(const k of fp.cells) if(k>=0) G.grid[k]=1;
  const ring = new T.Mesh(new T.RingGeometry(d.size*.62, d.size*.7, 32), new T.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.85, depthWrite:false}));
  ring.rotation.x = -Math.PI/2; ring.position.set(fp.cx, m.position.y+.08, fp.cz); ring.visible=false; G.scene.add(ring);
  const b = {mineQ:mQ!=null?mQ:undefined, mineMax:mMax||undefined, antM:!!am, kind, owner, x:fp.cx, z:fp.cz, size:d.size, mesh:m, ring, cells:fp.cells, built:done?1:0, hp:done?d.hp:1, queue:[], qT:0, slow:!done && kind!=='tc' && kind!=='road' && G.reg && !friendlyLand(owner,fp.cx,fp.cz)};
  if(!done){ m.scale.y = .25; m.traverse(o=>{ if(o.material && o.isMesh){ o.material = o.material.clone(); o.material.transparent=true; o.material.opacity=.55; } }); }
  else if(d.pop) G.players[owner].popCap += (d.pop + (kind==='house' && hasTech(owner,'fire') ? 1 : 0));
  if(kind!=='road') b.cells = b.cells.concat(meshCells(m, fp.cells));
  G.builds.push(b);
  if(kind==='tc' && G.borderGrp){ if(done) claimRegion(b); buildBorders(); }
  if(done && (kind==='torch'||kind==='road')) rbAdd(b);   // V4.11: auch fertig erzeugte Fackeln/Wege (Laden, Wegbeleuchtung) zusammenfassen
  return b;
}

// Bodenbewuchs: Grasbüschel, Blumen, Sträucher und Steinchen – alles instanziert (billig zu zeichnen)
let TUFT_GEO=null, TUFT_MAT=null, FLOWER_GEO=null, FLOWER_MAT=null, PEBBLE_GEO=null, PEBBLE_MAT=null;
function decorAssets(){
  if(TUFT_GEO) return;
  const P=[], C=[], N=[];
  for(let k=0;k<7;k++){ const a=k/7*6.283+Math.random()*.5, r=.05+Math.random()*.1, h=.28+Math.random()*.3, lean=.12+Math.random()*.15;
    const bx=Math.cos(a)*r, bz=Math.sin(a)*r, px=-Math.sin(a)*.035, pz=Math.cos(a)*.035, tx=bx+Math.cos(a)*lean, tz=bz+Math.sin(a)*lean;
    P.push(bx-px,0,bz-pz, bx+px,0,bz+pz, tx,h,tz); C.push(.35,.5,.2, .35,.5,.2, .9,1,.6); N.push(0,1,0, 0,1,0, 0,1,0); }
  TUFT_GEO=new T.BufferGeometry(); TUFT_GEO.setAttribute('position',new T.Float32BufferAttribute(P,3)); TUFT_GEO.setAttribute('color',new T.Float32BufferAttribute(C,3)); TUFT_GEO.setAttribute('normal',new T.Float32BufferAttribute(N,3));
  TUFT_MAT=new T.MeshLambertMaterial({vertexColors:true, side:T.DoubleSide});
  FLOWER_GEO=new T.IcosahedronGeometry(.07,0); FLOWER_MAT=new T.MeshBasicMaterial({color:0xffffff});
  PEBBLE_GEO=new T.DodecahedronGeometry(.18,0); PEBBLE_GEO.scale(1,.55,1); PEBBLE_MAT=new T.MeshLambertMaterial({color:0x8d8a84});
}
function addDecorChunk(x0,z0,CH,R){
  decorAssets();
  const nT=[110,300,480,720][G.gfx], nS=[6,16,24,36][G.gfx], nP=[12,30,45,64][G.gfx];
  const F=flora();
  const BT=batch('d:tuft',TUFT_GEO,TUFT_MAT,{decor:true}), BF=batch('d:fl',FLOWER_GEO,FLOWER_MAT,{decor:true}), BS=batch('d:shrub',F.geo.bush[0],F.mat,{decor:true,shadow:true,depth:F.depth}), BP=batch('d:peb',PEBBLE_GEO,PEBBLE_MAT,{decor:true});
  const ck=chunkKeyOf(x0+CH/2, z0+CH/2);
  const m4=new T.Matrix4(), q=new T.Quaternion(), sv=new T.Vector3(), p=new T.Vector3(), e=new T.Euler(), c=new T.Color();
  const fcols=[0xfff1a8,0xff9fc4,0xb9a3ff,0xffffff,0xffd36b]; let gi=0, si=0, pi=0;
  for(let k=0;k<nT*2 && gi<nT;k++){
    const x=x0+R()*CH, z=z0+R()*CH, h=getH(x,z);
    if(h<WATER_Y+.35 || h>WATER_Y+18) continue;
    const lon=toLon(x), lat=toLat(z), ds=desertAt(lon,lat), cold=coldAt(lat); if(cold>.75) continue;
    if(G.bases.some(b=>Math.hypot(b.x-x,b.z-z)<6)) continue;
    if(ds>.5 && R()<.75) continue;
    e.set(0,R()*6.28,0); q.setFromEuler(e); const sc=.8+R()*.9; sv.set(sc,sc*(.8+R()*.5),sc); p.set(x,h-.02,z);
    m4.compose(p,q,sv);
    const v=.8+R()*.35; if(ds>.3) c.setRGB(1.3*v,1.1*v,.55*v); else if(h>WATER_Y+6) c.setRGB(.85*v,.95*v,.7*v); else c.setRGB(v*(.9+R()*.15), v, v*.85);
    batchAdd(BT, ck, m4, c); gi++;
    if(ds<.3 && h<WATER_Y+8 && R()<.2){ p.set(x+.1,h+.25,z+.08); sv.set(1,1,1); m4.compose(p,q,sv); batchAdd(BF, ck, m4, c.setHex(fcols[(R()*5)|0])); }
    if(si<nS && ds<.4 && R()<.03){ e.set(0,R()*6.28,0); q.setFromEuler(e); const s2=.45+R()*.35; sv.set(s2,s2*(.8+R()*.4),s2); p.set(x,h-.05,z); m4.compose(p,q,sv); batchAdd(BS, ck, m4, c.setRGB(1,1,1)); si++; }
    if(pi<nP && R()<.05){ e.set(R(),R()*6.28,R()); q.setFromEuler(e); const s3=.4+R()*1.1; sv.set(s3,s3,s3); p.set(x,h,z); m4.compose(p,q,sv); batchAdd(BP, ck, m4, c.setRGB(1,1,1)); pi++; }
  }
}

/* ============================================================
   WEGFINDUNG (A*)
   ============================================================ */
function nearestFree(i,j){
  const NX=G.NX, NZ=G.NZ;
  ensureArea(i-NX/2-14, j-NZ/2-14, i-NX/2+14, j-NZ/2+14);
  for(let r=0;r<14;r++){
    let best=-1, bd=1e9;
    for(let dj=-r;dj<=r;dj++) for(let di=-r;di<=r;di++){
      if(Math.max(Math.abs(di),Math.abs(dj))!==r) continue;
      const a=i+di, b=j+dj; if(a<0||b<0||a>=NX||b>=NZ) continue;
      if(!G.grid[b*NX+a]){ const d=di*di+dj*dj; if(d<bd){bd=d;best=b*NX+a;} }
    }
    if(best>=0) return best;
  }
  return -1;
}
function findPath(x0,z0,x1,z1,relax){
  const NX=G.NX, NZ=G.NZ, PW=G.pfW;
  // Ziel zu weit weg: Zwischenziel in Richtung des Ziels (der Rest wird später neu berechnet)
  const dd=Math.hypot(x1-x0,z1-z0), maxR=PW/2-30;
  if(dd>maxR){ const k=maxR/dd; x1=x0+(x1-x0)*k; z1=z0+(z1-z0)*k; }
  let s = cellIdx(x0,z0), t = cellIdx(x1,z1);
  if(s<0||t<0) return null;
  if(G.grid[s]===1) s = nearestFree(s%NX, (s/NX)|0);
  if(G.grid[t]) t = nearestFree(t%NX, (t/NX)|0);
  if(s<0||t<0) return null;
  if(s===t) return [[x1,z1]];
  const si=s%NX, sj=(s/NX)|0, ti=t%NX, tj=(t/NX)|0;
  const ox = clamp(Math.round((si+ti)/2)-PW/2, 0, Math.max(0,NX-PW)), oz = clamp(Math.round((sj+tj)/2)-PW/2, 0, Math.max(0,NZ-PW));
  ensureArea(ox-NX/2, oz-NZ/2, ox+PW-1-NX/2, oz+PW-1-NZ/2);
  const L = (i,j)=> (j-oz)*PW+(i-ox);
  const st = ++G.pfStamp, g=G.pfG, from=G.pfF, seen=G.pfS, closed=G.pfC;
  /* V1.1 Leistung: Suchliste als fester Speicher (Typed Arrays) statt neuer Objekte je Feld – das Handy muss nicht ständig aufräumen */
  if(!G.pfHF){ G.pfHF=new Float32Array(1<<19); G.pfHK=new Int32Array(1<<19); }
  const HF=G.pfHF, HK=G.pfHK, HCAP=HF.length; let hn=0;
  const hp = (k,f)=>{ if(hn>=HCAP) return; let i=hn++; while(i>0){ const p=(i-1)>>1; if(HF[p]<=f) break; HF[i]=HF[p]; HK[i]=HK[p]; i=p; } HF[i]=f; HK[i]=k; };
  const pop = ()=>{ const top=HK[0]; hn--; if(hn>0){ const f=HF[hn], k=HK[hn]; let i=0; for(;;){ const l=i*2+1, r=l+1; let m=-1, mf=f; if(l<hn&&HF[l]<mf){ m=l; mf=HF[l]; } if(r<hn&&HF[r]<mf){ m=r; } if(m<0) break; HF[i]=HF[m]; HK[i]=HK[m]; i=m; } HF[i]=f; HK[i]=k; } return top; };
  const hw = G.roadAny ? .55 : 1;   // V4.16: mit Wegen darf die Schätzung nicht überschätzen – sonst ignoriert die Suche die schnellere Straße
  const hfun = (i,j) => { const dx=Math.abs(i-ti), dz=Math.abs(j-tj); return ((dx+dz)+(1.414-2)*Math.min(dx,dz))*hw; };
  const ls=L(si,sj); g[ls]=0; seen[ls]=st; from[ls]=-1; hp(ls,hfun(si,sj));
  let it=0, found=-1, best=ls, bestH=hfun(si,sj);
  /* V1.1 Leistung: war dieses Ziel vor Kurzem unerreichbar (z. B. hinter Mauern), nur kurz suchen statt jedes Mal 40 000 Felder */
  const FK=t, FM=G.pfFail||(G.pfFail=new Map()), fl=FM.get(FK), late=G.pfDeadline && performance.now()>G.pfDeadline, CAP=(fl!=null && G.t-fl<6) ? 5000 : late ? 10000 : 25000;   // Zeitbudget des Bildes schon verbraucht → kürzer suchen; der Rest kommt im nächsten Bild
  while(hn && it++<CAP){
    const lk = pop(); if(closed[lk]===st) continue; closed[lk]=st;
    const ki=lk%PW+ox, kj=((lk/PW)|0)+oz;
    if(ki===ti && kj===tj){ found=lk; break; }
    for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){
      if(!di&&!dj) continue;
      const a=ki+di, b=kj+dj; if(a<ox||b<oz||a>=ox+PW||b>=oz+PW||a>=NX||b>=NZ) continue;
      // relax: eingeklemmt zwischen Bäumen/Steinen – Hindernisse sind teuer statt verboten, so findet der Bürger heraus
      // 1 = fest (Gebäude, Mauer, Wasser, Steilhang), 2 = weich (Baum, Busch, Stein): wird lieber umgangen, ist aber passierbar
      const blk=G.grid[b*NX+a]; if(blk===1) continue;
      if(!relax && di&&dj && (G.grid[kj*NX+a]===1||G.grid[b*NX+ki]===1)) continue;
      const nl=L(a,b); if(closed[nl]===st) continue;
      const ng = g[lk] + (di&&dj?1.414:1)*(G.road[b*NX+a]?.5:1)*(blk?4:1);
      if(seen[nl]!==st || ng<g[nl]){ seen[nl]=st; g[nl]=ng; from[nl]=lk; const hh=hfun(a,b); hp(nl, ng+hh); if(hh<bestH){bestH=hh;best=nl;} }
    }
  }
  if(found<0){ FM.set(FK,G.t); if(FM.size>4000) FM.clear(); } else if(fl!=null) FM.delete(FK);
  let k = found>=0 ? found : best; const pts=[];
  while(k!==ls && k>=0){ pts.push([k%PW+ox-NX/2+.5, ((k/PW)|0)+oz-NZ/2+.5]); k=from[k]; }
  pts.reverse();
  const out=[]; let cx=x0, cz=z0, i=0;
  while(i<pts.length){
    let j=Math.min(pts.length-1, i+40);
    while(j>i && !relax && (!lineFree(cx,cz,pts[j][0],pts[j][1]) || roadSkip(pts,i,j,cx,cz))) j--;   // V4.16: Abkürzungen nie über den Rasen, wenn der Weg über die Straße führt
    if(relax) j=i;
    out.push(pts[j]); cx=pts[j][0]; cz=pts[j][1]; i=j+1;
  }
  if(found>=0 && !G.grid[cellIdx(x1,z1)]) { if(out.length) out[out.length-1]=[x1,z1]; }
  return out;
}
function roadSkip(pts,i,j,cx,cz){ if(!G.road) return false; let r=false; for(let k=i;k<j;k++){ const c=cellIdx(pts[k][0],pts[k][1]); if(c>=0&&G.road[c]){ r=true; break; } } if(!r) return false;
  const x1=pts[j][0], z1=pts[j][1], n=Math.ceil(Math.hypot(x1-cx,z1-cz)/.5); for(let k=1;k<n;k++){ const c=cellIdx(cx+(x1-cx)*k/n, cz+(z1-cz)*k/n); if(c<0||!G.road[c]) return true; } return false; }
// Weg endet kaum näher am Ziel als der Start (Bürger sitzt in einer Lücke fest)
function pathStuck(u,x,z){ const p=u.path; if(!p||!p.length) return true; const e=p[p.length-1], d0=Math.hypot(x-u.x,z-u.z), d1=Math.hypot(x-e[0],z-e[1]);
  return d0>3 && d1>d0-1 && Math.hypot(e[0]-u.x,e[1]-u.z)<2.5; }
function lineFree(x0,z0,x1,z1){
  const d=Math.hypot(x1-x0,z1-z0), n=Math.ceil(d*4); if(d<1e-4) return true;
  const nx=-(z1-z0)/d*.32, nz=(x1-x0)/d*.32;                 // Körperbreite: links und rechts mitprüfen
  for(let i=1;i<n;i++){ const t=i/n, x=lerp(x0,x1,t), z=lerp(z0,z1,t);
    if(G.grid[cellIdx(x,z)] || G.grid[cellIdx(x+nx,z+nz)] || G.grid[cellIdx(x-nx,z-nz)]) return false; }
  return true;
}

/* ============================================================
   EINHEITEN-LOGIK
   ============================================================ */
// Wegsuche mit Zeitbudget pro Bild: viele Befehle auf einmal lassen das Spiel nicht mehr ruckeln
function moveTo(u,x,z){
  u.pathEnd=false;
  if(!G.pfDeadline || performance.now() < G.pfDeadline || G.pfLeft>0){ G.pfLeft--; u.pfWait=null; u.path = findPath(u.x,u.z,x,z); u.pi=0;
    // kein Weg / kein Fortschritt: eingeklemmt – Notweg durch die Lücken
    if((!u.path || !u.path.length || pathStuck(u,x,z)) && Math.hypot(x-u.x,z-u.z)>1.5){ if(performance.now() < G.pfDeadline){ G.pfLeft--; const p2=findPath(u.x,u.z,x,z,true); if(p2 && p2.length){ u.path=p2; u.pi=0; } } else { if(!u.pfWait) (G.pfQ||(G.pfQ=[])).push(u); u.pfWait={x,z}; } }   // V1.01: Notweg nur im Zeitbudget, sonst nächstes Bild
    return !!u.path || !!u.pfWait; }
  if(!u.pfWait) (G.pfQ||(G.pfQ=[])).push(u);   // Warteschlange: wer zuerst wartet, kommt zuerst dran
  u.pfWait={x,z}; u.path=null; u.pi=0; return true;
}
function cmdMove(u,x,z,used){ if(u.kind==='ox' && u.owner===0 && !G.aiCmd) u.manualT=G.t; [x,z]=freeSpot(x,z,used); u.state='move'; u.target=null; u.site=null; u.goal={x,z,tries:0}; moveTo(u,x,z); }
/* V1.02: feste Arbeitsplätze rund um Felsen/Bäume/Büsche – jeder Sammler bekommt seinen eigenen Platz (innen 6, dann 10, dann 14), statt dass alle zur Mitte drängeln */
const SLOT_RING=[6,10,14,18,22];
function slotPos(r,i){ let k=0, j=i; while(k<SLOT_RING.length && j>=SLOT_RING[k]){ j-=SLOT_RING[k]; k++; } if(k>=SLOT_RING.length) return null;
  const n=SLOT_RING[k], rad=(r.r||.8)+.55+k*.7, a=(j+(k%2?.5:0))/n*Math.PI*2+(r.sa||(r.sa=((r.x*12.9898+r.z*78.233)%6.283+6.283)%6.283)), x=r.x+Math.sin(a)*rad, z=r.z+Math.cos(a)*rad;
  return freeCell(x,z) ? [x,z] : null; }
function gatherSlot(u,r){ if(!r || r.fish || r.deer || u.kind!=='worker') return null; const L=r.sl||(r.sl=[]);
  for(let i=0;i<L.length;i++){ const o=L[i]; if(o && o!==u && (o.dead || o.target!==r || (o.state!=='gather' && o.state!=='drop'))) L[i]=null; }
  let i=L.indexOf(u); if(i>=0){ const p=slotPos(r,i); if(p) return p; L[i]=null; }
  for(i=0;i<70;i++){ if(L[i]) continue; const p=slotPos(r,i); if(p){ L[i]=u; return p; } } return null; }
function cmdGather(u,r){
  if(isSoldier(u) || (u.kind!=='worker' && u.kind!=='ox')){ if(r) cmdMove(u, r.x+(Math.random()-.5)*2, r.z+(Math.random()-.5)*2); return false; }   // V3.87: Soldaten sammeln nichts – sie gehen nur hin
  if(r && r.mine){ if(r.mine.owner!==u.owner) return false; if(mineFull(r,u)){ if(u.owner===0 && !(G.denyT && G.t-G.denyT<2)){ G.denyT=G.t; EE.toast(DEPW[MINE_TYPE[r.mine.kind]].m+' ist voll – höchstens '+MINE_CAP+' Arbeiter. Bau eine zweite!'); } return false; } }
  if(needMine(r)){ if(u.kind==='worker') denyGather(u,r); return false; }
  if(r && r.fish && u.kind==='worker'){ if(u.owner===0 && !(G.denyT && G.t-G.denyT<2)){ G.denyT=G.t; EE.toast('🎣 Fische fängt das Fischerfloß – bau eine Fischerhütte am Ufer und bilde dort ein Fischerfloß aus'); } return false; }   // V1.1
  if(u.kind==='worker' && !canGather(u,r)){ denyGather(u,r); return false; }
  if(u.kind==='ox'){ cmdMove(u, r.x+1.6, r.z+1.2); return; }   // Ochse stellt sich als Sammelstelle neben den Rohstoff
  u.target=r; u.site=null; u.lastType=r.kind; u.lastSrc=srcType(r);
  if(u.carry.amt>0 && u.carry.type!==r.kind){ u.carry.amt=0; }
  u.state = r.deer && !r.dead ? 'hunt' : 'gather';
  /* V1.03: viele Leute (50, 100 …): ist der Rohstoff schon dicht umringt, nimmt man den gleichen in der Nähe, der weniger voll ist */
  if(u.state==='gather' && !r.fish && !r.mine && u.kind==='worker'){ const busy=o=>{ let n=0; for(const w of o.sl||[]) if(w && w!==u && !w.dead && w.target===o) n++; return n; }, b0=busy(r);
    if(b0>=12){ let best=null, bs=b0-3, src=srcType(r); for(const o of G.res){ if(o===r || !o.alive || o.amt<=0 || o.kind!==r.kind || o.fish || o.deer || o.mine || Math.abs(o.x-r.x)>22 || Math.abs(o.z-r.z)>22 || srcType(o)!==src) continue; const b=busy(o); if(b<bs){ bs=b; best=o; if(!b) break; } }
      if(best){ r=best; u.target=r; } } }
  u.wkR=null; u.gSl = u.state==="gather" ? gatherSlot(u,r) : null;
  if(u.gSl) moveTo(u, u.gSl[0], u.gSl[1]); else moveTo(u, r.fish?r.gx:r.x, r.fish?r.gz:r.z);
}
function cmdBuild(u,b){ if(u.kind==='ox') return; if(u.kind==='worker' && u.job && u.owner===0){ if(!(G.denyT && G.t-G.denyT<2)){ G.denyT=G.t; EE.toast(JOBS[u.job].pl+' bauen nicht – das machen die Bürger'); } return; } u.state='build'; u.site=b; u.target=null; moveTo(u,b.x,b.z); }
// V1.1 Leistung: je Volk eine kurze Liste seiner Abladeplätze (statt aller Gebäude der Karte)
function dropBy(o){ const n=G.builds.length; if(!G.dropL || G.dropLN!==n || G.t-(G.dropLT||0)>1){ const L={}; for(const b of G.builds){ if(b.dead) continue; const d=BUILD[b.kind]; if(!d||!d.drop) continue; (L[b.owner]||(L[b.owner]=[])).push(b); } G.dropL=L; G.dropLN=n; G.dropLT=G.t; } return G.dropL[o]||[]; }
function dropoffFor(u){
  if(u.toStore) return storeOf(u.owner,u.x,u.z,u.carry.type);
  let best=null, bd=1e9;
  for(const o of (G.oxBy&&G.oxBy[u.owner])||[]){ if(o.kind!=='ox' || o.owner!==u.owner || o.dead || o.state!=='wait' || oxLoad(o)>=oxCap()) continue; const d=Math.hypot(o.x-u.x,o.z-u.z)-6; if(d<bd){ bd=d; best=o; } }   // Ochse in der Nähe zählt wie ein Lager
  for(const b of dropBy(u.owner)){ if(b.owner!==u.owner||b.built<1) continue; const d=BUILD[b.kind]; if(!d.drop||d.drop.indexOf(u.carry.type)<0) continue;
    const dd=Math.hypot(b.x-u.x,b.z-u.z); if(dd<bd){bd=dd;best=b;} }
  return best;
}
// Weiterarbeiten nach leerem Rohstoff: nur dieselbe Art (Beeren bleiben Beeren, Jäger jagen weiter, Fischer fischen) –
// eigene Bürger fangen nicht von selbst an, Tiere zu töten
// V2.47: was die Sondergebäude tun – steht im Baumenü und im Gebäudefenster
/* ============================================================
   SPEZIALISTEN (V2.48, Siedler-Prinzip): Bürger bauen und sammeln nur Nahrung von Büschen und Feldern.
   Holz, Stein, Gold, Jagd, Fischen und Bäumepflanzen machen nur Spezialisten aus ihren Gebäuden.
   ============================================================ */
const JOBS = {
  holz: {name:'Holzfäller',  pl:'Holzfäller',  b:'lumber',   res:'wood',  cost:{wood:10}},
  stein:{name:'Steinhauer',  pl:'Steinhauer',  b:'mason',    res:'stone', cost:{wood:15}},
  gold: {name:'Goldsucher',  pl:'Goldsucher',  b:'goldhut',  res:'gold',  cost:{wood:15}},
  jagd: {name:'Jäger',       pl:'Jäger',       b:'hunter',   res:'food', src:'tier',  cost:{wood:20}},
  fisch:{name:'Fischer',     pl:'Fischer',     b:'fisher',   res:'food', src:'fisch', cost:{wood:10}},
  forst:{name:'Förster',     pl:'Förster',     b:'forester', res:null,  cost:{food:20}},
};
// V2.55: Ausbildung – vorhandene Bürger werden umgeschult (keine neuen Leute, kein neues Haus nötig)
const TRAIN_TIME = 8;
const mulCost = (c,n) => { const o={}; for(const k in c) o[k]=c[k]*n; return o; };
// V2.70: Wunschzahl je Beruf: − / + ändern sie um genau 1. Fehlen freie Bürger oder Rohstoffe,
// wird später automatisch ausgebildet – bis die Zahl erreicht ist
const jobNow = j => { const have=G.units.filter(u=>u.owner===0&&!u.dead&&u.kind==='worker'&&u.job===j).length, tr=G.units.filter(u=>u.owner===0&&!u.dead&&u.train&&u.train.job===j).length; return {have,tr}; };
const jobWant = j => { const n=jobNow(j), w=(G.jw&&G.jw[j]); return w==null ? n.have+n.tr : Math.max(w,0); };
// V2.71: „Noch nötig“: was fehlt, bis die Wunschzahl erreicht ist (freie Bürger, Hütten, Rohstoffe)
function needTxt(wait, J){ if(wait<=0) return ''; const p=G.players[0], free=freeFarmers(0).length, tcs=G.builds.filter(b=>b.owner===0&&b.kind==='tc'&&!b.dead);
  const qW=tcs.reduce((a,b)=>a+b.queue.filter(k=>k==='worker').length,0), qAll=tcs.reduce((a,b)=>a+b.queue.filter(k=>!isBoatK(k)&&!k.startsWith('j-')).length,0);
  const newB=Math.max(0, wait-free), toQueue=Math.max(0,newB-qW), room=Math.max(0,p.popCap-p.pop-qAll), perHut=BUILD.house.pop+(hasTech(0,'fire')?1:0);
  const huts=Math.ceil(Math.max(0,newB-room-(qW>0?0:0))/perHut);
  const cost={}; for(const r in J.cost) cost[r]=(cost[r]||0)+J.cost[r]*wait; const wc=workerCost(0); for(const r in wc) cost[r]=(cost[r]||0)+wc[r]*toQueue;
  const miss=Object.entries(cost).map(([r,a])=>[r,Math.ceil(a-p.res[r])]).filter(([r,a])=>a>0);
  const parts=[]; if(newB) parts.push(newB+'\u00a0neue\u00a0Bürger'); if(huts) parts.push(huts+(huts===1?'\u00a0Hütte':'\u00a0Hütten')); for(const [r,a] of miss) parts.push(a+'\u00a0'+RES_DE[r]);
  return parts.length ? `<span class="tneed">Noch nötig: ${parts.join(' · ')}</span>` : ''; }
// V2.73: Bestellung statt Zielzahl: − / + stellt ein, wie viele dazukommen (oder mit Minus wieder Bürger werden),
// „✓ Bestätigen“ führt es aus und setzt die Zahl auf 0 zurück
const jobOrd = j => (G.jo && G.jo[j]) || 0;
function jobStepper(j){ const J=JOBS[j], o=Math.max(0,jobOrd(j)), hut=G.builds.find(b=>b.owner===0&&b.kind===J.b&&!b.dead&&b.built>=1)||G.selB;
  const it={k:'j-'+j, name:J.pl, pic:`<img class="ic" src="ui/ic_${JOB_IC[j]}.png" alt="">`, cost:J.cost, o, inQ:jobNow(j).tr, w:Math.max(0,jobWant(j)-jobNow(j).have-jobNow(j).tr), m:'jo-'+j+'-m', p:'jo-'+j+'-p', farmer:true};
  return qCards(hut,[it],'jok-'+j).html; }
function jobStepperOld(j){ const J=JOBS[j], n=jobNow(j), want=jobWant(j), wait=Math.max(0,want-n.have-n.tr), free=freeFarmers(0).length, o=jobOrd(j);
  const short = o>0 && (o>free || !canPay(G.players[0],mulCost(J.cost,o)));
  return `<div class="trn"><span class="tt"><img class="ic" src="ui/ic_${JOB_IC[j]}.png" alt="">${J.pl}</span><span class="tn">${n.have} da${n.tr?' · '+n.tr+' lernen':''}${wait?' · '+wait+' warten':''} · ${free} freie Bürger · je ${Object.entries(J.cost).map(([r,a])=>a+' '+RES_DE[r]).join(', ')}</span>${needTxt(wait+Math.max(0,o),J)||'<span class="tneed">\u00a0</span>'}<span class="tc"><button class="ab chip${o<=-(n.have+wait)?' off':''}" data-a="jo-${j}-m" aria-label="einen weniger">−</button><b class="tcn${short?' red':''}">${o>0?'+'+o:o}</b><button class="ab chip" data-a="jo-${j}-p" aria-label="einen mehr">+</button><button class="ab chip ok${o?'':' off'}" data-a="jok-${j}">Bestätigen</button></span></div>`; }
/* V2.74: EIN System für alles, was man ausbildet (Bürger, Ochsen, Krieger, Floß – wie bei den Spezialisten):
   − / + stellt die Menge ein, „Bestätigen“ setzt alles, was du bezahlen kannst, in die Warteschlange.
   Rot = so viele gehen gerade nicht (zu wenig Rohstoffe oder kein Platz in den Hütten). Nichts passiert von selbst. */
const qCost = k => k==='worker' ? workerCost(0) : isBoatK(k) ? BOAT.cost : unitCost(0,k);
const qName = (k,n) => k==='worker' ? (n===1?'Bürger':'Bürger') : k==='boat' ? (n===1?'Fischerfloß':'Fischerflöße') : k==='tboat' ? (n===1?'Handelsfloß':'Handelsflöße') : k==='ox' ? (n===1?'Ochse':'Ochsen') : k==='bow'&&n!==1 ? 'Bogenschützen' : UNIT[k] ? UNIT[k].name : (()=>{ const J=JOBS[String(k).replace(/^j-/,'')]; return J ? (n===1?J.name:J.pl) : String(k); })();   // V4.18: auch Berufe (Holzfäller, Steinhauer …)
const qOrd = (b,k) => (G.qo && G.qo[b.id+':'+k]) || 0;
function qAfford(k){ const p=G.players[0], c=qCost(k); let n=1e9; for(const r in c) if(c[r]>0) n=Math.min(n, Math.floor((p.res[r]||0)/c[r])); return n===1e9?99:n; }
function qRoom(k){ if(isSolK(k)) return milRoom(0); const p=G.players[0], qAll=G.builds.filter(o=>o.owner===0&&!o.dead&&o.queue).reduce((a,o)=>a+o.queue.filter(k=>!isBoatK(k)&&!k.startsWith('j-')&&!isSolK(k)).length,0); return Math.max(0,Math.min(p.popCap-p.pop-qAll, worldMax()-worldNow()-qAll)); }
/* V3.16: Krieger werden aus freien Bürgern ausgebildet und wohnen in der Kriegerhütte (je Hütte 10 Plätze) – sie zählen nicht zur Bevölkerung der Hütten */
const MIL_PER_B = 50;   // V1.01: 50 Krieger je Kriegerhütte (vorher 25)
const isSolK = k => !!(k && UNIT[k] && k!=='worker' && k!=='kid' && k!=='ox');
// V1.1 Leistung: innerhalb eines Spielschritts nur einmal je Volk zählen (vorher bei jedem Gebäude alle Gebäude gefiltert)
const tickMemo = (name,o,f) => { if(G.memoT!==G.t){ G.memoT=G.t; G.memo={}; } const k=name+o; const m=G.memo; return k in m ? m[k] : (m[k]=f()); };
const milCap = o => tickMemo('mc',o,()=>G.builds.filter(b=>b.owner===o&&b.kind==='barracks'&&b.built>=1&&!b.dead).length*MIL_PER_B);
/* V3.22: wie Empire Earth – EIN Limit nur für die Gesamtbevölkerung der ganzen Karte (alle Völker zusammen, Bürger + Krieger + Kinder):
   klein 1000, mittel 2000, groß 3000, riesig 4000. Wer mehr Land und Hütten hat, hat mehr Leute – ist die Welt voll, wächst nur, wer andere besiegt. */
const milNow = o => G.units.filter(u=>u.owner===o&&!u.dead&&isSoldier(u)).length;   // V3.26: war beim Umbau V3.22 versehentlich gelöscht → Absturz
function milRoom(o){ const q=G.builds.filter(b=>b.owner===o&&!b.dead&&b.queue).reduce((a,b)=>a+b.queue.filter(isSolK).length,0); return Math.max(0, milCap(o)-milNow(o)-q); }
const MAP_POP = [1000,2000,3000,4000];
const worldMax = () => MAP_POP[G.mapI|0]||2000;
const worldNow = () => G.units.reduce((a,u)=>a+(u.dead?0:1),0);
const worldFull = () => worldNow()>=worldMax();
function popRecount(){ for(const p of G.players){ p.pop=G.units.filter(u=>u.owner===p.id&&!u.dead&&!isSoldier(u)).length; } }
function exitTrainee(u){ const b=u.inside; u.inside=null; if(b){ const a=G.rand()*6.28; u.x=b.x+Math.cos(a)*(b.size*.5+1.2); u.z=b.z+Math.sin(a)*(b.size*.5+1.2); } }
function quietRemoveUnit(u){ u.dead=true; const i=G.units.indexOf(u); if(i>=0) G.units.splice(i,1); if(G.sel.includes(u)){ G.sel=G.sel.filter(x=>x!==u); drawPanelSoon(); } G.scene.remove(u.mesh); G.scene.remove(u.ring); if(u.bar) G.scene.remove(u.bar); }
/* V2.76: EIN Karten-System für alles Ausbilden (Bürger, Ochsen, Krieger, Floß, Spezialisten):
   jede Sorte eine Karte mit Bild, Kosten und − Zahl +; ein gemeinsamer Knopf „Bestätigen“.
   Rot = so viele gehen gerade nicht; die Info oben sagt warum (Rohstoffe, Platz in Hütten, freie Bürger).
   Beim Bestätigen kommt nur in die Warteschlange, was wirklich geht – der Rest bleibt als Info stehen, nichts passiert von selbst. */
function qPlan(b, items){ const p=G.players[0], av={...p.res}; let room=qRoom(), roomM=milRoom(0), free=freeFarmers(0).length, lackM=0; const out=[], miss={}; let lackRoom=0, lackFree=0;
  for(const it of items){ const o=it.o; let n=0;
    while(n<o){ const c=it.cost; let can=true; for(const r in c) if((av[r]||0)<c[r]) can=false;
      if(it.mil && roomM<=0){ lackM+=o-n; break; } if(it.pop && room<=0){ lackRoom+=o-n; break; } if(it.farmer && free<=0){ lackFree+=o-n; break; }
      if(!can){ for(const r in c){ const m=c[r]*(o-n)-(av[r]||0); if(m>0) miss[r]=Math.max(miss[r]||0,m); } break; }
      for(const r in c) av[r]-=c[r]; if(it.pop) room--; if(it.mil) roomM--; if(it.farmer) free--; n++; }
    out.push(n); }
  const why=[]; const mr=Object.entries(miss).map(([r,m])=>Math.ceil(m)+'\u00a0'+RES_DE[r]); if(mr.length) why.push(mr.join(', '));
  if(lackRoom) why.push('Platz für '+lackRoom+' (Hütten)'); if(lackM) why.push('Kriegerhütten voll ('+milNow(0)+'/'+milCap(0)+' Krieger) – noch eine Kriegerhütte bauen'); if(lackFree) why.push(lackFree+' freie Bürger');
  return {n:out, why}; }
// V2.84: Bestätigen wie die anderen Karten: runder grüner Haken als Bild, Name, Kosten (überall gleich)
// V3.95: Bestätigen = Stein mit Haken (je Epoche eigener Satz: ui/bt_<epoche>_ok/leer/nein.png)
const BT_SET=['st','an','st','st','st'];   // V4.31: Antike: Marmor-Knöpfe
const btI = n => `ui/bt_${BT_SET[(G&&G.era)|0]||'st'}_${n}.png`;
const QOK_SVG='<img src="ui/bt_st_ok.png" alt="">';
const QOK_WAIT='<img src="ui/bt_st_leer.png" alt="">';
// V3.09: Leute eines Berufs wieder zu Bürgern machen (Werkzeug weg, Ladung ins Lager, sie suchen sich gleich Arbeit als Bürger)
// V3.11: Untermenü einer Arbeitshütte für die vorhandenen Leute: wie viele wieder Bürger werden, Ruhen/Weiter, alle auswählen
function jobPopHTML(j){ const J=JOBS[j], n=jobNow(j), rel=Math.min((G.jh&&G.jh[j])||0, n.have), r=jobRest(j), pic=`<img class="ic" src="ui/ic_${JOB_IC[j]}.png" alt="">`;
  let h=`<button class="pclose" data-a="jpopx" aria-label="Zurück">✕</button><div class="info bhd"><b>${J.pl}</b><small>${n.have} ausgebildet${n.tr?' · '+n.tr+' in Ausbildung':''}</small><small>Mit − weniger behalten – der Rest wird wieder Bürger</small></div>`;
  { const QS=G.qStep||1, nb=QS>1?` data-n="${QS}"`:'';   // V3.95: gleiches System wie beim Ausbilden
    h += `<div class="qset"><div class="qset rows"><div class="qstep">Schritt ${[1,10].map(n=>`<button class="qb${QS===n?' on':''}" data-a="qstep-${n}" data-n="1">${n}</button>`).join('')}<button class="qb${rel===n.have&&n.have?' on':''}" data-a="jhall-${j}" data-n="1">Alle</button></div>`
      + `<div class="qc qrw${rel?' set':''}"><button class="qb sm one" data-a="jh-${j}-p"${nb} aria-label="weniger behalten"${n.have-rel>0?'':' disabled'}>−</button><span class="qmid"><span class="qpi">${pic}</span><span class="qtx"><b class="qnm">Behalten</b><span class="qco">von ${n.have}</span></span><b class="qn${rel?' neg':''}">${n.have-rel}</b></span><button class="qb sp one" data-a="jh-${j}-m"${nb} aria-label="mehr behalten"${rel>0?'':' disabled'}>+</button></div>`
      + `<button class="ab qok sbar${rel?'':' off'}" data-a="jrelok-${j}"><img class="sbi" src="${btI(rel?'ok':'leer')}" alt=""><span class="sbt"><b>${rel?rel+' werden wieder Bürger':'Mit − weniger behalten'}</b>${rel?`<span class="ac">${n.have-rel} ${J.pl} bleiben</span>`:''}</span></button></div></div>`; }
{ h += `<button class="ab tool${r?' on':''}" data-a="jrest-${j}"><span class="ai"><svg class="rsti" viewBox="0 0 24 24">${r?'<path d="M7 4.5v15l12-7.5z" fill="#e8b64a" stroke="#5a3a10" stroke-width="1.2" stroke-linejoin="round"/>':'<rect x="5.5" y="4.5" width="4.5" height="15" rx="1.2" fill="#e8b64a" stroke="#5a3a10" stroke-width="1.2"/><rect x="14" y="4.5" width="4.5" height="15" rx="1.2" fill="#e8b64a" stroke="#5a3a10" stroke-width="1.2"/>'}</svg></span>${r?'Weiter':'Ruhen'}</button>`; }
  h += `<button class="ab tool" data-a="jsel-${j}"><span class="ai">${ICON.pop}</span>Wählen<span class="ac">${n.have}</span></button>`;
  return h; }
/* V5.x: im Notfall Krieger wieder zu Bürgern machen – gleiches System wie bei den Berufen (Zahl = wie viele Krieger du behältst) */
function solPopHTML(){ const have=milNow(0), rel=Math.min(G.sh||0,have), QS=G.qStep||1, nb=QS>1?` data-n="${QS}"`:'', pic='<img class="ic" src="ui/ic_krieger.png" alt="">';
  let h=`<button class="pclose" data-a="jpopx" aria-label="Zurück">✕</button><div class="info bhd"><b>Krieger</b><small>${have} Krieger</small><small>Mit − weniger behalten – der Rest wird wieder Bürger</small></div>`;
  h += `<div class="qset"><div class="qset rows"><div class="qstep">Schritt ${[1,10].map(n=>`<button class="qb${QS===n?' on':''}" data-a="qstep-${n}" data-n="1">${n}</button>`).join('')}<button class="qb${rel===have&&have?' on':''}" data-a="shall" data-n="1">Alle</button></div>`
    + `<div class="qc qrw${rel?' set':''}"><button class="qb sm one" data-a="sh-p"${nb} aria-label="weniger behalten"${have-rel>0?'':' disabled'}>−</button><span class="qmid"><span class="qpi">${pic}</span><span class="qtx"><b class="qnm">Behalten</b><span class="qco">von ${have}</span></span><b class="qn${rel?' neg':''}">${have-rel}</b></span><button class="qb sp one" data-a="sh-m"${nb} aria-label="mehr behalten"${rel>0?'':' disabled'}>+</button></div>`
    + `<button class="ab qok sbar${rel?'':' off'}" data-a="srelok"><img class="sbi" src="${btI(rel?'ok':'leer')}" alt=""><span class="sbt"><b>${rel?rel+' werden wieder Bürger':'Mit − weniger behalten'}</b>${rel?`<span class="ac">${have-rel} Krieger bleiben</span>`:''}</span></button></div></div>`;
  return h; }
function solRelease(k){ const us=G.units.filter(u=>u.owner===0&&!u.dead&&!u.inside&&isSoldier(u)).sort((a,b)=>(a.state==='idle'?0:1)-(b.state==='idle'?0:1)); let back=0;
  for(const u of us.slice(0,k)){ const x=u.x, z=u.z; quietRemoveUnit(u); G.nextName=u.name; G.nextSex=u.sex; const w=spawnWorker(0,x,z,'worker'); w.auto=true; autoJob(w); back++; }
  if(back) popRecount(); return back; }
function jobRelease(j,k){ const us=G.units.filter(u=>u.owner===0&&!u.dead&&!u.inside&&u.kind==='worker'&&u.job===j&&!u.train)
    .sort((a,b)=>(a.state==='idle'?0:1)-(b.state==='idle'?0:1)); let back=0;
  for(const u of us.slice(0,k)){ if(u.carry && u.carry.amt>0){ putRes(0,u.carry.type,u.carry.amt); u.carry.amt=0; }
    u.job=null; u.auto=true; if(u.mesh.weapon){ if(u.mesh.weapon.parent) u.mesh.weapon.parent.remove(u.mesh.weapon); u.mesh.weapon=null; u.mesh.bowInHand=undefined; if(u.mesh.club) u.mesh.club.visible=true; } u.state='idle'; u.target=null; autoJob(u); back++; }
  // V3.10: Wunschzahl mit absenken – sonst bildet die Vormerkung die frei gewordenen Bürger sofort wieder aus
  if(back){ G.jw=G.jw||{}; const n=jobNow(j); G.jw[j]=Math.min(jobWant(j), n.have+n.tr); }
  return back; }
function qCards(b, items0, okAction){ const items=items0.map(it=>it.o<0?{...it,o:0,neg:-it.o}:it), P=qPlan(b, items), any=items.some(it=>it.o>0||it.neg); let h='';
  items.forEach((it,i)=>{ const red=it.o>P.n[i];
    // V3.93: ein System überall – Minus links (−10 −1), Mitte Bild/Name/Menge, Plus rechts (+1 +10)
    let prog = b && b.queue && b.queue[0]===it.k ? `<i class="qsec">⏳ ${qLeft(b)} s</i><i class="qprog"><b style="width:${Math.min(100,(b.qT/qTime(it.k))*100)|0}%"></b></i>` : '';
    if(!prog && it.w>0){ const P0=G.players[0], c=it.cost||{}; let f=1; for(const r in c) if(c[r]>0) f=Math.min(f,(P0.res[r]||0)/c[r]); f=clamp(f,0,1);   // V3.96: auch Vorgemerktes zeigt einen Balken
      const space = it.pop!==false && !it.job && qRoom(it.k)<=0;
      prog = space ? '' : `<i class="qsec">⏳ ${space?'wartet auf Platz':f>=1?'startet gleich':'Rohstoffe '+Math.round(f*100)+' %'}</i><i class="qprog wait"><b style="width:${space?100:Math.round(f*100)}%"></b></i>`; }
    const QS=G.qStep||1;
    h += `<div class="qc qrw${it.o?' set':''}"><button class="qb sm one" data-a="${it.m}"${QS>1?` data-n="${QS}"`:''} aria-label="weniger">−</button>
      <span class="qmid"><span class="qpi">${it.pic}</span><span class="qtx"><b class="qnm">${it.name}</b><span class="qco">${it.neg?'<span class="qnb">werden Bürger</span>':costText(it.cost)}</span></span><b class="qn${red?' red':''}${it.neg?' neg':''}">${it.neg?'−'+it.neg:it.o}</b>${prog}</span>
      <button class="qb sp one" data-a="${it.p}"${QS>1?` data-n="${QS}"`:''} aria-label="mehr">+</button></div>`; });
  const rowsH=h; h='';   // V3.94: Variante A – Schrittweite oben, nur ein − und ein +
  const tot={}; items.forEach((it,i)=>{ for(const r in it.cost) if(it.cost[r]*P.n[i]>0) tot[r]=(tot[r]||0)+it.cost[r]*P.n[i]; });
  const W=items.filter(it=>it.w>0), WP=W.length?qPlan(b, items.map(it=>({...it,o:it.w}))):null;
  const why = any ? (P.why.length?'Fehlt: '+P.why.join(' · '):'\u00a0') : W.length ? '⏳ '+W.reduce((a,it)=>a+it.w,0)+' vorgemerkt'+(WP.why.length?' · fehlt: '+WP.why.join(' · '):' · startet gleich') : '\u00a0';
  const hasWhy=why && why!=='\u00a0';
  // V3.95: Haken-Stein-Balken unten – sagt, was passiert („5 Bogenschützen ausbilden“) und was es kostet
  const nTot=items.reduce((a,it)=>a+(it.o||0)+(it.neg||0),0), kinds=items.filter(it=>it.o||it.neg);
  const what = !any ? (W.length?'Vorgemerkt – startet, sobald es geht':'Wähle mit + aus') : kinds.length===1 ? (kinds[0].neg?kinds[0].neg+' werden wieder Bürger':kinds[0].o+' '+qName(kinds[0].k,kinds[0].o)+(kinds[0].job?' einstellen':' ausbilden')) : nTot+' bestellen';
  const bar = `<button class="ab qok sbar${any?'':' off'}${!any&&W.length?' wait':''}" data-a="${okAction}"><img class="sbi" src="${btI(any?'ok':'leer')}" alt=""><span class="sbt"><b>${what}</b>${any&&Object.keys(tot).length?`<span class="ac">${costText(tot)}</span>`:''}${hasWhy?`<small class="qwhy">${why}</small>`:''}</span></button>`;
  const stepH='<div class="qstep">Schritt '+[1,10].map(n=>`<button class="qb${(G.qStep||1)===n?' on':''}" data-a="qstep-${n}" data-n="1">${n}</button>`).join('')+'</div>';
  return {html:'<div class="qset"><div class="qset rows'+(items.length>3?' two':'')+'">'+stepH+rowsH+bar+'</div></div>', why:P.why}; }
// V2.76: Vorgemerktes startet von selbst, sobald Rohstoffe und Platz da sind (du hast es ja bestellt)
function qPendTick(){ const p=G.players[0], done=[];
  for(const b of G.builds){ if(b.owner!==0||b.dead||!b.pend) continue;
    for(const k in b.pend){ let n=0; while(b.pend[k]>0 && canPay(p,qCost(k)) && (isBoatK(k)?!!boatDock(b):qRoom(k)>0)){ pay(p,qCost(k)); qPush(b,k); b.pend[k]--; n++; }
      if(n) done.push(n+' '+qName(k,n)); if(!b.pend[k]) delete b.pend[k]; } }
  if(G.jw){ const before=Object.keys(JOBS).map(j=>jobNow(j).tr); fillJobWants(); Object.keys(JOBS).forEach((j,i)=>{ const d=jobNow(j).tr-before[i]; if(d>0) done.push(d+' '+(d===1?JOBS[j].name:JOBS[j].pl)); }); }
  if(done.length){ EE.toast('⏳→✓ Vorgemerkt, jetzt gestartet: '+done.join(', ')); updateHUD(); if(G.selB) drawPanelSoon(); } }
function qItemsFor(b){ const qn=k=>b.queue.filter(x=>x===k).length, it=(k,name,pic,extra)=>({k, name, pic, cost:qCost(k), o:qOrd(b,k), inQ:qn(k), w:(b.pend&&b.pend[k])||0, m:'qo-'+k+'-m', p:'qo-'+k+'-p', pop:!isBoatK(k), ...extra});
  if(b.kind==='tc') return [it('worker','Bürger',unitPic({owner:0,kind:'worker',sex:'m'}))];
  if(b.kind==='pen') return [it('ox','Ochse','<img class="ic" src="ui/ic_ochse.png" alt="">')];   // V2.1: Ochsen kommen aus dem Viehgehege
  if(b.kind==='barracks') return ['spear','club','bow','healer'].filter(k=>unitOK(0,k)).map(k=>it(k,UNIT[k].name,unitPic({owner:0,kind:k,hp:1,maxHp:1}),{pop:false, mil:true, farmer:true}));
  if(b.kind==='shrine') return [it('shaman',UNIT.shaman.name,unitPic({owner:0,kind:'shaman',hp:1,maxHp:1}),{pop:false, mil:true, farmer:true})];
  const out=[]; const j=b.kind==='fisher'?null:JOB_OF_B[b.kind]; if(j){ /* V1.05: Fischerhütte – nur noch Flöße */ const J=JOBS[j], n=jobNow(j); out.push({k:'j-'+j, job:j, name:J.pl, pic:`<img class="ic" src="ui/ic_${JOB_IC[j]}.png" alt="">`, cost:J.cost, o:Math.max(0,jobOrd(j)), inQ:n.tr, w:Math.max(0,jobWant(j)-n.have-n.tr), m:'jo-'+j+'-m', p:'jo-'+j+'-p', farmer:true}); }
  if(b.kind==='fisher' && boatDock(b)){ out.push(it('boat','Fischerfloß','<img class="ic" src="ui/ic_einbaum.png" alt=""><i class="tbtag">🐟</i>',{farmer:true})); out.push(it('tboat','Handelsfloß','<img class="ic" src="ui/ic_einbaum.png" alt=""><i class="tbtag">📦</i>',{farmer:true})); }
  return out; }
function qStepper(b,k,pic){ const o=qOrd(b,k), inQ=b.queue.filter(x=>x===k).length, aff=qAfford(k), room=isBoatK(k)?99:qRoom(k), ok=Math.min(aff,room), short=o>ok;
  const why = !short ? '' : (o>aff ? 'Noch nötig: '+Object.entries(qCost(k)).map(([r,a])=>[r,a*o-(G.players[0].res[r]||0)]).filter(([,m])=>m>0).map(([r,m])=>Math.ceil(m)+'\u00a0'+RES_DE[r]).join(' · ') : '')+(o>room && !isBoatK(k) ? (o>aff?' · ':'Noch nötig: ')+'Platz für '+(o-room)+(isSolK(k)?' – weitere Kriegerhütte bauen':' – mehr Hütten bauen') : '');
  return `<div class="trn"><span class="tt">${pic?`<span class="tpi">${pic}</span>`:''}${qName(k,2)}</span><span class="tn">${inQ?inQ+' in der Warteschlange · ':''}je ${Object.entries(qCost(k)).map(([r,a])=>a+' '+RES_DE[r]).join(', ')}${k!=='boat'?' · Platz für '+room:''}</span><span class="tneed">${why||'\u00a0'}</span><span class="tc"><button class="ab chip${o<=0?' off':''}" data-a="qo-${k}-m" aria-label="einen weniger">−</button><b class="tcn${short?' red':''}">${o>0?'+'+o:o}</b><button class="ab chip" data-a="qo-${k}-p" aria-label="einen mehr">+</button><button class="ab chip ok${o?'':' off'}" data-a="qok-${k}">Bestätigen</button></span></div>`; }
function fillJobWants(){ if(!G.jw) return; const p=G.players[0]; let lack=0;
  for(const j in G.jw){ const J=JOBS[j], n=jobNow(j); let miss=G.jw[j]-n.have-n.tr; if(miss<=0) continue;
    const hut=G.builds.find(b=>b.owner===0&&b.kind===J.b&&!b.dead&&b.built>=1); if(!hut) continue;
    const fs=freeFarmers(0,hut); while(miss>0 && fs.length && canPay(p,J.cost)){ pay(p,J.cost); startTrain(fs.shift(),hut,j); miss--; }
    if(!fs.length) lack+=miss; }
  // V2.71: fehlen freie Bürger, bildet das Stadtzentrum sie automatisch aus (mit Nahrung) – solange Platz in den Hütten ist
  const tcs=G.builds.filter(b=>b.owner===0&&b.kind==='tc'&&!b.dead&&b.built>=1); G.jwWhy='';
  if(!lack || !tcs.length) return;
  G.jwWhy = freeFarmers(0).length ? 'res' : 'farmers'; return;   // V2.74: alles manuell – das Stadtzentrum bildet nicht von selbst Bürger aus
  const qd=tcs.reduce((a,b)=>a+b.queue.filter(k=>k==='worker').length,0);
  let add=lack-qd; while(add>0){ if(p.pop+tcs.reduce((a,b)=>a+b.queue.length,0)>=p.popCap){ G.jwWhy='huts'; break; } if(!canPay(p,workerCost(0))){ G.jwWhy='food'; break; }
    const tc=tcs.reduce((a,b)=>b.queue.length<a.queue.length?b:a); pay(p,workerCost(0)); tc.queue.push('worker'); add--; }
  if(add<=0 && qd+lack>0 && p.pop>=p.popCap) G.jwWhy='huts'; }
function nearestOwnB(o,k,near){ let best=null, bd=1e9; for(const b of G.builds){ if(b.owner!==o||b.kind!==k||b.dead||b.built<1) continue; const d=Math.hypot(b.x-near.x,b.z-near.z); if(d<bd){ bd=d; best=b; } } return best; }
function freeFarmers(o, near){ const ws=G.units.filter(u=>u.owner===o && u.kind==='worker' && !u.job && !u.dead && !u.inside && !u.train && !u.fetch && !u.toStore && u.state!=='trade' && !u.escort && u.ageSt!=='greis');
  ws.sort((a,b)=>(a.state==='idle'?0:1)-(b.state==='idle'?0:1) || (near?Math.hypot(a.x-near.x,a.z-near.z)-Math.hypot(b.x-near.x,b.z-near.z):0)); return ws; }
function startTrain(u,b,j){ if(u.carry && u.carry.amt>0){ putRes(u.owner,u.carry.type,u.carry.amt); u.carry.amt=0; }
  u.train={b, job:j, t:0}; u.state='train'; u.target=null; u.site=null; u.manual=false; u.pin=false; u.hold=false; moveTo(u,b.x,b.z); }
function finishTrain(u){ const T=u.train, j=T.job; u.train=null; u.job=j; u.home=T.b; u.auto=true; u.state='idle'; u.working=false;
  if(j==='jagd') attachWeapon(u.mesh,'bow');
  if(u.owner===0){ EE.sfx('trained',.6); const n=G.units.filter(v=>v.owner===0&&!v.dead&&v.train&&v.train.b===T.b).length; if(!n) EE.toast('🎓 '+JOBS[j].name+' ausgebildet – '+(j==='forst'?'pflanzt Bäume':'geht an die Arbeit')); if(G.selB===T.b) drawPanelSoon(); }
  jobWork(u); }
const JOB_IC = {holz:'holzfaeller', stein:'steinhauer', gold:'goldsucher', jagd:'jaeger', fisch:'fischer', forst:'foerster'};
const JOB_OF_B = {}; for(const k in JOBS) JOB_OF_B[JOBS[k].b]=k;
const jobName = u => u.kind==='worker' ? (u.job ? JOBS[u.job].name : 'Bürger') : (UNIT[u.kind]?UNIT[u.kind].name:'');
// Was darf diese Person sammeln? Bürger: nur Nahrung von Büschen/Feldern. Spezialisten: nur ihren Rohstoff.
function jobFor(r){ const src=srcType(r); if(r.kind==='food') return src==='tier'?'jagd':src==='fisch'?'fisch':null; return r.kind==='wood'?'holz':r.kind==='stone'||r.kind==='metal'?'stein':r.kind==='gold'?'gold':null; }   // V1.2: Steinhauer bauen auch Eisen ab
function resTipText(r){ const W=DEPW[r.kind];   // V1.2: Stein / Gold / Eisen
  if(needMine(r) && !r.kn0) return W.n+' · noch nicht erkundet – schick einen Bürger hin';
  if(needMine(r)){ const k=MINE_OF[r.kind], q=mineQ(r.x,r.z); return W.n+' · '+mineWord(q)+' – '+W.em+' hier bringt ~'+mineYield(k,r.x,r.z)+' '+RES_DE[r.kind]+' (Abbau '+Math.round(mineSpeed(q)*100)+' %)'; }
  if(r.mine) return W.m+' · '+mineWord(r.q!=null?r.q:.5)+': '+Math.floor(r.amt)+' / '+r.max+' '+RES_DE[r.kind]+' übrig';
  return RES_DE[r.kind]+': '+Math.ceil(r.amt)+' übrig'; }
const needMine = r => !!r && (r.kind==='stone'||r.kind==='gold'||r.kind==='metal') && !r.mine;   /* V1.02: Stein nur aus dem Steinbruch, Gold nur aus der Goldmine */
function canGather(u, r){
  if(needMine(r)) return false;
  if(u.kind!=='worker') return true;
  const need=jobFor(r);
  if((u.job||null)===need) return true;
  // KI: wechselt die Arbeit, sobald sie das passende Gebäude hat (gleiche Regeln, nur ohne Ausbildungszeit)
  if(u.owner!==0 && need && G.builds.some(b=>b.owner===u.owner && b.kind===JOBS[need].b && b.built>=1 && !b.dead)){ u.job=need; return true; }
  if(u.owner!==0 && !need){ u.job=null; return true; }
  return false; }
function denyGather(u, r){ if(u.owner!==0 || (G.denyT && G.t-G.denyT<2)) return; G.denyT=G.t; const need=jobFor(r);
  if(needMine(r)){ EE.toast(r.kind==='gold'?'Gold gibt es nur aus einer Goldmine – bau sie direkt auf das Golderz':r.kind==='metal'?'Eisen gibt es nur aus einer Eisenmine – bau sie direkt auf das Eisenerz':'Stein gibt es nur aus einem Steinbruch – bau ihn direkt auf den Felsen'); EE.sfx('error',.6); return; }
  EE.toast(need ? jobName(u)+' kann das nicht – '+JOBS[need].pl+' bildest du in der '+BUILD[JOBS[need].b].name+' aus' : JOBS[u.job].pl+' sammeln keine Beeren – dafür sind die Bürger da'); EE.sfx('error',.6); }
// Rohstoff in der Nähe, den diese Person sammeln darf
function nearestFor(u, maxD){ let best=null, bd=maxD||70;
  for(const r of G.res){ if(!r.alive||r.amt<=0) continue; if(r.deer && r.dead===false && u.job!=='jagd') continue; if(!canGatherQuiet(u,r)) continue; if(r.mine && (r.mine.owner!==u.owner || mineFull(r,u))) continue;
    const d=Math.hypot(r.x-u.x,r.z-u.z); if(d<bd){ bd=d; best=r; } } return best; }
function canGatherQuiet(u,r){ if(needMine(r)) return false; const need=jobFor(r); return (u.job||null)===need; }
// Spezialist an die Arbeit schicken (nach Ausbildung oder „Arbeit suchen“)
const jobRest = j => !!(G.jrest && G.jrest[j]);
function jobWork(u){ if(jobRest(u.job)) return false; if(u.job==='forst'){ u.state='plant'; u.plantT=0; u.spot=null; return true; }
  let r=nearestFor(u, 90);
  // V2.85: nichts in der Nähe – dann rund um die eigene Hütte suchen (Spezialisten gehen immer von selbst zu ihrer Arbeit)
  if(!r && u.home && !u.home.dead){ const h={x:u.home.x, z:u.home.z, job:u.job, owner:u.owner}; r=nearestFor(h, 160); }
  if(r){ cmdGather(u,r); return true; } return false; }
// V2.85: Spezialisten (Holzfäller, Steinhauer …) machen nur ihre Arbeit und gehen von selbst wieder hin, wenn sie stehen
function specialistTick(){ for(const u of G.units){ if(u.owner!==0||u.dead||u.kind!=='worker'||!u.job||jobRest(u.job)||u.train||u.inside||u.pros||u.waitDep||u.ageSt==='greis'||u.fetch||u.escort) continue;
    if(u.state==='idle'||u.state==='wait'){ u.auto=true; u.hold=false; u.site=null; jobWork(u); } } }
// Förster: Platz zum Pflanzen beim eigenen Försterhaus suchen
function foresterSpot(b){
  let trees=0; for(const r of G.res) if(r.alive && r.type==='tree' && Math.abs(r.x-b.x)<22 && Math.abs(r.z-b.z)<22) trees++;
  if(trees>=60) return null;
  const st=(G.regrow||[]).find(e=>e.t>=1e9 && !e.claim && Math.hypot(e.x-b.x,e.z-b.z)<22 && Math.hypot(e.x-b.x,e.z-b.z)>7); if(st){ st.claim=true; return st; }
  for(let k=0;k<16;k++){ const a=G.rand()*6.283, d=8+G.rand()*13, x=b.x+Math.cos(a)*d, z=b.z+Math.sin(a)*d, c=cellIdx(x,z);
    if(c<0 || G.grid[c] || (G.road&&G.road[c]) || getH(x,z)<WATER_Y+.3) continue;
    if(G.builds.some(o=>o!==b && !o.dead && Math.hypot(o.x-x,o.z-z)<(o.kind==='road'?2:o.seg?5:o.size*.5+5)) || insideWalls(x,z)) continue;
    if(G.res.some(r=>r.alive && Math.abs(r.x-x)<1.4 && Math.abs(r.z-z)<1.4)) continue;
    if((G.regrow||[]).some(e=>Math.abs(e.x-x)<1.4 && Math.abs(e.z-z)<1.4)) continue;
    return {x,z,k:null}; }
  return null; }
function updatePlanter(u, dt){
  let h=u.home; if(!h || h.dead || h.kind!=='forester'){ h=null; let bd=1e9; for(const b of G.builds){ if(b.owner===u.owner && b.kind==='forester' && b.built>=1 && !b.dead){ const d=Math.hypot(b.x-u.x,b.z-u.z); if(d<bd){ bd=d; h=b; } } } u.home=h; }
  if(!h){ u.state='idle'; return; }
  if(!u.spot){ u.spot=foresterSpot(h); if(!u.spot){ u.working=false; if(Math.hypot(u.x-h.x,u.z-h.z)>6) { if(followPath(u,dt)) moveTo(u,h.x+2,h.z+2); } return; } moveTo(u,u.spot.x,u.spot.z); u.plantT=0; }
  if(Math.hypot(u.x-u.spot.x,u.z-u.spot.z)>1.3){ u.working=false; if(followPath(u,dt)) moveTo(u,u.spot.x,u.spot.z); return; }
  u.working=true; u.path=null; u.plantT+=dt;
  if(u.plantT>=4){ const sp=u.spot; sp.t=0; sp.forester=true; sp.claim=false; if(!(G.regrow||[]).includes(sp)) (G.regrow||(G.regrow=[])).push(sp);
    h.planted=(h.planted||0)+1; u.spot=null; u.working=false; if(u.owner===0 && h===G.selB) drawPanelSoon(); }
}
const SPECIAL_BONUS = { mason:{res:'stone', f:1.2}, hunter:{res:'food', src:'tier', f:1.15}, fisher:{res:'food', src:'fisch', f:1.25} };
const SPECIAL_INFO = {
  quarry:{short:'Steinbruch', get long(){ return 'Stein gibt es nur aus dem Steinbruch. Jeder Felsen ist anders ergiebig ('+mineAmt('quarry')+' Stein) – Felsen antippen zeigt, wie viel. Höchstens '+MINE_CAP+' Steinhauer gleichzeitig. Ist er leer, stürzt er ein – woanders taucht bald neuer Stein auf. Den Stein bringen sie zum Steinmetz (+20 %) oder ins Lager.'; }, stat:b=>(b.mineR?G.units.filter(u=>!u.dead&&u.target===b.mineR).length:0)+' / '+MINE_CAP+' Steinhauer · '+(b.mineR?Math.floor(b.mineR.amt)+' / '+b.mineR.max:0)+' Stein übrig'+(b.mineQ!=null?' · '+mineWord(b.mineQ)+', Abbau '+Math.round(mineSpeed(b.mineQ)*100)+' %':'')},
  ironmine:{short:'Eisenmine', get long(){ return 'Eisen gibt es nur aus der Eisenmine. Jedes Eisenerz ist anders ergiebig ('+mineAmt('ironmine')+' Eisen) – Eisenerz antippen zeigt, wie viel. Höchstens '+MINE_CAP+' Steinhauer gleichzeitig. Eisen braucht man ab der Antike für Waffen, später für Panzer.'; } },
  goldmine:{short:'Goldmine', get long(){ return 'Gold gibt es nur aus der Goldmine. Jedes Golderz ist anders ergiebig ('+mineAmt('goldmine')+' Gold) – Golderz antippen zeigt, wie viel. Höchstens '+MINE_CAP+' Goldsucher gleichzeitig. Ist sie leer, stürzt sie ein – woanders taucht bald neues Gold auf. Das Gold bringen sie zur Goldsucherhütte oder ins Lager.'; }, stat:b=>(b.mineR?G.units.filter(u=>!u.dead&&u.target===b.mineR).length:0)+' / '+MINE_CAP+' Goldsucher · '+(b.mineR?Math.floor(b.mineR.amt)+' / '+b.mineR.max:0)+' Gold übrig'+(b.mineQ!=null?' · '+mineWord(b.mineQ)+', Abbau '+Math.round(mineSpeed(b.mineQ)*100)+' %':'')},
  lumber:{short:'Holzfäller', long:'Bildet Holzfäller aus – nur sie fällen Bäume. Sie bringen das Holz hierher oder ins Lager.', stat:b=>'bisher '+Math.floor((b.recv&&b.recv.wood)||0)+' Holz abgegeben'},
  goldhut:{short:'Goldsucher', long:'Bildet Goldsucher aus – nur sie bauen Gold ab. Abgabe hier oder im Lager.', stat:b=>'bisher '+Math.floor((b.recv&&b.recv.gold)||0)+' Gold abgegeben'},
  forester:{short:'Förster', long:'Bildet Förster aus – jeder pflanzt rund um das Försterhaus junge Bäume (alle paar Sekunden einen). So geht dir das Holz nicht aus.', stat:b=>'bisher '+(b.planted|0)+' Bäume gepflanzt'},
  mason:{short:'Steinhauer', long:'Bildet Steinhauer aus – nur sie bauen Stein ab. Der Steinmetz verarbeitet den Stein: +20 % bei jeder Abgabe.', stat:b=>'bisher +'+Math.floor(b.bonus||0)+' Stein extra'},
  hunter:{short:'Jäger', long:'Bildet Jäger aus – nur sie jagen Tiere. Fleisch hier abgegeben bringt +15 % Nahrung.', stat:b=>'bisher +'+Math.floor(b.bonus||0)+' Nahrung extra'},
  fisher:{short:'Fischer', long:'Steht an der Küste. Baut Fischerflöße (fischen, +25 % Nahrung) und Handelsflöße (Ware übers Wasser). Je Floß paddelt ein Bürger.', stat:b=>'bisher +'+Math.floor(b.bonus||0)+' Nahrung extra'},
  pen:{short:'+30 Nahrung · Ochsen', long:'Die Tiere im Gehege liefern von selbst Nahrung: 30 pro Minute, ohne Bürger. Hier werden auch die Ochsen gezüchtet.', stat:b=>'bisher '+Math.floor(b.bonus||0)+' Nahrung geliefert'},
  torch:{short:'Licht in der Nacht', long:'Brennt Tag und Nacht. Nachts wirft die Fackel einen warmen Lichtkreis auf den Boden – schön an Wegen, Toren, Mauern und vor den Hütten.', stat:b=>(G.dn&&G.dn.night>.05)?'leuchtet gerade':'leuchtet, sobald es dunkel wird'},
  shrine:{short:'Ort zum Beten', long:'Bildet den '+'Schamanen aus (bekehrt Feinde, segnet Krieger). Macht dein Volk froher – ein Heiligtum reicht für 40 Leute.', stat:b=>'Platz zum Beten für 40 Leute'},
};
function srcType(r){ return !r ? null : r.deer ? 'tier' : r.fish ? 'fisch' : r.kind; }
function nextSame(u, maxD){
  if(!u.lastType) return null;
  if(u.owner!==0) return nearestRes(u.lastType, u.x, u.z, maxD, u.owner);
  const want=u.lastSrc||u.lastType; let best=null, bd=maxD;
  for(const r of G.res){ if(!r.alive || r.amt<=0 || r.kind!==u.lastType || srcType(r)!==want || (r.blockT && G.t-r.blockT<60)) continue; const d=Math.hypot(r.x-u.x,r.z-u.z); if(d<bd){ bd=d; best=r; } }
  return best;
}
/* V1.1 Leistung: feste Rohstoffe im 16-m-Raster (Tiere und Fische bewegen sich – die werden weiter direkt geprüft) */
function rGridGet(){ const n=G.res.length; if(!G.rG16 || G.rG16N!==n || G.t-(G.rG16T||0)>3){ const M=new Map(), dyn=[]; for(const r of G.res){ if(r.deer||r.fish){ dyn.push(r); continue; } const k=gKey(Math.floor(r.x/GC),Math.floor(r.z/GC)); const L=M.get(k); if(L) L.push(r); else M.set(k,[r]); } G.rG16=M; G.rDyn=dyn; G.rG16N=n; G.rG16T=G.t; } return G.rG16; }
function nearestRes(kind,x,z,maxD,owner,dep){
  let best=null, bd=maxD||1e9;
  const test=r=>{ if(!r.alive||r.kind!==kind||r.amt<=0) return; if(!dep && needMine(r)) return; if(r.deer && !r.dead && kind!=='food') return; if(r.mine && (owner==null || r.mine.owner!==owner || mineFull(r))) return;
    const d=Math.hypot(r.x-x,r.z-z); if(d<bd){bd=d;best=r;} };
  if(maxD && maxD<=128){ const M=rGridGet(); gridNear(M, x, z, maxD, test); for(const r of G.rDyn) test(r); }
  else for(const r of G.res) test(r);
  return best;
}
function nearestBush(x,z,maxD){ let best=null, bd=maxD||1e9; for(const r of G.res){ if(!r.alive||r.type!=='bush'||r.amt<=0) continue; const d=Math.hypot(r.x-x,r.z-z); if(d<bd){ bd=d; best=r; } } return best; }   // V1.1
function followPath(u,dt){
  if(!u.path || u.pi>=u.path.length) return true;
  const [tx,tz] = u.path[u.pi];
  const dx=tx-u.x, dz=tz-u.z, d=Math.hypot(dx,dz);
  const ck = cellIdx(u.x,u.z), step = u.speed*dt*(ck>=0 && G.road[ck] ? 1.5 : 1);
  // Tore: eigene und Verbündete gehen durch, Feinde bleiben vor dem geschlossenen Tor stehen (und greifen es an)
  if(G.gateAt){ const nk=cellIdx(u.x+dx/d*Math.max(step,.35), u.z+dz/d*Math.max(step,.35)), gt=nk>=0 && nk!==ck ? G.gateAt[nk] : null;
    if(gt && alive(gt) && gt.built>=1 && hostile(gt.owner,u.owner)){ u.path=null; u.moving=false;
      if(isSoldier(u) && u.owner!==0){ cmdAttack(u,gt); } return true; } }
  /* V1.03: Wegpunkt gilt schon aus 0,3 m als erreicht (im Gedränge wird man daran vorbeigeschoben – sonst dreht man sich um den Punkt im Kreis) */
  const mid=u.pi<u.path.length-1; let past=false; if(mid && d<3){ const [nx,nz]=u.path[u.pi+1]; past = Math.hypot(nx-u.x,nz-u.z) < Math.hypot(nx-tx,nz-tz); }   // V1.1: schon am Zwischenpunkt vorbei?
  if(d<=step+.05 || (mid && (d<1.2 || past))){ if(d<=step+.05 && !mid){ u.x=tx; u.z=tz; } u.pi++;   /* V1.1: Zwischenpunkte gelten ab 1,2 m – im Gedränge kein Stop-and-go mehr */ if(u.pi>=u.path.length){ u.pathEnd=true; return true; } return false; }
  u.x += dx/d*step; u.z += dz/d*step; { let df=Math.atan2(dx,dz)-u.face; df=Math.atan2(Math.sin(df),Math.cos(df)); const mx=9*dt; u.face += Math.abs(df)<=mx ? df : Math.sign(df)*mx; }   /* V1.03: höchstens ~1,5 Umdrehungen pro Sekunde – kein Kreiseln */
  u.moving=true;
  return false;
}
function near(u,x,z,r){ return Math.hypot(u.x-x,u.z-z)<=r; }
// angekommen: nah genug – oder am Ende des Weges und knapp davor (Ziel ist rundum zugestellt)
function reach(u,x,z,r){ const d=Math.hypot(u.x-x,u.z-z); return d<=r || (u.pathEnd && (!u.path || u.pi>=u.path.length) && d<=r+2.2); }

/* ---------- Lebendige Welt: Bürger ohne Auftrag laufen herum, gehen in ihre Hütte (bei Regen, Schnee, Kälte öfter).
   Wer von Hand an eine Stelle geschickt wurde (hold) oder „Hier bleiben“ (pin) hat, bleibt stehen. Soldaten laufen nie herum. ---------- */
function badWeather(){ const w=G.wx; return (G.tempNow!=null && G.tempNow<4) || (w && w.kind!=='clear' && w.k>.3); }
/* V2.3: Kinder und alte Menschen schlafen nachts im Haus; tagsüber gehen sie ab und zu kurz hinein. Erwachsene bleiben stehen (Befehl). */
function nightNow(){ return !!(G.dn && G.dn.night>.5); }
function homeLife(u,dt){
  const h=u.home && !u.home.dead && u.home.built>=1 && u.home.kind==='house' ? u.home : null;
  if(!h || u.state!=='idle' || u.inside) return false;
  if(nightNow()){ u.state='gohome'; u.site=h; u.target=null; moveTo(u,h.x,h.z); return true; }
  u.visitT=(u.visitT||(90+G.rand()*120))-dt;
  if(u.visitT<=0){ u.visitT=120+G.rand()*120; if(G.rand()<.5){ u.state='gohome'; u.site=h; u.target=null; moveTo(u,h.x,h.z); return true; } }
  return false;
}
function idleLife(u){
  const bad=badWeather(), h=u.home && !u.home.dead && u.home.built>=1 && u.home.kind==='house' ? u.home : null;
  if(h && G.rand() < (bad?.8:.35)){ u.state='gohome'; u.site=h; u.target=null; moveTo(u,h.x,h.z); return; }
  const c = h || G.players[u.owner].tc; if(!c) return;
  const a=G.rand()*6.28, r=c.size*.5+1.5+G.rand()*5;          // ein paar Schritte ums Haus oder ans Feuer
  u.state='move'; u.target=null; u.site=null; const [gx,gz]=freeSpot(c.x+Math.cos(a)*r, c.z+Math.sin(a)*r); u.goal={x:gx, z:gz, tries:30}; moveTo(u,gx,gz);
}
function exitHut(u){
  const b=u.inside; u.inside=null; u.inHut=false; u.hutT=0;
  const a=G.rand()*6.28, r=(b?b.size*.5:1)+.8; if(b){ u.x=b.x+Math.cos(a)*r; u.z=b.z+Math.sin(a)*r; }
  u.state='idle'; u.path=null; u.lifeT=8+G.rand()*10;
}
// 📌 „Hier bleiben“: kleines Symbol über der Einheit
function setPin(u,on){
  u.pin=!!on;
  if(on && !u.pinSp){ const sp=new T.Sprite(new T.SpriteMaterial({map:iconTexture('pin'), transparent:true, depthWrite:false})); sp.renderOrder=11; u.mesh.add(sp); u.pinSp=sp;
    const ms=u.mesh.scale.y||1; sp.scale.setScalar(.55/ms); sp.position.y=2.3/ms; }
  if(u.pinSp) u.pinSp.visible=!!on;
  if(on){ u.post={x:u.x, z:u.z}; u.hold=true; }
}
function updateWorker(u,dt){
  if(u.dead) return;
  /* V1.04: Notbremse – ungültige Position/Blickrichtung sofort reparieren (sonst wird das ganze Bild weiß/schwarz) */
  if(!isFinite(u.x) || !isFinite(u.z)){ const h=(u.home && !u.home.dead && u.home) || (G.players[u.owner] && G.players[u.owner].tc) || {x:0,z:0}; u.x=(u.lx!=null&&isFinite(u.lx))?u.lx:h.x+2; u.z=(u.lz!=null&&isFinite(u.lz))?u.lz:h.z+2; u.path=null; u.state='idle'; }
  if(!isFinite(u.face)) u.face=0; u.lx=u.x; u.lz=u.z;
  if(u.kind==='ox'){ updateOx(u,dt); return; }
  const p = G.players[u.owner];
  u.moving=false; u.working=false;
  const gatherRate = ((u.owner===0 && G.civ[0]==='China') ? 1.15 : 1) * (u.owner!==0 ? aiD(G.players[u.owner]).gather : 1) * harvK() * (u.ageSt==='alt' ? .75 : 1);
  if(u.inside && u.inside.kind==='tower'){ updateTowerCrew(u,dt); u.ring.visible=false; return; }
  if(isSoldier(u)){ u.scanT=(u.scanT||0)-dt; if(u.scanT<=0){ u.scanT=.5; if(u.state==='idle'){ const f=nearestFoe(u, u.pin ? UNIT[u.kind].range+.6 : UNIT[u.kind].ranged?10:7); if(f) cmdAttack(u,f);
      else if(u.post && Math.hypot(u.post.x-u.x,u.post.z-u.z)>1.6){ u.state='move'; u.goal={x:u.post.x,z:u.post.z,tries:0}; moveTo(u,u.post.x,u.post.z); } } } }   // nach dem Kampf zurück an den Platz
  if(u.inside){ u.x=u.inside.x; u.z=u.inside.z; u.mesh.position.set(u.x,-100,u.z); u.ring.visible=false; if(u.inHut){ const stay=(u.kind==='kid'||u.ageSt==='greis') && nightNow(); if(!stay) u.hutT-=dt; if((u.hutT<=0 && !stay) || u.inside.dead){ exitHut(u); return; } } else if(u.inside.dead){ u.inside=null; } return; }
  if((u.kind==='kid' || u.ageSt==='greis') && homeLife(u,dt)) { /* geht heim */ }
  if(u.kind==='worker' && updateAge(u,dt)) return;
  if(u.kind==='kid') updateKid(u,dt);
  // aus: eigene Bürger ohne Auftrag bleiben ganz still stehen (kein Herumlaufen, kein Hüttenbesuch)
  else if(false && u.kind==='worker' && u.ageSt!=='greis' && u.owner===0 && u.state==='idle' && !u.hold && !u.pin && !u.auto && !u.homeless){ if(u.lifeT==null) u.lifeT=10+G.rand()*14; u.lifeT-=dt*(badWeather()?2:1); if(u.lifeT<=0){ u.lifeT=null; idleLife(u); } }
  else if(u.homeless && u.kind==='worker' && u.state!=='idle' && u.state!=='move' && u.state!=='trade'){ u.state='idle'; u.path=null; }
  // Wächter: hat der Bürger einen Auftrag, kommt aber 4 s nicht vom Fleck, sucht er einen Notweg heraus
  if(!u.inside && (u.state==='move'||u.state==='gather'||u.state==='build'||u.state==='hunt'||u.state==='drop'||u.state==='gohome'||u.state==='haul'||u.state==='trade'||u.state==='plant')){
    u.wT=(u.wT||0)+dt; if(u.wT>4){ const moved=u.wx==null || Math.hypot(u.x-u.wx,u.z-u.wz)>.6; u.wx=u.x; u.wz=u.z; u.wT=0;
      if(!moved){ const g=u.state==='trade'&&u.trip&&u.tp ? ((u.tp.ph==='out')?u.trip.B:u.trip.A) : (u.site||u.target||u.goal); const tx=g?(g.fish?g.gx:g.x):null, tz=g?(g.fish?g.gz:g.z):null;
        if(tx!=null && Math.hypot(tx-u.x,tz-u.z)>2.5 && performance.now() < G.pfDeadline){ const p=findPath(u.x,u.z,tx,tz,true); if(p && p.length){ u.path=p; u.pi=0; u.pathEnd=false; } } } } }
  else { u.wT=0; u.wx=null; }
  if(!u.manual && (!u.path || u.pi>=u.path.length) && !u.inside){ const ck=cellIdx(u.x,u.z);
    if(ck>=0 && G.grid[ck] && !(G.gateAt && G.gateAt[ck])){ const [fx,fz]=freeSpot(u.x,u.z), dd=Math.hypot(fx-u.x,fz-u.z), st=Math.min(dd,u.speed*dt*1.2); if(dd>1e-3){ u.x+=(fx-u.x)/dd*st; u.z+=(fz-u.z)/dd*st; u.face=Math.atan2(fx-u.x,fz-u.z); u.moving=true; } } }
  if(u.manual) updateManual(u,dt);
  else if(!u.pfWait) switch(u.state){
    case 'plant': updatePlanter(u, dt); break;
    case 'oxlead': { const o=u.fox; const done=()=>{ if(u.oxSpd){ u.speed=u.oxSpd; u.oxSpd=null; } u.fox=null; const r=u.oxRes; u.oxRes=null; if(r&&r.alive&&r.amt>0) cmdGather(u,r); else u.state='idle'; };
      if(!o||o.dead){ done(); break; }
      if(u.oxPh===0){ if(reach(u,o.x,o.z,1.9)){ u.oxPh=1; o.state='led'; u.oxSpd=u.speed; u.speed=Math.min(u.speed,o.speed); u.path=null; moveTo(u,u.oxGoal.x,u.oxGoal.z); }
        else if(followPath(u,dt)) moveTo(u,o.x,o.z); break; }
      if(followPath(u,dt)){ o.caller=null; o.station={x:o.x,z:o.z}; o.state='wait'; o.idleLoadT=0; done(); }
      break; }
    case 'fetch': { const P=u.fetch; if(!P || !G.piles || G.piles.indexOf(P)<0){ u.fetch=null; u.state='idle'; break; }
      if(reach(u,P.x,P.z,1.6)){ const a=Math.min(u.fetchA||25, P.a); P.a-=a; u.carry.type=P.r; u.carry.amt=a; u.toStore=P; u.fetch=null; u.path=null; u.target=null; u.state='drop'; break; }
      if(followPath(u,dt)) moveTo(u,P.x,P.z); break; }
    case 'train': { const T=u.train; if(!T || !T.b || T.b.dead){ u.train=null; u.state='idle'; break; }
      if(reach(u,T.b.x,T.b.z,T.b.size*.5+2)){ u.path=null; u.working=true; u.face=Math.atan2(T.b.x-u.x,T.b.z-u.z); if(T.sol){ T.arr=1; u.inside=T.b; u.working=false; u.ring.visible=false; if(u.bar) u.bar.visible=false; if(G.sel.includes(u)){ G.sel=G.sel.filter(x=>x!==u); drawPanelSoon(); } break; } T.t+=dt; if(T.t>=TRAIN_TIME) finishTrain(u); break; }
      if(followPath(u,dt)) moveTo(u,T.b.x,T.b.z); break; }
    case 'trade': { const T=u.trip, P=u.tp; if(!T||!P){ u.state='idle'; break; }
      const tg = (P.ph==='go'||P.ph==='back'||P.ph==='home') ? T.A : T.B;
      if(!tg || tg.dead){ tradeDone(u); break; }
      if(reach(u,tg.x,tg.z,tg.size*.5+1.8)){ tradeArrive(u); break; }
      if(followPath(u,dt)) moveTo(u,tg.x,tg.z); break; }
    case 'gohome': { const h=u.site; if(!h || h.dead){ u.state='idle'; u.site=null; break; }
      if(reach(u,h.x,h.z,h.size*.5+1.2)){ u.inside=h; u.inHut=true; u.hutT=(badWeather()?45:20)+G.rand()*30; u.site=null; u.path=null; u.state='idle'; u.ring.visible=false; break; }
      if(followPath(u,dt)) moveTo(u,h.x,h.z); break; }
    case 'garrison': {
      const b=u.site; if(!b || b.dead){ u.state='idle'; u.site=null; break; }
      if(reach(u,b.x,b.z,b.size*.5+1.4)){ enterTower(u,b); break; }
      u.repath-=dt; if(!u.path || u.pi>=u.path.length){ if(u.repath<=0){ u.repath=1; moveTo(u,b.x,b.z); } }
      followPath(u,dt); break; }
    case 'attack': {
      if(u.target && u.target.inside && u.target.inside.kind==='tower') u.target=u.target.inside;
      const t=u.target; if(!alive(t)){ u.target=null; let nx=u.seek && u.owner===0 ? seekFoe(u) : null;
        // V2.41: nach einem zerstörten Gebäude (oder besiegten Feind) selbst weiterkämpfen – nächster Feind oder nächstes feindliches Gebäude in der Nähe
        if(!nx && isSoldier(u) && !u.pin){ nx=nearestFoe(u, 22); if(nx && (nx.owner==null || nx.deer)) nx=null;
          if(!nx && t && t.size){ let bd=30; for(const b of G.builds){ if(b.dead||b.kind==='road'||!hostile(u.owner,b.owner)) continue; const dd=Math.hypot(b.x-u.x,b.z-u.z); if(dd<bd){ bd=dd; nx=b; } } } }
        if(nx){ u.target=nx; u.repath=0; } else u.state='idle'; break; }
      const U=UNIT[u.kind], d=Math.hypot(t.x-u.x,t.z-u.z)-(t.size?t.size*.5+.2:.35);
      if(u.pin && d>U.range+hiR(u,t)+.3){ u.target=null; u.state='idle'; break; }
      if(d<=U.range+hiR(u,t) || (t.size && u.pathEnd && (!u.path||u.pi>=u.path.length) && d<=U.range+2.2)){ u.path=null; u.working=true; u.face=Math.atan2(t.x-u.x,t.z-u.z); u.cd-=dt; if(u.cd<=0){ u.cd=U.cd; hit(u,t); } }
      else { /* V2.1: Weg nur neu, wenn sich das Ziel um >3 m bewegt hat; wer auf seinen Weg warten muss, geht geradeaus weiter statt stehen zu bleiben */
        u.repath-=dt; const moved=!u.apT || Math.hypot(t.x-u.apT.x,t.z-u.apT.z)>3;
        if(!u.path || u.pi>=u.path.length || (u.repath<=0 && moved)){ u.repath=.7; u.apT={x:t.x,z:t.z}; moveTo(u,t.x,t.z); }
        if(!u.path || u.pi>=u.path.length){ u.path=[[t.x,t.z]]; u.pi=0; }
        followPath(u,dt); }
      break; }
    case 'explore':   // Erkunden: quer durch die Welt, immer weiter in eine Richtung, an Küsten und Bergen abbiegen
      if(followPath(u,dt) || (u.path && !u.path.length)) exploreNext(u);
      break;
    case 'move':
      if(followPath(u,dt)){ const gl=u.goal; if(gl && Math.hypot(gl.x-u.x,gl.z-u.z)>2 && gl.tries++<40){ moveTo(u,gl.x,gl.z); } else u.state='idle'; }
      break;
    case 'hunt': {
      const r = u.target;
      if(!r||!r.alive){ u.state='idle'; break; }
      if(r.dead){ if(u.mesh.weapon) setBowSlot(u.mesh,false); u.state='gather'; moveTo(u,r.x,r.z); break; }
      // V2.51: Jäger schießen mit Pfeil und Bogen aus der Entfernung (später Waffen der Epoche)
      if(u.job==='jagd'){ if(!u.mesh.weapon) attachWeapon(u.mesh,'bow');
        const d=Math.hypot(r.x-u.x,r.z-u.z);
        if(d<=9 && u.mesh.weapon){ u.path=null; u.working=false; u.face=Math.atan2(r.x-u.x,r.z-u.z); setBowSlot(u.mesh,true);
          u.cd=(u.cd||0)-dt; if(u.cd<=0){ u.cd=1.6; shootArrow(u,r,11); sfxAt('bow',u.x,u.z,.7); } break; }
        if(u.mesh.weapon) setBowSlot(u.mesh,false); u.repath-=dt; if(u.repath<=0){ u.repath=.7; moveTo(u,r.x,r.z); } followPath(u,dt); break; }
      if(r.hp!=null){ // großes oder gefährliches Tier: mit dem Speer kämpfen, es wehrt sich
        if(near(u,r.x,r.z,(r.r||.5)+1.1)){ u.path=null; u.working=true; u.face=Math.atan2(r.x-u.x,r.z-u.z); u.cd=(u.cd||0)-dt; if(u.cd<=0){ u.cd=1; animalHit(r, 9*(.8+G.rand()*.4), u); } if(r.dead){ u.state='gather'; } }
        else { u.repath-=dt; if(u.repath<=0){ u.repath=.7; moveTo(u,r.x,r.z); } followPath(u,dt); }
        break; }
      r.hunted = 1.5;
      u.repath -= dt;
      if(u.repath<=0){ u.repath=.8; moveTo(u,r.x,r.z); }
      followPath(u,dt);
      if(near(u,r.x,r.z,1.5)){ sfxAt('deer',r.x,r.z); r.dead=true; r.mesh.rotation.z=Math.PI/2; r.mesh.position.y=getH(r.x,r.z)+(r.mesh.userData.deadY!=null?r.mesh.userData.deadY:.25); if(r.mesh.quad) poseAnimal(r.mesh,'idle',0); if(u.owner===0) EE.vib(20); u.state='gather'; }
      break; }
    case 'gather': {
      let r = u.target;
      if(!r || !r.alive || r.amt<=0){
        r = nextSame(u, 14);
        if(r){ cmdGather(u,r); } else { u.state = u.carry.amt>0 ? 'drop' : 'idle'; u.path=null; }
        break;
      }
      if(r.fish ? near(u,r.gx,r.gz,1.1) : (reach(u,r.x,r.z,r.r+.85+(u.wkR===r?1:0)) || (u.gSl && near(u,u.gSl[0],u.gSl[1],u.wkR===r?1.5:.75)))){ u.stuckN=0; u.wkR=r;   /* V1.03: wer schon arbeitet, hört nicht wegen eines kleinen Schubsers auf (sonst dreht er sich hin und her) */
        u.path=null; u.working=true; { let df=Math.atan2(r.x-u.x,r.z-u.z)-u.face; df=Math.atan2(Math.sin(df),Math.cos(df)); u.face+=Math.abs(df)<=6*dt?df:Math.sign(df)*6*dt; }   /* V1.03: sanft zum Rohstoff drehen */
        u.hitT=(u.hitT||0)+dt; if(u.hitT>1.05){ u.hitT=0; sfxAt(r.kind==='wood'?'chop':r.kind==='stone'?'stone':r.kind==='gold'?'gold':r.kind==='metal'?'stone':'berry', u.x,u.z,.8); }
        const amount = Math.min(r.amt, dt*(r.kind==='wood'?1:r.kind==='food'?1.15:.8)*gatherRate*gatherMul(u.owner,r.kind)*(r.mine&&r.q!=null?mineSpeed(r.q):1));
        r.amt -= amount; u.carry.type=r.kind; u.carry.amt += amount; u.lastSrc=srcType(r);
        if(r.deer) r.mesh.scale.setScalar(.5+.5*r.amt/r.max);
        if(r.amt<=0) removeRes(r);
        if(u.carry.amt>=carryCap(u)){ u.state='drop'; u.path=null; }
      } else {
        if(!u.path || u.pi>=u.path.length){ u.repath-=dt; if(u.repath<=0){ u.repath=1;
          // kommt nicht ran (rundum zugestellt): nach ein paar Versuchen den nächsten gleichen Rohstoff nehmen
          if((u.stuckN=(u.stuckN||0)+1)>4){ u.stuckN=0; r.blockT=G.t; const o=nextSame(u,30); if(o && o!==r){ cmdGather(u,o); break; } u.state='idle'; break; }
          u.gSl=gatherSlot(u,r); if(!(u.gSl ? moveTo(u,u.gSl[0],u.gSl[1]) : moveTo(u, r.fish?r.gx:r.x, r.fish?r.gz:r.z))){ u.state='idle'; } } }
        followPath(u,dt);
      }
      break; }
    case 'drop': {
      const b = dropoffFor(u);
      if(!b){ u.state='idle'; break; }
      if(b.kind==='ox' && near(u,b.x,b.z,1.9)){
        const room=oxCap()-oxLoad(b), put=Math.min(room,u.carry.amt); b.load[u.carry.type]+=put; u.carry.amt-=put; u.path=null; b.idleLoadT=0;
        if(u.carry.amt>.5){ break; }
        const r = (u.target && u.target.alive && u.target.amt>0) ? u.target : nextSame(u, 16);
        if(r) cmdGather(u,r); else u.state='idle';
      } else if(b.kind!=='ox' && reach(u,b.x,b.z,b.size*.5+1.1)){
        { const k=SPECIAL_BONUS[b.kind], f = k && u.carry.type===k.res && (!k.src || u.lastSrc===k.src) ? k.f : 1;   // Steinmetz, Jägerhütte, Fischerhütte
          if(f>1){ const extra=u.carry.amt*(f-1); u.carry.amt+=extra; b.bonus=(b.bonus||0)+extra; } }
        if(u.toStore){ u.toStore.done+=u.carry.amt; u.toStore=null; }
        { const left=putRes(u.owner,u.carry.type,u.carry.amt), got=u.carry.amt-left; b.recv=b.recv||{}; b.recv[u.carry.type]=(b.recv[u.carry.type]||0)+got; u.carry.amt=left; u.path=null; if(G.selB===b) drawPanelSoon();
          if(u.owner===0) updateHUD();
          if(left>.5){ u.state='idle'; u.full=true; break; } u.full=false; }
        const r = (u.target && u.target.alive && u.target.amt>0) ? u.target : nextSame(u, 16);
        if(r) cmdGather(u,r); else u.state='idle';
      } else {
        if(!u.path || u.pi>=u.path.length){ moveTo(u,b.x,b.z); }
        followPath(u,dt);
      }
      break; }
    case 'build': {
      const b = u.site;
      if(!b || b.dead || (b.built>=1 && b.hp>=BUILD[b.kind].hp)){ const nx=b && nextSite(u,b); if(nx){ cmdBuild(u,nx); break; } u.state='idle'; autoJob(u); break; }
      if(reach(u,b.x,b.z,b.size*.5+1.1)){
        u.path=null; u.working=true; u.face=Math.atan2(b.x-u.x,b.z-u.z);
        u.hitT=(u.hitT||0)+dt; if(u.hitT>.9){ u.hitT=0; sfxAt('build',u.x,u.z,.8); }
        if(b.built>=1){ b.hp = Math.min(BUILD[b.kind].hp, b.hp + dt*BUILD[b.kind].hp/BUILD[b.kind].time*.5); if(G.selB===b && u.owner===0) drawPanelSoon(); break; } // reparieren
        b.built = Math.min(1, b.built + dt/BUILD[b.kind].time/(b.slow?3:1));
        b.hp = Math.max(1, BUILD[b.kind].hp*b.built);
        if(b.kind==='road') b.mesh.children[0].material.opacity=.35+.6*b.built; else { b.mesh.scale.y = .25 + .75*b.built; if(b.wRef) wallProg(b); }
        if(b.built>=1) finishBuilding(b);
        if(G.selB===b && u.owner===0) drawPanelSoon();
      } else {
        if(!u.path || u.pi>=u.path.length){ moveTo(u,b.x,b.z); }
        followPath(u,dt);
      }
      break; }
  }
  // Separation
  // V2.74: nur Nachbarn aus den 9 umliegenden 2-m-Feldern prüfen (statt jeder gegen jeden – bei vielen Völkern hunderte Einheiten)
  { const H=G.uHash, cx=Math.floor(u.x*.5), cz=Math.floor(u.z*.5);
    if(H) for(let dz=-1;dz<=1;dz++) for(let dx=-1;dx<=1;dx++){ const L=H.get((cx+dx)*65536+(cz+dz)); if(!L) continue;
      for(const o of L){ if(o===u) continue; const ex=u.x-o.x, ez=u.z-o.z, d2=ex*ex+ez*ez;
        if(d2<.36 && d2>1e-5){ const d=Math.sqrt(d2), fr=o.owner===u.owner || !hostile(u.owner,o.owner);
          /* V1.02: eigene Leute drängeln nicht mehr – wer läuft, schlüpft an Arbeitenden/Entgegenkommenden vorbei (kleiner Schritt nach rechts), wer arbeitet, wird von Vorbeilaufenden nicht weggeschoben */
          let k=.5; if(fr){ if(u.moving){ k=o.moving?.05:.12; const fx=Math.sin(u.face), fz=Math.cos(u.face);
              /* V1.01: Absprache statt Karussell – man weicht zur Seite aus, auf der der andere NICHT steht (er links → ich rechts, er rechts → ich links); nur bei genauem Gegenverkehr gehen beide nach rechts. Kurz vor dem Ziel kein Ausweichen mehr. */
              const pe=u.path&&u.path.length?u.path[u.path.length-1]:null, nearGoal=pe&&Math.hypot(pe[0]-u.x,pe[1]-u.z)<1.6;
              if(!nearGoal && -ex*fx-ez*fz>0){ const cr=-ex*fz+ez*fx, ofx=Math.sin(o.face||0), ofz=Math.cos(o.face||0), headOn=o.moving && fx*ofx+fz*ofz<-.5 && Math.abs(cr)<.25*d;
                const sg=headOn ? 1 : (cr>0 ? -1 : 1), sd=(.6-d)*.4, sx=u.x+fz*sd*sg, sz=u.z-fx*sd*sg; if(freeCell(sx,sz)){ u.x=sx; u.z=sz; } } }
            else if(o.moving){ if(u.working) k=0; else { /* V1.03: wer herumsteht, macht dem Laufenden seitlich Platz (links oder rechts, je nachdem, wo er steht) */ const fx=Math.sin(o.face), fz=Math.cos(o.face), sgn=(ex*fz-ez*fx)>=0?1:-1, sd=(.6-d)*.6, sx=u.x+fz*sd*sgn, sz=u.z-fx*sd*sgn; if(freeCell(sx,sz)){ u.x=sx; u.z=sz; } k=.2; } } }
          const push=(.6-d)*k; if(push>0){ const nx=u.x+ex/d*push, nz=u.z+ez/d*push; if(freeCell(nx,nz)){ u.x=nx; u.z=nz; } } } } } }
  // Darstellung
  const m = u.mesh; m.position.set(u.x, getH(u.x,u.z), u.z);
  let df = u.face - m.rotation.y; df = Math.atan2(Math.sin(df),Math.cos(df)); m.rotation.y += df*Math.min(1,dt*10);
  u.phase += dt*(u.moving?8.5*Math.min(1.2,(u.speed||2.2)/(3.1*WALK_K)):u.working?6:2);
  if(m.isRigged && u.kind==='worker') fishSpear(m, u.working && u.state==='gather' && u.target && u.target.fish);
  if(m.isRigged){ const shoot = u.working && UNIT[u.kind] && UNIT[u.kind].ranged; if(m.bowK) setBowSlot(m, shoot); if(!G.farView && m.visible) poseRig(m, u.moving?'walk':shoot?'shoot':u.working?'work':'idle', shoot ? 1-clamp(u.cd/UNIT[u.kind].cd,0,1) : u.phase); if(u.stoop && m.rig && m.rig.spine){ m.rig.spine.rotation.x+=u.stoop; m.rig.neck && (m.rig.neck.rotation.x-=u.stoop*.5); } }
  else {
  const sw = u.moving ? Math.sin(u.phase)*.7 : 0;
  m.legs[0].rotation.x = sw; m.legs[1].rotation.x = -sw;
  m.arms[0].rotation.x = -sw*.8;
  m.arms[1].rotation.x = u.working ? -1.4+Math.sin(u.phase)*.9 : sw*.8;
  m.club.rotation.x = u.working ? .6+Math.sin(u.phase)*.9 : .6;
  }
  m.load.visible = u.carry.amt>0.5;
  if(m.load.visible) m.load.material = mat(LOADCOL[u.carry.type]);
  u.ring.position.set(u.x, m.position.y+.06, u.z); u.ring.scale.setScalar(1);
  updateBar(u);
}
let panelT = 0; function drawPanelSoon(){ panelT = .25; }
function sfxAt(name, x, z, v){ if(!G || G.farView) return; const d=Math.hypot(x-G.camS.x, z-G.camS.z); const k=clamp(1-d/(G.camS.dist*.9+6),0,1); if(k>0) EE.sfx(name, (v||1)*k*k); }

// Bürger mit „Arbeit suchen“ verteilen sich laufend neu: fehlt z. B. Holz, gehen mehr zum Holz (von Hand geschickte bleiben bei ihrer Arbeit)
function autoBalance(){
  const p=G.players[0], W={food:1.2, wood:1, stone:.35, gold:.3}, by={food:[],wood:[],stone:[],gold:[]};
  return;   // V2.48: jeder hat seinen Beruf – kein Umschichten zwischen Holz/Stein/Gold mehr
  for(const u of G.units) if(u.owner===0 && u.auto && !u.dead && !u.inside && u.state==='gather' && u.target && by[u.target.kind]) by[u.target.kind].push(u);
  const all=Object.values(by).reduce((a,l)=>a+l.length,0); if(all<2) return;
  const need=k=>W[k]/((p.res[k]||0)+200)/(by[k].length+1);
  const ks=Object.keys(W), hi=ks.slice().sort((a,b)=>need(b)-need(a))[0];
  const lo=ks.filter(k=>k!==hi && by[k].length>1).sort((a,b)=>need(a)-need(b))[0]; if(!lo) return;
  if(need(hi) < need(lo)*2.2) return;                       // nur bei deutlichem Mangel umschichten
  const u=by[lo].sort((a,b)=>a.carry.amt-b.carry.amt)[0], r=nearestRes(hi,u.x,u.z,70,0); if(r) cmdGather(u,r);
}
// „Arbeit suchen“: ausgewählte Bürger verteilen sich selbst – erst unfertige Gebäude in der Nähe, dann die Rohstoffe, die am meisten fehlen
function smartWork(ws){
  ws=ws.filter(u=>u.ageSt!=='greis'); if(!ws.length) return 0;
  const p=G.players[0]; let n=0;
  for(const u of ws.filter(u=>u.job && u.kind==='worker')){ if(jobWork(u)) n++; }   // Spezialisten an ihre Arbeit
  const left=ws.filter(u=>!u.job);   // nur Bürger bauen
  const sites=G.builds.filter(b=>b.owner===0 && !b.dead && (b.built<1 || b.hp<BUILD[b.kind].hp*.6));
  const help=new Map(); for(const u of G.units) if(u.owner===0 && u.state==='build' && u.site) help.set(u.site,(help.get(u.site)||0)+1);
  for(const b of sites){ const want=Math.min(3,(b.wallId?2:3))-(help.get(b)||0); for(let k=0;k<want && left.length;k++){
    left.sort((a,c)=>Math.hypot(a.x-b.x,a.z-b.z)-Math.hypot(c.x-b.x,c.z-b.z)); const u=left[0]; if(Math.hypot(u.x-b.x,u.z-b.z)>140) break;   // V2.44: auch weiter entfernte Baustellen (unterbrochene Wege)
    left.shift(); u.auto=true; cmdBuild(u,b); help.set(b,(help.get(b)||0)+1); n++; } }
  // Bedarf: wenig Vorrat und wenige Sammler = hoher Bedarf (Stein und Gold in der Steinzeit weniger wichtig)
  const W={food:1.2, wood:1, stone:.35, gold:.3}, cnt={food:0,wood:0,stone:0,gold:0};
  for(const u of G.units) if(u.owner===0 && u.kind==='worker' && u.state==='gather' && u.target && cnt[u.target.kind]!=null && !left.includes(u)) cnt[u.target.kind]++;
  for(const u of left.filter(u=>!u.job)){ const r=nearestFor(u, 90); if(r){ cmdGather(u,r); n++; } }
  if(false) for(const u of left){
    const kinds=Object.keys(W).sort((a,b)=>W[b]/((p.res[b]||0)+200)/(cnt[b]+1)-W[a]/((p.res[a]||0)+200)/(cnt[a]+1));
    let r=null; for(const k of kinds){ r=nearestRes(k,u.x,u.z,70,0); if(r) break; }
    if(r){ cmdGather(u,r); cnt[r.kind]++; n++; }
    u.auto=true; u.hold=false; u.post=null; if(u.pin) setPin(u,false);
  }
  return n;
}
// V2.44: nächste unfertige Baustelle in der Nähe (gleicher Weg/gleiche Mauer zuerst) – so wird ein unterbrochener Weg zu Ende gebaut
function nextSite(u, done){ let best=null, bd=1e9; const same=o=>(done.roadId!=null && o.roadId===done.roadId) || (done.wallId!=null && o.wallId===done.wallId);
  for(const o of G.builds){ if(o.owner!==u.owner || o.dead || o===done || o.built>=1) continue; const d=Math.hypot(o.x-u.x,o.z-u.z)-(same(o)?20:0)-(o.kind===done.kind?4:0);
    if(Math.hypot(o.x-u.x,o.z-u.z)<(same(o)?60:16) && d<bd){ bd=d; best=o; } }
  return best; }
function autoJob(u){
  if(u.owner===0){ if(u.auto){ if(u.job) jobWork(u); else smartWork([u]); } return; }   // eigene Bürger ohne Auftrag bleiben stehen (nur „Arbeit suchen“ arbeitet selbstständig)
  const r = nearestRes(u.lastType||'food', u.x,u.z, 14, u.owner) || nearestRes('wood', u.x,u.z, 20, u.owner);
  if(r) cmdGather(u,r);
}
function removeRes(r){
  const was=r.alive; r.alive=false; G.scene.remove(r.mesh);
  // V2.65: leere Vorkommen tauchen woanders neu auf (3–5 Minuten später, 40–150 m entfernt); leere Mine stürzt ein
  if(was && r.fish && !r.virt && !G.noFell) (G.fishRe||(G.fishRe=[])).push({x:r.x, z:r.z, deep:!!r.deep, t:G.t+150+G.rand()*150});   // V1.1: Schwarm wächst in der Nähe nach
  if(was && (r.type==='stone'||r.type==='gold'||r.type==='metal') && !G.noVein && !G.noFell){
    const e={type:r.type, x:r.x, z:r.z, t:G.t+180+G.rand()*120}; (G.respawn||(G.respawn=[])).push(e);
    if(r.mine && !r.mine.dead){ const b=r.mine;
      if(b.owner===0){ const ws=G.units.filter(u=>u.owner===0&&!u.dead&&u.target===r);
        /* V1.02: Mine leer → die Arbeiter fragen dich, ob sie zum nächsten bekannten Vorkommen gehen sollen; kennen sie keins, suchen sie eins und melden sich dann */
        const dep = ws.length ? nearestKnown(r.type, r.x, r.z, 220) : null;
        if(ws.length) ws.forEach(u=>{ u.target=null; u.auto=false; u.hold=true; u.state='idle'; u.path=null; });
        if(dep){ setTimeout(()=>{ if(G && G.running) mineAsk(r.type, {x:r.x,z:r.z}, dep, ws, true); },300); }
        /* V1.5: nur einmal fragen – Ja: suchen · Nein: die Leute warten */
        const startSearch=()=>{ e.t=G.t+90+G.rand()*60; e.pros=true; ws.forEach((u,i)=>{ u.pros=e; u.hold=false; u.prA=i*2.4+G.rand()*6.28; u.prD=14; prospectStep(u); }); };
        if(ws.length && !dep){ const g=r.type==='gold', W=DEPW[r.type]||DEPW.stone; showNote(`${W.ic} Mein Herr, ${W.leer}! Wir wissen kein nächstes Vorkommen. Sollen wir danach suchen?`, 'Ja, suchen', 'Nein', startSearch, ()=>mineHome(ws)); }
        else EE.toast(DEPW[MINE_TYPE[b.kind]].ic+' '+DEPW[MINE_TYPE[b.kind]].m+' leer und eingestürzt'); EE.sfx('error',.6); }
      b.mineR=null; destroyBuilding(b); } }
  if(r.type==='tree' && !G.noFell) treeFelled(r);
  if(r.mesh.inst) batchHide(r.mesh.inst);
  if(!r.deer && !r.fish){ const k=cellIdx(r.x,r.z); if(k>=0) G.grid[k]=0; }
}
// V2.56: Leerer Felsen hinterlässt eine Ader im Boden – dort baut man Steinbruch bzw. Goldmine (unendlich, höchstens 20 Arbeiter)
function addVein(x,z,type){ if((G.veins||[]).some(v=>Math.hypot(v.x-x,v.z-z)<3)) return; const g=new T.Group();
  const disc=new T.Mesh(new T.CircleGeometry(1.7,18), new T.MeshStandardMaterial({color:type==='gold'?0x6b5a3a:0x5d5a55, roughness:1})); disc.rotation.x=-Math.PI/2; disc.position.y=.04; g.add(disc);
  const pm=new T.MeshStandardMaterial({color:type==='gold'?0xc9a646:0x9a9890, roughness:type==='gold'?.45:.95, metalness:type==='gold'?.4:0});
  for(let i=0;i<7;i++){ const k=new T.Mesh(new T.DodecahedronGeometry(.13+Math.random()*.12,0), pm); const a=Math.random()*6.28, rr=Math.random()*1.3; k.position.set(Math.cos(a)*rr,.06,Math.sin(a)*rr); k.rotation.set(Math.random()*3,Math.random()*3,0); g.add(k); }
  g.position.set(x,getH(x,z),z); G.scene.add(g); (G.veins||(G.veins=[])).push({x,z,type,mesh:g}); }
const depositAt = (x,z,type,rad=2.6) => G.res.find(r=>r.alive && r.type===type && !r.mine && r.amt>0 && Math.hypot(r.x-x,r.z-z)<rad);
/* ============================================================
   V2.66 ZUFRIEDENHEIT & KÖNIG (wie Anno): Bedürfnisse je Epoche, Steuern, Bittschriften des Volkes
   Zufrieden: schneller + mehr Kinder · unzufrieden: langsamer · wütend: Streik
   ============================================================ */
const TAX_LV = ['keine','niedrig','normal','hoch'], TAX_HAPPY=[12,8,4,-14],   /* V1.04: hohe Steuern nicht mehr so hart (vorher -30) */ TAX_RATE=[0,.1,.2,.35];
const TAX_ERA = e => [1,1,1.6,1.6,2.2,2.2,2.6,2.6,3,3][Math.min(9,e|0)];   // Steinzeit wenig, später viel
const adultsOf = o => G.units.filter(u=>u.owner===o && !u.dead && u.kind!=='kid' && u.kind!=='ox').length;
const soldiersOf = o => G.units.filter(u=>u.owner===o && !u.dead && isSoldier(u)).length;
// Bedürfnisse: v = 0 … 1 (erfüllt). era = ab welcher Epoche. Spätere Epochen sind schon vorbereitet.
const NEEDS = [
  {k:'food',  era:0, n:'Nahrung',    ic:'res_nahrung', w:30, v:o=>{ const p=G.players[o], a=Math.max(1,adultsOf(o)); return p.res.food>=a?1 : p.res.food>0?.66 : 0; },   // Hungersnot erst, wenn die Vorräte leer sind
   ask:'Majestät, wir hungern! Wir brauchen mehr Nahrung.', hint:'Jäger, Fischer oder Beeren sammeln'},
  {k:'home',  era:0, n:'Wohnraum',   ic:'bd_wohnen', w:6, v:o=>{ const hl=G.units.filter(u=>u.owner===o&&!u.dead&&u.homeless).length, a=Math.max(1,adultsOf(o)); return hl<=Math.max(2,a*.1)?1 : hl<=a*.25?.5 : 0; },
   ask:'Majestät, nicht alle haben ein Dach über dem Kopf!', hint:'Mehr Hütten bauen'},
  {k:'safe',  era:0, n:'Sicherheit', ic:'bd_sicherheit', w:4, v:o=>{ const a=Math.max(1,adultsOf(o)), s=soldiersOf(o)+G.builds.filter(b=>b.owner===o&&!b.dead&&b.built>=1&&(b.kind==='tower'))*0+G.builds.filter(b=>b.owner===o&&!b.dead&&b.built>=1&&b.kind==='tower').length*4; return s*15>=a?1 : s*30>=a?.5 : 0; },
   ask:'Majestät, wir fühlen uns nicht sicher! Wir brauchen Krieger.', hint:'Krieger ausbilden oder Wachtürme bauen'},
  {k:'faith', era:0, n:'Heiligtum', ic:'ic_glaube', w:6, bonus:true, v:o=>{ if((G.era|0)>0) return null; const n=G.builds.filter(b=>b.owner===o&&b.kind==='shrine'&&b.built>=1&&!b.dead).length; return Math.min(1, n*40/Math.max(1,adultsOf(o))); }},   // Steinzeit: Ort zum Beten macht froher (je Heiligtum 40 Leute)
  {k:'bread', era:1, n:'Brot',       ic:'ic_brot', w:12, v:()=>null},
  {k:'temple',era:1, n:'Tempel',     ic:'bd_tempel', w:10, v:()=>null},
  {k:'meat',  era:2, n:'Fleisch',    ic:'bd_fleisch', w:10, v:()=>null},
  {k:'mead',  era:2, n:'Met / Bier', ic:'bd_met', w:8, v:()=>null},
  {k:'cloth', era:2, n:'Kleidung',   ic:'bd_kleidung', w:8, v:()=>null},
  {k:'church',era:2, n:'Kapelle',    ic:'bd_kapelle', w:8, v:()=>null},
];
const needsNow = () => NEEDS.filter(N=>N.era<=(G.era|0));
const happyFace = h => h==null||h>=70 ? (h==null?'zf_ok':'zf_sehr') : h>=45 ? 'zf_ok' : h>=22 ? 'zf_schlecht' : 'zf_wuetend';
const happyTxt  = h => h>=70?'begeistert':h>=45?'zufrieden':h>=22?'unzufrieden':'wütend – Streik!';
const happyMul = o => { const p=G&&G.players&&G.players[o]; if(!p||p.happy==null) return 1; const h=p.happy; return h>=70?1.1 : h>=45?1 : h>=22?.88 : .35; };
const birthK  = o => { const p=G.players[o]; const h=p&&p.happy!=null?p.happy:55; return h>=70?1.4 : h>=45?1 : h>=22?.6 : .3; };
// V3.38: Balance wie EE2 – Grundlaune 62 (froh); unzufrieden nur bei zu hohen Steuern oder Hungersnot (realistisch), Wohnraum und Sicherheit nur kleine Abzüge; fehlende Bedürfnisse ziehen ab (w = Abzug, wenn ganz unerfüllt)
function happyTarget(o){ const p=G.players[o]; let t=66;   /* V1.04: alles erfüllt + niedrige Steuern = begeistert (74), normale Steuern = 70 */
  for(const N of needsNow()){ const v=N.v(o); if(v==null) continue; if(N.bonus) t+=N.w*v; else t-=N.w*(1-v); }
  t += TAX_HAPPY[p.tax==null?1:p.tax];
  if(p.joy && G.t<p.joy.t) t+=p.joy.v;
  return clamp(t,0,100); }
function updateHappy(dt){
  for(const p of G.players){ if(p.tax==null) p.tax=1; if(p.id>0) p.tax=2; if(p.happy==null) p.happy=60;   // V1.1: Länder nehmen „normale“ Steuern
    const t=happyTarget(p.id); p.happy += (t-p.happy)*Math.min(1,dt*.04);
    // Steuern: jeder Erwachsene zahlt etwas Gold pro Minute – wütende zahlen nichts
    const a=adultsOf(p.id), pay = p.happy<22 ? 0 : p.happy<45 ? .6 : 1;
    p.taxAcc=(p.taxAcc||0) + a*TAX_RATE[p.tax]*TAX_ERA(G.era)*pay*dt/60;
    if(p.taxAcc>=1){ const g=Math.floor(p.taxAcc); p.res.gold+=g; p.taxAcc-=g; p.taxIn=(p.taxIn||0)+g; } }
  const me=G.players[0];
  if(me.happy<22 && !me.strike){ me.strike=true; EE.toast('✊ Das Volk ist wütend und streikt – die Arbeit geht kaum noch voran!'); EE.sfx('error',.7); }
  if(me.happy>=30 && me.strike){ me.strike=false; EE.toast('🙂 Der Streik ist vorbei – alle arbeiten wieder'); }
  // V2.74: Unzufriedenheit nur als Info (warum, und was helfen würde) – kein Fenster, keine Aufgabe, nichts passiert von selbst
  if(G.t>(G.demandCd||90)){
    let pick=null; for(const N of needsNow()){ const v=N.v(0); if(v==null||N.bonus) continue; N.bad=(v<.5)?(N.bad||0)+dt:0; if(N.bad>40 && !pick) pick=N; }
    G.taxBad = me.tax>=3 ? (G.taxBad||0)+dt : 0;
    if(pick || G.taxBad>90){ const txt=pick?pick.ask:'Majestät, die Steuern sind zu hoch!', hint=pick?pick.hint:'Steuern im Stadtzentrum senken';
      G.demandCd=G.t+240; if(pick) pick.bad=0; G.taxBad=0;
      EE.toast('🙁 Dein Volk ist unzufrieden: „'+txt.replace(/^Majestät, /,'')+'“ – hilft: '+hint); } }
  updateHints(dt);
  if(G.selB && G.volk) drawPanelSoon();
  updateHUD(); }
// V2.66: kurze Hinweise, damit niemand ratlos ist (nicht zu oft)
function updateHints(dt){ if(G.t<45 || G.offer) return; const me=G.players[0];
  if(G.hintT && G.t<G.hintT) return;
  const idle=G.units.filter(u=>u.owner===0&&!u.dead&&u.kind==='worker'&&!u.job&&u.state==='idle'&&!u.inside&&!u.train).length;
  G.idleT = idle>=5 ? (G.idleT||0)+dt : 0;
  let msg='';
  if(G.idleT>30) msg='💤 '+idle+' Bürger stehen untätig herum – tippe oben auf die Bürger und gib ihnen Arbeit';
  else if(me.res.wood<40 && jobsN('holz')<2) msg='🪵 Holz wird knapp – bilde Holzfäller aus';
  else if(me.res.food<adultsOf(0)*1.5 && jobsN('jagd')<2) msg='🍖 Nahrung wird knapp – Jäger ausbilden oder Beeren sammeln';
  if(msg){ EE.toast(msg); G.hintT=G.t+120; G.idleT=0; } }
function openVolk(){ const tc=G.players[0].tc; if(!tc||tc.dead) return; G.sel=[]; G.selB=tc; G.volk=true; G.buildMenu=false; drawPanel(); }
function volkPanel(){ G.volkSeen=true; const p=G.players[0], h0=Math.round(p.happy==null?60:p.happy), a=adultsOf(0);
  let h = `<button class="pclose sx" aria-label="Schließen">✕</button><div class="vwin"><div class="vhead"><img src="ui/${(G.era|0)?'ic_krone':'ic_haeuptling'}.png" alt=""><div><b>${(G.era|0)?'Dein Volk, Majestät':'Dein Stamm, Häuptling'}</b><small>${a} Erwachsene${a===1?"r":""} · ${happyTxt(h0)}</small><small class="vworld"><img src="ui/m_welt.png" alt="">Welt: ${worldNow()} / ${worldMax()} Menschen</small></div>
    <div class="vbar"><img src="ui/${happyFace(h0)}.png" alt=""><span><i style="width:${h0}%"></i></span><b>${h0}</b></div></div><div class="vneeds">`;
  for(const N of needsNow()){ const v=N.v(0); if(v==null) continue; h += N.bonus ? `<div class="vn ${v>0?'ok':'mid'}"><img src="ui/${N.ic}.png" alt=""><b>${N.n}</b><small>${v>0?'+'+Math.round(N.w*v)+' 🙂':'macht froher'}</small></div>` : `<div class="vn ${v>=1?'ok':v>0?'mid':'bad'}"><img src="ui/${N.ic}.png" alt=""><b>${N.n}</b><small>${v>=1?'✔ erfüllt':v>0?'knapp':'✖ fehlt'}</small></div>`; }
  h += `</div><div class="vtax"><span><img src="ui/ic_steuern.png" alt=""><b>Steuern</b><small>${(a*TAX_RATE[p.tax]*TAX_ERA(G.era)).toFixed(1).replace('.',',')} Gold / Min.</small></span>`;
  for(let i=0;i<4;i++) h += `<button class="ab chip${p.tax===i?' on':''}" data-a="tax-${i}">${TAX_LV[i]}<small>${TAX_HAPPY[i]>0?'+':''}${TAX_HAPPY[i]} 🙂</small></button>`;
  h += `</div><small class="vnote">Zufrieden: schneller & mehr Kinder · Unzufrieden: langsamer · Wütend: Streik</small></div>`;
  return h; }
/* V1.04: Gold je Land – jedes Land hat genau 1 Goldvorkommen (ab 5 Gebieten 2), in einem zufälligen seiner Gebiete.
   Ist es leer, taucht es nach 3–5 Min. im selben Gebiet wieder auf. */
const GOLD_BIG = 5;
function goldPerCtry(){ return !!(G && G.reg && G.reg.cr && G.reg.ctry); }
function goldSpot(rid, R){ const g=G.reg, sd=g.seeds[rid]; if(!sd) return null; let best=null, bs=-1e9; const S=regS();
  for(let k=0;k<80;k++){ const a=R()*6.283, d=Math.sqrt(R())*S*.9, x=Math.round(sd.x+Math.cos(a)*d)+.5, z=Math.round(sd.z+Math.sin(a)*d)+.5;
    if(regionAt(x,z)!==rid || rawLand(x,z)<.7) continue; const h=getH(x,z); if(h<WATER_Y+.8 || h>WATER_Y+snowLineAt(x,z)-7) continue;
    let ok=true; for(let dz=-2;dz<=2&&ok;dz++) for(let dx=-2;dx<=2;dx++){ const c=cellIdx(x+dx,z+dz); if(c<0 || G.grid[c] || (G.road&&G.road[c])){ ok=false; break; } }
    if(!ok || G.bases.some(b=>Math.hypot(b.x-x,b.z-z)<12) || G.res.some(r=>r.alive && Math.abs(r.x-x)<4 && Math.abs(r.z-z)<4)) continue;
    const near=G.bases.reduce((m,b)=>Math.min(m,Math.hypot(b.x-x,b.z-z)),1e9), sc=Math.min(6,h-WATER_Y)*.5 + R()*2 - (near<60?0:0);   // gern etwas höher (Hügel)
    if(sc>bs){ bs=sc; best={x,z}; } }
  return best; }
function goldPlace(rid, R, ty){ const p=goldSpot(rid, R); if(!p) return false;
  for(let j=0;j<2;j++){ const a=j*2.4+R(), x=p.x+Math.round(Math.cos(a)*1.4*(j?1:0)), z=p.z+Math.round(Math.sin(a)*1.4*(j?1:0)); if(freeCell(x,z)) addRes(ty||'gold',x,z); }
  return true; }
function goldInit(R){ if(!goldPerCtry()) return; const g=G.reg, by=new Map();
  for(const sd of g.seeds){ if(!sd) continue; const c=g.ctry[sd.id]; if(c==null||c<0) continue; (by.get(c)||by.set(c,[]).get(c)).push(sd.id); }
  G.goldReg=[]; G.metalReg=[];
  for(const ty of ['gold','metal']) for(const [c,ids] of by){ const n=ids.length===1 ? (R()<.5?0:1) : Math.min(8, Math.round(ids.length/2)), pool=ids.slice();   // V1.1/1.2: Gold und Eisen – höchstens 1 je Gebiet, etwa die Hälfte der Gebiete; 1 Gebiet: zur Hälfte keins
    for(let k=0;k<n && pool.length;k++){ let placed=false;
      while(pool.length && !placed){ const rid=pool.splice(Math.floor(R()*pool.length),1)[0]; if(goldPlace(rid,R,ty)){ (ty==='gold'?G.goldReg:G.metalReg).push(rid); placed=true; } } } } }
/* V1.05: Die Natur lässt alle 3–6 Minuten neue Vorkommen entstehen – sicher, wenn es weniger als 85 % vom Anfang gibt, sonst manchmal (1 von 3) */
function natureSpawn(){
  const cnt=ty=>G.res.filter(r=>isDep(r)&&r.kind===ty).length;
  if(!G.dep0) G.dep0={gold:Math.max(6,cnt('gold')), stone:Math.max(10,cnt('stone'))};
  if(G.natT==null) G.natT=G.t+180+G.rand()*120; if(G.t<G.natT) return; G.natT=G.t+180+G.rand()*180;
  for(const ty of ['gold','stone']){ const n=cnt(ty), want=n<G.dep0[ty]*.85 ? (n<G.dep0[ty]*.5?2:1) : (G.rand()<.33?1:0);
    for(let k=0;k<want;k++){ let x=0,z=0,ok=false; for(let t=0;t<40 && !ok;t++){ x=(G.rand()-.5)*(G.NX-30); z=(G.rand()-.5)*(G.NZ-30); ok=getH(x,z)>WATER_Y+.8 && !nearBuilt(x,z); }
      if(ok) (G.respawn||(G.respawn=[])).push({type:ty, x, z, t:G.t, nat:true}); } } }
function updateRespawn(){
  natureSpawn();
  if(!G.respawn || !G.respawn.length) return;
  for(let i=G.respawn.length-1;i>=0;i--){ const e=G.respawn[i]; if(G.t<e.t) continue;
    let best=null, bs=-1e9;
    if((e.type==='gold'||e.type==='metal') && goldPerCtry()){ const ids=G.reg.seeds.filter(s=>s&&G.reg.ctry[s.id]!=null&&G.reg.ctry[s.id]>=0).map(s=>s.id);   // V1.1: erschöpftes Gold taucht irgendwo anders auf der Karte wieder auf (zufälliges Gebiet)
      for(let k=0;k<6 && !best && ids.length;k++){ const p=goldSpot(ids[Math.floor(G.rand()*ids.length)], G.rand); if(p){ best=p; bs=0; } } }
    if(!best && !((e.type==='gold'||e.type==='metal') && goldPerCtry() && !e.nat)) for(let k=0;k<24;k++){ const a=G.rand()*6.283, d=40+G.rand()*110, x=Math.round(e.x+Math.cos(a)*d)+.5, z=Math.round(e.z+Math.sin(a)*d)+.5, h=getH(x,z);
      if(Math.abs(x)>G.NX/2-6 || Math.abs(z)>G.NZ/2-6 || h<WATER_Y+.6) continue;   // Hochgebirge sperrt das Raster ohnehin
      let ok=true; for(let dz=-2;dz<=2&&ok;dz++) for(let dx=-2;dx<=2;dx++){ const c=cellIdx(x+dx,z+dz); if(c<0 || G.grid[c] || (G.road&&G.road[c])){ ok=false; break; } }
      if(!ok || nearBuilt(x,z) || G.res.some(r=>r.alive && Math.abs(r.x-x)<5 && Math.abs(r.z-z)<5)) continue;
      const h0=getH(e.x,e.z), sc = Math.min(6,(h-h0))*.6 + G.rand()*2;   // etwas höher (Hügel, Gebirgsvorland) bevorzugt
      if(sc>bs){ bs=sc; best={x,z}; } }
    if(!best){ e.t=G.t+30; continue; }
    G.respawn.splice(i,1);
    const n = e.type==='gold' ? 2+(G.rand()<.5?1:0) : 2+(G.rand()<.6?1:0);
    for(let j=0;j<n;j++){ const a=j*2.4+G.rand(), x=best.x+Math.round(Math.cos(a)*1.4*(j?1:0)), z=best.z+Math.round(Math.sin(a)*1.4*(j?1:0)); if(freeCell(x,z)){ addRes(e.type,x,z); (G.spawned||(G.spawned=[])).push({t:e.type,x,z}); } }
    if(e.pros){ prospectFound(e, best); continue; }
    const own = regOwner(regionAt(best.x,best.z))===0 || G.builds.some(b=>b.owner===0 && !b.dead && Math.hypot(b.x-best.x,b.z-best.z)<60);
    if(own){ for(const o of G.res) if(isDep(o) && Math.hypot(o.x-best.x,o.z-best.z)<4) o.kn0=true; EE.toast(e.type==='gold'?'⛏ Neues Goldvorkommen entdeckt':e.type==='metal'?'⚒ Neues Eisenvorkommen entdeckt':'🪨 Neues Steinvorkommen entdeckt'); EE.sfx('done',.5); marker(best.x,best.z,e.type==='gold'?0xffd24a:0xcfcfcf); } }
}
// V2.66: Die Sucher haben ein neues Vorkommen gefunden – sie warten dort, du entscheidest
function prospectFound(e, at){
  const ws=G.units.filter(u=>u.owner===0&&!u.dead&&u.pros===e); if(!ws.length) return;
  ws.forEach(u=>{ u.pros=null; u.auto=false; u.hold=true; u.target=null; u.path=null; });
  for(const o of G.res) if(isDep(o) && Math.hypot(o.x-at.x,o.z-at.z)<5) o.kn0=true;
  const dep=depositAt(at.x,at.z,e.type,4) || {x:at.x,z:at.z}; EE.sfx('done',.6); EE.toast('🔎 '+(DEPW[e.type]||DEPW.stone).n+' gefunden – die Leute warten dort'); return;
  const foe=G.builds.some(b=>b.owner!==0 && !b.dead && hostile(0,b.owner) && Math.hypot(b.x-at.x,b.z-at.z)<70);
  const dir=dirName(at.x-e.x, at.z-e.z), dist=Math.round(Math.hypot(at.x-e.x,at.z-e.z)), gold=e.type==='gold';
  marker(at.x,at.z,gold?0xffd24a:0xcfcfcf); EE.sfx('done',.6);
  showNote(`${gold?'⛏ Neues Golderz':'🪨 Neuer Steinfelsen'} gefunden – ${dist} m ${dir}. ${ws.length} ${gold?'Goldsucher':'Steinhauer'} warten dort${foe?' · ⚠ nahe am Feind':''}`,
    'Hinsehen', 'Heimholen', ()=>{ G.camS.x=at.x; G.camS.z=at.z+4; marker(at.x,at.z,gold?0xffd24a:0xcfcfcf); }, ()=>prospectHome(at));
}
/* V1.03: Vorkommen (Felsen/Golderz) kennt man erst, wenn ein eigener Bürger/Krieger in der Nähe war (oder es nahe an einem eigenen Gebäude liegt). Wer eins entdeckt, meldet sich. */
const isDep = r => r && r.alive && !r.mine && !r.deer && (r.kind==='stone'||r.kind==='gold'||r.kind==='metal');
function nearestKnown(type,x,z,maxD){ let best=null, bd=maxD||1e9; for(const r of G.res){ if(!isDep(r)||r.kind!==type||!r.kn0||r.amt<=0) continue; if(G.builds.some(b=>!b.dead&&isMineK(b.kind)&&Math.hypot(b.x-r.x,b.z-r.z)<4)) continue; const d=Math.hypot(r.x-x,r.z-z); if(d<bd){ bd=d; best=r; } } return best; }
function knowTick(){
  const us=G.units.filter(u=>u.owner===0 && !u.dead && !u.inside), bs=G.builds.filter(b=>b.owner===0 && !b.dead), silent=!G.knInit; G.knInit=true;
  const found=[];
  for(const r of G.res){ if(!isDep(r) || r.kn0) continue; let by=null;
    for(const u of us){ const dx=u.x-r.x, dz=u.z-r.z; if(dx*dx+dz*dz<169){ by=u; break; } }
    if(!by) for(const b of bs){ if(Math.hypot(b.x-r.x,b.z-r.z)<20){ by=b; break; } }
    if(by){ r.kn0=true; if(!silent && !(G.respLoad)) found.push([r,by]); } }
  for(const [r,by] of found){
    if(G.res.some(o=>o!==r && o.kn0 && o.kind===r.kind && isDep(o) && !found.some(f=>f[0]===o) && Math.hypot(o.x-r.x,o.z-r.z)<9)) continue;   /* gehört zu einem schon bekannten Fleck */
    if(found.some(f=>f[0]!==r && f[0].kind===r.kind && f[0].kn0===true && f[0].__ask && Math.hypot(f[0].x-r.x,f[0].z-r.z)<9)) continue;
    r.__ask=true; discovered(r,by); }
}
function discovered(r,by){ const e=by.pros && by.pros.type===r.kind ? by.pros : null;   /* V1.5: nur noch kurze Meldung, keine Rückfrage */
  if(e){ const ws=G.units.filter(u=>u.owner===0&&!u.dead&&u.pros===e); const i=(G.respawn||[]).indexOf(e); if(i>=0) G.respawn[i].pros=false; ws.forEach(u=>{ u.pros=null; u.hold=true; u.auto=false; u.path=null; u.state='idle'; }); }
  EE.toast((DEPW[r.kind]||DEPW.stone).ic+' '+(DEPW[r.kind]||DEPW.stone).n+' entdeckt · '+mineWord(mineQ(r.x,r.z))); }
function mineAsk(type, from, dep, ws, empty, disc){   // V1.2: Stein / Gold / Eisen
  const W=DEPW[type]||DEPW.stone, k=MINE_OF[type], q=mineQ(dep.x,dep.z), amt=mineYield(k,dep.x,dep.z);
  const dir=dirName(dep.x-from.x, dep.z-from.z), dist=Math.round(Math.hypot(dep.x-from.x,dep.z-from.z));
  const foe=G.builds.some(b=>b.owner!==0 && !b.dead && hostile(0,b.owner) && Math.hypot(b.x-dep.x,b.z-dep.z)<70);
  marker(dep.x,dep.z,W.col); EE.sfx('done',.6);
  const head = empty ? 'Mein Herr, '+W.leer+'!' : disc ? 'Mein Herr, wir haben '+W.ein+' entdeckt!' : 'Mein Herr, wir haben '+W.ein+' gefunden!';
  const where = disc ? `${dist} m ${dir} vom Dorf` : `${W.der}: ${dist} m ${dir}`;
  const ask = disc ? 'Sollen wir dort '+W.em+' bauen?' : 'Sollen wir dorthin gehen und '+W.em+' bauen?';
  const txt = `${W.ic} ${head} ${where} · ${mineWord(q)} · ~${amt} ${RES_DE[type]}${foe?' · ⚠ nahe am Feind':''}. ${ask}`;
  showNote(txt, disc?'Ja, bauen':'Ja, hingehen', 'Ignorieren', ()=>mineGo(type,dep,ws), ()=>mineHome(ws), '📍 Ansehen', ()=>{ stopFollow&&G.follow&&stopFollow(true); G.camS.x=dep.x; G.camS.z=dep.z+4; G.camS.dist=Math.min(G.camS.dist,30); marker(dep.x,dep.z,W.col); });
}
function mineGo(type, dep, ws){ const gold=type==='gold', k=MINE_OF[type]||'quarry', P=G.players[0];
  ws=ws.filter(u=>!u.dead); ws.forEach((u,i)=>{ const a=i*2.4, d=4.5+(i%3)*1.3; u.waitDep={x:dep.x,z:dep.z,type}; u.auto=false; u.hold=true; u.target=null; moveTo(u, dep.x+Math.cos(a)*d, dep.z+Math.sin(a)*d); });
  if(G.builds.some(b=>b.owner===0 && !b.dead && b.kind===k && Math.hypot(b.x-dep.x,b.z-dep.z)<5)) return;
  if(UNLOCK[k] && !hasTech(0,UNLOCK[k])){ EE.toast('Dafür fehlt noch die Forschung '+TECH[UNLOCK[k]].n); return; }
  const need=REQB[k]; if(need && !hasB(0,need)){ const fr=G.units.filter(u=>u.owner===0&&!u.dead&&u.kind==='worker'&&!u.job&&!u.train&&!u.inside&&u.ageSt!=='kind'&&(u.state==='idle'||u.auto)).sort((a,b)=>Math.hypot(a.x-dep.x,a.z-dep.z)-Math.hypot(b.x-dep.x,b.z-dep.z)).slice(0,3);
    if(G.builds.some(b=>b.owner===0&&!b.dead&&b.kind===need)) { EE.toast(gold?'Erst muss die Goldsucherhütte fertig sein':'Erst muss der Steinmetz fertig sein'); return; }
    if(!canPay(P,bcost(0,need))){ EE.toast((gold?'Erst braucht ihr eine Goldsucherhütte':'Erst braucht ihr einen Steinmetz')+' – es fehlt '+costText(bcost(0,need))); return; }
    const hb=aiPlace(P, need, dep.x, dep.z, 6, 14, fr, 3); EE.toast(hb ? (gold?'Erst braucht ihr eine Goldsucherhütte – sie wird gebaut':'Erst braucht ihr einen Steinmetz – er wird gebaut') : (gold?'Goldsucherhütte':'Steinmetz')+' passt dort nicht hin'); updateHUD(); return; }
  const free=G.units.filter(u=>u.owner===0 && !u.dead && u.kind==='worker' && !u.job && !u.train && !u.inside && u.ageSt!=='kind' && (u.state==='idle'||u.auto)).sort((a,b)=>Math.hypot(a.x-dep.x,a.z-dep.z)-Math.hypot(b.x-dep.x,b.z-dep.z)).slice(0,3);
  if(!canPay(P,bcost(0,k))){ EE.toast((gold?'Für die Goldmine':'Für den Steinbruch')+' fehlt '+costText(bcost(0,k))+' – die Leute warten dort'); return; }
  const b=aiPlace(P, k, dep.x, dep.z, 0, 1.2, free, 3);
  if(!b){ EE.toast((gold?'Goldmine':'Steinbruch')+' passt dort nicht hin – die Leute warten dort'); return; }
  EE.toast(free.length ? (gold?'⛏ Goldmine wird gebaut':'🪨 Steinbruch wird gebaut')+' – '+free.length+' Bürger bauen' : (gold?'⛏ Goldmine angelegt':'🪨 Steinbruch angelegt')+' – schick Bürger zum Bauen');
  updateHUD(); }
function prospectStep(u){ const e=u.pros; if(!e) return; const far=Math.hypot(u.x-e.x,u.z-e.z);
  if(far>160){ u.prA=Math.atan2(e.z-u.z,e.x-u.x)+(G.rand()-.5)*1.6; } else u.prA=(u.prA||0)+(G.rand()-.5)*.9;   /* kleine Schritte (12 m) immer weiter hinaus, ganz weit weg → zurückdrehen */
  let ok=false; for(let t=0;t<10 && !ok;t++){ const a=u.prA+(t?(t%2?1:-1)*Math.ceil(t/2)*.5:0), x=u.x+Math.cos(a)*12, z=u.z+Math.sin(a)*12; if(!freeCell(x,z)) continue; G.pfDeadline=Math.max(G.pfDeadline||0,performance.now()+4); u.state='move'; u.target=null; u.goal={x,z,tries:0}; if(moveTo(u,x,z)){ u.prA=a; ok=true; } else u.state='idle'; }
  u.prD=far; }
function prospectTick(){ for(const u of G.units){ if(u.owner!==0||u.dead||!u.pros) continue; if(u.state!=='move' || !u.path || u.pathEnd) prospectStep(u); } }
function mineHome(ws){ for(const u of ws){ if(u.dead) continue; u.pros=null; u.waitDep=null; u.hold=false; u.auto=true; u.state='idle'; } if(ws.length) EE.toast(ws.length+' '+(ws[0].job==='gold'?'Goldsucher':'Steinhauer')+' warten auf Arbeit'); }
function prospectHome(at){ const ws=G.units.filter(u=>u.owner===0&&!u.dead&&u.waitDep&&u.waitDep.x===at.x&&u.waitDep.z===at.z), tc=G.players[0].tc;
  for(const u of ws){ u.waitDep=null; u.hold=false; u.job=null; u.home=null; u.auto=true; if(tc) moveTo(u, tc.x+(G.rand()-.5)*8, tc.z+5+G.rand()*4); }
  if(ws.length) EE.toast(ws.length+' kommen heim und sind wieder freie Bürger'); updateHUD(); }
// fertige Mine: die dort wartenden Sucher fangen sofort an
function prospectStart(b){ const r=b.mineR; if(!r || b.owner!==0) return; let n=0;
  for(const u of G.units){ if(u.owner!==0||u.dead||!u.waitDep||Math.hypot(u.waitDep.x-b.x,u.waitDep.z-b.z)>12) continue; u.waitDep=null; u.hold=false; u.auto=true; if(cmdGather(u,r)!==false) n++; }
  if(n) EE.toast('⛏ '+n+' wartende '+(r.type==='gold'?'Goldsucher':'Steinhauer')+' fangen an zu arbeiten'); }
const dirName=(dx,dz)=>{ const a=Math.atan2(dx,-dz)*180/Math.PI; return ['nördlich','nordöstlich','östlich','südöstlich','südlich','südwestlich','westlich','nordwestlich'][((Math.round(a/45)%8)+8)%8]; };
// Meldung oben mit zwei Knöpfen (bleibt, bis man tippt)
function showNote(text, yes, no, onYes, onNo, look, onLook){
  if(G.offer){ setTimeout(()=>{ if(G && G.running) showNote(text,yes,no,onYes,onNo,look,onLook); }, 4000); return; }
  G.offer={i:0,st:'note'}; const el=$('#offer');
  el.innerHTML=`<span class="ntxt">${text}</span>${look?`<button class="pb ok nb" id="nLook">${look}</button>`:''}<button class="pb ok nb" id="nNo">${no}</button><button class="pb ok" id="nYes">${yes}</button>`;
  if(look){ const lb=el.querySelector('#nLook'); lb.onclick=()=>{ EE.click(); onLook(); }; }   /* V1.02: „Ansehen“ fährt nur die Kamera hin – das Fenster bleibt offen */
  el.classList.remove('hidden'); EE.vib(25);
  const done=y=>{ el.classList.add('hidden'); G.offer=null; EE.click(); if(y) onYes(); else onNo(); };
  $('#nYes').onclick=()=>done(true); $('#nNo').onclick=()=>done(false); }
const veinAt = (x,z,type,rad=4) => (G.veins||[]).find(v=>v.type===type && !v.used && Math.hypot(v.x-x,v.z-z)<rad);
const MINE_AMT = {quarry:4000, goldmine:3000, ironmine:3000};
/* V1.02: jedes Vorkommen ist anders ergiebig – fest je Ort (Zufall aus Position + Spielwelt), von „sehr arm“ bis „sehr reich“: Menge UND Abbau-Tempo */
const MINE_RANGE={quarry:[600,10000], goldmine:[300,8000], ironmine:[400,8000]};
function mineQ(x,z){ const h=Math.sin(Math.round(x/8)*12.9898+Math.round(z/8)*78.233+((G.seed|0)%997)*1.731)*43758.5453; return h-Math.floor(h); }
function mineYield(k,x,z){ const q=mineQ(x,z), [a,b]=MINE_RANGE[k]; return Math.max(50, Math.round((a+(b-a)*Math.pow(q,1.7))*harvK()/50)*50); }
const mineSpeed = q => .6+.9*q;   /* arm: 60 % Tempo, sehr reich: 150 % */
function mineWord(q){ return q>.85?'sehr reich':q>.6?'reich':q>.3?'mittel':q>.12?'arm':'sehr arm'; }
function mineAmt(k){ const [a,b]=MINE_RANGE[k]; return Math.round(a*harvK())+'–'+Math.round(b*harvK()); }   // V2.66: echte Menge (mit Erntemenge Viel/Sehr viel)   // V2.65: Minen holen viel mehr heraus, sind aber irgendwann leer
function mineRes(b){ const type=MINE_TYPE[b.kind]||'stone', A=b.mineMax || mineYield(b.kind,b.x,b.z); if(b.mineQ==null) b.mineQ=mineQ(b.x,b.z);
  const r={type, kind:type, amt:b.mineLeft!=null?b.mineLeft:A, max:A, x:b.x, z:b.z, mesh:new T.Group(), alive:true, r:b.size*.5, mine:b, cap:MINE_CAP, q:b.mineQ};
  G.res.push(r); b.mineR=r; const v=veinAt(b.x,b.z,type,5); if(v){ v.used=b; G.scene.remove(v.mesh); } setTimeout(()=>{ if(G && b.mineR===r) prospectStart(b); },50); return r; }
const mineFull = (r,u) => r && r.cap && G.units.filter(o=>o!==u && !o.dead && o.target===r && (o.state==='gather'||o.state==='drop')).length >= r.cap;
function finishBuilding(b){
  const d = BUILD[b.kind];
  b.built=1; b.hp=d.hp; b.mesh.scale.y=1;
  if(isMineK(b.kind) && !b.mineR) mineRes(b);
  if(b.kind==='road'){ G.roadAny=true; for(const k of b.roadCells) G.road[k]=1; b.mesh.traverse(o=>{ if(o.isMesh) o.material.opacity=1; }); rbAdd(b); }
  else b.mesh.traverse(o=>{ if(o.isMesh && o.material && o.material.transparent && o.material.opacity<.6){ o.material.opacity=1; o.material.transparent=false; } });
  if(b.kind==='torch') rbAdd(b);   // V4.10: Fackelstäbe zusammenfassen
  if(b.kind==='wall') wallInst(b);   // V1.1 Leistung: fertige Mauer ins Bündel
  if(d.pop) G.players[b.owner].popCap += popOf(b);
  if(b.kind==='tc'){ const p=G.players[b.owner]; if(!p.tc) p.tc=b; if(b.owner===0 && G.t>5) try{ grudgeOnClaim(b); }catch(e){} claimRegion(b); buildBorders(); if(b.owner===0 && G.t>5){ EE.toast('Dein Gebiet ist gewachsen!'); EE.sfx('fanfare',.7); } }
  if(b.wallId){
    for(const u of G.units) if(u.site===b){ const next=G.builds.filter(o=>o.wallId===b.wallId && o.built<1).sort((p,q)=>Math.hypot(p.x-u.x,p.z-u.z)-Math.hypot(q.x-u.x,q.z-u.z))[0];
      if(next) cmdBuild(u,next); else { u.site=null; u.state='idle'; autoJob(u); } }
    if(b.kind==='road' && !G.builds.some(o=>o.wallId===b.wallId && o.built<1)) roadAutoLights(b);
    if(!G.quiet && b.owner===0 && !G.builds.some(o=>o.wallId===b.wallId && o.built<1)){ EE.toast(b.kind==='road'?'Weg fertig – hier laufen alle schneller':'Mauer fertig gebaut'); EE.vib(25); EE.sfx('done',.8); }
    return;
  }
  if(G.quiet) return;
  if(b.owner===0){ EE.toast(d.name+' fertig gebaut'); EE.vib(25); EE.sfx('done',.8); updateHUD(); }
  for(const u of G.units) if(u.site===b){ u.site=null; u.state='idle'; autoJob(u); }
}

function updateDeer(d,dt){
  if(!d.alive) return;
  const m = d.mesh;
  if(d.dead){ return; }
  if(d.hp!=null && !d.shy && updateBeast(d,dt)) return;
  if(d.hunted>0){ d.hunted-=dt; }
  d.wait -= dt;
  let moving=false;
  if(d.wait<=0){
    const dx=d.tx-d.x, dz=d.tz-d.z, dist=Math.hypot(dx,dz);
    if(dist<.2){ d.wait = 2+G.rand()*5; const a=G.rand()*6.28, r=2+G.rand()*4, pk=d.pack&&PACKS[d.pack], ax=pk?d.hx+(d.x-d.hx)*.3:d.x, az=pk?d.hz+(d.z-d.hz)*.3:d.z; const nx=ax+Math.cos(a)*r, nz=az+Math.sin(a)*r; if(freeCell(nx,nz) && lineFree(d.x,d.z,nx,nz)){ d.tx=nx; d.tz=nz; } }
    else { const sp=(d.speed||1.5)*(d.hunted>0?.8:1)*dt; d.x+=dx/dist*Math.min(sp,dist); d.z+=dz/dist*Math.min(sp,dist); m.rotation.y=Math.atan2(dx,dz); moving=true; }
  }
  d.phase += dt*(moving?10:1);
  m.position.set(d.x, getH(d.x,d.z), d.z);
  if(m.userData.swim){ m.userData.swim.ph += dt*(moving?4:.6); const sw=m.userData.swim; sw.bones.forEach((b,i)=>{ if(i) b.rotation.y=Math.sin(sw.ph-i*.9)*(moving?.22:.05); }); return; }
  if(!m.visible) return;
  if(Math.abs(d.x-G.camS.x)+Math.abs(d.z-G.camS.z) > G.camS.dist*2.2+30) return;   // weit weg: nicht animieren (spart viel)
  if(m.quad){ if(!moving && d.wait>0) d.graze = d.graze ?? (G.rand()<.6); if(moving) d.graze=null; if(m.visible) poseAnimal(m, moving?'move':(d.graze?'graze':'idle'), d.phase); return; }
  const s = moving?Math.sin(d.phase)*.5:0;
  m.legs[0].rotation.x=s; m.legs[3].rotation.x=s; m.legs[1].rotation.x=-s; m.legs[2].rotation.x=-s;
}

// Fortschrittsbalken über dem Gebäude: Bau (orange) oder Ausbildung (blau)
function updateBBar(b){
  let f=-1, col=0x4fb3ff;
  const hpF = b.built>=1 ? b.hp/BUILD[b.kind].hp : 1;
  if(b.built<1){ f=b.built; col=0xf2a630; }
  else if(hpF<.995){ f=hpF; col = hpF>.5?0x5fe36a : hpF>.25?0xf2c230 : 0xe23b3b; }   // Lebensanzeige im Krieg
  else if(b.queue.length && b.owner===0){ const qk=b.queue[0]; f=b.qT/(isBoatK(qk)?BOAT.time:(qk==='worker'||qk.startsWith('j-'))?WORKER_TIME:UNIT[qk].time); }
  const small = b.kind==='wall'||b.kind==='gate'||b.kind==='road'||b.kind==='torch';
  // Palisaden: nur das Stück zeigen, an dem gerade gebaut wird (nicht über jedem Stück einen Balken)
  const show = f>=0 && !G.farView && (b.owner===0 || hpF<.995) && !(small && b.built<=0);
  if(!show){ if(b.bar) b.bar.visible=false; return; }
  const W = small ? .7 : clamp(b.size*.3, 1, 1.6);   // kleiner Fortschrittsbalken (V1.73)
  if(!b.bar){ const g=new T.Group();
    const bg=new T.Sprite(new T.SpriteMaterial({color:0x111111, depthTest:false, transparent:true, opacity:.85})); bg.scale.set(W+.08,.16,1);
    const fg=new T.Sprite(new T.SpriteMaterial({color:0x4fb3ff, depthTest:false})); fg.center.set(0,.5); fg.scale.set(W,.1,1); fg.position.x=-W/2;
    bg.renderOrder=8; fg.renderOrder=9; g.add(bg); g.add(fg); g.fg=fg; b.bar=g; G.scene.add(g); }
  b.bar.visible=true; b.bar.position.set(b.x, b.mesh.position.y + (b.kind==='tc'?5.2:small?2.3:b.wallT?3.9:b.size*.9+1), b.z);
  b.bar.quaternion.copy(G.cam.quaternion);
  b.bar.fg.scale.x=Math.max(.001,W*clamp(f,0,1)); b.bar.fg.material.color.setHex(col);
  if(G.selB===b){ const el=document.querySelector('#panel .qprog b')||document.querySelector('#panel .bar div'); if(el) el.style.width=(clamp(f,0,1)*100).toFixed(1)+'%'; const sc=document.querySelector('#panel .qsec'); if(sc && b.queue && b.queue.length) sc.textContent='⏳ '+qLeft(b)+' s'; }
}
// Lager füllen sich sichtbar: Haufen aus Holzstämmen, Steinen, Goldbrocken und Beeren-/Fleischvorrat
// wachsen und schrumpfen mit dem Vorrat des Volkes
const PILE = {types:['wood','stone','gold','food'], step:{wood:40,stone:30,gold:20,food:40}, max:14};
function pileGeo(){
  if(PILE.geo) return;
  const log=new T.CylinderGeometry(.11,.11,1.1,7); log.rotateZ(Math.PI/2);
  PILE.geo={wood:log, stone:new T.DodecahedronGeometry(.2,0), gold:new T.DodecahedronGeometry(.13,0), food:new T.SphereGeometry(.16,7,5)};
  PILE.mat={wood:new T.MeshLambertMaterial({color:0x8a5a2e}), stone:new T.MeshLambertMaterial({color:0x9aa0a6, flatShading:true}), gold:new T.MeshLambertMaterial({color:0xf2c230, emissive:0x3a2a00, flatShading:true}), food:new T.MeshLambertMaterial({color:0xb5262e})};
}
function pileSlot(type, i){
  // Haufen stapeln: unten breit, nach oben enger
  const layer = i<6?0:i<10?1:i<13?2:3, k = layer===0?i:layer===1?i-6:layer===2?i-10:0, per=[6,4,3,1][layer];
  if(type==='wood') return [ (k-(per-1)/2)*.0, .11+layer*.2, (k-(per-1)/2)*.23, 0 ];
  const a=k/per*6.28+layer*.5, r=[.38,.26,.14,0][layer]; return [Math.cos(a)*r, .12+layer*.17, Math.sin(a)*r, a];
}
function updateStorePiles(b){   // V3.27: hieß wie updatePiles() weiter unten und wurde davon überschrieben – Lager-Haufen wurden nie gezeigt
  if(b.built<1 || b.dead || !BUILD[b.kind].drop) return;
  pileGeo(); const p=G.players[b.owner];
  if(!b.piles){ b.piles={}; const off=b.size*.17;
    const spots={wood:[off,-off*.45], stone:[off,off*.45], gold:[-off,off*.45], food:[-off,-off*.45]};
    for(const t of PILE.types){ const im=new T.InstancedMesh(PILE.geo[t], PILE.mat[t], PILE.max); im.castShadow=G.gfx>0; im.receiveShadow=true; im.count=0;
      const [sx,sz]=spots[t]; im.position.set(b.x+sx, getH(b.x+sx,b.z+sz)-.02, b.z+sz); im.userData.n=-1; G.scene.add(im); b.piles[t]=im; } }
  for(const t of PILE.types){ const im=b.piles[t], n=Math.min(PILE.max, Math.floor((p.res[t]||0)/PILE.step[t]));
    if(im.userData.n===n) continue; im.userData.n=n; im.count=n;
    const m4=new T.Matrix4(), q=new T.Quaternion(), e=new T.Euler(), sc=new T.Vector3(1,1,1), ps=new T.Vector3(), R=rng(b.x*7+b.z*13+t.length);
    for(let i=0;i<n;i++){ const [x,y,z,a]=pileSlot(t,i); ps.set(x+(R()-.5)*.06,y,z+(R()-.5)*.06); e.set(t==='wood'?0:R()*3, t==='wood'?(R()-.5)*.15:R()*6, t==='wood'?0:R()*3); q.setFromEuler(e); const s=t==='wood'?1:.8+R()*.4; sc.set(s,s,s); m4.compose(ps,q,sc); im.setMatrixAt(i,m4); }
    im.instanceMatrix.needsUpdate=true; }
}
function removePiles(b){ if(b.piles){ for(const t in b.piles) G.scene.remove(b.piles[t]); b.piles=null; } }
function updateBuilding(b,dt){
  if((b.kind==='wall'||b.kind==='road') && b.built>=1 && !b.ageT && (!b.queue||!b.queue.length) && b.hp>=BUILD[b.kind].hp){ if(b.bar && b.bar.visible) b.bar.visible=false; return; }   // V1.1 Leistung: fertige, heile Mauern/Wege brauchen nichts pro Bild (bei 2000+ Mauerstücken spürbar)
  if(b.ageT>0){ b.ageT-=dt; if(b.ageT<=0){ b.ageT=0; if(b.owner===0){ setEra(b.ageTo||((G.era|0)+1)); EE.toast('🎉 Willkommen in der '+ERA_NAMES[G.era]+'!'); EE.sfx('fanfare',.7); } } }
  // Rohstoffe: im Stadtzentrum unsichtbar, im Lager wachsen die Vorräte sichtbar IM Gebäude (V1.59)
  if(b.kind==='store'){ b.pileT=(b.pileT||0)-dt; if(b.pileT<=0){ b.pileT=1; updateStorePiles(b); } }
  if(b.owner===0 || b.hp<BUILD[b.kind].hp) updateBBar(b); else if(b.bar) b.bar.visible=false;
  if(b.kind==='tower' && b.built>=1) towerAutoFire(b,dt);
  if(b.kind==='pen' && b.built>=1){ const p=G.players[b.owner]; if(p){ p.res.food+=dt*.5; b.bonus=(b.bonus||0)+dt*.5; } }   // Viehgehege: 30 Nahrung pro Minute
  if(false && b.kind==='shrine' && b.built>=1){ b.hlT=(b.hlT||0)-dt; if(b.hlT<=0){ b.hlT=1;   // V1.1x aus: heilen tun nur noch Heiler (Kriegerhütte) – das Heiligtum macht froher und bildet die Glaubensfigur aus
      for(const u of G.units) if(!u.dead && u.hp<u.maxHp && !hostile(b.owner,u.owner) && Math.abs(u.x-b.x)<10 && Math.abs(u.z-b.z)<10) { const h0=u.hp; u.hp=Math.min(u.maxHp,u.hp+3); b.bonus=(b.bonus||0)+(u.hp-h0); } } }
  if(b.kind==='gate' && b.built>=1 && b.mesh.doors){ b.gT=(b.gT||0)-dt;
    if(b.gT<=0){ b.gT=.25; b.gT=.3+Math.random()*.2; b.want = 0; const H=G.uHash; if(H){ const cx=Math.floor(b.x*.5), cz=Math.floor(b.z*.5); for(let ix=-2;ix<=2 && !b.want;ix++) for(let iz=-2;iz<=2 && !b.want;iz++){ const L=H.get((cx+ix)*65536+(cz+iz)); if(L) for(const u of L) if(!u.dead && !hostile(b.owner,u.owner) && Math.abs(u.x-b.x)<3.2 && Math.abs(u.z-b.z)<3.2){ b.want=1; break; } } } }   // V1.01: Tor fragt nur die Nachbarfelder ab (vorher alle Leute → langsam)
    const m=b.mesh, o=m.open + Math.sign((b.want||0)-m.open)*Math.min(Math.abs((b.want||0)-m.open), dt*1.6);
    if(o!==m.open){ m.open=o; const e=o*o*(3-2*o); m.doors[0].rotation.y=-e*1.75; m.doors[1].rotation.y=e*1.75; } }
  if(b.kind==='elder') updateResearch(b,dt);
  if(b.kind==='tc' && b.mesh.fireFx && !G.farView) animateFire(b.mesh.fireFx, G.t+b.x, dt);
  if(b.kind==='torch' && !G.farView) animateTorch(b, dt);

  if(b.built<1 || !b.queue.length) return;
  const p = G.players[b.owner];
  if(isBoatK(b.queue[0])){ b.qT=Math.min(BOAT.time, b.qT+dt); if(b.qT>=BOAT.time){
      const f=freeFarmers(b.owner, b)[0]; if(!f){ if(b.owner===0 && !b.warnF){ EE.toast('Kein freier Bürger – das Floß wartet auf einen Paddler'); b.warnF=true; } if(G.selB===b) drawPanelSoon(); return; } b.warnF=false;
      b.qT=0; const bk=b.queue.shift(); quietRemoveUnit(f); popRecount(); const bt=spawnBoat(b, bk==='tboat'?'trade':'fish', {nm:f.name||null, sx:f.sex});
      { const d=G.dip[b.owner]; if(bt && bk==='tboat' && d && d.wantDock){ d.wantDock=0; tripMsg('🛶 '+NM(G.players[b.owner])+': „Unsere Fischerhütte steht und das Handelsfloß ist bereit – jetzt kann die Ware übers Wasser kommen!“'); EE.sfx('fanfare',.5); } } if(b.owner===0){ EE.sfx('trained',.8); updateHUD(); EE.toast(bt?(bk==='tboat'?'📦 Handelsfloß fertig'+(f.name?' – '+f.name+' paddelt':'')+' – wartet an der Hütte auf Handel':'🛶 Fischerfloß fertig'+(f.name?' – '+f.name+' paddelt':'')+' – fährt zum Fischen'):'Kein Wasser an der Fischerhütte'); if(bt && !bt.hut.firstBoat){ bt.hut.firstBoat=1; } } } if(G.selB===b) drawPanelSoon(); return; }
  if(isSolK(b.queue[0])){   // V3.19: alle bestellten Krieger – so viele freie Bürger gehen gleichzeitig zur Kriegerhütte, gehen hinein und werden dort nacheinander ausgebildet
    if(b.queue[0]==='chief' && !chiefFree(b.owner,true)){ b.queue.shift(); return; }   // nur ein Anführer
    const want=b.queue.filter(isSolK).length, room = b.queue[0]==='shaman' ? Math.max(0, shamanCap(b.owner)-G.units.filter(u=>u.owner===b.owner&&!u.dead&&u.kind==='shaman').length) : b.queue[0]==='healer' ? Math.max(0, healerCap(b.owner)-G.units.filter(u=>u.owner===b.owner&&!u.dead&&u.kind==='healer').length) : Math.max(0, milCap(b.owner)-milNow(b.owner));
    if(!room){ if(b.owner===0 && !b.warned){ EE.toast(b.queue[0]==='shaman'?'Je Heiligtum ein '+UNIT.shaman.name+' – baue ein weiteres Heiligtum':b.queue[0]==='healer'?'Je Kriegerhütte '+HEALER_PER_B+' '+UNIT.healer.name+' – baue eine weitere Kriegerhütte':'Kriegerhütte voll – je Kriegerhütte '+MIL_PER_B+' Krieger, baue eine weitere'); b.warned=true; } return; }
    b.trs=(b.trs||[]).filter(u=>!u.dead && u.train && u.train.b===b);
    const need=Math.min(want, room)-b.trs.length;
    if(need>0){ const cs=freeFarmers(b.owner, b).filter(u=>u.sex!=='f').slice(0,need);   // V1.0: vorerst werden nur Männer Krieger (noch keine 3D-Kriegerin)
      for(const c of cs){ startTrain(c,b,null); c.train.sol=1; b.trs.push(c); if(G.sel.includes(c)){ G.sel=G.sel.filter(x=>x!==c); drawPanelSoon(); } }
      if(!b.trs.length){ if(b.owner===0 && !b.warnF){ EE.toast(freeFarmers(b.owner).length?'Kein freier Mann – nur Männer werden Krieger':'Kein freier Bürger – die Krieger warten'); b.warnF=true; } return; } }
    b.warned=false; b.warnF=false;
    const f=b.trs.find(u=>u.inside===b); if(!f) return;   // erst wenn einer drinnen ist, läuft die Ausbildung
    b.qT += dt;
    if(b.qT>=UNIT[b.queue[0]].time){ const qk=b.queue.shift(); b.qT=0; b.trs=b.trs.filter(u=>u!==f); quietRemoveUnit(f); G.nextName=f.name; G.nextSex=f.sex;
      const a=G.rand()*6.28; let sx=b.x+Math.cos(a)*(b.size*.5+1.2), sz=b.z+Math.sin(a)*(b.size*.5+1.2); const k=cellIdx(sx,sz); if(k<0||G.grid[k]){ const nf=nearestFree(Math.floor(sx+G.NX/2),Math.floor(sz+G.NZ/2)); if(nf>=0){ sx=nf%G.NX-G.NX/2+.5; sz=((nf/G.NX)|0)-G.NZ/2+.5; } }
      const u=spawnWorker(b.owner, sx, sz, qk); u.home=b; popRecount();   /* wohnt in der Kriegerhütte */
      if(b.owner===0){ updateHUD(); EE.vib(15); EE.sfx('trained',.8); EE.toast(qk==='shaman'?'🙏 '+UNIT.shaman.name+' ist bereit – er kann Feinde bekehren und deine Krieger segnen':qk==='healer'?'🌿 '+UNIT.healer.name+' ist bereit – er heilt Krieger in seiner Nähe':qk==='chief'?'👑 '+UNIT.chief.name+' ist bereit – Krieger in seiner Nähe kämpfen stärker':'⚔️ '+UNIT[qk].name+' ausgebildet ('+milNow(0)+'/'+milCap(0)+')'); }
      if(b.rally) cmdMove(u, b.rally.x, b.rally.z); }
    if(G.selB===b) drawPanelSoon(); return; }
  if(p.pop>=p.popCap){ if(b.owner===0 && !b.warned){ EE.toast('Zu wenig Platz – baue eine Hütte'); b.warned=true; } return; }
  if(worldFull()){ if(b.owner===0 && !b.warnW){ EE.toast('🌍 Die Welt ist voll ('+worldMax()+' Menschen) – erobere Land, um zu wachsen'); b.warnW=true; } return; } b.warnW=false;
  b.warned=false;
  b.qT += dt*trainMul(b);
  const qk = b.queue[0], qtime = (qk==='worker' || qk.startsWith('j-')) ? WORKER_TIME : UNIT[qk].time;
  if(b.qT>=qtime){
    b.qT=0; b.queue.shift();
    const a = G.rand()*6.28, x=b.x+Math.cos(a)*4.3, z=b.z+Math.sin(a)*4.3;
    const k = cellIdx(x,z); const NX=G.NX, NZ=G.NZ;
    let sx=x, sz=z; if(k<0||G.grid[k]){ const f=nearestFree(Math.floor(x+NX/2),Math.floor(z+NZ/2)); if(f>=0){ sx=f%NX-NX/2+.5; sz=((f/NX)|0)-NZ/2+.5; } }
    const job = qk.startsWith('j-') ? qk.slice(2) : null, u = spawnWorker(b.owner, sx, sz, job ? 'worker' : qk);
    if(job){ u.job=job; u.home=b; u.auto=true; if(job==='jagd') attachWeapon(u.mesh,'bow'); }
    if(b.owner===0){ updateHUD(); EE.vib(15); EE.sfx('trained',.8); if(job) EE.toast(JOBS[job].name+' ausgebildet – '+(job==='forst'?'pflanzt Bäume':'geht an die Arbeit')); }
    if(job) jobWork(u); else if(qk==='worker') autoJob(u); else if(b.rally) cmdMove(u, b.rally.x, b.rally.z);
  }
  if(G.selB===b) drawPanelSoon();
}

/* ---------- einfache Gegner-KI (Wirtschaft) ---------- */
/* ============================================================
   KI (Computer-Gegner): Wirtschaft verteilen, Lager an Rohstoffen, Häuser rechtzeitig, Land erweitern,
   Armee in Wellen sammeln und angreifen, Stadt verteidigen, zurückziehen wenn die Welle verloren ist.
   Schwierigkeit (Leicht/Mittel/Schwer) bestimmt Tempo, Armeegröße und Sammel-Bonus.
   ============================================================ */
const AI_DIFF = [ {gather:.9, army:.7, wave:1.35, first:600, workers:16, train:1}, {gather:1.15, army:1.2, wave:.9, first:420, workers:24, train:1.2}, {gather:1.35, army:1.6, wave:.75, first:300, workers:30, train:1.4} ];   // V4.23: Mittel/Schwer mehr Soldaten und schnellere Ausbildung (maßvoll)
const aiD = p => AI_DIFF[clamp(p && p.diff!=null ? p.diff : Math.min(2,EE.S.diff|0),0,2)];   // V2.35: jede KI hat ihre eigene Stärke
/* V1.01: Computer-Länder schützen sich – Palisade im Kreis um das Dorf, 4 Tore (Leute kommen rein und raus),
   gebaut sobald Krieg droht oder spätestens nach ca. 10 Minuten; Lücken an Bäumen, Wasser und Gebäuden bleiben offen */
function ringCells(tc, R){ const C=2*Math.PI*R, n=Math.round(C/1.15), sl=C/n, cells=[], gateK=new Set([0,1,2,3].map(q=>Math.round(q*n/4+n/8)%n));
  for(let k=0;k<n;k++){ const a=k/n*Math.PI*2, x=tc.x+Math.cos(a)*R, z=tc.z+Math.sin(a)*R, ang=a+Math.PI/2, ux=Math.cos(ang), uz=Math.sin(ang);
    const ks=new Set(); for(let t=-.45;t<=.45;t+=.15) ks.add(cellIdx(x+ux*sl*t, z+uz*sl*t)); const arr=[...ks];
    if(arr.every(q=>q>=0 && !G.grid[q]) && getH(x,z)>WATER_Y+.15) cells.push({ks:arr, x, z, len:sl*1.08, ang, ok:true, gate:gateK.has(k)}); }
  return {cells, n}; }
function aiHelpers(p, tc, workers){ p.hlpT=(p.hlpT||10)-1.5; if(p.hlpT>0) return; p.hlpT=12;   // V1.0: eigener Zähler (helpT heißt „hilft dir gerade“)
  const mine=k=>G.builds.filter(b=>b.owner===p.id && !b.dead && b.kind===k), free=workers.filter(u=>u.state!=='build');
  // Ochsen: Viehgehege nach Tierzähmung, dann etwa ein Ochse je 6 Bürger (höchstens 6)
  if(hasTech(p.id,'tame')){ const pens=mine('pen');
    if(!pens.length){ aiPlace(p,'pen',tc.x,tc.z,9,17,free,1); }
    else { const pen=pens.find(b=>b.built>=1), ox=G.units.filter(u=>u.owner===p.id && !u.dead && u.kind==='ox').length + (pen?pen.queue.filter(k=>k==='ox').length:0);
      if(pen && ox<Math.min(6,Math.floor(workers.length/6)) && canPay(p,UNIT.ox.cost) && p.pop<p.popCap){ pay(p,UNIT.ox.cost); pen.queue.push('ox'); } } }
  // Heiler: Heiligtum nach Höhlenmalerei, Schamane nach Heilkräutern – vor allem im Krieg
  if(hasTech(p.id,'cave') && G.t>480 && !mine('shrine').length) aiPlace(p,'shrine',tc.x,tc.z,7,14,free,1);
  if(unitOK(p.id,'healer')){ const kh=mine('barracks').find(b=>b.built>=1);   // KI: ein Heiler je Kriegerhütte
    if(kh && G.units.filter(u=>u.owner===p.id && !u.dead && u.kind==='healer').length<Math.min(2,healerCap(p.id)) && !kh.queue.includes('healer') && canPay(p,UNIT.healer.cost)){ pay(p,UNIT.healer.cost); kh.queue.push('healer'); } }
  { const sh=mine('shrine').find(b=>b.built>=1);
    if(sh && !G.units.some(u=>u.owner===p.id && !u.dead && u.kind==='shaman') && !sh.queue.includes('shaman') && canPay(p,UNIT.shaman.cost)){ pay(p,UNIT.shaman.cost); sh.queue.push('shaman'); } }
  // KI-Glaubensfigur: bekehrt Feinde in der Nähe und segnet, wenn die eigenen Krieger kämpfen
  for(const f of G.units){ if(f.owner!==p.id || f.dead || f.kind!=='shaman') continue;
    if(!f.conv && (f.convCD||0)<=G.t && convTarget(f)) startConvert(f);
    if((f.blessCD||0)<=G.t){ let fight=0; for(const u of G.units) if(!u.dead && u.owner===p.id && isSoldier(u) && u.state==='attack' && (u.x-f.x)**2+(u.z-f.z)**2<BLESS_R*BLESS_R) fight++; if(fight>=3) startBless(f); } }
  // Heiler und Glaubensfigur begleiten die Armee: bleiben beim Häuptling oder bei der größten Kriegergruppe
  for(const s of G.units.filter(u=>u.owner===p.id && !u.dead && (u.kind==='shaman'||u.kind==='healer') && u.state==='idle' && !u.conv)){ const lead=G.units.find(u=>u.owner===p.id && !u.dead && u.kind==='chief') || G.units.find(u=>u.owner===p.id && !u.dead && isSoldier(u) && u.state!=='idle');
    if(lead && Math.hypot(lead.x-s.x,lead.z-s.z)>6) cmdMove(s, lead.x-1.5, lead.z-1.5); }
}
function aiWallRing(p, tc0, workers){
  const war = aiAtWar(p.id) || (G.dip[p.id] && G.dip[p.id].state==='enemy');
  if(G.t < (war ? 180 : (p.wallT??(p.wallT=360+G.rand()*300)))) return;
  if(G.t < (p.wallNext||0)) return;
  // jedes eigene Stadtzentrum bekommt seine Palisade – auch neu eroberte Gebiete
  const tcs=G.builds.filter(b=>b.owner===p.id && b.kind==='tc' && b.built>=1 && !b.dead && !b.walled && b===p.tc);   // V1.01: nur das Hauptdorf bekommt eine Mauer (vorher jedes Stadtzentrum → tausende Mauerstücke, wenig FPS)
  const tc=tcs.sort((a,b)=>(a===tc0?-1:0)-(b===tc0?-1:0))[0]; if(!tc) return;
  const own=G.builds.filter(b=>b.owner===p.id && !b.dead && !isWallPart(b) && b.kind!=='torch' && Math.hypot(b.x-tc.x,b.z-tc.z)<36);
  const R0=clamp(Math.max(...own.map(b=>Math.hypot(b.x-tc.x,b.z-tc.z)+b.size*.5))+4, 12, 30);
  let best=null; for(const R of [R0, R0+3, R0+6, R0-2]){ const r=ringCells(tc,R); if(!best || r.cells.length/r.n > best.cells.length/best.n) best=r; }
  if(best.cells.length < best.n*.3){ tc.walled=true; return; }   // zu viel Wasser/Wald – dann lieber Türme
  const cells=best.cells; cells.forEach(c=>c.gate=false); const ng=cells.length>=40?4:cells.length>=16?2:1; for(let q=0;q<ng;q++) cells[Math.floor((q+.5)*cells.length/ng)].gate=true;   // Tore immer auf gebauten Stücken
  const cost=cells.reduce((a,c)=>a+(c.gate?BUILD.gate.cost.wood:BUILD.wall.cost.wood),0);
  if(avail(p.id,'wood')<cost+60){ p.wallNext=G.t+20; return; }   // erst sparen
  p.res.wood-=cost; tc.walled=true; p.wallNext=G.t+90; const id=WALL_ID++, segs=cells.map(c=>addWall(p.id,c,c.ang,id,false));
  const ws=workers.filter(u=>u.state!=='build').sort((a,b)=>Math.hypot(a.x-tc.x,a.z-tc.z)-Math.hypot(b.x-tc.x,b.z-tc.z)).slice(0,4);
  ws.forEach((u,i)=>{ const sg=segs[Math.floor(i*segs.length/Math.max(1,ws.length))]; if(sg) cmdBuild(u,sg); });
  if(G.dip[p.id] && G.dip[p.id].state==='ally' && G.rand()<.5) tripMsg('📜 '+NM(p)+': „Wir bauen eine Mauer um unser Dorf – sicher ist sicher.“');
}
function aiPlace(p, kind, cx, cz, r0, r1, workers, n){
  if(!canPay(p,bcost(p.id,kind))) return null;
  for(let t=0;t<30;t++){ const a=G.rand()*6.28, r=r0+G.rand()*(r1-r0), x=cx+Math.cos(a)*r, z=cz+Math.sin(a)*r;
    if(validPlace(kind,x,z,p.id)){ pay(p,bcost(p.id,kind)); const b=addBuilding(kind,p.id,x,z,false); workers.slice(0,n||2).forEach(w=>cmdBuild(w,b)); return b; } }
  return null;
}
// V1.1: KI kennt die Vorkommen in ihren eigenen Gebieten (sie kennt ihr Land) – auch weiter weg vom Stadtzentrum
function aiIsland(p){ if(p.isl!=null) return p.isl; const tc=p.tc; if(!tc) return false; let n=0; for(let i=0;i<32;i++){ const a=i/32*6.283, rr=i%2?28:16; if(rawLand(tc.x+Math.cos(a)*rr, tc.z+Math.sin(a)*rr)<.5) n++; } return (p.isl = n>=10); }   // V1.1: viel Wasser rund ums Dorf = Inselland
function aiFarDep(p,res,tc){ let best=null, bd=1e9; for(const r of G.res){ if(!r.alive || r.type!==res || r.mine) continue; const rid=regionAt(r.x,r.z); if(G.reg.owner.get(rid)!==p.id) continue;
    const d=Math.hypot(r.x-tc.x,r.z-tc.z); if(d<bd && d<450){ bd=d; best=r; } } return best; }
function updateAI(p,dt){
  aiResearch(p,dt);
  if(p.aiT==null) p.aiT = 1.5*p.id/Math.max(1,G.players.length);   // V4.13: KI-Völker versetzt rechnen lassen – nicht alle im selben Bild
  p.aiT -= dt; if(p.aiT>0) return; if((G.aiBud|0)>=2){ p.aiT=0; return; } G.aiBud=(G.aiBud|0)+1; p.aiT = 1.5;
  const tc = p.tc; if(!tc) return;
  const D=aiD(p), mine = G.units.filter(u=>u.owner===p.id && !u.dead);
  const workers = mine.filter(u=>u.kind==='worker' && !u.inside);
  updateAIWar(p, mine, tc);
  // --- Wirtschaft: Bürger nach Bedarf verteilen (Nahrung/Holz zuerst, Stein und Gold für Kaserne, Turm, Stadtzentrum)
  const count={food:0,wood:0,stone:0,gold:0,metal:0}; for(const w of workers){ const k=w.state==='gather'||w.state==='hunt'||w.state==='drop' ? (w.lastType||'') : ''; if(k in count) count[k]++; }
  const share={food:.4, wood:.35, stone:.13, gold:.12, metal:.05};   // V1.2: etwas Eisen
  if(G.t<240){ share.food=.55; share.wood=.35; share.stone=.05; share.gold=.05; share.metal=0; }   // V1.1: am Anfang zuerst Beeren an den Büschen sammeln
  if(p.res.food>600) share.food=.25; if(p.res.wood>600) share.wood=.22; if(p.res.stone<120) share.stone+=.06; if(p.res.gold<80) share.gold+=.05; if(p.res.stone>350) share.stone=.04; if(p.res.gold>300) share.gold=.04; if(p.res.food<150) share.food+=.12; if(p.res.food<60) share.food+=.15;   // V1.1: hungern verhindern
  const need = k => share[k]*workers.length - count[k];
  const pickType = () => Object.keys(share).sort((a,b)=>need(b)-need(a))[0];
  for(const w of workers){ if(w.state!=='idle') continue; let k=pickType(), r=(k==='food'&&G.t<240?nearestBush(w.x,w.z,45):null)||nearestRes(k,w.x,w.z,45,p.id)||nearestRes(k,w.x,w.z,110,p.id); if(!r){ k='wood'; r=nearestRes('wood',w.x,w.z,80,p.id); } if(r){ cmdGather(w,r); count[k]++; } }
  // alle 20 s einen Bürger vom Überschuss zum größten Mangel umsetzen
  p.rebT=(p.rebT||0)-1.5; if(p.rebT<=0){ p.rebT=20; const ks=Object.keys(share).sort((a,b)=>need(b)-need(a)), lack=ks[0], over=ks[ks.length-1];
    if(need(lack)>1.2 && need(over)<-1.2){ const w=workers.find(u=>u.lastType===over && u.carry.amt<1); const r=w&&nearestRes(lack,w.x,w.z,45,p.id); if(r) cmdGather(w,r); } }
  // Bürger ausbilden bis zur Zielzahl (wächst mit dem Land)
  const regions=[...G.reg.owner.values()].filter(o=>o===p.id).length, wantW=Math.min(D.workers+regions*4, 45);
  for(const b of G.builds){ if(b.owner!==p.id || b.kind!=='tc' || b.built<1 || b.queue.length) continue;
    if(workers.length<wantW && avail(p.id,'food')>=workerCost(p.id).food+80 && p.pop<p.popCap){ /* V1.1: Puffer – nicht die letzte Nahrung für Bürger */ p.res.food-=workerCost(p.id).food; b.queue.push('worker'); } }
  // Hütten rechtzeitig (2 Plätze Puffer)
  const building = G.builds.filter(b=>b.owner===p.id && b.built<1);
  if(p.pop>=p.popCap-2 && building.filter(b=>b.kind==='house').length<1){
    for(const b of G.builds.filter(b=>b.owner===p.id && b.kind==='tc' && b.built>=1)){ if(aiPlace(p,'house',b.x,b.z,6,12,workers.filter(u=>u.state!=='build'),1)) break; } }
  aiWallRing(p, tc, workers);   // V1.01: Palisade rund ums Dorf
  aiHelpers(p, tc, workers);    // V1.01: Viehgehege + Ochsen, Heiligtum + Schamane
  // V1.7: Lager bauen, wenn ein Rohstoff fast das Lager-Limit erreicht
  p.capBT=(p.capBT||20)-1.5;
  if(p.capBT<=0){ p.capBT=30; const cap=storeCap(p.id);
    if(['food','wood','stone','gold','metal'].some(k=>p.res[k]>=cap*.85) && !building.some(b=>b.kind==='store')){
      const tc=G.builds.find(b=>b.owner===p.id && b.kind==='tc' && b.built>=1 && !b.dead); if(tc) aiPlace(p,'store',tc.x,tc.z,8,18,workers.filter(u=>u.state!=='build'),1); } }
  // Lager nah an weit entfernten Rohstoffen (Holz, Stein, Gold)
  p.storeT=(p.storeT||60)-1.5;
  if(p.storeT<=0 && !building.some(b=>b.kind==='store')){ p.storeT=50;
    for(const k of ['wood','stone','gold']){ const w=workers.find(u=>u.lastType===k && u.target && u.target.alive); if(!w) continue;
      const r=w.target, drop=G.builds.filter(b=>b.owner===p.id && b.built>=1 && BUILD[b.kind].drop).reduce((m,b)=>Math.min(m,Math.hypot(b.x-r.x,b.z-r.z)),1e9);
      if(drop>18 && aiPlace(p,'store',r.x,r.z,4,8,[w],1)) break; } }
}
function updateAIWar(p, mine, tc){
  const D=aiD(p), d=G.dip[p.id], atWar = d && d.state==='enemy';
  const barrs = G.builds.filter(b=>b.owner===p.id && b.kind==='barracks');
  const workers = mine.filter(u=>u.kind==='worker' && !u.inside && u.state!=='trade'), free=workers.filter(u=>u.state!=='build');
  // V2.48: Spezialisten-Gebäude – ohne sie kann auch die KI kein Holz, Stein oder Gold abbauen
  { const has=k=>G.builds.some(b=>b.owner===p.id && b.kind===k && !b.dead), site=G.builds.some(b=>b.owner===p.id && b.built<1 && b.kind!=='house' && !b.dead);
    const order=[['hunter',0],['lumber',0],['mason',35],['goldhut',60],['forester',240]];   // V1.1: Stein und Gold so früh wie möglich
    if(!site) for(const [k,t] of order){ if(G.t>=t && !has(k) && isUnlocked(p.id,k)){ const near = k==='lumber'||k==='forester' ? nearestRes('wood',tc.x,tc.z,40,p.id) : k==='mason' ? nearestRes('stone',tc.x,tc.z,45,p.id,1) : k==='goldhut' ? (nearestRes('gold',tc.x,tc.z,50,p.id,1)||aiFarDep(p,'gold',tc)) : null;
      const cx=near?(tc.x+near.x)/2:tc.x, cz=near?(tc.z+near.z)/2:tc.z; if(!aiPlace(p,k,cx,cz,6,14,free,2) && (k==='hunter'||k==='lumber')) aiPlace(p,k,tc.x,tc.z,3,26,free,2); break; } }   // V1.1: auf kleinen Inseln näher ran
    // V1.1: Hunger? Dann weitere Jägerhütte (bis 3) nahe an Wild/Beeren
    if(!site && has('hunter') && has('mason') && has('goldhut') && (p.res.food||0)<150 && G.builds.filter(b=>b.owner===p.id && b.kind==='hunter' && !b.dead).length<3 && isUnlocked(p.id,'hunter')){
      const fr=nearestRes('food',tc.x,tc.z,60,p.id); aiPlace(p,'hunter',fr?(tc.x+fr.x)/2:tc.x,fr?(tc.z+fr.z)/2:tc.z,6,16,free,2); }
    // V2.65: Goldmine / Steinbruch direkt auf ein Vorkommen in der Nähe
    if(!site) for(const [k,need,t,res] of [['quarry','mason',0,'stone'],['goldmine','goldhut',0,'gold'],['ironmine','mason',300,'metal']]){ if(G.t<t || !has(need) || has(k) || !isUnlocked(p.id,k)) continue;
      const dep=nearestRes(res,tc.x,tc.z,90,p.id,1)||aiFarDep(p,res,tc); if(dep && !dep.mine && aiPlace(p,k,dep.x,dep.z,0,1.2,free,2)) break; }
    // V1.05: Fischerhütte am Ufer (wenn die Küste nah ist) und ein Floß – damit auch die KI übers Wasser handeln kann
    const wD=G.dip[p.id]&&G.dip[p.id].wantDock===1;   // V1.0: der Spieler hat darum gebeten – sofort bauen, auch weiter weg
    if((!site || wD) && (G.t>10 || wD) && (wD || isUnlocked(p.id,'fisher')) && !has('fisher')){   /* V1.1: Fischerhütte früh */ if(p.coastPt===undefined || (wD && !p.coastPt)) p.coastPt=coastNear(tc.x,tc.z,wD?150:70); const W=p.coastPt; if(W){ if(wD) p.res.wood=Math.max(p.res.wood||0, 80); aiPlace(p,'fisher',W.x,W.z,0,5,free,2); } }
    { const fh=G.builds.find(b=>b.owner===p.id && b.kind==='fisher' && b.built>=1 && !b.dead && boatDock(b));
      if(fh && !fh.queue.some(isBoatK)){ const has=t=>(G.boats||[]).some(bt=>bt.owner===p.id && bt.type===t);
        const nT=(G.boats||[]).filter(bt=>bt.owner===p.id && bt.type==='trade').length, wantT=G.t<600?2:G.builds.some(b=>b.owner===p.id&&b.kind==='market'&&!b.dead)?4:3;   // V1.01: KI nutzt Fahrzeuge gern – mehrere Handelsflöße (schneller und sicherer)
        const nF=(G.boats||[]).filter(bt=>bt.owner===p.id && bt.type==='fish').length;   // V1.1: Inselländer zuerst Fischerboote (bis 3) für Nahrung
        const k=aiIsland(p) ? (nF<1?'boat':!has('trade')?'tboat':nF<3&&(p.res.food||0)<400?'boat':nT<wantT&&(p.res.wood||0)>120?'tboat':null) : (!has('trade')?'tboat':!has('fish')?'boat':nT<wantT&&(p.res.wood||0)>120?'tboat':null); if(k && canPay(p,BOAT.cost)){ pay(p,BOAT.cost); fh.queue.push(k); } } } }
  // V2.38: Marktplatz für Handel und Geschenke
  if(isUnlocked(p.id,'market') && !G.builds.some(b=>b.owner===p.id && b.kind==='market') && G.t>100 && workers.length>=4 && !G.builds.some(b=>b.owner===p.id && b.built<1 && b.kind!=='house')) aiPlace(p,'market',tc.x,tc.z,10,18,free,2);
  const building = G.builds.some(b=>b.owner===p.id && b.built<1 && b.kind!=='house');
  // Kasernen: erste ab 6 Bürger, zweite im mittleren Spiel, dritte auf Schwer
  const wantB = 1 + (G.t>480?1:0) + ((p.diff|0)>=1 && G.t>900?1:0) + ((p.diff|0)===2 && G.t>1500?1:0);   // V4.10: KI rüstet früher auf
  if(barrs.length<wantB && (workers.length>=4 || G.t>180) && !building) aiPlace(p,'barracks',tc.x,tc.z,10,16,free,3);
  // Armee: gemischt (Axt 40 %, Speer 30 %, Bogen 30 %), Größe wächst mit der Zeit
  const soldiersAll = mine.filter(u=>isSoldier(u) && !u.inside && u.state!=='garrison');
  updateAllyHelp(p, soldiersAll, tc);
  const soldiers = soldiersAll.filter(u=>!u.help);
  const want = Math.round((atWar||aiAtWar(p.id) ? 8 + G.t/60 : 5 + G.t/120) * D.army);   // V4.10: größere Grundarmee
  for(const b of barrs){ if(b.built<1 || b.queue.length>=2 || milRoom(p.id)<=0 || !freeFarmers(p.id).some(u=>u.sex!=='f')) continue;
    if(soldiers.length + b.queue.length < want){ const pool=['spear','spear'].concat(unitOK(p.id,'club')?['club','club']:[], unitOK(p.id,'bow')?['bow','bow']:[], unitOK(p.id,'chief')&&chiefFree(p.id)&&!G.builds.some(o=>o.owner===p.id&&o.queue&&o.queue.includes('chief'))?['chief']:[]), k=pool[(G.rand()*pool.length)|0], c=UNIT[k].cost; if(canPay(p,c)){ pay(p,c); b.queue.push(k); } } }
  // Wachtürme vor der Stadt, mit Kriegern besetzt
  const towers = G.builds.filter(b=>b.owner===p.id && b.kind==='tower');
  if(towers.length < (G.t>240?1:0) + (G.t>600?1:0) && barrs.some(b=>b.built>=1) && !building) aiPlace(p,'tower',tc.x,tc.z,9,15,free,2);
  for(const tw of towers){ if(tw.built>=1 && typeof crew==='function' && crew(tw).length<2){ const s=soldiers.find(u=>u.state==='idle'); if(s && typeof cmdGarrison==='function') cmdGarrison(s,tw); } }
  // Land erweitern: Stadtzentrum im freien Nachbargebiet
  p.expT = (p.expT ?? (240 + G.rand()*180)/D.wave) - 1.5;
  if(p.expT<=0 && workers.length>=10 && canPay(p, bcost(p.id,'tc')) && !G.builds.some(b=>b.owner===p.id && b.kind==='tc' && b.built<1)){
    p.expT = (200 + G.rand()*160)*D.wave;
    const cand=[]; for(const [id,ow] of G.reg.owner) if(ow===p.id) for(const n of regNeighbors(id)) if(regOwner(n.id)<0) cand.push(n);
    for(let t=0;t<40 && cand.length;t++){ const n=cand[(G.rand()*cand.length)|0], a=G.rand()*6.28, r=G.rand()*regS()*.3, x=n.x+Math.cos(a)*r, z=n.z+Math.sin(a)*r;
      if(rawLand(x,z)<.7) continue;
      if(validPlace('tc',x,z,p.id)){ pay(p, bcost(p.id,'tc')); const b=addBuilding('tc',p.id,x,z,false); free.slice(0,4).forEach(w=>cmdBuild(w,b)); break; } }
  }
  // Verteidigung: Feinde nahe irgendeinem eigenen Gebäude → alle Krieger in der Nähe hin; bei Übermacht helfen Bürger mit
  const mineB = G.builds.filter(b=>b.owner===p.id && b.kind!=='road');
  let threat=null, tn=0;
  for(const e of G.units){ if(e.dead || !hostile(p.id,e.owner) || !isSoldier(e)) continue; const b=mineB.find(b=>Math.abs(b.x-e.x)<22 && Math.abs(b.z-e.z)<22); if(b){ tn++; if(!threat) threat=e; } }
  if(threat){ for(const s of soldiers){ if(s.wave) continue; if(s.state!=='attack' || !alive(s.target)) cmdAttack(s, threat); }
    if(tn > soldiers.length*1.5 && tn>=3) for(const w of workers.slice(0,Math.min(workers.length, tn))) if(w.state!=='attack') cmdAttack(w, threat); }
  else for(const w of workers) if(w.state==='attack'){ w.state='idle'; }
  // Angriffswellen (nur im Krieg): erst sammeln, dann gemeinsam losziehen; Rückzug wenn die Welle stark geschrumpft ist
  p.waveT = (p.waveT ?? Math.max(600, D.first) + G.rand()*120) - 1.5;   // V2.66: die ersten 10 Minuten bleibt es ruhig
  if(d && d.state==='ally' && p.id!==0 && !G.online){ allyRequests(p, soldiers, tc, threat); if(!p.joint) return; }
  let aiFoe=null;
  if(!(d && d.state==='ally') && !atWar){ const tcp=tc; aiFoe=G.players.filter(q=>q.id && q.id!==p.id && !q.out && q.tc && aiRel(p.id,q.id)==='enemy').sort((a,b)=>Math.hypot(a.tc.x-tcp.x,a.tc.z-tcp.z)-Math.hypot(b.tc.x-tcp.x,b.tc.z-tcp.z))[0]; if(!aiFoe) return; }   // V4.10: KI führt auch Krieg gegen andere KI
  const vs = p.joint ? p.joint.vs : aiFoe ? aiFoe.id : 0;   // Gegner der Welle: du – oder bei einem gemeinsamen Angriff das andere Volk
  const wave = soldiers.filter(s=>s.wave);
  if(p.wave){
    if(wave.length < Math.max(2, p.wave.n*.3)){ for(const s of wave){ s.wave=false; cmdMove(s, tc.x+(G.rand()-.5)*8, tc.z+(G.rand()-.5)*8); } p.wave=null; p.joint=null; p.waveT=180*D.wave; return; }
    if(p.wave.phase==='gather'){
      const ready = wave.filter(s=>Math.hypot(s.x-p.wave.rx,s.z-p.wave.rz)<7).length;
      if(ready>=wave.length*.8 || G.t-p.wave.t0>40){ p.wave.phase='go'; if(vs===0){ EE.toast(CN(p)+' '+cv(p,'greift','greifen')+' an!'); EE.sfx('error',.8); EE.vib(60); G.alarmT=6; } else EE.toast(CN(p)+' '+cv(p,'zieht','ziehen')+' gegen '+cn(G.players[vs],2)+' los'); }
    }
    if(p.wave.phase==='go') for(const s of wave){ if(s.state==='attack' && alive(s.target)) continue;
      const f=nearestFoe(s, 16); if(f){ cmdAttack(s,f); continue; }
      const tg=G.builds.filter(b=>b.owner===vs && b.kind!=='road' && !b.dead).sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z))[0];
      if(tg) cmdAttack(s,tg); else { s.wave=false; } }
    if(p.joint && !wave.length){ p.joint=null; p.wave=null; }
    return;
  }
  if(p.waveT<=0 && soldiers.length>=Math.max(p.joint?3:4, p.joint?0:want*.8)){
    const tgt = G.builds.filter(b=>b.owner===vs && b.kind!=='road').sort((a,b)=>Math.hypot(a.x-tc.x,a.z-tc.z)-Math.hypot(b.x-tc.x,b.z-tc.z))[0];
    if(!tgt){ p.waveT=60; return; }
    const keep = Math.ceil(soldiers.length*.25), go = soldiers.slice(keep);   // ein Viertel bleibt zur Verteidigung
    const dx=tgt.x-tc.x, dz=tgt.z-tc.z, L=Math.hypot(dx,dz)||1, rx=tc.x+dx/L*14, rz=tc.z+dz/L*14;
    for(const s of go){ s.wave=true; cmdMove(s, rx+(G.rand()-.5)*5, rz+(G.rand()-.5)*5); }
    p.wave={n:go.length, phase:'gather', rx, rz, t0:G.t}; p.waveT = (240 + G.rand()*120)*D.wave;
  }
}

/* ============================================================
   UPDATE & RENDER
   ============================================================ */
/* ---------- V2.54: Floß (Steinzeit) – zusammengebundene Baumstämme, nur zum Fischen (später Ruderboot, Fischerboot …).
   Wird an der Fischerhütte gebaut, fährt übers Wasser zu Fischschwärmen, fischt und bringt den Fang zur Hütte (+25 %). ---------- */
const BOAT = { cost:{wood:40}, time:10, cap:40, speed:2.0, range:70, name:'Floß' };   // V1.1 (neu): etwa 11 % schneller (vorher 1,8)
const isWater = (x,z,dep=.22) => getH(x,z) < WATER_Y-dep;
function boatDock(b){ if(b.dock!==undefined) return b.dock; let best=null, bd=1e9;
  for(let r=4;r<=26;r+=1.5) for(let a=0;a<6.28;a+=.26){ const x=b.x+Math.cos(a)*r, z=b.z+Math.sin(a)*r; if(isWater(x,z,.35) && r<bd){ bd=r; best={x,z}; } } return b.dock=best; }
function waterLine(x0,z0,x1,z1){ const d=Math.hypot(x1-x0,z1-z0), n=Math.max(2,Math.ceil(d/1.5)); for(let i=1;i<n;i++){ const t=i/n; if(!isWater(x0+(x1-x0)*t, z0+(z1-z0)*t, .12)) return false; } return true; }
// V1.1: Fischgrund im offenen Wasser – überall kann gefischt werden (etwas langsamer als am Schwarm)
const fishGround = (x,z) => ({type:'fish', kind:'food', fish:true, virt:true, amt:1e9, max:1e9, alive:true, x, z, gx:x, gz:z});
function openWaterSpot(D){ for(let k=0;k<16;k++){ const a=G.rand()*6.283, d=14+G.rand()*46, x=D.x+Math.cos(a)*d, z=D.z+Math.sin(a)*d; if(isWater(x,z,.6) && waterLine(D.x,D.z,x,z)) return {x,z}; } return null; }
function boatSlot(r, bt){   // V1.2: jedes Floß bekommt einen eigenen Platz am Schwarm – Ringe mit 2,8 m Abstand
  const used=G.boats.filter(o=>o!==bt && !o.dead && o.t===r && o.sp).map(o=>o.sp);
  for(let ring=0;ring<4;ring++){ const rr=ring===0?0:3.4*ring, n=ring===0?1:6*ring;
    for(let k=0;k<n;k++){ const a=k/n*6.283+ring*.5, x=r.x+Math.cos(a)*rr, z=r.z+Math.sin(a)*rr;
      if(!isWater(x,z,.2) || used.some(p=>Math.hypot(p.x-x,p.z-z)<3.2)) continue; return {x,z}; } }
  return boatSpot(r); }
function boatSpot(r){ // Wasserstelle am Schwarm, an der das Boot liegen kann
  if(r.virt) return {x:r.x,z:r.z};
  if(isWater(r.x,r.z,.15)) return {x:r.x,z:r.z};
  for(let rr=1.5;rr<=6;rr+=1.5) for(let a=0;a<6.28;a+=.5){ const x=r.x+Math.cos(a)*rr, z=r.z+Math.sin(a)*rr; if(isWater(x,z,.2)) return {x,z}; } return null; }
function boatTarget(bt){ const D=bt.hut.dock; let best=null, bd=1e9;
  for(const r of FISH){ if(!r.alive || r.amt<=0) continue; const d=Math.hypot(r.x-D.x,r.z-D.z); if(d>BOAT.range || d>=bd) continue;
    if(G.boats.some(o=>o!==bt && o.t===r)) { if(d+25>=bd) continue; }
    const sp=boatSlot(r,bt); if(!sp || !waterLine(D.x,D.z,sp.x,sp.z)) continue; bd=d; best=r; bt.sp=sp; }
  if(!best){ const w=openWaterSpot(D); if(w){ best=fishGround(w.x,w.z); bt.sp=w; } }   // V1.1: kein Schwarm in der Nähe → im offenen Wasser fischen
  return best; }
function makeBoatMesh(owner){ const g=new T.Group();
  const wood=new T.MeshStandardMaterial({color:0x5a3b22, roughness:.9, side:T.DoubleSide}), dark=new T.MeshStandardMaterial({color:0x2e1d0f, roughness:1});
  // ausgehöhlter Stamm: unten rund, oben offen, Enden spitz zulaufend
  const raft = MODELS.floss ? modelMesh('floss', 2.9) : null; let deck=.2;
  // echte Maße: Mensch ≈ 1,7 m (1,12 Einheiten) → Floß ≈ 3 m lang, 1,75 m breit, Stämme ≈ 25 cm dick
  if(raft){ raft.scale.multiply(new T.Vector3(.69,.46,.46)); raft.rotation.y=Math.PI/2; g.add(raft); raft.updateMatrixWorld(true); const rb=new T.Box3().setFromObject(raft); raft.position.y = -rb.min.y - .1; deck = rb.max.y-rb.min.y-.1-.05; }
  const hull=new T.Mesh(new T.SphereGeometry(1,22,10,0,Math.PI*2,Math.PI/2,Math.PI/2), wood); hull.scale.set(.4,.46,1.6); hull.position.y=.32; hull.castShadow=true; g.add(hull);
  const rim=new T.Mesh(new T.TorusGeometry(1,.06,6,28), wood); rim.rotation.x=Math.PI/2; rim.scale.set(.4,1.6,1); rim.position.y=.32; g.add(rim);
  const inner=new T.Mesh(new T.CircleGeometry(1,22), dark); inner.rotation.x=-Math.PI/2; inner.scale.set(.32,1.45,1); inner.position.y=.2; g.add(inner);
  if(raft){ hull.visible=rim.visible=inner.visible=false; }
  const skin=new T.MeshStandardMaterial({color:0x9c6b4a, roughness:.75}), fur=new T.MeshStandardMaterial({color:0xb08a5a, roughness:1}), hairM=new T.MeshStandardMaterial({color:0x22160c, roughness:1});
  const man=new T.Group(); man.position.set(0,.2,-.3); man.scale.setScalar(.85);
  const legs=new T.Mesh(new T.BoxGeometry(.3,.14,.45), fur); legs.position.set(0,.07,.12); man.add(legs);
  const body=new T.Mesh(new T.CylinderGeometry(.13,.17,.5,10), fur); body.position.y=.38; body.rotation.x=.15; man.add(body);
  const head=new T.Mesh(new T.SphereGeometry(.11,12,10), skin); head.position.set(0,.74,.05); man.add(head);
  const hair=new T.Mesh(new T.SphereGeometry(.118,12,8,0,6.28,0,1.5), hairM); hair.position.set(0,.76,.03); man.add(hair);
  const pad=new T.Group(); pad.position.set(0,.5,.22);
  const stick=new T.Mesh(new T.CylinderGeometry(.02,.02,1.15,6), new T.MeshStandardMaterial({color:0x8a6a44, roughness:.85})); stick.rotation.z=1.15; pad.add(stick);
  const blade=new T.Mesh(new T.BoxGeometry(.035,.36,.14), new T.MeshStandardMaterial({color:0x8a6a44, roughness:.85})); blade.position.set(.46,-.23,0); blade.rotation.z=1.15; pad.add(blade);
  for(const sx of [-1,1]){ const arm=new T.Mesh(new T.CylinderGeometry(.04,.035,.42,6), skin); arm.position.set(sx*.14,-.05,-.08); arm.rotation.set(-.9,0,sx*.35); pad.add(arm); }
  man.add(pad);
  const net=new T.Mesh(new T.SphereGeometry(.2,10,6), new T.MeshStandardMaterial({color:0xcbb88a, roughness:1, wireframe:true})); net.position.set(.5,raft?deck+.1:.3,.95); net.scale.y=.5; g.add(net);
  const catchM=new T.Mesh(new T.SphereGeometry(.16,8,6), new T.MeshStandardMaterial({color:0x8fa0a8, roughness:.35, metalness:.2})); catchM.scale.set(1,.35,1.6); catchM.position.set(0,raft?deck+.05:.24,.7); g.add(catchM);
  let rig=null;
  if(MODELS.cavem || MODELS.cavef){ G.nextSex = G.rand()<.6?'m':'f'; const w=makeWorker(COLORS[owner]); if(w && w.rig){ rig=w; man.visible=false; w.position.set(0,.02,-.25); w.userData.kneel=1; g.add(w);
      poseRig(w,'paddle',0); w.updateMatrixWorld(true); const bb=new T.Box3().setFromObject(w); w.position.y += (raft?deck:.16)-bb.min.y;   // Knie auf den Boden des Bootes
      w.position.y += 0; const hh=bb.max.y-bb.min.y; g.add(pad); pad.position.set(0, (raft?deck:.16)+hh*.5, -.05); for(const c of pad.children.slice()) if(c.material===skin) pad.remove(c); } }
  g.add(man); g.userData={pad, net, man, rig, raft, catch:catchM}; return g; }
function spawnBoat(hut, type, crew){ const D=boatDock(hut); if(!D) return null;
  let px=D.x, pz=D.z; { const n=(G.boats||[]).filter(o=>o.hut===hut).length; if(n){ const a=n*2.4, r=2.4*Math.ceil(n/6); if(isWater(D.x+Math.cos(a)*r, D.z+Math.sin(a)*r,.2)){ px=D.x+Math.cos(a)*r; pz=D.z+Math.sin(a)*r; } } }   // nicht übereinander
  const m=makeBoatMesh(hut.owner); m.position.set(px, WATER_Y, pz); G.scene.add(m);
  const bt={owner:hut.owner, hut, x:px, z:pz, mesh:m, st:'idle', load:0, t:null, wait:0, ph:G.rand()*6, boat:true, hp:BOAT_HP, maxHp:BOAT_HP, type:type||'fish', crew:crew||null};   // V1.05: Fischerfloß oder Handelsfloß, ein Bürger paddelt
  if(bt.type==='trade' && m.userData.net) m.userData.net.visible=false;
  (G.boats||(G.boats=[])).push(bt); return bt; }
function removeBoat(bt){ bt.dead=true; G.scene.remove(bt.mesh); const i=G.boats.indexOf(bt); if(i>=0) G.boats.splice(i,1); }
function boatsOf(b){ return (G.boats||[]).filter(o=>o.hut===b).length; }
function boatMove(bt,tx,tz,dt){ const dx=tx-bt.x, dz=tz-bt.z, d=Math.hypot(dx,dz); if(d<.6) return true;
  const st=Math.min(d, BOAT.speed*dt), nx=bt.x+dx/d*st, nz=bt.z+dz/d*st; bt.x=nx; bt.z=nz;
  const want=Math.atan2(dx,dz), m=bt.mesh; let df=want-m.rotation.y; df=Math.atan2(Math.sin(df),Math.cos(df)); m.rotation.y+=df*Math.min(1,dt*3); bt.row=true; return false; }

/* ---------- V2.55: Floß als kleiner Transport übers Wasser (Steinzeit: höchstens 30). Feindliche Wachtürme an der Küste schießen auf Boote. ---------- */
const RAFT_CAP = 40, BOAT_HP = 60;
// Wasserweg (Breitensuche auf 4-m-Raster); null = kein Weg
// V1.05: Meerengen, die auf der Karte zu schmal sind – dort kommen Flöße trotzdem durch (lon,lat)
const STRAITS=[[[-6.6,35.95],[-5.6,35.97],[-4.6,36.1]], [[26.1,40.0],[26.4,40.2],[26.7,40.4],[27.1,40.6]], [[28.9,40.95],[29.05,41.1],[29.15,41.3]], [[36.45,45.15],[36.6,45.35],[36.7,45.5]],
  [[12.65,55.5],[12.6,55.9],[12.4,56.2]], [[10.9,55.2],[11.0,55.5],[11.0,55.8]], [[43.2,12.8],[43.4,12.6],[43.6,12.4]], [[15.55,38.05],[15.63,38.2],[15.68,38.35]], [[103.4,1.15],[103.9,1.25],[104.4,1.3]], [[56.1,26.7],[56.4,26.4],[56.7,26.1]]];
function waterPath(x0,z0,x1,z1){ return waterPath0(x0,z0,x1,z1,4,90) || (Math.hypot(x1-x0,z1-z0)>150 ? waterPath0(x0,z0,x1,z1,6,380) : null); }   // V1.05: weite Strecken dürfen um Kontinente herum
function waterPath0(x0,z0,x1,z1,cs,M){ const minx=Math.min(x0,x1)-M, minz=Math.min(z0,z1)-M, w=Math.ceil((Math.abs(x1-x0)+2*M)/cs), h=Math.ceil((Math.abs(z1-z0)+2*M)/cs);
  if(w*h>400000) return null;
  const wet=new Uint8Array(w*h), WY=WATER_Y-.05; for(let j=0;j<h;j++) for(let i=0;i<w;i++){ const cx=minx+(i+.5)*cs, cz=minz+(j+.5)*cs;   // V1.05: schmale Meerengen – eine Zelle zählt als Wasser, wenn einer von 4 Punkten Wasser ist
    wet[j*w+i]=(getH(cx-1,cz-1)<WY||getH(cx+1,cz-1)<WY||getH(cx-1,cz+1)<WY||getH(cx+1,cz+1)<WY)?1:0; }
  for(const S of STRAITS){ for(let k=0;k+1<S.length;k++){ const ax=fromLon(S[k][0]), az=fromLat(S[k][1]), bx=fromLon(S[k+1][0]), bz=fromLat(S[k+1][1]), n=Math.max(2,Math.ceil(Math.hypot(bx-ax,bz-az)/(cs/2)));
    for(let t=0;t<=n;t++){ const x=ax+(bx-ax)*t/n, z=az+(bz-az)*t/n, i0=((x-minx)/cs)|0, j0=((z-minz)/cs)|0; for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){ const a=i0+di, b=j0+dj; if(a>=0&&b>=0&&a<w&&b<h) wet[b*w+a]=1; } } } }
  const near=(x,z)=>{ const out=[], i0=((x-minx)/cs)|0, j0=((z-minz)/cs)|0, R=8; for(let dj=-R;dj<=R;dj++) for(let di=-R;di<=R;di++){ const a=i0+di,b=j0+dj; if(a<0||b<0||a>=w||b>=h||!wet[b*w+a]||di*di+dj*dj>R*R) continue; out.push(b*w+a); } return out; };
  const nearest=(x,z)=>{ const L=near(x,z); if(!L.length) return L; const d=k=>Math.hypot(minx+(k%w+.5)*cs-x, minz+(((k/w)|0)+.5)*cs-z); L.sort((a,b)=>d(a)-d(b)); const d0=d(L[0]); return L.filter(k=>d(k)<=d0+cs*.75); };   // V1.05: nur das nächste Wasserfeld – kein Umweg
  const S0=nearest(x0,z0), S1=new Set(nearest(x1,z1)); if(!S0.length||!S1.size) return null;
  const par=new Int32Array(w*h).fill(-1); const q=[]; for(const k of S0){ par[k]=k; q.push(k); } let qi=0, s1=-1;
  while(qi<q.length){ const k=q[qi++]; if(S1.has(k)){ s1=k; break; } const i=k%w, j=(k/w)|0;
    for(let dj=-1;dj<=1;dj++) for(let di=-1;di<=1;di++){ if(!di&&!dj) continue; const a=i+di,b=j+dj; if(a<0||b<0||a>=w||b>=h) continue; const k2=b*w+a; if(!wet[k2]||par[k2]>=0) continue; if(di&&dj&&(!wet[j*w+a]||!wet[b*w+i])) continue; par[k2]=k; q.push(k2); } }
  if(s1<0) return null;
  const pts=[]; for(let k=s1;;k=par[k]){ pts.push({x:minx+(k%w+.5)*cs, z:minz+(((k/w)|0)+.5)*cs}); if(par[k]===k) break; }
  pts.reverse(); pts.unshift({x:x0,z:z0}); pts.push({x:x1,z:z1});
  // V1.05: Weg glätten – vom aktuellen Punkt so weit wie möglich geradeaus (kürzester Weg statt Zickzack)
  const out=[]; let i=0;
  const L=pts.length-1, ok=(a,b)=>waterLine(pts[a].x,pts[a].z,pts[b].x,pts[b].z);
  while(i<L){ let lo=i+1, st=1; while(lo+st<=L && st<=128 && ok(i,lo+st)){ lo+=st; st*=2; }   // schnell weit voraus schauen, dann genau eingrenzen
    let hi=Math.min(L, lo+st); while(hi-lo>1){ const m=(lo+hi)>>1; if(ok(i,m)) lo=m; else hi=m; }
    out.push(pts[lo]); i=lo; }
  return out; }
// freies Floß, das von seinem Platz zum eigenen Markt und von dort zum anderen Markt fahren kann
function landCargo(o, M, bt, r, a, note){ const x=M?M.x+(bt.x-M.x)*.35:bt.x, z=M?M.z+(bt.z-M.z)*.35:bt.z; let px=x, pz=z; if(getH(px,pz)<WATER_Y+.1 && M){ px=M.x+(bt.x-M.x)*.18; pz=M.z+(bt.z-M.z)*.18; } dropPile(o, px, pz, r, a, note); }
// V1.05: Seehandel läuft von Fischerhütte zu Fischerhütte (ab der Antike auch Hafen). Die Ware wird dort abgeladen,
// freie Bürger tragen sie ins Lager – erst dann ist sie gebucht.
function coastNear(x0,z0,R){ for(let r=6;r<=R;r+=3) for(let a=0;a<6.28;a+=.25){ const x=x0+Math.cos(a)*r, z=z0+Math.sin(a)*r; if(isWater(x,z,.35)) return {x,z}; } return null; }
function aiFishersNow(){ for(const p of G.players){ if(!p || p.id===0 || p.out || !p.tc || (G.dip[p.id] && G.dip[p.id].state==='enemy')) continue;
    let fh=G.builds.find(b=>b.owner===p.id && b.kind==='fisher' && !b.dead && b.built>=1 && boatDock(b));
    if(!fh){ const W=coastNear(p.tc.x,p.tc.z,90); if(!W) continue;
      for(let t=0;t<200 && !fh;t++){ const a=G.rand()*6.28, r=G.rand()*6, x=W.x+Math.cos(a)*r, z=W.z+Math.sin(a)*r; if(!validPlace('fisher',x,z,p.id) || !boatDock({x,z})) continue;
        const b=addBuilding('fisher',p.id,x,z,true); if(b.built<1) finishBuilding(b); fh=b; } }
    if(fh){ const has=t=>(G.boats||[]).some(bt=>bt.owner===p.id && (bt.type||'fish')===t); if(!has('trade')) spawnBoat(fh,'trade'); if(!has('fish')) spawnBoat(fh,'fish'); } } }
// V1.0: alte Fischerhütten an Land einmalig an die nächste Küste versetzen – halb ins Wasser, Flöße ziehen mit
function wetFrac(x,z){ const sz=BUILD.fisher.size, x0=Math.round(x-sz/2), z0=Math.round(z-sz/2); let w=0,n=0; for(let j=0;j<sz;j++) for(let i=0;i<sz;i++){ n++; if(getH(x0+i+.5,z0+j+.5)<WATER_Y+.15) w++; } return w/n; }
function relocFishers(){ let moved=0;
  for(const b of G.builds.filter(o=>o.kind==='fisher' && !o.dead && o.built>=1)){ const f=wetFrac(b.x,b.z); if(f>=.3 && f<=.7) continue;
    b.dead=true; let spot=null;   // während der Suche zählt die alte Hütte nicht
    for(let r=0;r<=60 && !spot;r+=1) for(let a=0;a<6.28 && !spot;a+=(r?Math.max(.08,1.2/r):7)){ const x=b.x+Math.cos(a)*r, z=b.z+Math.sin(a)*r; if(validPlace('fisher',x,z,b.owner) && boatDock({x,z})) spot={x,z}; }
    b.dead=false; if(!spot) continue;
    const nb=addBuilding('fisher',b.owner,spot.x,spot.z,true); if(nb.built<1) finishBuilding(nb);
    nb.hp=b.hp; nb.bonus=b.bonus; nb.recv=b.recv; nb.boatFood=b.boatFood; if(b.queue) nb.queue=b.queue.slice(); nb.qT=b.qT; if(b.pend) nb.pend={...b.pend};
    const D=boatDock(nb); for(const bt of (G.boats||[])) if(bt.hut===b){ bt.hut=nb; if(D && !bt.tr){ bt.x=D.x; bt.z=D.z; bt.mesh.position.set(D.x,WATER_Y,D.z); bt.st='idle'; bt.path=null; } }
    b.quietRemove=true; destroyBuilding(b); moved++; }
  if(moved) setTimeout(()=>EE.toast('🛶 '+moved+' Fischerhütte'+(moved>1?'n wurden':' wurde')+' an die Küste versetzt – halb ins Wasser'),1500); }
function dockOf(o, near){ let best=null, bd=1e9;
  for(const b of G.builds){ if(b.owner!==o || b.dead || !(b.built>=1) || (b.kind!=='fisher' && b.kind!=='harbor')) continue;
    if(!boatDock(b)) continue; const d=near?Math.hypot(b.x-near.x,b.z-near.z):0; if(d<bd){ bd=d; best=b; } }
  return best; }
function seaErr(o, to){ const P=G.players[o], Q=G.players[to];
  if(!dockOf(o)) return o===0 ? 'Du brauchst eine Fischerhütte am Wasser – dort legt das Floß an' : NM(P)+' '+cv(P,'hat','haben')+' keine Fischerhütte am Wasser';
  if(!dockOf(to)) return (to===0 ? 'Du hast' : NM(Q)+' '+cv(Q,'hat','haben'))+' keine Fischerhütte am Wasser – übers Wasser kann nicht geliefert werden';
  return null; }
// V1.01: Die KI fährt übers Wasser, wann immer es geht (Floß frei, beide Fischerhütten, Wasserweg nicht viel länger) – nur ganz nahe Ziele zu Fuß
function aiWantsRaft(from, to, R){ if(seaErr(from,to)) return false;
  if(!(G.boats||[]).some(b=>b.owner===from && b.type==='trade' && b.st!=='tr' && !b.tr)) return false;
  const land=Math.hypot(R.A.x-R.B.x, R.A.z-R.B.z); if(land<70 && !routeDanger(from,R.A,R.B)) return false;
  const F=raftFor(from, R.A, R.B); if(!F || F.err || !F.p2) return false;
  let w=0; for(let i=1;i<F.p2.length;i++) w+=Math.hypot(F.p2[i].x-F.p2[i-1].x, F.p2[i].z-F.p2[i-1].z);
  return w < land*5 || routeDanger(from,R.A,R.B)>0; }   // auch wenn das Floß oft hin und her fahren muss
function raftFor(o, A, B, need){
  const to=B.owner, e=seaErr(o, to); if(e) return {err:e};
  const HA=dockOf(o, B), HB=dockOf(to, HA), DA=boatDock(HA), DB=boatDock(HB);
  const bs=(G.boats||[]).filter(b=>b.owner===o && b.type==='trade' && b.st!=='tr' && !b.tr).sort((a,b)=>Math.hypot(a.x-DA.x,a.z-DA.z)-Math.hypot(b.x-DA.x,b.z-DA.z));
  if(!(G.boats||[]).some(b=>b.owner===o && b.type==='trade')) return {err: o===0 ? 'Du hast kein Handelsfloß – baue eins in der Fischerhütte' : NM(G.players[o])+' '+cv(G.players[o],'hat','haben')+' kein Handelsfloß'};
  if(!bs.length) return {err:'Alle Handelsflöße sind gerade unterwegs'};
  const key=DA.x+','+DA.z+'>'+DB.x+','+DB.z; G.wpC=G.wpC||{}; let p2=G.wpC[key]; if(p2===undefined) p2=G.wpC[key]=waterPath(DA.x,DA.z,DB.x,DB.z);
  if(!p2) return {err:'Kein Wasserweg zwischen den beiden Fischerhütten'};
  if(need>1){ const list=[]; for(const bt of bs){ if(list.length>=need) break; const p1=waterPath(bt.x,bt.z,DA.x,DA.z); if(p1) list.push({bt,p1}); }   // V1.05: alle freien Flöße fahren gleichzeitig
    if(list.length) return {bt:list[0].bt, p1:list[0].p1, list, p2, DA, DB, A:HA, B:HB}; }
  else for(const bt of bs.slice(0,3)){ const p1=waterPath(bt.x,bt.z,DA.x,DA.z); if(p1) return {bt, p1, p2, DA, DB, A:HA, B:HB}; }
  return {err:'Kein Floß kommt zu deiner Fischerhütte'}; }
function raftGoods(o, R){ const {from, to, give, back, kind}=o, P=G.players[from];
  // V1.01: jede Lieferung übers Wasser fährt das Floß in mehreren Fahrten (40 je Fahrt)
  const F=raftFor(from, R.A, R.B, Math.ceil(give.a/RAFT_CAP)); if(F.err) return F;
  if(P.res[give.r] < give.a) return {err:'Nicht genug '+RES_DE[give.r]};
  P.res[give.r]-=give.a; if(back) G.players[to].res[back.r]-=back.a;
  const L=F.list||[{bt:F.bt,p1:F.p1}], n=L.length; let restG=give.a, restB=back?back.a:0, T0=null;
  L.forEach((e,i)=>{ const bt=e.bt, last=i===n-1, gA=last?restG:Math.ceil(give.a/n), bA=last?restB:Math.round((back?back.a:0)*gA/give.a); restG-=gA; restB-=bA;   // Ware gleichmäßig auf die Flöße verteilen
    if(bt.load>0){ P.res.food+=bt.load; bt.load=0; } bt.hold=false;
    const tr={from, to, give:{r:give.r,a:gA}, back:back?{r:back.r,a:bA}:null, kind, ph:'toA', F:Object.assign({},F,{p1:e.p1}), msg:o.msg||null, restG:gA, restB:bA, trips:Math.ceil(gA/RAFT_CAP), trip:0, lead:i===0, fleet:n, total:give, totalB:back, tfee:i===0&&back?(o.tfee||0):0};
    bt.st='tr'; bt.t=null; bt.tr=tr; bt.path=e.p1; bt.pi=0; if(!T0) T0=tr; });
  if(from===0||to===0) updateHUD(); return {n, raft:true, T:T0}; }
// nächste Fuhre: höchstens RAFT_CAP, die Gegenware anteilig (letzte Fahrt bekommt den Rest)
function raftLoad(L){ if(L.restG==null){ L.restG=L.give.a; L.restB=L.back?L.back.a:0; L.trips=1; L.trip=0; }
  const g=Math.min(RAFT_CAP, L.restG), last=g>=L.restG, b=last ? L.restB : Math.round(L.restB*g/L.restG);
  L.cg=g; L.cb=b; L.restG-=g; L.restB-=b; L.trip++; }
function boatHit(bt, dmg, src){ if(bt.dead) return; bt.hp-=dmg; if(bt.owner===0) G.fightT=G.t;
  if(bt.owner===0 && !bt.warned){ bt.warned=1; EE.toast('⚠️ Dein Floß wird beschossen!'); }
  if(bt.hp<=0){ bt.dead=true; const L=bt.tr; if(bt.owner===0 && bt.crew) setTimeout(()=>EE.toast('💀 '+(bt.crew.nm||'Der Paddler')+' ist mit dem Floß untergegangen'),1200);
    if(L && L.restG>0){ G.players[L.from].res[L.give.r]+=L.restG; if(L.restB>0 && L.back) G.players[L.to].res[L.back.r]+=L.restB; L.restG=L.restB=0; }   // V1.05: noch nicht verladene Ware bleibt zuhause
    if(L && (L.ph==='toA'||L.ph==='out') && L.back && L.cb>0){ G.players[L.to].res[L.back.r]+=L.cb; if(L.to===0||L.from===0) setTimeout(()=>EE.toast('💰 Bezahlt wird nur, was ankommt – '+L.cb+' '+RES_DE[L.back.r]+' gehen an '+(L.to===0?'dich':NM(G.players[L.to]))+' zurück'),2600); L.cb=0; }   // V1.0: versenkte Ladung wird nicht bezahlt
    if(bt.owner===0) EE.toast(L && L.ph!=='home' ? '💥 Floß versenkt – '+(L.ph==='back'&&L.back?(L.cb||0)+' '+RES_DE[L.back.r]:(L.cg||0)+' '+RES_DE[L.give.r])+' verloren' : '💥 Dein Floß wurde versenkt');
    else if(L && L.to===0 && L.ph!=='back' && L.ph!=='home') EE.toast('💥 Das Floß mit deiner Lieferung wurde versenkt');
    sfxAt('hit',bt.x,bt.z); removeBoat(bt); } }
function boatPath(bt,dt){ const P=bt.path; if(!P||bt.pi>=P.length) return true; const t=P[bt.pi]; if(boatMove(bt,t.x,t.z,dt)) bt.pi++; return bt.pi>=P.length; }
function raftTrip(bt,dt){ const L=bt.tr, F=L.F, P=G.players[L.from], Q=G.players[L.to], R=RES_DE[L.give.r];
  if(!boatPath(bt,dt)) return;
  if(L.ph==='toA'){ L.ph='out'; bt.path=F.p2; bt.pi=0; bt.load=0; raftLoad(L); bt.cargo=L.cg; return; }
  if(L.ph==='out'){ landCargo(L.to, F.B||null, bt, L.give.r, L.cg, 'von '+cnD(P)); bt.cargo=0;
    if(L.tfee && !L.tfeePaid){ L.tfeePaid=1; const f=Math.min(L.tfee, Math.floor(Q.res.gold||0)); Q.res.gold-=f; P.res.gold+=f; if(f>0 && (L.to===0||L.from===0)) tripMsg('💰 Transport per Floß: '+f+' Gold '+(L.to===0?'an '+NM(P)+' bezahlt':'von '+NM(Q)+' erhalten')); }   // V1.0: Transportgebühr, wenn die erste Ladung ankommt
    if(L.restG>0){ bt.path=F.p2.slice().reverse(); bt.pi=0; if(L.cb>0){ L.ph='back'; bt.cargo=L.cb; } else L.ph='reload';
      if(L.to===0 && L.trip===1 && L.lead!==false) tripMsg('🛶 Erste Fuhre von '+cnD(P)+' ist da – noch '+(L.trips-1)+' Fahrt'+(L.trips>2?'en':'')); return; }
    const TA=(L.total||L.give).a, LD=L.lead!==false;
    if(L.kind==='trade' && L.from===0){ if(LD) EE.toast('🛶 Dein'+(L.fleet>1?'e Flöße sind':' Floß ist')+' bei '+cnD(Q)+' angekommen – '+(L.fleet>1?'sie kommen':'es kommt')+' mit '+RES_DE[L.back.r]+' zurück'); }
    else if(L.from===0){ const d=G.dip[L.to]; if(d) d.mood=Math.min(100, d.mood+Math.round(L.give.a*RES_VAL[L.give.r]/6)); if(LD){ tripMsg(NM(Q)+': „Vielen Dank für '+TA+' '+R+'!“'); EE.sfx('fanfare',.45); } }
    else if(L.to===0 && LD){ tripMsg('🛶 '+(L.fleet>1?L.fleet+' Flöße':'Ein Floß')+' von '+cnD(P)+' '+(L.fleet>1?'haben':'hat')+' '+TA+' '+R+' an deine Fischerhütte gebracht – Bürger tragen es ins Lager'+(L.msg?' – '+L.msg:'')); EE.sfx('confirm'); }
    if(L.to===0||L.from===0) updateHUD();
    bt.path=F.p2.slice().reverse(); bt.pi=0; if(L.back && L.cb>0){ L.ph='back'; bt.cargo=L.cb; } else L.ph='home'; return; }
  if(L.ph==='reload' || (L.ph==='back' && L.restG>0)){ if(L.ph==='back'){ landCargo(L.from, F.A||null, bt, L.back.r, L.cb, 'aus dem Handel'); }
    raftLoad(L); bt.cargo=L.cg; L.ph='out'; bt.path=F.p2; bt.pi=0; return; }
  if(L.ph==='back'){ landCargo(L.from, F.A||null, bt, L.back.r, L.cb, 'aus dem Handel'); bt.cargo=0; if(L.from===0 && L.lead!==false){ tripMsg('🛶 Dein'+(L.fleet>1?'e Flöße sind':' Floß ist')+' zurück – Bürger tragen '+(L.totalB||L.back).a+' '+RES_DE[L.back.r]+' ins Lager'); EE.sfx('confirm'); } L.ph='home'; }
  if(L.ph==='home'){ const D=bt.hut.dock; const p=waterPath(bt.x,bt.z,D.x,D.z); bt.tr=null; bt.st= p ? 'ret' : 'idle'; bt.path=p; bt.pi=0; } }
// feindliche Wachtürme schießen auf Boote in Reichweite
function boatDefense(bt,dt){ bt.shT=(bt.shT||G.rand())-dt; if(bt.shT>0) return; bt.shT=1.8;
  for(const b of G.builds){ if(b.dead||b.built<1||!(b.kind==='tower'||b.wallT)||!hostile(bt.owner,b.owner)) continue;
    if(Math.hypot(b.x-bt.x,b.z-bt.z)<20){ shootArrow(b, bt, 7, getH(b.x,b.z)+5); sfxAt('bow',b.x,b.z,.6); break; } } }

/* ---------- V2.56: Ware vom Floß kommt am Markt (am Wasser) an; Bürger des Empfängers tragen sie automatisch ins Lager (sonst ins Hauptgebäude) ---------- */
function makePileMesh(r){ const g=new T.Group(), C={wood:0x7a5230, stone:0x8d8d88, gold:0xd8b24a, food:0xa8743a}[r]||0x9a7a50;
  const m=new T.MeshStandardMaterial({color:C, roughness:r==='gold'?.4:.9, metalness:r==='gold'?.5:0});
  for(let i=0;i<5;i++){ const k=r==='wood' ? new T.Mesh(new T.CylinderGeometry(.09,.09,.9,7), m) : new T.Mesh(new T.SphereGeometry(r==='food'?.2:.15,8,6), m);
    if(r==='wood'){ k.rotation.z=Math.PI/2; k.position.set(0, .1+(i>2?.17:0), (i%3-1)*.19); } else { k.position.set((i%3-1)*.24, .14+(i>2?.2:0), (i>2?.1:0)); if(r==='food') k.scale.y=.75; }
    k.castShadow=true; g.add(k); }
  return g; }
function dropPile(o, x, z, r, a, note){ const m=makePileMesh(r); m.position.set(x,getH(x,z),z); G.scene.add(m);
  const P={owner:o, x, z, r, a, res:0, mesh:m, note, t:G.t, done:0}; (G.piles||(G.piles=[])).push(P); return P; }
/* V1.7: Lager-Limit – Stadtzentrum und jedes Lager fassen pro Rohstoff eine bestimmte Menge (steigt mit der Epoche) */
const STORE_PER=[1000,1400,2000,2600,3200,4000,5000,6000,7000,8000];   // V2.2: verdoppelt – 500 war zu knapp
function storeCap(o){ const p=G.players[o]; if(!p) return 1e9; const tk=Math.floor(G.t*2); if(p.capAt===tk && p.capV) return p.capV;
  // V1.01: Stadtzentrum fasst 1000, jedes Lager 3000 je Rohstoff (spätere Epochen entsprechend mehr)
  /* V1.6: feste Werte für alle Epochen – Stadtzentrum 1000, Lager 10.000, Hütten/Werkstätten 250 je Rohstoff */
  const CAP={tc:1000,bigtc:1000,store:10000,lumber:250,hunter:250,fisher:250,mason:250,goldhut:250}; let c=0;
  for(const b of G.builds) if(b.owner===o && !b.dead && b.built>=1 && CAP[b.kind]) c+=CAP[b.kind];
  p.capAt=tk; p.capV=Math.max(1000,c); return p.capV; }
let fullToastT=0;
function putRes(o,type,amt){ const p=G.players[o]; if(!p||!(type in p.res)) return 0; const room=Math.max(0,storeCap(o)-p.res[type]), put=Math.min(room,amt); p.res[type]+=put; if(type==='food') p.inAcc=(p.inAcc||0)+put;
  if(o===0 && amt-put>.5 && G.t-fullToastT>25){ fullToastT=G.t; EE.toast('📦 Lager voll – '+RES_DE[type]+' passt nicht mehr hinein. Baue ein Lager!'); }
  return amt-put; }
const storeOf = (o,x,z,r) => { let best=null, bd=1e9; for(const b of G.builds){ if(b.owner!==o||b.built<1||b.dead) continue; if(b.kind!=='store'&&b.kind!=='tc'&&b.kind!=='bigtc') continue; const d=Math.hypot(b.x-x,b.z-z)+(b.kind==='store'?0:40); if(d<bd){ bd=d; best=b; } } return best; };
function updatePiles(){ if(!G.piles || !G.piles.length) return;
  for(let i=G.piles.length-1;i>=0;i--){ const P=G.piles[i];
    if(P.a<=0 && !G.units.some(u=>u.fetch===P && !u.dead)){ G.scene.remove(P.mesh); G.piles.splice(i,1);
      if(P.owner===0 && P.done>0){ EE.toast('📦 '+Math.round(P.done)+' '+RES_DE[P.r]+(P.note?' '+P.note:'')+' sind jetzt im Lager'); updateHUD(); } continue; }
    for(const u of G.units) if(u.fetch===P && (u.dead || u.state!=='fetch')) u.fetch=null;
    P.res=G.units.reduce((t,u)=>t+(u.fetch===P?(u.fetchA||25):0),0); let need=P.a-P.res; if(need<=0) continue;
    const fs=freeFarmers(P.owner, P).filter(u=>u.state==='idle'||Math.hypot(u.x-P.x,u.z-P.z)<90);
    for(const u of fs){ if(need<=0) break; const amt=Math.min(25,need); need-=amt; P.res+=amt;
      if(u.carry && u.carry.amt>0){ putRes(u.owner,u.carry.type,u.carry.amt); u.carry.amt=0; }
      u.fetch=P; u.fetchA=amt; u.state='fetch'; u.target=null; u.site=null; moveTo(u,P.x,P.z); } } }

/* ---------- V2.56: Einstieg wie ein Tutorial – zuerst Holzfäller und Steinmetz, dann wird alles frei ---------- */
// V2.66: Tutorial – der Stammesälteste führt Schritt für Schritt. Das Baumenü wächst mit (wie bei Anno), jeder Schritt gibt eine kleine Belohnung.
const tutHas = k => G.builds.some(b=>b.owner===0&&b.kind===k&&!b.dead);
const tutDone = k => G.builds.some(b=>b.owner===0&&b.kind===k&&!b.dead&&b.built>=1);
const BH='<img class="icl" src="ui/ic_bauer.png" alt=""> Bürger → <img class="icl" src="ui/ic_bauen.png" alt=""> Bauen';   // V2.95: Bürger-Symbol oben links → Bauen
// V3.69: erst das Wichtigste – Holz und Nahrung –, danach Hütten
const TUT = [
  {say:'Willkommen, Häuptling! Ohne Holz geht nichts.', t:'Baue eine Holzfällerhütte', h:BH+' → Wirtschaft → Holzfäller', ok:()=>tutHas('lumber'), hi:'lumber', gift:{wood:30}},
  {say:'Gut! Jetzt brauchen wir Leute, die Bäume fällen.', t:'Bilde 3 Holzfäller aus', h:'Holzfällerhütte antippen → +1 / +5', ok:()=>jobsN('holz')>=3, wait:()=>tutDone('lumber'), gift:{food:40}},
  {say:'Hungrige Leute arbeiten schlecht.', t:'Baue eine Jägerhütte', h:BH+' → Wirtschaft → Jägerhütte', ok:()=>tutHas('hunter'), hi:'hunter', gift:{wood:30}},
  {say:'Jäger bringen Fleisch und Beeren.', t:'Bilde 2 Jäger aus', h:'Jägerhütte antippen → +1', ok:()=>jobsN('jagd')>=2, wait:()=>tutDone('hunter'), gift:{food:60}},
  {say:'Mehr Hütten bedeuten mehr Kinder – und mehr Hände.', t:'Baue eine weitere Hütte', h:BH+' → Wohnen → Hütte', ok:()=>G.builds.filter(b=>b.owner===0&&b.kind==='house'&&!b.dead).length>(G.tutH0|0), hi:'house', gift:{wood:25}},
  {say:'Für starke Hütten brauchen wir Stein.', t:'Baue einen Steinmetz', h:BH+' → Wirtschaft → Steinmetz', ok:()=>tutHas('mason'), hi:'mason', gift:{wood:30}},
  {say:'Stein gibt es nur aus einem Steinbruch.', t:'Baue einen Steinbruch auf einen Felsen', h:BH+' → Wirtschaft → Steinbruch', ok:()=>tutHas('quarry'), hi:'quarry', gift:{wood:60}},
  {say:'Die Steinhauer arbeiten im Steinbruch.', t:'Bilde 2 Steinhauer aus', h:'Steinmetz antippen → +1', ok:()=>jobsN('stein')>=2, wait:()=>tutDone('mason'), gift:{stone:30}},
  {say:'Wissen macht uns stark. Baue mir eine Forschungshütte!', t:'Baue die Forschungshütte', h:BH+' → Wirtschaft → Forschungshütte', ok:()=>tutHas('elder'), hi:'elder', gift:{wood:40}},
  {say:'Hier forschen wir – zum Beispiel die Steinaxt.', t:'Starte eine Forschung', h:'Forschungshütte antippen → eine Karte antippen', ok:()=>techCount(0)>0 || G.builds.some(b=>b.owner===0&&b.rk), wait:()=>tutDone('elder'), gift:{food:50}},
  {say:'Andere Stämme werden kommen. Schütze uns!', t:'Baue eine Kriegerhütte', h:BH+' → Militär → Kriegerhütte', ok:()=>tutHas('barracks'), hi:'barracks', gift:{wood:40}},
  {say:'Krieger geben dem Volk Sicherheit.', t:'Bilde 3 Krieger aus', h:'Kriegerhütte antippen → Krieger', ok:()=>soldiersOf(0)>=3, wait:()=>tutDone('barracks'), gift:{food:60}},
  {say:'Ein guter Häuptling hört auf sein Volk.', t:'Schau, wie zufrieden dein Volk ist', h:'Oben auf die Bevölkerung tippen', ok:()=>!!G.volkSeen, gift:{gold:20}},
];
const TUT_BASE = ['lumber','house','road','store','torch'];
const tutOpen = k => { if(TUT_BASE.includes(k)) return true; for(let i=0;i<=Math.min(G.tut|0,TUT.length-1);i++) if(TUT[i].hi===k) return true; return (k==='wall'||k==='gate') && (G.tut|0)>=9; };
const jobsN = j => G.units.filter(u=>u.owner===0&&!u.dead&&(u.job===j||(u.train&&u.train.job===j))).length;
const TUT_FREE = TUT_BASE;
const tutLocked = k => G.tut!=null && (G.tut|0)<TUT.length && !tutOpen(k);
const tutLockTxt = k => 'kommt bald';
const tutHi = k => (G.tut|0)<TUT.length && TUT[G.tut|0] && TUT[G.tut|0].hi===k;
function tutBuildHi(){ const S=G.tut!=null && (G.tut|0)<TUT.length && TUT[G.tut|0], want=!!(S && S.hi && !tutHas(S.hi) && !G.buildMenu && !G.place), hasW=G.sel.some(u=>u.owner===0&&u.kind==='worker'&&!u.job);
  const kb=document.querySelector('#kinds .kb[data-k="worker"]'); if(kb) kb.classList.toggle('tuthi', want && !hasW);
  const bm=document.querySelector('#panel [data-a="bmenu"]'); if(bm) bm.classList.toggle('tuthi', want && hasW); }
function tutOff(){ G.tut=TUT.length; updateTut(); drawPanelSoon(); }
function updateTut(){ tutBuildHi(); if(G.tut==null || G.tut>=TUT.length) { const e=$('#tut'); if(e) e.remove(); return; }
  if(G.tutH0==null) G.tutH0=G.builds.filter(b=>b.owner===0&&b.kind==='house'&&!b.dead).length;
  while(G.tut<TUT.length && TUT[G.tut].ok()){ const S0=TUT[G.tut], P=G.players[0]; G.tut++; EE.sfx('confirm',.5);
    if(S0.gift){ for(const r in S0.gift) P.res[r]+=S0.gift[r]; EE.toast('✔ '+S0.t+' – Belohnung: '+Object.entries(S0.gift).map(([r,a])=>'+'+a+' '+RES_DE[r]).join(', ')); updateHUD(); }
    if(G.tut>=TUT.length){ EE.toast('🎉 Geschafft, Häuptling! Alle Gebäude sind frei. Ziel: 6 Forschungen → Antike'); EE.sfx('fanfare',.5); drawPanelSoon(); const e=$('#tut'); if(e) e.remove(); return; }
    else { const nx=TUT[G.tut]; if(nx.hi) EE.toast('🔓 Neu im Baumenü: '+BUILD[nx.hi].name); }
    drawPanelSoon(); }
  let e=$('#tut'); if(!e){ e=document.createElement('div'); e.id='tut'; document.body.appendChild(e); }
  const S=TUT[G.tut], txt=`<img class="tutp" src="ui/tut_aeltester.png" alt=""><div class="tutt"><b>${G.tut+1}/${TUT.length} · ${S.t}</b><i>„${S.say}“</i><small>${S.wait&&!S.wait()?'Warte, bis das Gebäude fertig ist …':S.h}</small></div><button id="tutX" aria-label="Tutorial ausschalten">Ausschalten</button>`;
  if(e.dataset.k!==txt){ e.dataset.k=txt; e.innerHTML=txt; $('#tutX').onclick=()=>{ EE.click(); EE.S.tut=0; EE.save(); tutOff(); EE.toast('Tutorial aus – wieder einschalten: Einstellungen → Tutorial'); }; }
  // nicht über offene Fenster legen
  const R=e.getBoundingClientRect(); let hide=false;
  for(const q of ['#panel','#dip','#pause','#bigmap','#sos','#offer','#dSet']){ const o=$(q); if(!o || o.classList.contains('hidden') || getComputedStyle(o).display==='none') continue; const r=(o.querySelector('.dcard,.card,.pcard')||o).getBoundingClientRect(); if(r.width>2 && r.left<R.right && r.right>R.left && r.top<R.bottom+4 && r.bottom>R.top){ hide=true; break; } }
  e.style.visibility = hide ? 'hidden' : ''; }
function pickBoat(sx,sy){ let best=null, bd=30; for(const bt of G.boats||[]){ if(bt.dead) continue; const p=toScreen(bt.x,WATER_Y+.4,bt.z); if(!p.ok) continue; const d=Math.hypot(p.x-sx,p.y-sy); if(d<bd){ bd=d; best=bt; } } return best; }
// Floß dorthin schicken: auf einen Fischschwarm = dort fischen, sonst hinfahren und dort warten
function selBoatList(){ const L=(G.selBoats&&G.selBoats.length?G.selBoats:(G.selBoat?[G.selBoat]:[])).filter(b=>!b.dead && (G.boats||[]).indexOf(b)>=0 && b.owner===0); return L; }
function setBoatSel(L, keepUnits){ if(!keepUnits) select([],null); G.selBoats=L; G.selBoat=L.length===1?L[0]:null; drawPanel(); }
let lastBoatTap={t:0,b:null};
function boatTapSel(bh, add){ const now=performance.now();
  if(now-lastBoatTap.t<350 && lastBoatTap.b===bh){ const L=(G.boats||[]).filter(b=>b.owner===0 && !b.dead && b.type===bh.type && (()=>{ const p=toScreen(b.x,WATER_Y,b.z); return p.ok&&p.x>0&&p.y>0&&p.x<G.W&&p.y<G.H; })());   // Doppeltipp: alle gleichen Flöße im Bild
    setBoatSel(L); if(L.length>1) EE.toast(L.length+' '+(bh.type==='trade'?'Handelsflöße':'Fischerflöße')+' ausgewählt'); }
  else if(add){ const L=selBoatList(); setBoatSel(L.includes(bh)?L.filter(b=>b!==bh):[...L,bh]); }
  else setBoatSel([bh]);
  lastBoatTap={t:now,b:bh}; EE.click(); }
// mehrere Flöße: verteilen sich um den Zielpunkt statt aufeinander
function boatsGo(L,x,z){ if(L.length===1){ boatGo(L[0],x,z); return; }
  let k=0; for(const bt of L){ let ox=0, oz=0; if(k>0){ const ring=Math.ceil((Math.sqrt(1+4*k/3)-1)/2)||1, a=k*2.4; ox=Math.cos(a)*ring*2.8; oz=Math.sin(a)*ring*2.8; }
    const tx=isWater(x+ox,z+oz,.2)?x+ox:x, tz=isWater(x+ox,z+oz,.2)?z+oz:z; boatGo(bt,tx,tz,true); k++; }
  marker(x,z,0xffffff); EE.vib(10); drawPanel(); }
function boatGo(bt,x,z,quiet){
  if(!isWater(x,z,.2)){ if(!quiet) EE.toast('Dort ist kein Wasser'); return true; }
  const fr=FISH.filter(r=>r.alive && r.amt>0 && Math.hypot(r.x-x,r.z-z)<7).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
  const p=waterPath(bt.x,bt.z,x,z); if(!p){ if(!quiet) EE.toast('Dorthin kommt das Floß nicht'); return true; }
  if(bt.load>0 && !fr){ /* Fang behalten */ }
  if(fr){ const sp=boatSlot(fr,bt); if(sp){ bt.t=fr; bt.sp=sp; bt.hold=false; bt.st='mvf'; bt.path=waterPath(bt.x,bt.z,sp.x,sp.z)||p; bt.pi=0; if(!quiet){ marker(fr.x,fr.z,0xffd24a); EE.vib(10); drawPanel(); } return true; } }
  if(bt.type!=='trade' && !bt.tr){ const g=fishGround(x,z); bt.t=g; bt.sp={x,z}; bt.hold=false; bt.st='mvf'; bt.path=p; bt.pi=0; if(!quiet){ marker(x,z,0xffd24a); EE.toast('🎣 Das Floß fischt hier'); EE.vib(10); drawPanel(); } return true; }   // V1.1: Fischerfloß fischt überall im Wasser
  if(bt.tr){ bt.paused=true; bt.hold=true; bt.st='mv'; bt.path=p; bt.pi=0; if(!quiet){ marker(x,z,0xffffff); EE.vib(10); drawPanel(); } return true; }   // Lieferung unterbrechen – später fortsetzen
  bt.hold=true; bt.t=null; bt.st='mv'; bt.path=p; bt.pi=0; if(!quiet){ marker(x,z,0xffffff); EE.vib(10); drawPanel(); } return true; }
function trGoal(bt){ const L=bt.tr, F=L.F; return (L.ph==='out') ? F.DB : F.DA; }
function boatResume(bt){ const L=bt.tr; if(!L) return; const D=trGoal(bt), p=waterPath(bt.x,bt.z,D.x,D.z); if(!p){ EE.toast('Von hier kommt das Floß nicht zum Ziel'); return; }
  bt.paused=false; bt.hold=false; bt.st='tr'; bt.path=p; bt.pi=0; EE.toast('🛶 Lieferung geht weiter'); }
function boatAbort(bt){ const L=bt.tr; if(!L) return; const P=G.players[L.from], Q=G.players[L.to];
  let backG=L.restG, backB=L.restB; if(L.ph==='toA'||L.ph==='out'){ backG+=L.cg||0; backB+=L.cb||0; }
  else if(L.ph==='back' && L.cb>0 && L.back) P.res[L.back.r]+=L.cb;   // Bezahlung an Bord gehört dir schon
  if(L.ph==='toA' && !L.cg) backG=L.restG;   // noch nichts verladen
  P.res[L.give.r]+=backG; if(L.back && backB>0) Q.res[L.back.r]+=backB;
  const d=G.dip[L.to]; if(d && L.from===0) d.mood=Math.max(-100, d.mood-5);
  bt.tr=null; bt.cargo=0; bt.paused=false; bt.hold=true; const H=bt.hut.dock, p=waterPath(bt.x,bt.z,H.x,H.z); bt.st=p?'ret':'idle'; bt.path=p; bt.pi=0;
  EE.toast('🛶 Lieferung abgebrochen – '+backG+' '+RES_DE[L.give.r]+' bleiben bei dir'+(backB>0?', '+cnD(Q)+' bekommt '+backB+' '+RES_DE[L.back.r]+' zurück':'')); updateHUD(); }
function boatStatus(bt){ const L=bt.tr;
  if(L && bt.paused) return bt.st==='mv'?'Lieferung unterbrochen – fährt woandershin':'Lieferung unterbrochen – wartet';
  if(bt.st==='tr' && L){ const Q=cnD(G.players[L.to]);
    return L.ph==='toA'?'Fährt zum Beladen':L.ph==='out'?'Bringt '+(L.cg||L.give.a)+' '+RES_DE[L.give.r]+' zu '+Q:L.ph==='back'?'Bringt '+(L.cb||0)+' '+RES_DE[L.back.r]+' zurück':L.ph==='reload'?'Fährt zur nächsten Fuhre':'Fährt heim'; }
  return ({idle:bt.hold?'Wartet hier':'Sucht Fische', ret:'Fährt zur Fischerhütte', go:'Fährt zum Fischschwarm', mvf:'Fährt zum Fischschwarm', fish:'Fischt', back:'Bringt Fisch zur Hütte', mv:'Fährt los'})[bt.st]||''; }
function boatsPanelHTML(L){ const nF=L.filter(b=>b.type!=='trade').length, nT=L.length-nF, busy=L.filter(b=>b.tr).length;
  let h=`<div class="selx kompakt"><div class="grp">`;
  if(nF) h+=`<button class="gpic" aria-label="${nF} Fischerflöße"><img class="th" src="ui/ic_einbaum.png" alt=""><b>${nF}</b><span class="gnm">Fischer</span></button>`;
  if(nT) h+=`<button class="gpic" aria-label="${nT} Handelsflöße"><img class="th" src="ui/ic_einbaum.png" alt=""><b>${nT}</b><span class="gnm">Handel</span></button>`;
  h+=`<button class="pclose sx" aria-label="Auswahl aufheben">✕</button></div></div>`;
  if(nF) h+=`<button class="ab tool" data-a="bt-fish"><span class="ai"><img class="ic" src="ui/ic_einbaum.png" alt=""></span>Fischen</button>`;
  h+=`<button class="ab tool" data-a="bt-home"><span class="ai"><img class="ic" src="ui/ic_fischer.png" alt=""></span>Zur Hütte</button>`;
  h+=`<small class="bthint"><b>${L.length} Flöße ausgewählt</b>${busy?' · '+busy+' mit Lieferung':''}<br>Wasser antippen = alle fahren hin${nF?' · Fischschwarm = alle fischen dort':''}</small>`;
  return h; }
function boatPanelHTML(bt){ const hp=Math.max(0,bt.hp)/BOAT_HP, ld=bt.cargo>0?bt.cargo+' Ware':Math.floor(bt.load)+'/'+BOAT.cap+' Fisch';
  let h=`<div class="selx kompakt"><div class="grp"><button class="gpic" aria-label="Floß"><img class="th" src="ui/ic_einbaum.png" alt=""><span class="gnm lg">${bt.type==="trade"?"Handel":"Fischer"}</span><i style="width:${Math.round(hp*100)}%;background:${hp>.5?'#62e06a':hp>.25?'#f2c230':'#e23b3b'}"></i></button><button class="pclose sx" aria-label="Auswahl aufheben">✕</button></div><small><b class="unm">Floß</b> – ${boatStatus(bt)} · ${ld}</small></div>`;
  if(bt.tr){ if(bt.paused) h+=`<button class="ab tool" data-a="bt-go"><span class="ai"><img class="ic" src="ui/ic_einbaum.png" alt=""></span>Lieferung fortsetzen</button>`;
    h+=`<button class="ab tool" data-a="bt-stop"><span class="ai"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="#e8604a" stroke-width="2.6" stroke-linecap="round"/></svg></span>Lieferung abbrechen</button>`; }
  else { if(bt.type!=='trade') h+=`<button class="ab tool" data-a="bt-fish"><span class="ai"><img class="ic" src="ui/ic_einbaum.png" alt=""></span>Fischen</button>`;
    h+=`<button class="ab tool" data-a="bt-home"><span class="ai"><img class="ic" src="ui/ic_fischer.png" alt=""></span>Zur Hütte</button>`; }
  if(selBoatList().length<=1) h+=`<button class="ab tool" data-a="bt-follow"><span class="ai"><img class="ic" src="ui/ic_folgen.png" alt=""></span>Folgen</button>`;   /* V1.01: Kamera folgt auch dem Floß */
  h+=`<small class="bthint"><b>${bt.type==='trade'?'Handelsfloß':'Fischerfloß'}</b> · 👤 Besatzung 1/1${bt.crew&&bt.crew.nm?' – '+bt.crew.nm+' paddelt':''}<br>${boatStatus(bt)} · ${ld}<br>${bt.tr&&!bt.paused?'Wasser antippen = Lieferung unterbrechen und dorthin fahren':(bt.type==='trade'?'Wasser antippen = hinfahren · wartet auf Handel':'Wasser antippen = hinfahren · Fischschwarm antippen = dort fischen')}</small>`;
  return h; }
function updateBoats(dt){
  if(!G.boats || !G.boats.length) return;
  { const L=G.boats; for(let i=0;i<L.length;i++){ const a=L[i]; if(a.dead) continue; for(let j=i+1;j<L.length;j++){ const b=L[j]; if(b.dead) continue;   // V1.2: Flöße fahren nicht ineinander
      const dx=b.x-a.x, dz=b.z-a.z; if(Math.abs(dx)>3.2||Math.abs(dz)>3.2) continue; const d=Math.hypot(dx,dz); if(d>=3.2) continue;
      const k=(3.2-d)*.5*Math.min(1,dt*6), ux=d>.01?dx/d:Math.cos(i), uz=d>.01?dz/d:Math.sin(i);
      if(isWater(a.x-ux*k,a.z-uz*k,.15)){ a.x-=ux*k; a.z-=uz*k; } if(isWater(b.x+ux*k,b.z+uz*k,.15)){ b.x+=ux*k; b.z+=uz*k; } } } }
  for(const bt of G.boats.slice()){
    const h=bt.hut; if(!h || h.dead){ removeBoat(bt); continue; }
    const D=h.dock; bt.row=false; const m=bt.mesh, U=m.userData;
    boatDefense(bt,dt); if(bt.dead) continue;
    if(bt.st==='tr'){ raftTrip(bt,dt); if(bt.dead) continue; }
    else if(bt.st==='ret'){ if(boatPath(bt,dt)){ bt.st='idle'; bt.wait=.5; } }
    else if(bt.st==='mv'){ bt.row=true; if(boatPath(bt,dt)){ bt.st='idle'; bt.wait=.5; } }
    else if(bt.st==='mvf'){ bt.row=true; const r=bt.t; if(!r || !r.alive || r.amt<=0){ bt.st='idle'; bt.hold=false; } else if(boatPath(bt,dt)){ bt.st=bt.sp&&Math.hypot(bt.sp.x-bt.x,bt.sp.z-bt.z)>.8?'go':'fish'; } }
    else if(bt.st==='idle'){ bt.wait-=dt; if(bt.wait<=0 && !bt.hold && bt.type!=='trade'){ bt.wait=3; const r=boatTarget(bt); if(r){ bt.t=r; bt.st='go'; } } }
    else if(bt.st==='go'){ const r=bt.t; if(!r || !r.alive || r.amt<=0){ bt.st=bt.load>0?'back':'idle'; }
      else if(boatMove(bt, bt.sp.x, bt.sp.z, dt)){ bt.st='fish'; } }
    else if(bt.st==='fish'){ const r=bt.t; if(!r || !r.alive || r.amt<=0){ bt.st=bt.load>0?'back':'idle'; }
      else { const a=Math.min(r.amt, dt*1.5*gatherMul(bt.owner,'food')*(r.virt?.7:1)); r.amt-=a; bt.load+=a; if(r.amt<=0 && !r.virt) removeRes(r); if(bt.load>=BOAT.cap) bt.st='back';
        U.net.position.y=(U.raft?.15:.3)-.35*Math.max(0,Math.sin(G.t*1.6+bt.ph)); } }
    else if(bt.st==='back'){ if(boatMove(bt, D.x, D.z, dt)){ const p=G.players[bt.owner], f=SPECIAL_BONUS.fisher.f, got=bt.load*f;
        p.res.food+=got; h.bonus=(h.bonus||0)+bt.load*(f-1); h.recv=h.recv||{}; h.recv.food=(h.recv.food||0)+got; h.boatFood=(h.boatFood||0)+got; bt.load=0; bt.st='idle'; bt.wait=.5;
        if(bt.owner===0){ updateHUD(); if(G.selB===h) drawPanelSoon(); } } }
    { const ls=bt.st+(bt.tr?bt.tr.ph:'')+(bt.hold?1:0)+Math.floor(bt.load/10); const isSel=G.selBoat===bt||(G.selBoats&&G.selBoats.includes(bt)); if(isSel && bt._ls!==ls){ bt._ls=ls; drawPanelSoon(); } }
    if((G.selBoat===bt||(G.selBoats&&G.selBoats.includes(bt))) && !U.selR){ U.selR=new T.Mesh(new T.RingGeometry(1.6,1.85,36), new T.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.85, side:T.DoubleSide, depthWrite:false})); U.selR.rotation.x=-Math.PI/2; U.selR.position.y=.1; m.add(U.selR); }
    if(U.selR) U.selR.visible = G.selBoat===bt || !!(G.selBoats&&G.selBoats.includes(bt));
    const near=Math.abs(bt.x-G.camS.x)<160 && Math.abs(bt.z-G.camS.z)<160;
    if(near){ bt.ph+=dt*(bt.row?3.2:.8);
      m.position.set(bt.x, WATER_Y+.04+Math.sin(G.t*1.7+bt.ph*.3)*.03, bt.z); m.rotation.z=Math.sin(G.t*1.3+bt.ph)*.04;
      if(U.rig) poseRig(U.rig,'paddle', bt.row?bt.ph:0); U.pad.rotation.x = bt.row ? Math.sin(bt.ph)*.7 : 0; U.pad.position.x = bt.row ? Math.cos(bt.ph*.5)*.08 : 0; U.net.visible = bt.st==='fish'; U.catch.visible = bt.load>3 || bt.cargo>0; U.catch.scale.set(.6+bt.load/BOAT.cap*.6,.35,1+bt.load/BOAT.cap); }
    else m.position.set(bt.x, WATER_Y, bt.z);
  }
}
function update(dt){
  const _p=G.prof; let _t=_p?performance.now():0; const PS=k=>{ if(_p){ const n=performance.now(), v=n-_t; _p[k]=(_p[k]||0)+v; const F=G.prfF||(G.prfF={}); F[k]=(F[k]||0)+v; _t=n; } };   // V4.08: Zeitmessung je Bereich (nur im Leistungstest)
  pcUpdate(dt); PS('Steuerung');
  // Wege der Reihe nach berechnen (fair, auch bei Hunderten Leuten)
  if(G.pfQ && G.pfQ.length){ let n=0; while(G.pfQ.length && (performance.now()<G.pfDeadline || G.pfLeft>0) && n<60){ const u=G.pfQ.shift(); n++; if(!u.pfWait || u.dead) continue; const w=u.pfWait; u.pfWait=null; G.pfLeft--; u.path=findPath(u.x,u.z,w.x,w.z); u.pi=0;
      if((!u.path || !u.path.length || pathStuck(u,w.x,w.z)) && Math.hypot(w.x-u.x,w.z-u.z)>1.5){ const p2=findPath(u.x,u.z,w.x,w.z,true); if(p2 && p2.length){ u.path=p2; u.pi=0; } } } }
  PS('Wegsuche');
  updateRegrow(dt);
  updateBoats(dt);
  G.tutT=(G.tutT||0)-dt; if(G.tutT<0){ G.tutT=.25; updateTut(); }
  if(!G.tutNote && G.tut===0 && G.t>4){ G.tutNote=1; EE.toast('💡 Das Tutorial kannst du jederzeit ausschalten: „Ausschalten“ oder Einstellungen → Tutorial'); }
  G.nbT=(G.nbT||0)-dt; if(G.nbT<0){ G.nbT=2; updateNeedB(); surrenderTick(); regionCheck(); for(const b of G.builds) if(b.kind==='elder' && !b.dead && elders(b).length) helpersOut(b); }   // V1.1: Älteste gibt es nicht mehr – alte Spielstände: Leute aus der Forschungshütte holen
  heroTick(dt); foodTick(dt);
  G.knT=(G.knT||0)-dt; if(G.knT<0){ G.knT=1; knowTick(); prospectTick(); }   /* V1.03 */
  G.mineT=(G.mineT||0)-dt; if(G.mineT<0){ G.mineT=2; for(const b of G.builds) if(isMineK(b.kind) && b.built>=1 && !b.dead && !b.mineR) mineRes(b); updateRespawn(); updateHappy(2); qPendTick(); specialistTick(); }   // V2.74: kein automatisches Nachbilden mehr – nur was du bestätigst
  G.pileT=(G.pileT||0)-dt; if(G.pileT<0){ G.pileT=1.5; updatePiles(); }
  G.trT=(G.trT||0)-dt; if(G.trT<0){ G.trT=1; popRecount(); for(const u of G.units) if(u.train && u.train.sol && (!u.train.b || u.train.b.dead || !u.train.b.queue.some(isSolK) || !(u.train.b.trs||[]).includes(u))){ if(u.inside===u.train.b) exitTrainee(u); u.train=null; u.state='idle'; u.working=false; } for(const u of G.units) if(u.train && !u.dead && u.state!=='train'){ if(!u.train.b||u.train.b.dead) u.train=null; else if(u.state==='idle'){ u.state='train'; moveTo(u,u.train.b.x,u.train.b.z); } } }
  // Musik: bei Kämpfen „Valley of the War Horns“, 20 s nach dem letzten Treffer wieder ruhige Lieder
  { const war = G.fightT!=null && G.t-G.fightT<20; if(war!==!!G.warMusic && !G.inMenu){ G.warMusic=war; EE.music(war?'war':'calm'); } }
  if(G.mkt) for(const k in G.mkt) G.mkt[k]+=(1-G.mkt[k])*dt*.004;
  G.balT=(G.balT||0)-dt; if(G.balT<=0){ G.balT=6; autoBalance(); }
  if(G.rsOpen){ G.rsT=(G.rsT||0)-dt; if(G.rsT<=0){ G.rsT=.5; renderRes(); } }   // V1.02: Forschungsfenster: Fortschritt aktuell halten
  if(!G.giftOk && G.t>2 && !G.inMenu){ G.giftOk=true; giftPending(); }
  G.t += dt;
  if((G.saveT-=dt)<=0){ G.saveT=30; saveGame(true); } PS('Ticks/Speichern');
  { const H=G.uHash||(G.uHash=new Map()); H.clear(); const H16=G.uG16||(G.uG16=new Map()); H16.clear();
    for(const u of G.units){ if(u.dead||u.inside) continue; const k=Math.floor(u.x*.5)*65536+Math.floor(u.z*.5); const L=H.get(k); if(L) L.push(u); else H.set(k,[u]);
      const k2=gKey(Math.floor(u.x/GC),Math.floor(u.z/GC)); const L2=H16.get(k2); if(L2) L2.push(u); else H16.set(k2,[u]); }
    const OB=G.oxBy={}; for(const u of G.units) if(u.kind==='ox' && !u.dead) (OB[u.owner]||(OB[u.owner]=[])).push(u); }
  { const L=G.units.slice(), fr=G.fr3=(G.fr3||0)+1, SEL=new Set(G.sel);   // V4.13: unsichtbare Leute nur jedes 4. Bild (V1.01), wartende sichtbare jedes 2. Bild
    for(let i=0;i<L.length;i++){ const u=L[i];
      const far = u.mesh && !u.mesh.visible && u.state!=='attack' && !SEL.has(u), lazy = !far && u.state==='idle' && !u.path && !SEL.has(u);
      if(far || lazy){ u.accT=(u.accT||0)+dt; if((fr+i)%(far?4:2)) continue; const t=u.accT; u.accT=0; updateWorker(u,Math.min(t,.3)); }
      else { if(u.accT){ updateWorker(u,Math.min(u.accT+dt,.25)); u.accT=0; } else updateWorker(u,dt); } } } PS('Einheiten');
  updatePopulation(dt);
  G.dtW=dt; updateArrows(dt); updateBlood(dt); updateDebris(dt); updateDolphins(dt); updateSharks(dt); updatePets(dt); updateFish(dt); if(G.alarmT) G.alarmT=Math.max(0,G.alarmT-dt);
  PS('Effekte/Tiere');
  // Tiere weit weg von der Kamera nur jedes 4. Bild (mit 4-facher Zeit) – spart viel Rechenzeit
  { const cx=G.camS.x, cz=G.camS.z, R=G.camS.dist*2.5+50, f=(G.fr2=(G.fr2||0)+1);
    const t0=performance.now(), N=G.deer.length; let i0=G.deerI||0, k=0;   // V4.13: Zeitbudget 3 ms – der Rest kommt im nächsten Bild dran (keine Ruckler)
    for(; k<N; k++){ const i=(i0+k)%N, d=G.deer[i]; if(!d.alive || d.dead) continue;
      if(Math.abs(d.x-cx)+Math.abs(d.z-cz)<R || d.prey || d.angry) updateDeer(d,dt); else if((f+i)%4===0) updateDeer(d,dt*4);
      if((k&7)===7 && performance.now()-t0>3){ k++; break; } }
    G.deerI = N ? (i0+k)%N : 0; } PS('Wild');
  if(G.tfx) G.tfx.n=0; for(const b of G.builds) updateBuilding(b,dt); tfxFlush(); PS('Gebäude');
  G.aiBud=0; for(let i=1;i<G.players.length;i++) updateAI(G.players[i],dt); PS('KI');
  if(G.waterU) G.waterU.value = G.t;
  G.chunkT=(G.chunkT||0)-dt; if(G.chunkT<=0){ G.chunkT=.25; updateChunks(); }
  G.tileT=(G.tileT||0)-dt; if(G.tileT<=0){ G.tileT=.12; updateTiles(); }
  rbUpdate(); G.cullT=(G.cullT||0)-dt; if(G.cullT<=0){ G.cullT=.2; cullFar(); } PS('Gelände/Sicht');
  TERRAIN_T.value = G.t; YEAR_U.value = yearPhase(); NZ_U.value = G.NZ; if(G.follow) FADE_U.value.set(1,2.4); else FADE_U.value.set(.3,.9);   // Bäume bleiben immer sichtbar (nur direkt vor der Linse durchsichtig)
  G.ambT=(G.ambT||0)-dt; if(G.ambT<=0){ G.ambT=.5; updateAmbient(); }
  FLAG_T.value = G.t;
  updateOverview();
  if(panelT>0){ panelT-=dt; if(panelT<=0) drawPanel(); }
  PS('Diverses');
  G.hudT = (G.hudT||0)-dt; if(G.hudT<=0){ G.hudT=.5; updateHUD();
    // Kosten-Farben aktuell halten: neu zeichnen, wenn sich ändert, was bezahlbar ist
    const p0=G.players[0], aff=[...Object.values(BUILD),...Object.values(UNIT),{cost:WORKER_COST}].map(d=>d.cost?(canPay(p0,d.cost)?1:0):'').join('');
    if(G.sel.length===1 || aff!==G.affSig || (!G.sel.length && !G.selB && (G.t>=30)!==!!G.tipGone)){ G.affSig=aff; G.tipGone=G.t>=30; drawPanel(); } }
  G.endT = (G.endT||0)-dt; if(G.endT<=0){ G.endT=2; checkEnd(); }
  G.tripT = (G.tripT||0)-dt; if(G.tripT<=0){ G.tripT=.5; updateTrips(); updateAllyOrders();
    const b=$('#bSOS'); if(b){ const on=!!(G.alarmAt && G.t-G.alarmAt.t<45) && G.players.some((p,i)=>i>0 && G.dip[i] && G.dip[i].state==='ally'); b.classList.toggle('hidden',!on); } }   // auch wenn ein Volk zum Verbündeten wird
  PS('HUD/Fenster');
  G.miniT = (G.miniT||0)-dt; if(G.miniT<=0){ G.miniT=EE.S.gfx===0?.35:.2; drawMinimap(); bmDraw(); } PS('Minikarte');
  if(G.place && !G.place.line) updateGhost();
  updateDip(dt); PS('Rest');
}
function updateAmbient(){
  const cx=G.camS.x, cz=G.camS.z, far=G.farView;
  const c = G.clim = climateAt(cx,cz), land = getH(cx,cz)>WATER_Y, wx=G.wx||{k:0,kind:'clear'};
  let water=0; for(let i=0;i<12;i++){ const a=i/12*6.28; if(getH(cx+Math.cos(a)*10, cz+Math.sin(a)*10)<WATER_Y) water++; }
  let trees=0; for(const r of G.res){ if(r.kind==='wood' && r.alive && Math.abs(r.x-cx)<14 && Math.abs(r.z-cz)<14) trees++; if(trees>25) break; }
  let fire=0; for(const p of G.players){ if(p.tc){ const d=Math.hypot(p.tc.x-cx,p.tc.z-cz); fire=Math.max(fire, clamp(1-d/14,0,1)); } }
  const zoom=clamp(G.camS.dist/80,0,1);
  const reg = 1-zoom*.5, temperate = (1-c.jg)*(1-c.cold)*(1-c.ds);
  EE.ambient({ wind:.25+zoom*.75+c.cold*.4+(wx.kind==='snow'?wx.k*.5:0), waves: far?0:water/12, birds: far?0:clamp(trees/18,0,1)*(1-zoom)*temperate*(wx.kind==='rain'?1-wx.k:1), fire: far?0:fire*(1-zoom),
    jungle: land?c.jg*reg:0, cold: c.cold*reg, desert: land?c.ds*reg:0, rain: wx.kind==='rain'?wx.k:0, storm: wx.kind==='rain' && c.jg>.4 ? wx.k : 0 });
}
/* ============================================================
   WETTER je nach Region: Sibirien/Kanada/Gebirge viel Schnee, Dschungel oft Regen und Sonne im Wechsel,
   Europa und andere milde Gegenden mal leichter Regen, Wüste fast immer trocken
   ============================================================ */
// Kleine Wetter- und Temperaturanzeige oben rechts
const WX_ICON = {
  sun:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="#ffd24a"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" stroke="#ffd24a" stroke-width="2" stroke-linecap="round"/></svg>',
  cloud:'<svg viewBox="0 0 24 24"><circle cx="8" cy="9" r="4" fill="#ffd24a"/><path d="M7 19h11a4 4 0 0 0 0-8 6 6 0 0 0-11 2 3 3 0 0 0 0 6z" fill="#dfe7ef"/></svg>',
  rain:'<svg viewBox="0 0 24 24"><path d="M6 14h12a4 4 0 0 0 0-8 6 6 0 0 0-11 2 3 3 0 0 0-1 6z" fill="#b9c4cf"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3" stroke="#6fb4ff" stroke-width="2" stroke-linecap="round"/></svg>',
  storm:'<svg viewBox="0 0 24 24"><path d="M6 13h12a4 4 0 0 0 0-8 6 6 0 0 0-11 2 3 3 0 0 0-1 6z" fill="#8f9aa6"/><path d="M12 14l-3 5h3l-2 4 5-6h-3l2-3z" fill="#ffd24a"/></svg>',
  moon:'<svg viewBox="0 0 24 24"><path d="M15 3a8 8 0 1 0 6 13A7 7 0 0 1 15 3z" fill="#e8ecff"/></svg>',
  snow:'<svg viewBox="0 0 24 24"><path d="M6 13h12a4 4 0 0 0 0-8 6 6 0 0 0-11 2 3 3 0 0 0-1 6z" fill="#e6edf4"/><g fill="#fff"><circle cx="8" cy="17" r="1.4"/><circle cx="12" cy="20" r="1.4"/><circle cx="16" cy="17" r="1.4"/></g></svg>'};
function updateWxHUD(){
  const el=document.getElementById('wx'), c=G.clim, w=G.wx; if(!el || !c || !w) return;
  // echte Temperatur am Kamera-Ort (Breitengrad, Jahreszeit, Küste/Landesinneres, Höhe) + Wetter
  let t = tempAt(G.camS.x, G.camS.z) + Math.sin(G.t/90 + c.lon)*1.2;
  if(w.kind==='rain') t -= 2.5*w.k; if(w.kind==='snow') t = Math.min(t, .5) - 1.5*w.k;
  G.tempNow = t; const se = seasonAt(c.lat);
  const ic = w.k>.15 ? (w.kind==='snow'?'snow': w.kind==='rain' ? (c.jg>.4&&w.k>.6?'storm':'rain') : 'sun') : (w.next!=='clear'||c.cold>.5 ? 'cloud' : 'sun');
  const dh = G.dn && G.dn.h!=null ? G.dn.h : 12, nite = dh>=20.5 || dh<5.5;
  const clk = '<span class="clk">'+(nite?'🌙':'☀️')+' '+String(Math.floor(dh)).padStart(2,'0')+':'+String(Math.floor((dh%1)*6)*10).padStart(2,'0')+'</span>';
  const txt = (nite && ic==='sun' ? WX_ICON.moon : WX_ICON[ic])+'<b>'+Math.round(t)+' °C</b>'+clk+'<span class="sea">'+se.ic+' '+se.name+'</span>';
  if(el._t!==txt){ el._t=txt; el.innerHTML=txt; }
}
function wxPick(){
  const c=G.clim||climateAt(G.camS.x,G.camS.z), w=G.wx, R=G.rand;
  const se = seasonAt(c.lat), T = G.tempNow!=null ? G.tempNow : tempAt(G.camS.x, G.camS.z);
  const p = c.ds>.5 ? .02 : Math.abs(c.lat)<23 ? (se.name==='Regenzeit' ? (c.jg>.4?.75:.55) : .06) : c.cold>.5 ? .6 : se.name==='Winter' ? .45 : se.name==='Herbst' ? .38 : .25;
  const wet = R()<p;
  w.next = wet ? (T<1 || (se.name==='Winter' && T<4) ? 'snow' : 'rain') : 'clear';   // V2.66: im Winter schneit es öfter
  w.amt = !wet ? 0 : c.jg>.4 ? .75+R()*.25 : c.cold>.5 ? .45+R()*.55 : .25+R()*.4;
  w.T = c.jg>.4 ? (wet?35+R()*45:40+R()*60) : (wet?60+R()*80:80+R()*100);
}
function wxParticles(){
  const w=G.wx, N=[500,1100,1600,2200][G.gfx];
  const rp=new Float32Array(N*6), sp=new Float32Array(N*3);
  const rg=new T.BufferGeometry(); rg.setAttribute('position',new T.BufferAttribute(rp,3));
  w.rain=new T.LineSegments(rg, new T.LineBasicMaterial({color:0xb8c6d6, transparent:true, opacity:.55, depthWrite:false}));
  const c=document.createElement('canvas'); c.width=c.height=32; const x=c.getContext('2d'), gr=x.createRadialGradient(16,16,1,16,16,15); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.6,'rgba(255,255,255,.7)'); gr.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=gr; x.fillRect(0,0,32,32);
  const sg=new T.BufferGeometry(); sg.setAttribute('position',new T.BufferAttribute(sp,3));
  w.snow=new T.Points(sg, new T.PointsMaterial({map:new T.CanvasTexture(c), size:.32, transparent:true, depthWrite:false, color:0xffffff}));
  for(const o of [w.rain,w.snow]){ o.frustumCulled=false; o.visible=false; o.renderOrder=5; G.scene.add(o); }
  w.N=N; w.seed=[]; for(let i=0;i<N;i++) w.seed.push([G.rand(),G.rand(),G.rand(),G.rand()*6.28]);
}
// ===== Tag- und Nachtwechsel (V2.31): ein Tag dauert 12 Minuten – 9 Min. hell (6–20 Uhr), 3 Min. Nacht (20–6 Uhr) =====
const DAY_LEN=720, DAY_PART=620;   // V2.92 (bleibt länger hell, Dämmerung kürzer): Tag länger (gut 10 Min. hell, knapp 2 Min. Nacht) – ein ganzer Tag bleibt 12 Min., das Spieltempo ändert sich nicht
const DN_DAY = { sun:2.1, hemi:1.1, sky:new T.Color(0x9fd3ff), lum:1, night:0, dusk:0 };
const C_SUN=new T.Color(0xfff1d6), C_DUSK=new T.Color(0xff9a55), C_MOON=new T.Color(0x9db4ff),
  SKY_N=new T.Color(0x0c1730), SKY_D=new T.Color(0xf2a070), H_DAY=new T.Color(0xdff2ff), H_NIGHT=new T.Color(0x4a5f96), G_DAY=new T.Color(0x5a6b3a), G_NIGHT=new T.Color(0x1d2233),
  WH_D=new T.Color(0xcfeaff), WZ_D=new T.Color(0x5aa6e6), WH_N=new T.Color(0x1c2a4a), WZ_N=new T.Color(0x0a1426), WH_S=new T.Color(0xffc08a);
const sstep=(a,b,x)=>{ const t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
function dayHour(){ const p=((G.t+60)%DAY_LEN+DAY_LEN)%DAY_LEN;           // Spielstart 7:30 Uhr
  return p<DAY_PART ? 6+14*p/DAY_PART : (20+10*(p-DAY_PART)/(DAY_LEN-DAY_PART))%24; }
function placeSun(x,y,z){ const d=G.sunDir || (G.sunDir=new T.Vector3(30,55,18).normalize()); G.sun.position.set(x+d.x*65, y+d.y*65, z+d.z*65); G.sun.target.position.set(x,y,z); }
function updateDayNight(){
  if(!G.dn) G.dn={ sky:new T.Color(), sun:2.1, hemi:1.1, lum:1, night:0, dusk:0 };
  const D=G.dn, on = true;   // V2.68: Tag und Nacht immer an (Einstellung entfernt)
  const h = on ? dayHour() : 13; D.h=h;
  const hh = h<6 ? h+24 : h;                                 // 6..30
  const e = hh<20 ? Math.sin(Math.PI*(hh-6)/14) : -Math.sin(Math.PI*(hh-20)/10)*.6;   // Sonnenhöhe −0,6 … 1
  const day = sstep(-.14,.16,e), dusk = sstep(-.22,0,e)*(1-sstep(.06,.42,e));
  D.night=1-day; D.dusk=dusk; D.lum=.25+.75*day;
  // Lichtrichtung: Sonne wandert von Ost nach West, nachts der Mond (flach gehalten, damit Schatten nicht endlos werden)
  const sunUp = e>-.05, az = sunUp ? Math.PI*((hh-6)/14) : Math.PI*((hh-20)/10);
  const el = Math.max(.32, sunUp ? Math.max(e,0) : -e/.6*.8);
  if(!G.sunDir) G.sunDir=new T.Vector3();
  G.sunDir.set(Math.cos(az)*.9, el*1.6, .35+Math.sin(az)*.25).normalize();
  if(!on) G.sunDir.set(30,55,18).normalize();
  if(sunUp){ G.sun.color.copy(C_SUN).lerp(C_DUSK, dusk); D.sun = 2.1*day + .25*(1-day); }
  else { G.sun.color.copy(C_MOON); D.sun = .5*sstep(0,.25,-e) + .18; }
  D.hemi = .4 + .7*day;
  G.hemi.color.copy(H_NIGHT).lerp(H_DAY, day); G.hemi.groundColor.copy(G_NIGHT).lerp(G_DAY, day);
  D.sky.copy(SKY_N).lerp(SKY, day).lerp(SKY_D, dusk*.75);
  const U=G.waterUni; if(U){ U.cSkyH.value.copy(WH_N).lerp(WH_D, day).lerp(WH_S, dusk*.6); U.cSkyZ.value.copy(WZ_N).lerp(WZ_D, day); U.cSun.value.copy(G.sun.color).multiplyScalar(sunUp?1:.5); U.uSun.value.copy(G.sunDir); }
  // Sterne am Nachthimmel
  if(!G.stars){ const N=900, P=new Float32Array(N*3); for(let i=0;i<N;i++){ const a=Math.random()*6.283, y=.08+Math.random()*.92, r=Math.sqrt(1-y*y); P[i*3]=Math.cos(a)*r; P[i*3+1]=y; P[i*3+2]=Math.sin(a)*r; }
    const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(P,3));
    G.stars=new T.Points(g,new T.PointsMaterial({color:0xffffff, size:1.6, sizeAttenuation:false, transparent:true, opacity:0, fog:false, depthWrite:false}));
    G.stars.frustumCulled=false; G.stars.renderOrder=-1; G.scene.add(G.stars); }
  const so = clamp((D.night-.4)/.5,0,1);
  G.stars.visible = so>.02; if(G.stars.visible){ G.stars.material.opacity=so*.9; const R=G.cam.far*.85; G.stars.scale.setScalar(R); G.stars.position.copy(G.cam.position); }
}
const _wxs = new T.Color(), SKY = new T.Color(0x9fd3ff), SKY_RAIN = new T.Color(0x7d8794), SKY_SNOW = new T.Color(0xc9d2dc), _sky = new T.Color();
function updateWeather(dt){
  G.wxHudT=(G.wxHudT||0)-dt; if(G.wxHudT<=0){ G.wxHudT=.5; updateWxHUD(); }
  if(!G.wx){ G.wx={kind:'clear', next:'clear', k:0, amt:0, T:0}; }
  const w=G.wx, c=G.clim; if(!c) return;
  if(!w.rain) wxParticles();
  w.T-=dt; if(w.T<=0) wxPick();
  // Kamera in andere Region gezogen: passendes Wetter
  const Tn = G.tempNow!=null ? G.tempNow : 10;   // Niederschlag passt zur Temperatur: unter 1 °C Schnee
  if(w.next==='snow' && Tn>(seasonAt(c.lat).name==='Winter'?5:3)) w.next = c.ds>.5?'clear':'rain';
  if(w.next==='rain' && Tn<0) w.next='snow';
  if(w.next!=='clear' && c.ds>.6){ w.next='clear'; w.T=Math.min(w.T,60); }
  // Schnee bleibt liegen und taut bei Wärme wieder
  if(w.kind==='snow' && w.k>.1) G.snowAcc=Math.min(1,(G.snowAcc||0)+dt*w.k/45); else if(G.tempNow>1.5) G.snowAcc=Math.max(0,(G.snowAcc||0)-dt*G.tempNow/900);
  SNOW_U.value = G.snowAcc||0;
  const goal = w.kind===w.next ? w.amt : 0;
  w.k += clamp(goal-w.k, -dt*.12, dt*.12);
  if(w.k<.01 && w.kind!==w.next){ w.kind=w.next; }
  // Licht und Himmel
  const kr = w.kind==='rain'?w.k:0, ks = w.kind==='snow'?w.k:0;
  const D = G.dn || DN_DAY;
  G.sun.intensity = D.sun*(1-.5*kr-.3*ks); G.hemi.intensity = D.hemi*(1-.15*kr+.05*ks);
  _sky.copy(D.sky).lerp(_wxs.copy(SKY_RAIN).multiplyScalar(D.lum), kr*.85).lerp(_wxs.copy(SKY_SNOW).multiplyScalar(D.lum), ks*.8);
  G.scene.background.copy(_sky); G.scene.fog.color.copy(_sky);
  if(kr+ks>0){ G.scene.fog.far *= 1-.35*(kr+ks); G.scene.fog.near *= 1-.4*(kr+ks); }
  // Teilchen um die Kamera
  const show = !G.farView && w.k>.02, n=Math.floor(w.N*w.k);
  w.rain.visible = show && w.kind==='rain'; w.snow.visible = show && w.kind==='snow';
  if(!show) return;
  const s=G.camS, B=clamp(s.dist*.9,16,42), Hh=clamp(s.dist*.8,14,40), y0=Math.max(getH(s.x,s.z),WATER_Y)-2, t=G.t;
  if(w.kind==='rain'){ const P=w.rain.geometry.attributes.position.array, sp=28, L=1.1, wind=c.jg>.4?3:5;
    for(let i=0;i<n;i++){ const q=w.seed[i]; const h=((q[1]*Hh - t*sp*(.85+q[2]*.3)) % Hh + Hh) % Hh;
      const x=s.x+(q[0]-.5)*2*B + (h/sp)*wind, z=s.z+(q[2]-.5)*2*B, y=y0+h;
      P[i*6]=x; P[i*6+1]=y; P[i*6+2]=z; P[i*6+3]=x-wind*L/sp; P[i*6+4]=y+L; P[i*6+5]=z; }
    w.rain.geometry.attributes.position.needsUpdate=true; w.rain.geometry.setDrawRange(0,n*2); }
  else { const P=w.snow.geometry.attributes.position.array;
    for(let i=0;i<n;i++){ const q=w.seed[i]; const h=((q[1]*Hh - t*(1.6+q[2]*1.2)) % Hh + Hh) % Hh;
      P[i*3]=s.x+(q[0]-.5)*2*B+Math.sin(t*.8+q[3])*.6; P[i*3+1]=y0+h; P[i*3+2]=s.z+(q[2]-.5)*2*B+Math.cos(t*.6+q[3])*.5; }
    w.snow.geometry.attributes.position.needsUpdate=true; w.snow.geometry.setDrawRange(0,n); }
}
// Grafik im laufenden Spiel umstellen
async function applyGfx(g){
  const r=G.renderer; G.gfx=g;
  r.setPixelRatio(gfxPR(g)); r.setSize(G.W, G.H, false);
  const sh = g>=1;
  if(r.shadowMap.enabled!==sh){ r.shadowMap.enabled=sh; G.scene.traverse(o=>{ if(o.material){ (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true); } }); }
  const sz = g>=3 ? 4096 : g>=2 ? 2048 : 1024; if(G.sun.shadow.mapSize.x!==sz){ G.sun.shadow.mapSize.set(sz,sz); if(G.sun.shadow.map){ G.sun.shadow.map.dispose(); G.sun.shadow.map=null; } }
  // Gebäude-Modelle (niedrig / volle Qualität) austauschen
  const old={}; for(const k of MODEL_LOW) if(MODELS[k]) old[k]=MODELS[k];
  await loadModels(g);
  const swap={}; for(const k in old) if(MODELS[k] && MODELS[k]!==old[k]) swap[k]=[old[k],MODELS[k]];
  const w=m=>{ const bb=m.geo.boundingBox; return Math.max(bb.max.x-bb.min.x, bb.max.z-bb.min.z); };
  for(const b of G.builds) b.mesh.traverse(o=>{ if(!o.isMesh) return; for(const k in swap){ const [a,n]=swap[k]; if(o.geometry===a.geo){ o.geometry=n.geo; o.material=Array.isArray(o.material)?o.material:n.mat; if(!o.material.transparent) o.material=n.mat; o.scale.multiplyScalar(w(a)/w(n)); } } });
  EE.toast('Grafik: '+['Niedrig','Mittel','Hoch','Ultra'][g]);
}
let fpsN=0, fpsT=0, fpsLow=0, fpsHigh=0;
// Auflösung: Grundwert je Grafikstufe × automatische Anpassung × (Schulterperspektive auf Niedrig/Mittel: 80 %, dort ist viel Laub im Bild)
// Feste Auflösung je Grafikstufe (bezogen auf die Bildhöhe): Niedrig 480p, Mittel 720p, Hoch 1080p, Ultra 1440p (auf Handys bis zur vollen Bildschirmschärfe, darüber leicht hochgerechnet)
const RES_H = [480, 720, 1080, 1440];
function gfxPR(g){ const dpr=window.devicePixelRatio||1, h=Math.max(240, Math.min(G.H||innerHeight, G.W||innerWidth));
  return Math.max(.5, Math.min(Math.max(dpr,1), RES_H[g]/h)); }   // V3.77: nie über die echte Bildschirmauflösung (sonst Speicher voll → schwarzes Bild)
function applyRes(){ if(!G || !G.renderer) return; G.renderer.setPixelRatio(gfxPR(G.gfx)); G.renderer.setSize(G.W, G.H, false); }
// Automatische Auflösung: fällt die Bildrate unter ~24, rechnet das Spiel mit weniger Bildpunkten (bis 45 %), steigt sie wieder, wird es schärfer
function dynRes(fps){ return; }   // Auflösung bleibt fest je Stufe (kein automatisches Unscharf-Rechnen mehr)
function dynResOld(fps){
  if(!G || !G.renderer || G.inMenu || document.hidden) return;
  if(fps<24){ fpsLow++; fpsHigh=0; } else if(fps>48){ fpsHigh++; fpsLow=0; } else { fpsLow=0; fpsHigh=0; }
  let sc=G.dynScale||1;
  if(fpsLow>=2 && sc>.45){ sc=Math.max(.45, sc-.15); fpsLow=0; }
  else if(fpsHigh>=6 && sc<1){ sc=Math.min(1, sc+.1); fpsHigh=0; }
  else return;
  G.dynScale=sc; applyRes();
  if(sc<.75 && G.renderer.shadowMap.enabled && G.gfx<2){ G.renderer.shadowMap.enabled=false; G.noShadowDyn=true; G.scene.traverse(o=>{ if(o.material) (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true); }); }
}
function fpsTick(now){ fpsN++; if(now-fpsT>=500){ dynRes(fpsN*1000/Math.max(1,now-fpsT)); const el=document.getElementById('fps'); if(el){ const on=!!(EE.S.fps|0); el.classList.toggle('hidden',!on); if(on){ const fv=Math.round(fpsN*1000/(now-fpsT)); G.fpsTxt=fv+' FPS';   /* V3.32: nur die Zahl */ el.textContent=G.fpsTxt;
      const P=document.getElementById('panel'), pr=P&&!P.classList.contains('hidden')&&P.offsetParent?P.getBoundingClientRect():null; /* V3.31: oben rechts unter den Knöpfen statt unten rechts */ } } fpsN=0; fpsT=now; } }
function camResetStep(dt){
  const S=G.camS, n=$('#needle');
  // Zurück zur Achse der Weltkarte: Norden oben, wie auf der Minikarte
  if(G.camReset){ const dy=Math.atan2(Math.sin(-S.yaw),Math.cos(-S.yaw)), k=Math.min(1,dt*7);
    S.yaw+=dy*k; G.camMoved=true;
    if(Math.abs(dy)<.003){ S.yaw=0; G.camReset=false; } }
  if(n){ const deg=Math.round(S.yaw*57.3); if(deg!==G.needleDeg){ G.needleDeg=deg; n.setAttribute('transform','rotate('+deg+' 12 12)'); } }
}
function render(){ camResetStep(G.dtW||.016); updateDayNight(); updateCam(); updateWeather(G.dtW||.016); updateTorchShaderLight(); updateRegionOverlay(); updateBirds(G.dtW||.016); G.fr=(G.fr||0)+1; if(G.renderer.shadowMap.enabled && (G.follow ? G.fr%4===0 : (G.fr%2===0 || G.camMoved))) G.renderer.shadowMap.needsUpdate=true; G.camMoved=false; G.renderer.render(G.scene, G.cam); }

/* ============================================================
   MINIKARTE
   ============================================================ */
function mmColor(px,pz,st){ const h=getH(px,pz), lat=toLat(pz), lon=toLon(px);
    // Vegetationszonen wie auf einer echten Weltkarte: Regenwald, Savanne, Wüste, gemäßigt, Taiga, Tundra, Eis
    const al=Math.abs(lat), sm=(a,b2,v)=>{ const t=clamp((v-a)/(b2-a),0,1); return t*t*(3-2*t); }, mix=(A,B,t)=>[A[0]+(B[0]-A[0])*t, A[1]+(B[1]-A[1])*t, A[2]+(B[2]-A[2])*t];
    let c;
    if(h<WATER_Y+.05){ const dep=clamp((WATER_Y-h)/5,0,1), trop=1-sm(20,30,al);
      c=mix(mix([62,140,200],[80,205,200],trop), mix([24,72,140],[26,84,150],trop*.4), sm(0,.45,dep)); }
    else {
      const rain=[28,92,36], sav=[158,160,72], temp=[92,152,58], taiga=[50,98,66], tundra=[150,148,118], desert=[224,192,124], steppe=[178,170,98];
      c = mix(rain, sav, sm(9,15,al));                 // Äquator: Regenwald → Savanne
      c = mix(c, temp, sm(20,28,al));                  // gemäßigte Zone
      c = mix(c, taiga, sm(48,56,al));                 // Nadelwald
      c = mix(c, tundra, sm(62,68,al));                // Tundra
      const ds=desertAt(lon,lat); c = mix(c, steppe, sm(.2,.45,ds)); c = mix(c, desert, sm(.45,.6,ds));
      const hh=h-WATER_Y; c = mix(c, [150,138,118], sm(3.5,6.5,hh)); c = mix(c, [118,112,104], sm(8,14,hh));   // Gebirge
      
      const sh=clamp((getH(px-st,pz)-getH(px+st,pz))/(2*st)*1.8,-.15,.15); c=c.map(v=>v*(1+sh)); // leichte Hangschattierung
      c = mix(c, [238,243,248], sm(.6,.66,coldAt(lat)));   // Eis: Land der Polgebiete einfach weiß, ohne Schattierung
    }
    return c; }
function buildMinimapBase(){
  const NX=G.NX, NZ=G.NZ, st=Math.max(1,Math.ceil(NX/640)), W=Math.ceil(NX/st), H=Math.ceil(NZ/st);
  const c=document.createElement('canvas'); c.width=W; c.height=H;
  const x=c.getContext('2d'), img=x.createImageData(W,H);
  for(let j=0;j<H;j++) for(let i=0;i<W;i++){
    const o=(j*W+i)*4, c=mmColor(i*st-NX/2+.5, j*st-NZ/2+.5, st);
    img.data[o]=c[0]; img.data[o+1]=c[1]; img.data[o+2]=c[2]; img.data[o+3]=255;
  }
  x.putImageData(img,0,0); G.miniBase=c;
  miniImgPaint();   // V1.04: gemalte Weltkarte als Hintergrund der Minimap
  const cv=$('#mini'); cv.width=Math.min(640,W); cv.height=Math.round(cv.width*NZ/NX);
}
// V1.04: gemalte Weltkarte (Gemini, genau auf die Spielkarte abgestimmt) als Hintergrund für Minimap und große Weltkarte
const MINI_IMG=new Image(); let miniImgOk=false; MINI_IMG.onload=()=>{ miniImgOk=true; if(G && G.miniBase){ miniImgPaint(); G.bmBaseC=null; } }; MINI_IMG.src='ui/minimap_welt.jpg';
function miniImgPaint(){ if(!miniImgOk || !G.miniBase) return; const c=G.miniBase, x=c.getContext('2d'); x.imageSmoothingEnabled=true; x.drawImage(MINI_IMG,0,0,c.width,c.height); G.miniImgUsed=true; G.regMC=null; G.regMCsig=null; }
// Große Weltkarte: Gelände, alle Gebiete (eigene und fremde) in Teamfarbe, Städte mit Namen, Legende
/* ---------- Weltkarte mit Zoom (V2.41): zwei Finger zoomen, ein Finger verschiebt, Tippen = Aktion ---------- */
const bmV = () => G.bmView || (G.bmView={z:1, cx:0, cz:0});
function bmClamp(){ const V=bmV(); V.z=clamp(V.z,1,32); const ww=G.NX/V.z, hh=G.NZ/V.z; V.cx=clamp(V.cx,-G.NX/2+ww/2,G.NX/2-ww/2); V.cz=clamp(V.cz,-G.NZ/2+hh/2,G.NZ/2-hh/2); }
function bmZoom(f, wx, wz){ const V=bmV(), z0=V.z; V.z=clamp(V.z*f,1,12); if(wx!=null){ const k=1-z0/V.z; V.cx+=(wx-V.cx)*k; V.cz+=(wz-V.cz)*k; } bmClamp(); }
// Atlas-Stile: A = Pergament-Atlas, B = Schulatlas (jedes Land eigene Pastellfarbe), C = Naturfarben flach
const CT_PASTEL=['#e8c9a0','#cfe0b0','#f0d9a8','#d8c8e8','#bfe0d8','#f2c9b8','#d9e6a8','#e6d0b0','#c8d8f0','#f0e0b0'];
function flat2D(x, W, H){ if(G.miniImgUsed) return;   // V1.04: gemalte Karte nicht umfärben const st=G.mapStyle||'C', im=x.getImageData(0,0,W,H), d=im.data, NX=G.NX, NZ=G.NZ;
  let cid=null; if(st==='B' && G.reg && G.reg.cr){ cid=G.reg; }
  for(let j=0;j<H;j++){ const wz=(j+.5)/H*NZ-NZ/2; for(let i=0;i<W;i++){ const o=(j*W+i)*4, wx=(i+.5)/W*NX-NX/2, land=rawLand(wx,wz)>.5, r=d[o],g=d[o+1],b=d[o+2], lum=(r+g+b)/3;
      let R,Gc,B;
      if(!land){ R=106;Gc=158;B=212; if(st==='C'){ R=70;Gc=120;B=190; } }
      else if(lum>215){ R=245;Gc=247;B=250; }   // Eis bleibt weiß
      else if(st==='A'){ const t=.18; R=233*(1-t)+r*t; Gc=220*(1-t)+g*t; B=181*(1-t)+b*t; }
      else if(st==='B'){ let col='#e8dcc0'; if(cid){ const ci=Math.floor((wx+NX/2)/cid.cs), cj=Math.floor((wz+NZ/2)/cid.cs), rid=cid.id[cj*cid.cw+ci]; if(rid>=0){ const c=cid.ctry[rid]; col=CT_PASTEL[(c*7)%CT_PASTEL.length]; } }
        R=parseInt(col.slice(1,3),16); Gc=parseInt(col.slice(3,5),16); B=parseInt(col.slice(5,7),16); }
      else { const t=.55; R=(r*t+150*(1-t)); Gc=(g*t+170*(1-t)); B=(b*t+110*(1-t)); }
      d[o]=R; d[o+1]=Gc; d[o+2]=B; } }
  x.putImageData(im,0,0); }
function bmBase(){ const W=Math.min(2400, G.miniImgUsed?Math.max(G.miniBase.width*2.2,MINI_IMG.width):G.miniBase.width*3.5), H=Math.round(W*G.NZ/G.NX), sig=(G.mapStyle||'C')+(G.reg?[...G.reg.owner].join(';'):'');
  if(G.bmBaseC && G.bmBaseC.width===W && G.bmBaseSig===sig) return G.bmBaseC;
  const c=G.bmBaseC||(G.bmBaseC=document.createElement('canvas')); c.width=W; c.height=H; const x=c.getContext('2d'), s2=W/G.NX;
  x.imageSmoothingEnabled=true; x.drawImage(G.miniImgUsed?MINI_IMG:G.miniBase,0,0,W,H);
  flat2D(x, W, H);   // V4.00: Weltkarte flach wie ein Atlas (2D), nicht als 3D-Relief
  if(G.reg){ const keep=[G.regMC,G.regMCsig]; G.regMC=null; G.regMCsig=null; drawRegionsMini(x, v=>(v+G.NX/2)*s2, v=>(v+G.NZ/2)*s2); G.regMC=keep[0]; G.regMCsig=keep[1]; }
  G.bmBaseSig=sig; return c; }
function bmWorld(e){ const c=$('#bigmap canvas'), r=c.getBoundingClientRect(), V=bmV(), ww=G.NX/V.z, hh=G.NZ/V.z;
  return [V.cx-ww/2+(e.clientX-r.left)/r.width*ww, V.cz-hh/2+(e.clientY-r.top)/r.height*hh]; }
// V2.66: Lieferungen auf Minimap und großer Karte: gestrichelte Linie, wanderndes Symbol, Ware und Ankunftszeit
function tripInfo(T){ const ms=T.members.filter(u=>!u.dead && u.trip===T); if(!ms.length) return null;
  let cx=0,cz=0; for(const u of ms){ cx+=u.x; cz+=u.z; } cx/=ms.length; cz/=ms.length;
  const back=ms.every(u=>u.tp && u.tp.ph!=='go'), to=back?T.A:T.B, sp=(ms[0].speed||2.2), eta=Math.ceil(Math.hypot(to.x-cx,to.z-cz)/sp);
  return {cx,cz,back,eta,n:ms.length}; }
function drawTrips(x, px, pz, k){
  for(const T of (G.trips||[])){ if(T.from!==0 && T.to!==0 && !(G.dip[T.from]&&G.dip[T.from].state==='ally')) continue; const I=tripInfo(T); if(!I) continue;
    const col = T.from!=null ? colOf(T.from) : T.kind==='trade' ? '#ffd24a' : '#6fd36f';
    x.save(); x.setLineDash([4*k,3*k]); x.strokeStyle='rgba(0,0,0,.6)'; x.lineWidth=3*k; x.beginPath(); x.moveTo(px(T.A.x),pz(T.A.z)); x.lineTo(px(T.B.x),pz(T.B.z)); x.stroke();
    x.strokeStyle=col; x.lineWidth=1.6*k; x.stroke(); x.restore();
    { const to=I.back?T.A:T.B; arrowTo(x, px(I.cx),pz(I.cz), px(to.x),pz(to.z), col, Math.max(1.2,1.4*k)); }
    const X=px(I.cx), Z=pz(I.cz), r=Math.max(3.5, 5*k), pulse=1+.25*Math.sin(G.t*5);
    x.fillStyle=col; x.strokeStyle='#ffd24a'; x.lineWidth=2; x.beginPath(); x.arc(X,Z,r*pulse,0,7); x.fill(); x.stroke();
    if(k>1.5){ const R0=T.back&&I.back?T.back:T.give, t=`🧺 ${R0.a} ${RES_DE[R0.r]} · ${I.eta} s`; x.font='bold '+Math.round(10*k/1.6)+'px system-ui'; x.textAlign='center';
      const w=x.measureText(t).width/2, h=7*k, bx=[X-w,Z-r-4-h*1.6,X+w,Z-r-2];   // V1.0: Beschriftung nur, wenn sie nichts überdeckt
      const busy=(G.__mbox||[]).concat(G.__lbox||[]).some(m=>m[0]<bx[2]&&m[2]>bx[0]&&m[1]<bx[3]&&m[3]>bx[1]);
      if(!busy){ (G.__lbox||(G.__lbox=[])).push(bx); x.lineWidth=3; x.strokeStyle='rgba(0,0,0,.8)'; x.strokeText(t,X,Z-r-4); x.fillStyle='#fff'; x.fillText(t,X,Z-r-4); } } } }

/* V2.77: Live-Lage wie in Empire Earth 2: alle Völker in ihren Farben, Truppen als Gruppen mit Zahl und Marschrichtung,
   Angriffe auf dich rot gestrichelt, Kämpfe blinken, Lieferungen mit Pfeil in der Farbe des Absenders */
const colOf = o => '#'+COLORS[o].toString(16).padStart(6,'0');
function unitDest(u){ if(u.path && u.pi!=null && u.pi<u.path.length){ const e=u.path[u.path.length-1]; return {x:e.x??e[0], z:e.z??e[1]}; }
  if(u.state==='attack' && u.target && !u.target.dead) return {x:u.target.x, z:u.target.z}; return null; }
function liveGroups(cell, L, Tp, R, B){ const M=new Map();
  for(const u of G.units){ if(u.dead||u.inside) continue; if(L!=null && (u.x<L||u.z<Tp||u.x>R||u.z>B)) continue;
    const key=u.owner+':'+Math.floor(u.x/cell)+':'+Math.floor(u.z/cell); let g=M.get(key);
    if(!g){ g={o:u.owner,n:0,sol:0,x:0,z:0,mv:0,dx:0,dz:0,fight:0}; M.set(key,g); }
    g.n++; g.x+=u.x; g.z+=u.z; if(isSoldier(u)) g.sol++;
    if(u.state==='attack' && u.target && !u.target.dead && Math.hypot(u.target.x-u.x,u.target.z-u.z)<12) g.fight++;
    const d=(u.state==='move'||u.state==='attack'||u.state==='explore')?unitDest(u):null; if(d && Math.hypot(d.x-u.x,d.z-u.z)>3){ g.mv++; g.dx+=d.x; g.dz+=d.z; } }
  const out=[...M.values()]; for(const g of out){ g.x/=g.n; g.z/=g.n; if(g.mv){ g.dx/=g.mv; g.dz/=g.mv; } } return out; }
function swordsIcon(x,X,Z,r,col){ x.save(); x.translate(X,Z); x.strokeStyle=col; x.lineCap='round'; x.lineWidth=Math.max(1.4,r*.28);
  x.beginPath(); x.moveTo(-r*.6,-r*.6); x.lineTo(r*.6,r*.6); x.moveTo(r*.6,-r*.6); x.lineTo(-r*.6,r*.6); x.stroke();
  x.lineWidth=Math.max(1,r*.2); x.beginPath(); x.moveTo(-r*.6,r*.15); x.lineTo(-r*.15,r*.6); x.moveTo(r*.6,r*.15); x.lineTo(r*.15,r*.6); x.stroke(); x.restore(); }
function arrowTo(x,X0,Z0,X1,Z1,col,w,dash){ const a=Math.atan2(Z1-Z0,X1-X0), h=Math.max(5,w*3.2);
  x.save(); if(dash) x.setLineDash(dash); x.lineWidth=w+2; x.strokeStyle='rgba(0,0,0,.55)'; x.beginPath(); x.moveTo(X0,Z0); x.lineTo(X1,Z1); x.stroke();
  x.lineWidth=w; x.strokeStyle=col; x.stroke(); x.setLineDash([]);
  x.fillStyle=col; x.strokeStyle='rgba(0,0,0,.7)'; x.lineWidth=1; x.beginPath(); x.moveTo(X1,Z1); x.lineTo(X1-h*Math.cos(a-.45),Z1-h*Math.sin(a-.45)); x.lineTo(X1-h*Math.cos(a+.45),Z1-h*Math.sin(a+.45)); x.closePath(); x.fill(); x.stroke(); x.restore(); }
// Lage zeichnen; big=true für die große Karte (Gruppen mit Zahl), sonst Minimap (nur Kriegs-Pfeile und Kämpfe)

/* V2.78: Weltkarte scharf beim Hineinzoomen: Gelände wird in Kacheln passend zur Zoomstufe neu berechnet
   (mit Gebietsfarbe und Grenzen), nach und nach im Hintergrund – nichts wird mehr aufgebläht und verwaschen */
const BM_TP=128;
const _hs=(i,j)=>{ let h=(i*374761393+j*668265263)|0; h=(h^(h>>>13))*1274126177|0; return ((h^(h>>>16))>>>0)/4294967296; };
function vnoise2(x,z){ const i=Math.floor(x), j=Math.floor(z), fx=x-i, fz=z-j, u=fx*fx*(3-2*fx), v=fz*fz*(3-2*fz);
  const a=_hs(i,j), b=_hs(i+1,j), c=_hs(i,j+1), d=_hs(i+1,j+1); return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v; }
function bmTile(TS, ti, tj){ const P=BM_TP, P1=P+2, c=document.createElement('canvas'); c.width=c.height=P; const x=c.getContext('2d'), img=x.createImageData(P,P), st=TS/P, x0=-G.NX/2+ti*TS, z0=-G.NZ/2+tj*TS;
  // Rand von 1 Pixel ringsum, damit Küsten und Grenzen über Kachelgrenzen hinweg stimmen
  const ids=new Int32Array(P1*P1).fill(-1), land=new Uint8Array(P1*P1), R=G.reg;
  for(let j=0;j<P1;j++) for(let i=0;i<P1;i++){ const wx=x0+(i-.5)*st, wz=z0+(j-.5)*st, k=j*P1+i; land[k]=getH(wx,wz)>=WATER_Y+.05?1:0; if(R && land[k]) ids[k]=regOwner(regionAt(wx,wz)); }
  const cols={}; const rgb=o=>cols[o]||(cols[o]=[(COLORS[o]>>16)&255,(COLORS[o]>>8)&255,COLORS[o]&255]);
  for(let j=0;j<P;j++) for(let i=0;i<P;i++){ const wx=x0+(i+.5)*st, wz=z0+(j+.5)*st, k=(j+1)*P1+(i+1); let c=mmColor(wx,wz,Math.max(st,2));
    const L=land[k], nb=land[k-1]+land[k+1]+land[k-P1]+land[k+P1];
    // Geländestruktur: weiches Rauschen in Weltkoordinaten (bleibt beim Zoomen gleich, keine Streifen)
    const n=(vnoise2(wx*.05,wz*.05)-.5)*.16+(vnoise2(wx*.25,wz*.25)-.5)*(st<1.5?.08:0); c=[c[0]*(1+n),c[1]*(1+n),c[2]*(1+n)];
    if(L && nb<4) c=[c[0]*.55,c[1]*.55,c[2]*.5];                       // dunkle Küstenlinie
    else if(!L && nb>0) c=[c[0]+(200-c[0])*.45,c[1]+(230-c[1])*.45,c[2]+(240-c[2])*.45];   // Brandung
    const ow=ids[k];
    if(ow>=0){ const q=rgb(ow), edge=ids[k+1]!==ow||ids[k-1]!==ow||ids[k+P1]!==ow||ids[k-P1]!==ow, t=edge?.95:.45; c=[c[0]+(q[0]-c[0])*t, c[1]+(q[1]-c[1])*t, c[2]+(q[2]-c[2])*t]; }
    const o=(j*P+i)*4; img.data[o]=c[0]; img.data[o+1]=c[1]; img.data[o+2]=c[2]; img.data[o+3]=255; }
  x.putImageData(img,0,0); return c; }
function bmDetail(x, L, Tp, ww, hh, W, s){ return; const V=bmV(); if(V.z<2.2) return;   // V4.00: Weltkarte bleibt 2D (Atlas) – kein Relief
  const sig=G.reg?[...G.reg.owner].join(';'):''; if(!G.bmT || G.bmTsig!==sig){ G.bmT=new Map(); G.bmTsig=sig; }
  const upp=ww/W, TS=Math.pow(2, Math.ceil(Math.log2(BM_TP*upp))), t0=performance.now();
  const i0=Math.floor((L+G.NX/2)/TS), i1=Math.floor((L+ww+G.NX/2)/TS), j0=Math.floor((Tp+G.NZ/2)/TS), j1=Math.floor((Tp+hh+G.NZ/2)/TS);
  const cx=(i0+i1)/2, cz=(j0+j1)/2, todo=[];
  for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++){ const k=TS+':'+i+':'+j; let t=G.bmT.get(k); if(!t){ todo.push([Math.hypot(i-cx,j-cz),i,j,k]); continue; }
    x.drawImage(t, (i*TS-G.NX/2-L)*s, (j*TS-G.NZ/2-Tp)*s, TS*s+1, TS*s+1); }
  todo.sort((a,b)=>a[0]-b[0]);
  for(const [,i,j,k] of todo){ if(performance.now()-t0>12) break; const t=bmTile(TS,i,j); G.bmT.set(k,t); x.drawImage(t, (i*TS-G.NX/2-L)*s, (j*TS-G.NZ/2-Tp)*s, TS*s+1, TS*s+1); }
  if(G.bmT.size>260){ const ks=[...G.bmT.keys()]; for(let n=0;n<80;n++) G.bmT.delete(ks[n]); }
  // Wald, Steine und Gold in der Nähe sichtbar wie auf einer Lagekarte
  if(V.z>=6){ const rr=Math.max(1.5, s*.8); for(const r of G.res){ if(!r.alive||r.deer) continue; if(r.x<L||r.z<Tp||r.x>L+ww||r.z>Tp+hh) continue;
      const fc = r.kind==='wood'?'rgba(20,60,24,.85)':r.kind==='stone'?'#b9b4aa':r.kind==='gold'?'#ffd24a':r.kind==='food'?'#c0466a':null; if(!fc) continue; x.fillStyle=fc;
      x.beginPath(); x.arc((r.x-L)*s,(r.z-Tp)*s, r.kind==='wood'?rr*1.3:rr,0,7); x.fill(); } }
  if(todo.length && !G.bmTp){ G.bmTp=1; requestAnimationFrame(()=>{ G.bmTp=0; bmDraw(); }); } }

/* V2.79: Weltkarte wie ein Atlas: Kontinente, echte Ländergrenzen und Ländernamen.
   Unter jedem Land steht, welches Volk wie viel davon besitzt (Farbe wie ein Teppich über dem Land) */
const wbX = v => (v/10+180)/360*G.NX-G.NX/2, wbZ = v => (LAT0-v/10)/(LAT0-LAT1)*G.NZ-G.NZ/2;
const CONTS=[['EUROPA',15,54],['AFRIKA',18,4],['ASIEN',88,48],['NORDAMERIKA',-102,46],['SÜDAMERIKA',-60,-14],['AUSTRALIEN',134,-25],['ANTARKTIS',0,-80]];
function wbOwners(){ if(G.wbO && G.t-G.wbOt<2) return G.wbO; G.wbOt=G.t; G.wbO=WB_CTRY.map(C=>{ const P=C[4], cnt={}; let n=0;
    for(let i=0;i<P.length;i+=2){ const x=wbX(P[i]), z=wbZ(P[i+1]); if(getH(x,z)<WATER_Y+.05) continue; n++; const o=G.reg?regOwner(regionAt(x,z)):-1; if(o>=0) cnt[o]=(cnt[o]||0)+1; }
    let best=-1, bn=0; for(const o in cnt) if(cnt[o]>bn){ bn=cnt[o]; best=+o; }
    const all=Object.entries(cnt).map(([o,c])=>({o:+o, pc:Math.max(1,Math.round(c/n*100))})).sort((a,b)=>b.pc-a.pc);
    return {o:best, pc:n?Math.round(bn/n*100):0, k:Object.keys(cnt).length, all}; }); return G.wbO; }
// Land unter dem Finger: nächster Messpunkt (die Punkte liegen gleichmäßig im Land verteilt)
function wbCountryAt(wx, wz){ if(getH(wx,wz)<WATER_Y+.05) return -1; let best=-1, bd=1e18;
  WB_CTRY.forEach((C,i)=>{ const P=C[4]; for(let k=0;k<P.length;k+=2){ const d=(wbX(P[k])-wx)**2+(wbZ(P[k+1])-wz)**2; if(d<bd){ bd=d; best=i; } } });
  const C=best>=0?WB_CTRY[best]:null; if(!C) return -1; const lim=(Math.sqrt(C[3])/7+1.5)/360*G.NX; return bd<lim*lim*4?best:-1; }
function wbInfoHTML(i){ if(i<0) return ''; const C=WB_CTRY[i], O=wbOwners()[i];
  const own=O.all.length ? O.all.slice(0,3).map(a=>`<span class="bm-own"><i class="bm-c" style="background:${colOf(a.o)}"></i>${a.pc>=100?'★ ':''}${a.pc} % ${NM(G.players[a.o])}${a.o===0?' (du)':''}</span>`).join('')+(O.all.length>3?`<small>+${O.all.length-3} weitere</small>`:'') : '<small class="bm-free">Noch frei – niemand hat hier Gebiet</small>';
  return `<div class="bm-ctry"><b>${C[0]}</b>${own}</div>`; }
// V1.0: Kontinent-Namen nach den Figuren zeichnen und so verschieben, dass keine Figur sie verdeckt
function drawContLabels(x, px, pz, W, F, z, avoid){ if(z>=2.6) return; x.save(); x.textAlign='center'; x.textBaseline='middle'; x.font='italic 600 '+Math.round(15*F)+'px Cinzel,serif'; x.letterSpacing=(4*F)+'px';
  const done=[], hit=(a,b,c,d)=>avoid.concat(done).some(m=>m[0]<c&&m[2]>a&&m[1]<d&&m[3]>b);   // V1.1: auch anderen Kontinent-Namen ausweichen (Südamerika lag auf Antarktis)
  for(const [n,lo,la] of CONTS){ let X=px(wbX(lo*10)), Z=pz(wbZ(la*10)); if(X<-200||Z<-50||X>W+200) continue; const hw=x.measureText(n).width/2, hh=10*F;
    let ok=false; for(const dz of [0,1.4,-1.4,2.8,-2.8,4.2,-4.2,5.6]){ const zz=Z+dz*hh*1.6; if(!hit(X-hw,zz-hh,X+hw,zz+hh)){ Z=zz; ok=true; break; } }
    if(!ok){ for(const dx of [1,-1,2,-2]){ const xx=X+dx*hw*.9; if(!hit(xx-hw,Z-hh,xx+hw,Z+hh)){ X=xx; ok=true; break; } } }
    if(!ok) continue;   // kein freier Platz: lieber weglassen als überdecken
    done.push([X-hw-4*F,Z-hh,X+hw+4*F,Z+hh]); x.lineWidth=4*F; x.strokeStyle='rgba(255,250,235,.55)'; x.strokeText(n,X,Z); x.fillStyle='rgba(60,40,20,.75)'; x.fillText(n,X,Z); }
  x.restore(); }
function drawAtlas(x, px, pz, W, F, z){
  // Ländergrenzen: dunkle Linie mit hellem Saum, wie auf einer Landkarte
  x.save(); x.lineJoin='round'; x.lineCap='round';
  if(G.wbBorders) for(const pass of [0,1]){ x.strokeStyle=pass?'rgba(40,30,20,.85)':'rgba(255,248,230,.55)'; x.lineWidth=(pass?1:2.6)*F*Math.min(1.8,.8+z*.08); if(pass) x.setLineDash([5*F,2.5*F]);
    x.beginPath(); for(const L of WB_LINES){ for(let i=0;i<L.length;i+=2){ const X=px(wbX(L[i])), Z=pz(wbZ(L[i+1])); i?x.lineTo(X,Z):x.moveTo(X,Z); } } x.stroke(); }
  x.restore();
  x.textAlign='center'; x.textBaseline='middle';
  const placed=[];
  if(z<2.6 && !G.__noLbl){ x.font='italic 600 '+Math.round(15*F)+'px Cinzel,serif'; x.save(); x.letterSpacing=(4*F)+'px';
    for(const [n,lo,la] of CONTS){ const X=px(wbX(lo*10)), Z=pz(wbZ(la*10)); if(X<-200||Z<-50||X>W+200) continue; const hw=x.measureText(n).width/2; placed.push([X-hw,Z-9*F,X+hw,Z+9*F]); x.lineWidth=4*F; x.strokeStyle='rgba(255,250,235,.55)'; x.strokeText(n,X,Z); x.fillStyle='rgba(60,40,20,.75)'; x.fillText(n,X,Z); } x.restore(); }
  // Ländernamen nicht dauernd anzeigen (wie EE2) – Antippen zeigt Land und Eroberung; gewähltes Land hervorheben
  x.textBaseline='alphabetic'; }

/* V2.82: Gruppen auf der Weltkarte als Wappen-Medaille: Goldrand, Volksfarbe, gemaltes Steinzeit-Bild (Bürger oder Krieger), Zahl auf einem Schild darunter */
const MEDAL_IMG={};
function medalImg(k){ let im=MEDAL_IMG[k]; if(!im){ im=MEDAL_IMG[k]=new Image(); im.src=k==='krieger'?'ui/ic_angriff.png':k==='kampf'?'ui/ic_kampf.png':'ui/ic_bauer.png'; im.onload=()=>{ G&&G.bmView&&bmDraw(); }; } return im; }
function medal(x, X, Z, r, col, kind, mine, n, F){
  x.save();
  x.shadowColor='rgba(0,0,0,.6)'; x.shadowBlur=5*F; x.shadowOffsetY=2*F;
  const gr=x.createLinearGradient(X,Z-r-3*F,X,Z+r+3*F); gr.addColorStop(0,'#ffe7a0'); gr.addColorStop(.5,'#c8902e'); gr.addColorStop(1,'#6e4a14');
  x.fillStyle=gr; x.beginPath(); x.arc(X,Z,r+3*F,0,7); x.fill(); x.shadowColor='transparent';
  x.fillStyle=col; x.beginPath(); x.arc(X,Z,r,0,7); x.fill();
  const rg=x.createRadialGradient(X-r*.35,Z-r*.4,r*.1,X,Z,r); rg.addColorStop(0,'rgba(255,255,255,.35)'); rg.addColorStop(.6,'rgba(255,255,255,0)'); rg.addColorStop(1,'rgba(0,0,0,.45)');
  x.fillStyle=rg; x.beginPath(); x.arc(X,Z,r,0,7); x.fill();
  const im=medalImg(kind); if(im.complete && im.naturalWidth){ x.save(); x.beginPath(); x.arc(X,Z,r*.96,0,7); x.clip(); const sz=r*(kind==='krieger'?1.75:2.05); x.drawImage(im, X-sz/2, Z-sz/2+(kind==='krieger'?0:r*.12), sz, sz); x.restore(); }
  if(mine){ x.strokeStyle='#fff'; x.lineWidth=1.6*F; x.beginPath(); x.arc(X,Z,r+4.6*F,0,7); x.stroke(); }
  if(n>1){ const t=String(n); x.font='700 '+Math.round(Math.max(9*F,r*.72))+'px Cinzel,serif'; x.textAlign='center'; x.textBaseline='middle';
    const tw=x.measureText(t).width+8*F, th=Math.max(12*F,r*.8), Y=Z+r+th*.35;
    const pg=x.createLinearGradient(0,Y-th/2,0,Y+th/2); pg.addColorStop(0,'#3a2a18'); pg.addColorStop(1,'#1a120a');
    x.fillStyle=pg; x.beginPath(); x.roundRect(X-tw/2,Y-th/2,tw,th,th/2); x.fill(); x.strokeStyle='#d9a843'; x.lineWidth=1.3*F; x.stroke();
    x.fillStyle='#ffe9b0'; x.fillText(t,X,Y+1*F); x.textBaseline='alphabetic'; }
  x.restore(); }
let BMLAY=null; function bmLay(){ if(!BMLAY){ try{ BMLAY=JSON.parse(localStorage.getItem('ee_bmlay')||'null'); }catch(_){} if(!BMLAY) BMLAY={t:1,h:0,m:0}; } return BMLAY; }
function drawWar(x, px, pz, sc, big, view){ const blink=.5+.5*Math.sin(G.t*8), F=big?view.f:1;
  const cell = big ? Math.max(4, view.w/26) : G.NX/40;
  let gs = liveGroups(cell, big?view.L:null, big?view.T:null, big?view.L+view.w:null, big?view.T+view.h:null);
  if(big) for(let pass=0;pass<3;pass++){ const md=52*F/view.f0; for(let i=0;i<gs.length;i++){ /* V1.0: Gruppen eines Volkes großzügig zusammenfassen */ const A=gs[i]; if(!A) continue; for(let j=i+1;j<gs.length;j++){ const Bq=gs[j]; if(!Bq||Bq.o!==A.o) continue;
      if(Math.hypot((A.x-Bq.x),(A.z-Bq.z))*sc<md){ const n=A.n+Bq.n; A.x=(A.x*A.n+Bq.x*Bq.n)/n; A.z=(A.z*A.n+Bq.z*Bq.n)/n; if(Bq.mv){ A.dx=(A.dx*A.mv+Bq.dx*Bq.mv)/(A.mv+Bq.mv); A.dz=(A.dz*A.mv+Bq.dz*Bq.mv)/(A.mv+Bq.mv); } A.mv+=Bq.mv; A.n=n; A.sol+=Bq.sol; A.fight+=Bq.fight; gs[j]=null; } } } gs=gs.filter(Boolean); }
  // 1) Marschpfeile: Armeen (ab 3 Kriegern) – feindliche auf dein Land rot gestrichelt
  const LY=big&&view.lay||{t:1,h:0,m:0}, CM=big&&view.z<2.2;   // V1.0: Ebenen (Truppen/Handel/nur ich+Verbündete) und Länder-Ansicht bei ganzer Welt
  const mine=o=>o===0||(G.dip[o]&&G.dip[o].state==='ally');
  for(const g of gs){ if(!g.mv || g.sol<(big?2:3) || g.mv<g.n*.4) continue;
    const enemy=hostile(0,g.o), onMe=enemy && (regOwner(regionAt(g.dx,g.dz))===0 || G.builds.some(b=>b.owner===0&&!b.dead&&Math.abs(b.x-g.dx)<14&&Math.abs(b.z-g.dz)<14));
    if(big && !onMe && (!LY.t || CM || (LY.m && !mine(g.o)))) continue;   // Angriffe auf dich immer zeigen
    const col = onMe ? (blink>.5?'#ff3a2a':'#b01010') : colOf(g.o), w=(big?(onMe?3:2.2):(onMe?2:1.3))*F;
    arrowTo(x, px(g.x),pz(g.z), px(g.dx),pz(g.dz), col, w, onMe?[7*F,5*F]:big?[5*F,4*F]:null);
    if(onMe && big){ const X=px(g.dx), Z=pz(g.dz), r=(9+blink*4)*F; x.strokeStyle='#ff3a2a'; x.lineWidth=2.5*F; x.beginPath(); x.arc(X,Z,r,0,7); x.stroke(); } }
  // 2) Gruppen (nur große Karte): Wappen-Kreis in Volksfarbe, Schwerter bei Kriegern, Zahl daneben
  let MG=gs; if(big && CM){ const by={}; for(const g of gs){ const q=G.players[g.o]; if(!q||!q.tc) continue; const c=by[g.o]||(by[g.o]={o:g.o, x:q.tc.x, z:q.tc.z, n:0, sol:0, fight:0, mv:0}); c.n+=g.n; c.sol+=g.sol; c.fight+=g.fight; } MG=Object.values(by); }   // ganze Welt: ein Wappen je Land am Stadtzentrum
  if(big && LY.m) MG=MG.filter(g=>mine(g.o)); if(big && !LY.t) MG=[];
  if(big){ const M=MG.map(g=>({g, X0:px(g.x), Z0:pz(g.z), X:px(g.x), Z:pz(g.z), r:Math.min(17, 9+Math.sqrt(g.n)*1.2)*F}));
    // V1.0: nichts darf sich überlagern – wichtige Gruppen (deine, Kämpfe, große) bekommen das Bild, eine leicht verschobene Lage ist erlaubt;
    // findet eine kleinere Gruppe keinen freien Platz, wird sie nur als kleiner Punkt in Volksfarbe gezeigt
    M.sort((p,q)=>((q.g.o===0)-(p.g.o===0)) || ((q.g.fight>0)-(p.g.fight>0)) || (q.g.n-p.g.n));
    const placed=[], gap=10*F;
    for(const m of M){ const free=(X,Z)=>placed.every(o=>Math.hypot(o.X-X,o.Z-Z) >= o.R+m.r+gap);
      let ok=free(m.X,m.Z); if(!ok) for(const k of [.7,1.1,1.5]) { for(let a=0;a<6.28 && !ok;a+=.785){ const X=m.X0+Math.cos(a)*m.r*k*2, Z=m.Z0+Math.sin(a)*m.r*k*2; if(free(X,Z)){ m.X=X; m.Z=Z; ok=true; } } if(ok) break; }
      m.dot=!ok; if(ok) placed.push({X:m.X,Z:m.Z,R:m.r+9*F}); }   // Ring und Zahl gehören mit zum Platz
    G.__mbox=[];
    for(const m of M){ const g=m.g, col=colOf(g.o);
      if(m.dot){ x.fillStyle=col; x.strokeStyle='rgba(0,0,0,.8)'; x.lineWidth=1.6*F; x.beginPath(); x.arc(m.X0,m.Z0,4*F,0,7); x.fill(); x.stroke(); continue; }
      if(Math.hypot(m.X-m.X0,m.Z-m.Z0)>3*F){ x.strokeStyle='rgba(0,0,0,.7)'; x.lineWidth=2.4*F; x.beginPath(); x.moveTo(m.X0,m.Z0); x.lineTo(m.X,m.Z); x.stroke(); x.strokeStyle=col; x.lineWidth=1.2*F; x.stroke(); x.fillStyle=col; x.beginPath(); x.arc(m.X0,m.Z0,2.6*F,0,7); x.fill(); }
      medal(x, m.X, m.Z, m.r, col, g.sol>=g.n/2?'krieger':'bauer', g.o===0, g.n, F);
      const st=g.o===0?'me':(G.dip[g.o]&&G.dip[g.o].state)||'neutral', rc=st==='me'?'#ffd24a':st==='ally'?'#3fd65a':st==='enemy'?'#ff3a2a':'#b9b9b9';   // V1.0: Ring = Beziehung
      x.strokeStyle='rgba(0,0,0,.75)'; x.lineWidth=4.2*F; x.beginPath(); x.arc(m.X,m.Z,m.r+5.2*F,0,7); x.stroke(); x.strokeStyle=rc; x.lineWidth=2.4*F; x.stroke();
      const R=m.r+7*F; G.__mbox.push([m.X-R,m.Z-R,m.X+R,m.Z+R+8*F]); } }
  // 3) Kämpfe: blinkende gekreuzte Schwerter
  for(const g of gs){ if(!g.fight) continue; const X=px(g.x), Z=pz(g.z)-(big?(Math.min(15,5+Math.sqrt(g.n)*2.2)+9)*F:0), r=big?(8+blink*3)*F:3+blink*2.5;
    const KI=medalImg('kampf'); if(big && KI.complete && KI.naturalWidth){ const sz=r*2.6; x.drawImage(KI,X-sz/2,Z-sz/2,sz,sz); continue; }
    x.fillStyle='rgba(180,20,10,'+(.55+.4*blink)+')'; x.beginPath(); x.arc(X,Z,r,0,7); x.fill(); swordsIcon(x,X,Z,r*.75,'#ffe9b0'); } }
// V3.97: wie in Empire Earth 2 – wird dein Gebiet angegriffen, blinkt es rot auf der Karte; wo du selbst angreifst, leuchtet das Gebiet orange
function drawAlarm(x, px, pz, F){ if(!G.reg) return; const now=G.t, bl=.5+.5*Math.sin(now*7);
  const draw=(M,fill,stroke,dur)=>{ if(!M) return; for(const id in M){ if(now-M[id]>dur){ delete M[id]; continue; } const k=1-(now-M[id])/dur;
      x.beginPath(); for(const P of regLoops(+id)){ P.forEach((p,i)=>i?x.lineTo(px(p[0]),pz(p[1])):x.moveTo(px(p[0]),pz(p[1]))); x.closePath(); }
      x.globalAlpha=(.18+.3*bl)*k; x.fillStyle=fill; x.fill('evenodd'); x.globalAlpha=Math.min(1,.5+.5*bl)*Math.max(.4,k); x.strokeStyle=stroke; x.lineWidth=2.2*F; x.stroke(); x.globalAlpha=1; } };
  draw(G.atkR,'#ff9a2a','#ffc24a',12);
  draw(G.alarmR,'#ff1a1a','#ff3a2a',15);
  const A=G.alarmAt; if(A && now-A.t<15){ const X=px(A.x), Z=pz(A.z), r=(6+bl*6)*F; x.strokeStyle='#fff'; x.lineWidth=2*F; x.beginPath(); x.arc(X,Z,r+3*F,0,7); x.stroke(); x.strokeStyle='#ff2a2a'; x.lineWidth=2.5*F; x.beginPath(); x.arc(X,Z,r,0,7); x.stroke(); } }
// V4.00: heutige Ländergrenzen als feine Linien (ohne Namen) – so sieht man, wo Deutschland, die Türkei … liegen
function ctryW(){ if(G.ctryW) return G.ctryW; const out=[]; if(typeof CTRY_P==='undefined') return (G.ctryW=out);
  for(const c of CTRY_P) for(const r of c){ const n=r.length/2, a=new Float32Array(n*2); for(let k=0;k<n;k++){ a[2*k]=fromLon(r[2*k]/20); a[2*k+1]=fromLat(r[2*k+1]/20); } out.push(a); }
  return (G.ctryW=out); }
function drawBorders(x, px, pz, lw, alpha){ const v=G.bVar||({A:'C',B:'A',C:'A'})[G.mapStyle||'C']; x.save(); x.lineJoin='round';
  x.beginPath(); for(const a of ctryW()){ for(let k=0;k<a.length;k+=2){ const X=px(a[k]), Z=pz(a[k+1]); k?x.lineTo(X,Z):x.moveTo(X,Z); } x.closePath(); }
  if(v==='A'){ x.strokeStyle='rgba(255,246,220,'+alpha+')'; x.lineWidth=lw; x.stroke(); }
  else if(v==='B'){ x.setLineDash([lw*4,lw*3]); x.strokeStyle='rgba(240,200,110,'+Math.min(1,alpha*1.5)+')'; x.lineWidth=lw*1.3; x.stroke(); }
  else { x.strokeStyle='rgba(40,24,10,'+Math.min(1,alpha*1.4)+')'; x.lineWidth=lw*2.4; x.stroke(); x.strokeStyle='rgba(255,236,190,'+alpha*.8+')'; x.lineWidth=lw*.8; x.stroke(); }
  x.restore(); }
function buildBorders3D(){ if(G.border3D || !G.reg || !G.reg.cr) return; const P=[];
  for(const a of ctryW()){ const n=a.length/2; for(let k=0;k<n;k++){ const k2=(k+1)%n, x1=a[2*k], z1=a[2*k+1], x2=a[2*k2], z2=a[2*k2+1], L=Math.hypot(x2-x1,z2-z1), st=Math.max(1,Math.ceil(L/6));
      for(let t=0;t<st;t++){ const ax=x1+(x2-x1)*t/st, az=z1+(z2-z1)*t/st, bx=x1+(x2-x1)*(t+1)/st, bz=z1+(z2-z1)*(t+1)/st; P.push(ax,Math.max(getH(ax,az),WATER_Y)+.8,az, bx,Math.max(getH(bx,bz),WATER_Y)+.8,bz); } } }
  const g=new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P,3));
  const v=G.bVar||'A', M = v==='B' ? new T.LineDashedMaterial({color:0xf0c86e, dashSize:4, gapSize:3, transparent:true, opacity:.8, depthWrite:false}) : new T.LineBasicMaterial({color:v==='C'?0x2a1808:0xfff2d0, transparent:true, opacity:.6, depthWrite:false});
  const L=new T.LineSegments(g, M); if(v==='B') L.computeLineDistances(); L.renderOrder=3; L.frustumCulled=false; G.scene.add(L); G.border3D=L; }
function bmDraw(){
  const ov=$('#bigmap'); if(!ov || ov.classList.contains('hidden')) return; bmClamp();
  const c=ov.querySelector('canvas'), W=c.width, H=c.height, x=c.getContext('2d'), V=bmV(), ww=G.NX/V.z, hh=G.NZ/V.z, L=V.cx-ww/2, Tp=V.cz-hh/2;
  const B=bmBase(), k=B.width/G.NX; x.imageSmoothingEnabled=true; x.imageSmoothingQuality='high'; x.clearRect(0,0,W,H);
  x.drawImage(B,(L+G.NX/2)*k,(Tp+G.NZ/2)*k,ww*k,hh*k,0,0,W,H);
  const s=W/ww, px=v=>(v-L)*s, pz=v=>(v-Tp)*s, inV=(X,Z,m)=>X>-m&&Z>-m&&X<W+m&&Z<H+m;
  bmDetail(x, L, Tp, ww, hh, W, s);
  drawBorders(x, px, pz, Math.max(1, W/(c.clientWidth||W)*1.2), .55);
  // Beim Hineinzoomen: alle Gebäude und Krieger sichtbar
  if(V.z>=3){ for(const b of G.builds){ if(b.dead || b.kind==='road') continue; const X=px(b.x), Z=pz(b.z), r=Math.max(V.z>=8?5:3,b.size*s*.5); if(!inV(X,Z,r)) continue;
      x.fillStyle='#'+COLORS[b.owner].toString(16).padStart(6,'0'); x.fillRect(X-r,Z-r,r*2,r*2); x.strokeStyle='#000'; x.lineWidth=1; x.strokeRect(X-r,Z-r,r*2,r*2); }
    if(V.z>=10) for(const u of G.units){ if(u.dead||u.inside) continue; const X=px(u.x), Z=pz(u.z); if(!inV(X,Z,4)) continue; const d=isSoldier(u)?4:3;
      x.fillStyle='#000'; x.fillRect(X-d/2-1,Z-d/2-1,d+2,d+2); x.fillStyle='#'+COLORS[u.owner].toString(16).padStart(6,'0'); x.fillRect(X-d/2,Z-d/2,d,d); } }
  x.font='bold '+Math.round(W/90)+'px system-ui'; x.textAlign='center';
  for(const b of G.builds){ if(b.kind!=='tc' || b.built<1) continue; const X=px(b.x), Z=pz(b.z); if(!inV(X,Z,60)) continue; const col='#'+COLORS[b.owner].toString(16).padStart(6,'0');
    x.fillStyle=col; x.strokeStyle='#000'; x.lineWidth=2; x.beginPath(); x.arc(X,Z,Math.max(4,W/260),0,7); x.fill(); x.stroke();
    if(b===G.players[b.owner].tc && V.z>=3) (G.__tcn||(G.__tcn=[])).push([NM(G.players[b.owner]), X, Z-W/110, x.font]); }   // V1.0: Namen erst nach den Figuren – nur wo Platz ist
  // Befehle an Verbündete: Fahne/Kriegssymbol am Ziel, Linie von ihrer Stadt
  for(const o of (G.allyOrders||[])){ const P=G.players[o.i], col='#'+COLORS[o.i].toString(16).padStart(6,'0'), tc=P.tc, ox=o.tgt&&!o.tgt.dead?o.tgt.x:o.x, oz=o.tgt&&!o.tgt.dead?o.tgt.z:o.z;
    if(tc){ x.setLineDash([6,5]); x.strokeStyle=col; x.lineWidth=2.5; x.beginPath(); x.moveTo(px(tc.x),pz(tc.z)); x.lineTo(px(ox),pz(oz)); x.stroke(); x.setLineDash([]); }
    const R0=Math.max(9,W/70), X0=px(ox), Z0=pz(oz); x.fillStyle=o.kind==='attack'?'rgba(200,30,30,.9)':'rgba(30,140,50,.9)'; x.strokeStyle='#fff'; x.lineWidth=3; x.beginPath(); x.arc(X0,Z0,R0,0,7); x.fill(); x.stroke();
    x.strokeStyle=col; x.lineWidth=2; x.beginPath(); x.arc(X0,Z0,R0+4,0,7); x.stroke();
    x.font='bold '+Math.round(R0*1.15)+'px system-ui'; x.textBaseline='middle'; x.fillStyle='#fff'; x.fillText(o.kind==='attack'?'⚔':'🛡',X0,Z0+1); x.textBaseline='alphabetic'; }
  { const own=[]; if(G.reg) for(const [id,o] of G.reg.owner) if(o===0) own.push(id);   // V1.0: eigenes Gebiet leuchtet in deiner Farbe
    if(own.length){ x.save(); x.fillStyle=colOf(0); x.globalAlpha=.22+.06*Math.sin(G.t*2); for(const id of own){ const P=regPoly(id); if(!P||!P.length) continue; x.beginPath(); P.forEach((q,i)=>i?x.lineTo(px(q[0]),pz(q[1])):x.moveTo(px(q[0]),pz(q[1]))); x.closePath(); x.fill(); }
      x.globalAlpha=.9; x.strokeStyle=colOf(0); x.lineWidth=2*W/(c.clientWidth||W); for(const id of own){ const P=regPoly(id); if(!P||!P.length) continue; x.beginPath(); P.forEach((q,i)=>i?x.lineTo(px(q[0]),pz(q[1])):x.moveTo(px(q[0]),pz(q[1]))); x.closePath(); x.stroke(); } x.restore(); } }
  G.__noLbl=1; drawAtlas(x, px, pz, W, W/(c.clientWidth||W), V.z); G.__noLbl=0;
  drawAlarm(x, px, pz, W/(c.clientWidth||W));
  { const TN=G.__tcn||[]; G.__tcn=null; G.__tcnL=TN; }
  G.__mbox=[]; G.__lbox=[]; if(V.z<10) drawWar(x, px, pz, s, true, {L, T:Tp, w:ww, h:hh, f:W/(c.clientWidth||W), f0:1, z:V.z, lay:bmLay()}); else drawWar(x, px, pz, s, false, null);
  for(const [t,X,Z,fnt] of (G.__tcnL||[])){ x.font=fnt; x.textAlign='center'; const w=x.measureText(t).width/2+3, h=W/90, bx=[X-w,Z-h,X+w,Z+h*.4];
    if((G.__mbox||[]).concat(G.__lbox||[]).some(m=>m[0]<bx[2]&&m[2]>bx[0]&&m[1]<bx[3]&&m[3]>bx[1])) continue; G.__lbox.push(bx);
    x.lineWidth=3; x.strokeStyle='rgba(0,0,0,.75)'; x.strokeText(t,X,Z); x.fillStyle='#fff'; x.fillText(t,X,Z); }
  if(bmLay().h) drawTrips(x, px, pz, W/300);
  if(bmLay().h){ const F=W/(c.clientWidth||W);   // V1.0: Flöße unterwegs (deine und die zu dir) mit Linie zum Ziel
    for(const bt of (G.boats||[])){ const L2=bt.tr; if(!L2 || !(bt.owner===0 || L2.to===0)) continue; const D=trGoal(bt), X=px(bt.x), Z=pz(bt.z), col=colOf(bt.owner);
      x.save(); x.setLineDash([4*F,3*F]); x.strokeStyle='rgba(0,0,0,.6)'; x.lineWidth=3*F; x.beginPath(); x.moveTo(X,Z); x.lineTo(px(D.x),pz(D.z)); x.stroke(); x.strokeStyle=col; x.lineWidth=1.5*F; x.stroke(); x.restore();
      const r=4.5*F*(1+.2*Math.sin(G.t*5)); x.fillStyle=col; x.strokeStyle='#8fd8ff'; x.lineWidth=2*F; x.beginPath(); x.arc(X,Z,r,0,7); x.fill(); x.stroke(); } }
  { const zb=ov.querySelector('.bm-zoom'), cr=c.getBoundingClientRect(), F=W/(c.clientWidth||W), av=(G.__mbox||[]).slice(); if(zb){ const r=zb.getBoundingClientRect(); av.push([(r.left-cr.left-6)*F,(r.top-cr.top-6)*F,(r.right-cr.left+6)*F,(r.bottom-cr.top+6)*F]); }
    drawContLabels(x, px, pz, W, F, V.z, av); }
  { const has=G.players.some((p,i)=>i>0 && G.dip[i] && G.dip[i].state==='ally'); ov.querySelector('.bm-tip').textContent = has ? 'Tippe auf einen Ort oder ein feindliches Gebäude: hinspringen oder Verbündete schicken · zwei Finger zoomen' : 'Tippe auf die Karte, um dorthin zu springen · zwei Finger zoomen'; }
  // Sichtbereich der Kamera
  const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b2])=>groundAtNDC(a,b2)).filter(Boolean);
  if(pts.length===4){ x.strokeStyle='#fff'; x.lineWidth=2; x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(px(p.x),pz(p.z)):x.moveTo(px(p.x),pz(p.z))); x.closePath(); x.stroke(); }
  const zl=ov.querySelector('.bm-zoom'); if(zl) zl.dataset.z=V.z;
}
// Feindliches Gebäude unter dem Finger (für das Kriegssymbol)
function bmBuildingAt(wx, wz){ const V=bmV(), tol=Math.max(4, 14*G.NX/V.z/ ($('#bigmap canvas').getBoundingClientRect().width||600)); let best=null, bd=1e9;
  for(const b of G.builds){ if(b.dead||b.kind==='road'||!hostile(0,b.owner)) continue; const d=Math.hypot(b.x-wx,b.z-wz)-b.size*.5; if(d<tol && d<bd){ bd=d; best=b; } } return best; }
function bmInput(ov){
  const c=ov.querySelector('canvas'), P=new Map(); let drag=0, pinch=null, last=null;
  c.style.touchAction='none';
  c.addEventListener('pointerdown', e=>{ try{ c.setPointerCapture(e.pointerId); }catch(_){} P.set(e.pointerId,{x:e.clientX,y:e.clientY}); drag=0; last={x:e.clientX,y:e.clientY};
    if(P.size===2){ const [a,b]=[...P.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y), z:bmV().z}; drag=99; } });
  c.addEventListener('pointermove', e=>{ if(!P.has(e.pointerId)) return; P.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(P.size>=2 && pinch){ const [a,b]=[...P.values()], d=Math.hypot(a.x-b.x,a.y-b.y), m={clientX:(a.x+b.x)/2, clientY:(a.y+b.y)/2}, [wx,wz]=bmWorld(m); bmZoom(pinch.z*d/pinch.d/bmV().z, wx, wz); bmDraw(); return; }
    const dx=e.clientX-last.x, dy=e.clientY-last.y; drag+=Math.abs(dx)+Math.abs(dy); last={x:e.clientX,y:e.clientY};
    if(drag>6 && bmV().z>1){ const r=c.getBoundingClientRect(), V=bmV(); V.cx-=dx/r.width*G.NX/V.z; V.cz-=dy/r.height*G.NZ/V.z; bmDraw(); } });
  const up=e=>{ const was=P.has(e.pointerId); P.delete(e.pointerId); if(P.size<2) pinch=null; if(!was || P.size>0 || drag>6) return;
    const [wx,wz]=bmWorld(e);
    const hasAlly=G.players.some((p,i)=>i>0 && G.dip[i] && G.dip[i].state==='ally');
    G.bmSel=-1; const wr=ov.querySelector('.bm-win').getBoundingClientRect();
    if(hasAlly){ allyPopup(ov, wx, wz, e.clientX-wr.left, e.clientY-wr.top, bmBuildingAt(wx,wz)); return; }
    G.camS.x=wx; G.camS.z=wz; if(G.farView) G.camS.dist=Math.min(G.camS.dist,60); ov.classList.add('hidden'); };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', e=>{ P.delete(e.pointerId); pinch=null; });
  c.addEventListener('wheel', e=>{ e.preventDefault(); const [wx,wz]=bmWorld(e); bmZoom(e.deltaY<0?1.25:.8, wx, wz); bmDraw(); }, {passive:false});
}
function openBigMap(){
  EE.click(); let ov=$('#bigmap');
  if(!ov){ ov=document.createElement('div'); ov.id='bigmap';
    ov.innerHTML='<div class="bm-win"><button class="bm-x" aria-label="Schließen">✕</button><div class="bm-head">Weltkarte<span class="bm-wpop"></span><span class="bm-mode"></span></div><div class="bm-pop hidden"></div><div class="bm-body"><canvas></canvas><div class="bm-leg"></div></div><small class="bm-tip">Tippe auf die Karte, um dorthin zu springen</small></div>';
    ov.addEventListener('pointerup', e=>{ if(e.target===ov){ EE.click(); ov.classList.add('hidden'); } });   // daneben tippen schließt
    document.body.appendChild(ov);
    ov.querySelector('.bm-x').onclick=()=>{ EE.click(); ov.classList.add('hidden'); };
    ov.querySelectorAll('.bm-m').forEach(b=>b.onclick=()=>{ EE.click(); G.bmMode=b.dataset.m; ov.querySelectorAll('.bm-m').forEach(o=>o.classList.toggle('on',o===b)); ov.querySelector('.bm-pop').classList.add('hidden');
      ov.querySelector('.bm-tip').textContent = G.bmMode==='ally' ? 'Tippe auf den Ort, wohin deine Verbündeten ziehen sollen' : 'Tippe auf die Karte, um dorthin zu springen'; });
    bmInput(ov);
    { const z=document.createElement('div'); z.className='bm-zoom'; z.innerHTML='<button data-z="in" aria-label="Hineinzoomen">＋</button><button data-z="out" aria-label="Herauszoomen">−</button><button data-z="all" aria-label="Ganze Welt">⟲</button><i class="bm-sep"></i><button data-ly="t" aria-label="Truppen"><img src="ui/bm_truppen.png" alt=""></button><button data-ly="h" aria-label="Handel"><img src="ui/bm_handel.png" alt=""></button><button data-ly="m" aria-label="Nur ich und Verbündete"><img src="ui/bm_buendnis.png" alt=""></button>';
      ov.querySelector('.bm-body').style.position='relative'; ov.querySelector('.bm-body').appendChild(z);
      const lyUp=()=>z.querySelectorAll('[data-ly]').forEach(b=>b.classList.toggle('on', !!bmLay()[b.dataset.ly])); lyUp();
      z.querySelectorAll('[data-ly]').forEach(bt=>bt.onclick=e=>{ e.stopPropagation(); EE.click(); const L=bmLay(); L[bt.dataset.ly]=L[bt.dataset.ly]?0:1; try{ localStorage.setItem('ee_bmlay',JSON.stringify(L)); }catch(_){} lyUp(); bmDraw();
        EE.toast({t:'Truppen',h:'Handelsrouten',m:'Nur du und Verbündete'}[bt.dataset.ly]+(L[bt.dataset.ly]?' an':' aus')); });
      z.querySelectorAll('[data-z]').forEach(bt=>bt.onclick=e=>{ e.stopPropagation(); EE.click(); const V=bmV(); if(bt.dataset.z==='all'){ V.z=1; V.cx=0; V.cz=0; } else bmZoom(bt.dataset.z==='in'?2:.5); bmDraw(); }); }
  }
  ov.classList.remove('hidden');
  { const wp=ov.querySelector('.bm-wpop'); if(wp) wp.innerHTML='<img src="ui/m_welt.png" alt="">Welt: '+worldNow()+' / '+worldMax()+' Menschen'; }   // V1.0: Gesamtbevölkerung der Welt
  const c=ov.querySelector('canvas'), W=Math.min(1600, G.miniBase.width*2.5), H=Math.round(W*G.NZ/G.NX); c.width=W; c.height=H;
  bmDraw();
  // Legende: jedes Volk mit Farbe und Zahl der Gebiete
  const cnt={}; if(G.reg) for(const o of G.reg.owner.values()) cnt[o]=(cnt[o]||0)+1;
  const relC=i=>i===0?'me':(G.dip[i]&&G.dip[i].state)||'neutral';
  ov.querySelector('.bm-leg').innerHTML = G.players.map((p,i)=>p.out?'':`<span class="bl r-${relC(i)}" data-bp="${i}"><i style="background:#${COLORS[i].toString(16).padStart(6,'0')}"></i>${dipFlag(p)}<b>${NM(p)}${i===0?' (du)':''}</b><em>${'●'.repeat((p.diff|0)+1)}${'○'.repeat(2-(p.diff|0))}</em><small>🚩${cnt[i]||0}</small></span>`).join('');
  ov.querySelectorAll('.bm-leg [data-bp]').forEach(e=>e.onclick=ev=>{ ev.stopPropagation(); const P=G.players[+e.dataset.bp], t=P&&P.tc; if(!t) return; EE.click(); const V=bmV(); V.z=Math.max(V.z,3); V.cx=t.x; V.cz=t.z; bmDraw(); });   // V1.0: Land antippen = hinspringen
  // Fenster genau um die Karte zuschneiden: Karte so groß wie möglich, Rahmen liegt eng an
  { const leg=ov.querySelector('.bm-leg'), body=ov.querySelector('.bm-body');
    const availW=innerWidth-28-24, availH=innerHeight-28-22, fixH=ov.querySelector('.bm-head').offsetHeight+ov.querySelector('.bm-tip').offsetHeight+5*2+16;
    // Legende rechts daneben, so viele Spalten wie für die volle Höhe nötig; Karte bekommt den Rest (nie breiter als der Bildschirm)
    const n=G.players.length, sp=leg.querySelector('span'), rowH=Math.max(14,(sp&&sp.offsetHeight)||15)+2, maxW=leg.querySelectorAll('span').length?Math.max(...[...leg.querySelectorAll('span')].map(e=>e.scrollWidth)):120;
    const colW=Math.min(170, maxW+10), legH=Math.max(rowH, availH-fixH), cols=Math.max(1,Math.ceil(n*rowH/legH)), legW=cols*colW;
    let cw=Math.floor(Math.min(availW-legW-12, (availH-fixH)*W/H)), ch;
    if(cw<availW*.45){ cw=Math.floor(Math.min(availW, (availH-fixH)*W/H)); leg.style.display='none'; } else leg.style.display='';   // zu wenig Platz: nur die Karte
    ch=Math.floor(cw*H/W);
    c.style.width=cw+'px'; c.style.height=ch+'px'; leg.style.height=Math.min(legH, Math.max(ch, Math.ceil(n/cols)*rowH))+'px'; leg.style.width=legW+'px'; leg.style.columnCount=cols; }
}
function drawMinimap(){
  const cv=$('#mini'); if(!cv) return; const x=cv.getContext('2d'), W=cv.width, H=cv.height, s=W/G.NX;
  if(!G.miniFlat || G.miniFlat.width!==W){ const c=G.miniFlat=document.createElement('canvas'); c.width=W; c.height=H; const y=c.getContext('2d'); y.drawImage(G.miniBase,0,0,W,H); flat2D(y,W,H); }   // V4.04: Minikarte flach (2D) wie die Weltkarte
  x.drawImage(G.miniFlat,0,0,W,H);
  const px=v=>(v+G.NX/2)*s, pz=v=>(v+G.NZ/2)*s;
  // Rohstoff-Punkte (Gold, Metall, Öl) nur alle paar Sekunden neu in eine eigene Ebene zeichnen
  G.miniResT=(G.miniResT||0)-1;
  if(!G.miniRes || G.miniResT<=0){ G.miniResT=15; const c=G.miniRes||(G.miniRes=document.createElement('canvas')); c.width=W; c.height=H; const y=c.getContext('2d'); y.clearRect(0,0,W,H);
    for(const r of G.res){ if(!r.alive||r.deer||r.kind==='wood'||r.kind==='food'||r.kind==='stone') continue; y.fillStyle = r.kind==='gold'?'#ffd24a':r.kind==='metal'?'#c87a4a':r.kind==='oil'?'#111':'#d0d4d8'; y.fillRect(px(r.x)-1,pz(r.z)-1,2,2); } }
  /* V1.1 Leistung: Grenzen, Gebiete und Gebäude ändern sich selten – in eine feste Ebene, nur alle paar Sekunden (oder bei neuem/abgerissenem Gebäude) neu malen. Einheiten bleiben live. */
  { const nB=G.builds.length+G.builds.reduce((a,b)=>a+(b.dead?1:0),0)*7919;
    G.miniStatT=(G.miniStatT||0)-1;
    if(!G.miniStat || G.miniStat.width!==W || G.miniStat.height!==H || G.miniStatT<=0 || G.miniStatN!==nB){ G.miniStatT=12; G.miniStatN=nB;
      const c=G.miniStat||(G.miniStat=document.createElement('canvas')); c.width=W; c.height=H; const y=c.getContext('2d'); y.clearRect(0,0,W,H);
      y.drawImage(G.miniRes,0,0); drawBorders(y, px, pz, .7, .45); if(G.reg) drawRegionsMini(y, px, pz);
      const by={}; for(const b of G.builds){ if(b.dead) continue; (by[b.owner]||(by[b.owner]=[])).push(b); }
      y.strokeStyle='#000'; y.lineWidth=1;
      for(const o in by){ y.fillStyle='#'+COLORS[o].toString(16).padStart(6,'0'); y.beginPath(); for(const b of by[o]){ const z=Math.max(3,b.size*s); y.rect(px(b.x)-z/2,pz(b.z)-z/2,z,z); } y.fill(); y.stroke(); } }
    x.drawImage(G.miniStat,0,0); }
  // Einheiten wie in Empire Earth 2: bewegen sich live, eigene größer mit dunklem Rand, Ausgewählte weiß
  const sel=new Set(G.sel||[]);
  { const grp={}, own=[];   // V1.1 Leistung: Punkte je Farbe gebündelt malen (gleiches Aussehen)
    for(const u of G.units){ if(u.dead || u.inside) continue; const k=sel.has(u)?'#ffffff':'#'+COLORS[u.owner].toString(16).padStart(6,'0'); (grp[k]||(grp[k]=[])).push(u); if(u.owner===0) own.push(u); }
    x.fillStyle='#000'; x.beginPath(); for(const u of own){ const X=px(u.x), Z=pz(u.z); x.rect(X-2.2,Z-2.2,4.4,4.4); } x.fill();
    for(const k in grp){ x.fillStyle=k; x.beginPath(); for(const u of grp[k]){ const d=u.owner===0?3:2.4; x.rect(px(u.x)-d/2,pz(u.z)-d/2,d,d); } x.fill(); } }
  if((performance.now()/350|0)%2){ x.strokeStyle='#ff2a2a'; x.lineWidth=2;   // V3.36: letzte Krieger eines Volkes ohne Stadtzentrum blinken rot
    for(const u of G.units){ if(u.dead || u.owner===0 || !G.players[u.owner] || !G.players[u.owner].lastStand || !isSoldier(u)) continue; x.beginPath(); x.arc(px(u.x),pz(u.z),5,0,6.29); x.stroke(); } }
  drawAlarm(x, px, pz, W/150);
  drawWar(x, px, pz, s, false, null);
  drawTrips(x, px, pz, 1);
  { const ab=$('#alarmJump'); if(ab){ const on=!!(G.alarmAt && G.t-G.alarmAt.t<15); ab.classList.toggle('hidden',!on); } }   // V2.66: Lieferungen und Handel sichtbar
  const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>groundAtNDC(a,b)).filter(Boolean);
  if(pts.length===4){ x.strokeStyle='#fff'; x.lineWidth=1.5; x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(px(p.x),pz(p.z)):x.moveTo(px(p.x),pz(p.z))); x.closePath(); x.stroke(); }
}
/* ---------- Übersicht beim Herauszoomen: Fahnen über Städten, Punkte für Einheiten ---------- */
/* V4.19: Namensschild beim Herauszoomen – ⚔ = Krieg mit dir, 🤝 = verbündet */
function drawBanner(B){ const p=B.p, i=p.id, st=i===0?'me':(G.dip&&G.dip[i]?G.dip[i].state:'neutral'); B.st=st;
  const c=B.c, x=c.getContext('2d'), col='#'+COLORS[i].toString(16).padStart(6,'0'); x.clearRect(0,0,c.width,c.height);
  const nm=NM(p)+(i===0?' (Du)':''); x.font='bold 30px Georgia, serif'; const tw=Math.min(x.measureText(nm).width, 200), ic=st==='enemy'||st==='ally', W=Math.min(318, 46+tw+(ic?62:14));
  x.fillStyle=st==='enemy'?'rgba(60,8,6,.9)':st==='ally'?'rgba(8,40,14,.9)':'rgba(10,15,34,.85)'; x.beginPath(); x.roundRect(2,2,W-4,68,14); x.fill();
  x.fillStyle=col; x.fillRect(10,12,16,48);
  x.strokeStyle=st==='enemy'?'#e0503f':st==='ally'?'#5fbf6a':col; x.lineWidth=4; x.beginPath(); x.roundRect(2,2,W-4,68,14); x.stroke();
  x.fillStyle='#fff7e2'; x.textBaseline='middle'; x.fillText(nm,36,37,200);
  if(ic){ x.font='38px sans-serif'; x.textAlign='center'; x.fillText(st==='enemy'?'⚔️':'🤝', W-32, 39); x.textAlign='left'; }
  B.w=W; B.t.needsUpdate=true; }
function buildOverview(){
  G.banners = [];
  G.players.forEach((p,i)=>{
    const c=document.createElement('canvas'); c.width=320; c.height=72;
    const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace;
    const sp=new T.Sprite(new T.SpriteMaterial({map:t, depthTest:false, transparent:true}));
    sp.renderOrder=10; sp.visible=false; G.scene.add(sp); const B={sp,p,c,t,st:null}; G.banners.push(B); drawBanner(B);
  });
  const n=1500, geo=new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array(n*3),3));
  geo.setAttribute('color', new T.BufferAttribute(new Float32Array(n*3),3));
  G.dots = new T.Points(geo, new T.PointsMaterial({size:6, sizeAttenuation:false, vertexColors:true, depthTest:false}));
  G.dots.renderOrder=9; G.dots.frustumCulled=false; G.dots.visible=false; G.scene.add(G.dots);
}
function updateOverview(){
  const far = G.farView;
  if(G.lastFar!==far){ G.lastFar=far; for(const r of G.res) if(r.mesh && !r.mesh.inst) r.mesh.visible=!far; for(const u of G.units) u.mesh.visible=!far; batchesUpdate(true); }
  for(const B of G.banners){ const {sp,p}=B;
    sp.visible = far && p.tc;
    if(sp.visible){ const st=p.id===0?'me':(G.dip&&G.dip[p.id]?G.dip[p.id].state:'neutral'); if(st!==B.st) drawBanner(B);
      const sc=G.camS.dist*.035; sp.scale.set(sc*320/72,sc,1); sp.center.set((B.w||320)/640,0); sp.position.set(p.tc.x, p.tc.mesh.position.y+4, p.tc.z); }
  }
  G.dots.visible = far;
  if(far){
    const pa=G.dots.geometry.attributes.position, ca=G.dots.geometry.attributes.color, c=new T.Color();
    let i=0; for(const u of G.units){ if(i>=pa.count) break; pa.setXYZ(i,u.x,getH(u.x,u.z)+1,u.z); c.setHex(COLORS[u.owner]); ca.setXYZ(i,c.r,c.g,c.b); i++; }
    G.dots.geometry.setDrawRange(0,i); pa.needsUpdate=true; ca.needsUpdate=true;
  }
}
const _ray = new T.Raycaster(), _v2 = new T.Vector2(), _plane = new T.Plane(new T.Vector3(0,1,0),0), _v3 = new T.Vector3();
function groundAtNDC(a,b){ _v2.set(a,b); _ray.setFromCamera(_v2,G.cam); _plane.constant=-getH(G.camS.x,G.camS.z); return _ray.ray.intersectPlane(_plane,_v3) ? _v3.clone() : null; }
function groundAt(sx,sy){
  _v2.set(sx/G.W*2-1, -(sy/G.H)*2+1); _ray.setFromCamera(_v2,G.cam);
  // Strahl über das Höhenfeld laufen lassen (genau und schnell, egal ob grob oder fein gezeichnet)
  const o=_ray.ray.origin, d=_ray.ray.direction, maxT=G.cam.far;
  let t=0, prev=0;
  for(let k=0;k<600 && t<maxT;k++){
    const x=o.x+d.x*t, y=o.y+d.y*t, z=o.z+d.z*t, h=Math.max(getH(x,z), WATER_Y);
    if(y<=h){ let a=prev, b=t; for(let q=0;q<14;q++){ const m=(a+b)/2, ym=o.y+d.y*m, xm=o.x+d.x*m, zm=o.z+d.z*m; if(ym<=Math.max(getH(xm,zm),WATER_Y)) b=m; else a=m; }
      return new T.Vector3(o.x+d.x*b, o.y+d.y*b, o.z+d.z*b); }
    prev=t; t += Math.max(.25, (y-h)*.6);
  }
  return groundAtNDC(_v2.x,_v2.y);
}
function toScreen(x,y,z){ _v3.set(x,y,z).project(G.cam); return {x:(_v3.x+1)/2*G.W, y:(1-_v3.y)/2*G.H, ok:_v3.z<1}; }

/* ============================================================
   EINGABE (Touch + Maus)
   ============================================================ */
const P = new Map(); let gesture=null, lastTap={t:0,u:null}, longT=0;
function initInput(){
  const c = $('#gc');
  c.addEventListener('pointerdown', pDown); initPC(c);
  c.addEventListener('pointermove', pMove);
  c.addEventListener('pointerup', pUp);
  c.addEventListener('pointercancel', pUp);
  c.addEventListener('wheel', e=>{ e.preventDefault(); G.camS.dist *= e.deltaY>0?1.1:.9; }, {passive:false});
  c.addEventListener('contextmenu', e=>e.preventDefault());
  const mini = $('#mini');
  const miniGo = e=>{ const r=mini.getBoundingClientRect(); const x=(e.clientX-r.left)/r.width*G.NX-G.NX/2, z=(e.clientY-r.top)/r.height*G.NZ-G.NZ/2; G.camS.x=x; G.camS.z=z; };
  let md=null;
  mini.addEventListener('pointerdown', e=>{ e.preventDefault(); mini.setPointerCapture(e.pointerId); md={x:e.clientX,y:e.clientY,drag:false}; mini.onpointermove=ev=>{ if(Math.hypot(ev.clientX-md.x,ev.clientY-md.y)>8) md.drag=true; if(md.drag) miniGo(ev); }; });
  mini.addEventListener('pointerup', e=>{ mini.onpointermove=null; if(md && !md.drag) openBigMap(); md=null; });
  const aj=$('#alarmJump'); if(aj) aj.onclick=()=>{ const A=G.alarmAt; if(!A) return; EE.click(); G.camS.x=A.x; G.camS.z=A.z; G.camS.dist=Math.min(G.camS.dist,60); };   // V3.97: Space-Taste wie EE2 – zum Angriff springen
}
/* ============================================================
   PC-STEUERUNG wie in Empire Earth 2 (Maus + Tastatur); am Handy bleibt alles Touch
   Maus: Links = auswählen (ziehen = Rahmen, Doppelklick = alle gleichen im Bild, Umschalt = hinzufügen),
         Rechts = Befehl (laufen, angreifen, sammeln, bauen …), rechts ziehen = Karte verschieben,
         Mausrad = zoomen, Mausrad gedrückt = drehen, Bildschirmrand = Karte verschieben
   Tastatur: WASD/Pfeile Kamera, Q/E drehen, +/- zoomen, Strg+1–9 Gruppe speichern, 1–9 Gruppe wählen (2× = hinspringen),
         H Hauptgebäude, . untätiger Bürger, Leertaste zur Auswahl, M Weltkarte, Entf Auswahl aufheben, Esc abbrechen/Menü,
         Baumenü (Bürger gewählt): E Hütte, L Lager, K Kriegerhütte, T Wachturm, Z Stadtzentrum, P Mauer, R Weg
   ============================================================ */
const PC = {keys:new Set(), mx:-1, my:-1, inside:false, groups:{}, lastGrp:{n:0,t:0}, lastClick:{t:0,u:null}};
function pcCommandAt(sx,sy){
  if(G.place){ cancelPlace(); return; }
  { const SB=selBoatList(); if(SB.length){ const g=groundAt(sx,sy); if(g && isWater(g.x,g.z,.2)){ boatsGo(SB,g.x,g.z); return; } } }
  const mine=G.sel.filter(u=>u.owner===0); if(!mine.length) return;
  const hit=pickAt(sx,sy);
  if(hit && hit.u && hit.u.owner===0){ formationMove(mine, hit.u.x, hit.u.z); marker(hit.u.x,hit.u.z,0x7cff7c); return; }
  if(hit && hit.b && hit.b.owner===0 && hit.b.mineR && hit.b.mineR.alive && mine.some(u=>u.kind==='worker')){ mine.filter(u=>u.kind==='worker').forEach(u=>cmdGather(u,hit.b.mineR)); marker(hit.b.x,hit.b.z,0xffffff); return; }
  if(hit && hit.b && hit.b.owner===0 && hit.b.built>=1 && hit.b.hp>=BUILD[hit.b.kind].hp && !BUILD[hit.b.kind].drop && hit.b.kind!=='tower'){ const g=groundAt(sx,sy); if(g){ formationMove(mine,g.x,g.z); marker(g.x,g.z,0x7cff7c); } return; }
  const keep=G.sel.slice(); lastTap={t:0,u:null}; tapAt(sx,sy); if(G.sel.length!==keep.length) select(keep,null);
}
function pcSelectAt(sx,sy,add){
  if(G.place){ tapAt(sx,sy); confirmPlace(); return; }
  { const bh=pickBoat(sx,sy); if(bh){ if(bh.owner===0) boatTapSel(bh,add); else EE.toast('Floß aus '+cn(G.players[bh.owner],1)); return; } }
  const hit=pickAt(sx,sy), now=performance.now();
  if(hit && hit.u && hit.u.owner===0){
    if(now-PC.lastClick.t<350 && PC.lastClick.u && kindKey(PC.lastClick.u)===kindKey(hit.u)){ // Doppelklick: alle gleichen im Bild
      select(G.units.filter(u=>u.owner===0 && kindKey(u)===kindKey(hit.u) && !u.inside && (()=>{const s=toScreen(u.x,getH(u.x,u.z),u.z); return s.ok&&s.x>0&&s.y>0&&s.x<G.W&&s.y<G.H;})()), null);
    } else if(add){ const s=G.sel.includes(hit.u) ? G.sel.filter(u=>u!==hit.u) : [...G.sel.filter(u=>u.owner===0), hit.u]; select(s,null); }
    else select([hit.u],null);
    PC.lastClick={t:now,u:hit.u}; EE.click(); return;
  }
  PC.lastClick={t:now,u:null};
  if(hit && hit.u){ select([],null); EE.toast(UNIT[hit.u.kind].name+' aus '+cn(G.players[hit.u.owner],1)); return; }
  if(hit && hit.b){ tapBuilding(hit.b); return; }
  if(hit && hit.r){ if(!add) select([],null); EE.toast(resTipText(hit.r)); return; }
  if(!add) select([],null);
}
function pcPanel(a){ if(a.startsWith('b-') && !G.buildMenu && !document.querySelector(`#panel [data-a="${a}"]`)){ G.buildMenu=true; drawPanel(); } const b=document.querySelector(`#panel [data-a="${a}"]`); if(b && !b.classList.contains('dim')){ b.click(); return true; } return false; }
function pcKey(e){
  if(!G || G.inMenu || e.target.closest('input,textarea,select')) return;
  const k=e.key.toLowerCase(), ctrl=e.ctrlKey||e.metaKey;
  if(G.follow){ if(k==='escape'){ if(document.pointerLockElement) document.exitPointerLock(); else stopFollow(); return; }
    if(k==='t' || k==='tab'){ e.preventDefault(); takeControl(!G.follow.manual); return; }
    if(G.follow.manual && [' ','w','a','s','d','e','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){ e.preventDefault(); PC.keys.add(k); } return; }
  if(/^[1-9]$/.test(k)){ e.preventDefault();
    if(ctrl){ PC.groups[k]=G.sel.filter(u=>u.owner===0 && !u.dead); EE.toast('Gruppe '+k+' gespeichert ('+PC.groups[k].length+')'); return; }
    const g=(PC.groups[k]||[]).filter(u=>!u.dead && !u.inside); if(!g.length) return; select(g,null);
    const now=performance.now(); if(PC.lastGrp.n===k && now-PC.lastGrp.t<450){ G.camS.x=g[0].x; G.camS.z=g[0].z; } PC.lastGrp={n:k,t:now}; return; }
  if(G.selB===null && G.sel.some(u=>u.owner===0 && u.kind==='worker') && !ctrl){
    const map={e:'b-house', l:'b-store', k:'b-barracks', t:'b-tower', z:'b-tc', p:'b-wall', r:'b-road'};
    if(map[k] && pcPanel(map[k])){ e.preventDefault(); return; }
  }
  if(G.selB && G.selB.owner===0 && !ctrl){ // Gebäude gewählt: B = Bürger, 1. Truppe usw. über Q/W/E? – hier: B/A/S/D-frei halten → Ausbildung mit F, G, V
    const map={f:'worker'}; if(map[k] && pcPanel(map[k])){ e.preventDefault(); return; }
  }
  switch(k){
    case 'h': { const tc=(window.__nextHomeTC||(()=>G.players[0].tc))(); if(tc){ G.camS.x=tc.x; G.camS.z=tc.z; select([],tc); } } break;
    case '.': selectIdle(); break;
    case ' ': e.preventDefault(); { const u=G.sel[0]||G.selB; if(u){ G.camS.x=u.x; G.camS.z=u.z; } } break;
    case 'm': openBigMap(); break;
    case 'delete': select([],null); break;
    case 'escape': { if(G.follow){ stopFollow(); break; } const bm=$('#bigmap'); if(bm && !bm.classList.contains('hidden')){ bm.classList.add('hidden'); break; } if(G.place){ cancelPlace(); break; } if(G.sel.length||G.selB){ select([],null); break; } toMenu(); } break;
    case '+': case '=': G.camS.dist*=.85; break;
    case '-': G.camS.dist*=1.18; break;
    default: PC.keys.add(k); return;
  }
  e.preventDefault();
}
function pcUpdate(dt){
  if(!G || G.inMenu) return;
  if(G.follow) return;   // in der Schulterperspektive steuert WASD die Figur
  const K=PC.keys, sp=G.camS.dist*1.1*dt; let dx=0, dz=0;
  if(K.has('w')||K.has('arrowup')) dz-=1; if(K.has('s')||K.has('arrowdown')) dz+=1; if(K.has('a')||K.has('arrowleft')) dx-=1; if(K.has('d')||K.has('arrowright')) dx+=1;
  // Bildschirmrand (nur Maus, nur wenn das Fenster den Mauszeiger hat)
  if(PC.inside && !P.size && document.fullscreenElement !== undefined){ const m=8; if(PC.mx<m) dx-=1; if(PC.mx>G.W-m) dx+=1; if(PC.my<m) dz-=1; if(PC.my>G.H-m) dz+=1; }
  if(K.has('q')) G.camS.yaw+=1.4*dt; if(K.has('e') && !(G.sel.some(u=>u.kind==='worker'))) G.camS.yaw-=1.4*dt;
  if(dx||dz){ const c=Math.cos(G.camS.yaw), s=Math.sin(G.camS.yaw); G.camS.x += (dx*c + dz*s)*sp; G.camS.z += (-dx*s + dz*c)*sp; }
}
function initPC(c){
  addEventListener('keydown', pcKey);
  addEventListener('keyup', e=>PC.keys.delete(e.key.toLowerCase()));
  addEventListener('blur', ()=>PC.keys.clear());
  c.addEventListener('mousemove', e=>{ PC.mx=e.clientX; PC.my=e.clientY; PC.inside=true;
    if(G && G.place && !G.place.line && !P.size){ const g=groundAt(e.clientX,e.clientY); if(g){ G.place.x=g.x; G.place.z=g.z; } } });   // Bauplatz folgt der Maus
  /* V3.28: wie Empire Earth 2 – mit gewählten Kriegern wird der Mauszeiger über Feinden (Gebäude oder Einheit) zum Schwert */
  let curT=0; c.addEventListener('mousemove', e=>{ const now=performance.now(); if(now-curT<90) return; curT=now;
    let atk=false; try{ if(G && !G.place && !G.inMenu && G.sel.some(u=>u.owner===0 && !u.dead && u.kind!=='ox')){ const h=pickAt(e.clientX,e.clientY); const o=h && (h.b||h.u); atk=!!(o && o.owner!=null && o.owner!==0 && hostile(0,o.owner)); } }catch(_){}
    c.style.cursor = atk ? SWORD_CUR : ''; });
  c.addEventListener('mouseleave', ()=>{ PC.inside=false; });
}
function pDown(e){
  e.preventDefault(); $('#gc').setPointerCapture(e.pointerId);
  if(G && G.follow){ // Third Person: Wischen = umschauen, zwei Finger = Abstand, PC: Klick = Maus fangen / Aktion
    if(e.pointerType==='mouse' && G.follow.manual){ const cv=$('#gc'); if(document.pointerLockElement!==cv){ try{ cv.requestPointerLock(); }catch(_){} } else { G.mouseAct=true; } return; }
    P.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now()}); gesture={type:'look', d0:null}; return; }
  if(e.pointerType==='mouse'){ // PC: Maus wie in Empire Earth 2
    P.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now()});
    gesture = e.button===2 ? {type:'rclick', mouse:true} : e.button===1 ? {type:'rotate', mouse:true} : {type:'tap', mouse:true, add:e.shiftKey};
    return;
  }
  P.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now()});
  if(P.size===1){
    gesture={type:'tap'};
    clearTimeout(longT);
  } else if(P.size===2){
    clearTimeout(longT); hideBox();
    const [a,b]=[...P.values()];
    gesture={type:'two', d:Math.hypot(a.x-b.x,a.y-b.y), ang:Math.atan2(b.y-a.y,b.x-a.x), mx:(a.x+b.x)/2, my:(a.y+b.y)/2};
  }
}
function pMove(e){
  const p = P.get(e.pointerId); if(!p) return;
  const px=p.x, py=p.y; p.x=e.clientX; p.y=e.clientY;
  if(!gesture) return;
  if(gesture.type==='look'){ if(P.size>=2){ const a=[...P.values()], d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y); if(gesture.d0) TP.dist=clamp(TP.dist*gesture.d0/Math.max(20,d),2,8); gesture.d0=d; return; }
    TP.yaw -= (p.x-px)*.0065; TP.pitch=clamp(TP.pitch+(p.y-py)*.004,-.15,.85); TP.lookT=1.8; return; }
  if(gesture.type==='rotate'){ G.camReset=false; G.camS.yaw -= (p.x-px)*.008; return; }
  if(gesture.type==='rclick'){ if(Math.hypot(p.x-p.sx,p.y-p.sy)>6) gesture.type='rpan'; }
  if(gesture.type==='rpan'){ panBy(p.x-px, p.y-py); return; }
  if(gesture.type==='tap' && Math.hypot(p.x-p.sx,p.y-p.sy)>10){
    clearTimeout(longT);
    const free = G.place && G.place.kind!=='tc' && !!EE.S.roadFree;
    if(G.place && G.place.line && !free && G.place.tapped && (gesture=bendStart(p.sx,p.sy))){}   /* V3.72: Strecke antippen und zur Seite ziehen = Kurve */
    else if(G.place && G.place.line){ const g0=groundAt(p.sx,p.sy); if(g0){ G.place.ax=g0.x; G.place.az=g0.z; } G.place.trail = free && g0 ? [[g0.x,g0.z]] : null; G.place.tapped = false; gesture={type:'wall'};   /* V3.71: Ziehen = gerade Linie; Kurven durch Antippen weiterer Punkte */ }
    else if(G.place && G.place.kind!=='tc' && G.place.kind!=='torch'){ const pl=G.place, g0=groundAt(p.sx,p.sy), sz=BUILD[pl.kind].size||3;   /* V3.76: neben dem Geisterhaus ziehen = Reihe bauen */
      if(g0 && Math.hypot(g0.x-pl.x,g0.z-pl.z)>sz*.9){ rowClear(pl); pl.row={pts:[[g0.x,g0.z]], free:!!EE.S.roadFree}; gesture={type:'row'}; }
      else { rowClear(pl); gesture={type:'ghost'}; } }
    else gesture = G.place ? {type:'ghost'} : {type:'box', x0:p.sx, y0:p.sy};
  }
  if(gesture.type==='pan'){ panBy(p.x-px, p.y-py); }
  else if(gesture.type==='row'){ const g=groundAt(p.x,p.y), pl=G.place; if(g && pl && pl.row){ const P=pl.row.pts; if(pl.row.free){ const l=P[P.length-1]; if(Math.hypot(g.x-l[0],g.z-l[1])>1) P.push([g.x,g.z]); } else P[1]=[g.x,g.z]; rowUpdate(pl); } }
  else if(gesture.type==='ghost'){ const g=groundAt(p.x,p.y); if(g){ G.place.x=g.x; G.place.z=g.z; } }
  else if(gesture.type==='bend'){ const g=groundAt(p.x,p.y), pl=G.place; if(g && pl){ if(gesture.i==='end'){ pl.bx=g.x; pl.bz=g.z; if(pl.trail) pl.trail[pl.trail.length-1]=[g.x,g.z]; } else pl.trail[gesture.i]=[g.x,g.z]; updateWallGhost(); } }
  else if(gesture.type==='wall'){ const g=groundAt(p.x,p.y); if(g){ G.place.bx=g.x; G.place.bz=g.z; const T0=G.place.trail; if(T0){ const l=T0[T0.length-1]; if(Math.hypot(g.x-l[0],g.z-l[1])>1.2) T0.push([g.x,g.z]); } updateWallGhost(); } }   // Freihand: Spur mitmalen
  else if(gesture.type==='box'){ showBox(gesture.x0,gesture.y0,p.x,p.y); }
  else if(gesture.type==='two' && P.size===2){
    const [a,b]=[...P.values()];
    const d=Math.hypot(a.x-b.x,a.y-b.y), ang=Math.atan2(b.y-a.y,b.x-a.x), mx=(a.x+b.x)/2, my=(a.y+b.y)/2;
    G.camS.dist *= gesture.d/d;
    let da = ang-gesture.ang; da=Math.atan2(Math.sin(da),Math.cos(da)); G.camReset=false; G.camS.yaw -= da;
    panBy(mx-gesture.mx, my-gesture.my);
    gesture.d=d; gesture.ang=ang; gesture.mx=mx; gesture.my=my;
  }
}
function pUp(e){
  const p = P.get(e.pointerId); P.delete(e.pointerId);
  clearTimeout(longT);
  if(G && G.follow && e.pointerType==='mouse'){ G.mouseAct=false; }
  if(!p || !gesture) return;
  if(gesture.type==='look'){ if(P.size===0) gesture=null; return; }
  if(gesture.mouse){ if(gesture.type==='tap') pcSelectAt(p.x,p.y,gesture.add); else if(gesture.type==='rclick') pcCommandAt(p.x,p.y); else if(gesture.type==='box'){ boxSelect(gesture.x0,gesture.y0,p.x,p.y); hideBox(); } else if(gesture.type==='ghost'||gesture.type==='wall'){} gesture=null; return; }
  if((gesture.type==='wall'||gesture.type==='bend') && G.place && G.place.line && !EE.S.roadFree){ G.place.tapped=true; undoVis(); }   // nach dem Ziehen: jeder Tipp setzt einen Knick-/Kurvenpunkt dazu
  if(gesture.type==='tap' && P.size===0) tapAt(p.x,p.y);
  else if(gesture.type==='box' && P.size===0){ boxSelect(gesture.x0,gesture.y0,p.x,p.y); hideBox(); }
  if(P.size===0) gesture=null;
  else if(gesture && gesture.type==='two') gesture={type:'none'};
}
function panBy(dx,dy){
  const s = G.camS.dist/G.H*1.25;
  const c=Math.cos(G.camS.yaw), sn=Math.sin(G.camS.yaw);
  G.camS.x -= (dx*c + dy*sn)*s;
  G.camS.z -= (-dx*sn + dy*c)*s;
}
function showBox(x0,y0,x1,y1){ const b=$('#sel-box'); b.style.display='block'; b.style.left=Math.min(x0,x1)+'px'; b.style.top=Math.min(y0,y1)+'px'; b.style.width=Math.abs(x1-x0)+'px'; b.style.height=Math.abs(y1-y0)+'px'; }
function hideBox(){ const b=$('#sel-box'); if(b) b.style.display='none'; }

function pickAt(sx,sy){
  const zk=clamp(28/Math.max(1,G.camS.dist),.22,1);   // V4.23: Trefferkreise schrumpfen beim Herauszoomen – sonst trifft jeder Tipp ein Gebäude oder einen Baum statt den Boden
  let best=null, bd=Math.max(12,34*zk);
  if(G.sel.some(u=>u.owner===0 && u.kind==='worker')){ let bb=1e9; for(const b of G.builds){ if(b.owner!==0 || b.dead || (b.built>=1 && b.hp>=BUILD[b.kind].hp)) continue;
      const rd=b.kind==='road', s=toScreen(b.x, rd ? getH(b.x,b.z)+.05 : b.mesh.position.y+.5, b.z); if(!s.ok) continue; const d=Math.hypot(s.x-sx,s.y-sy);
      if(d<(rd?24:26+b.size*14) && d<bb){ bb=d; best={b}; } } if(best) return best; }   // V2.44: auch unfertige Wege (Baustellen) antippbar
  // Sind schon eigene Einheiten ausgewählt, zählt ein Tipp neben eigene Figuren als Marschbefehl (nur genau auf eine Figur = diese auswählen)
  const selOwn = G.sel.some(u=>u.owner===0);
  for(const u of G.units){ if(u.inside) continue; const s=toScreen(u.x, getH(u.x,u.z)+.7, u.z); if(!s.ok) continue; const d=Math.hypot(s.x-sx,s.y-sy); if(d<bd && !(selOwn && u.owner===0 && (d>14 || (G.sel.length>1 && G.sel.includes(u))))){bd=d;best={u};} }
  if(best) return best;
  bd = 1e9;
  for(const b of G.builds){ if(b.kind==='road') continue; const s=toScreen(b.x, b.mesh.position.y+1, b.z); const r = (26+b.size*14)*zk; const d=Math.hypot(s.x-sx,s.y-sy); if(d<r && d<bd){bd=d;best={b};} }
  if(best) return best;
  bd = Math.max(8,30*zk);
  if(!G.farView) for(const r of G.res){ if(!r.alive || r.grow<1) continue; const s=toScreen(r.x, getH(r.x,r.z)+.6, r.z); if(!s.ok) continue; const d=Math.hypot(s.x-sx,s.y-sy); if(d<bd){bd=d;best={r};} }
  // Wegstücke antippen (nur wenn keine eigenen Leute ausgewählt sind – sonst ist der Tipp ein Laufbefehl)
  if(!best && !G.sel.some(u=>u.owner===0)){ let rd=22; for(const b of G.builds){ if(b.kind!=='road' || b.owner!==0 || b.dead) continue; const s=toScreen(b.x, getH(b.x,b.z)+.05, b.z); if(!s.ok) continue; const d=Math.hypot(s.x-sx,s.y-sy); if(d<rd){ rd=d; best={b}; } } }
  return best;
}
function sendTxt(us){ const n=us.length, ks=[...new Set(us.map(u=>u.kind))], sol=us.every(isSoldier), wk=us.every(u=>u.kind==='worker');   // V4.23: „Bogenschützen werden geschickt“
  const nm = ks.length===1 ? qName(ks[0], n) : sol ? (n===1?'Soldat':'Soldaten') : wk ? (n===1?'Bürger':'Bürger') : 'Leute';
  return '➜ '+n+' '+nm+' '+(n===1?'wird':'werden')+' geschickt'; }
function tapAt(sx,sy){
  if(G.place){ const g=groundAt(sx,sy); if(g){ if(G.place.line){ const pl=G.place; let gx=g.x, gz=g.z; if(pl.tapped && pl.kind==='wall' && pl.trail && pl.trail.length>=3 && Math.hypot(gx-pl.ax,gz-pl.az)<Math.max(2.5,G.camS.dist*.05)){ gx=pl.ax; gz=pl.az; EE.toast('Mauerring geschlossen – ✓ zum Bauen'); }   // V3.76: Mauerzug zum Ring schließen
      if(pl.tapped){ (pl.trail||(pl.trail=[[pl.ax,pl.az],[pl.bx,pl.bz]])).push([gx,gz]); } pl.tapped=true; pl.bx=gx; pl.bz=gz; updateWallGhost(); } else { rowClear(G.place); G.place.x=g.x; G.place.z=g.z; } } return; }
  // V1.05: Flöße antippen und lenken (volle Kontrolle – später auch Kriegsschiffe)
  { const bh=pickBoat(sx,sy);
    if(bh){ if(bh.owner===0) boatTapSel(bh,false); else EE.toast('Floß aus '+cn(G.players[bh.owner],1)); return; }
    const SB=selBoatList(); if(SB.length){ const g=groundAt(sx,sy); if(g && isWater(g.x,g.z,.2)){ boatsGo(SB,g.x,g.z); return; } if(!G.sel.some(u=>u.owner===0)){ G.selBoat=null; G.selBoats=[]; drawPanel(); } } }
  const hit = pickAt(sx,sy);
  const mine = G.sel.filter(u=>u.owner===0);
  const now = performance.now();
  if(hit && hit.u){
    if(hit.u.owner===0){
      if(now-lastTap.t<350 && lastTap.u===hit.u){ // V3.68: Doppeltipp = alle sichtbaren eigenen der GLEICHEN Sorte (z. B. nur Bogenschützen) – wie Doppelklick am PC
        const kk=kindKey(hit.u); select(G.units.filter(u=>u.owner===0 && !u.dead && !u.inside && kindKey(u)===kk && (()=>{const s=toScreen(u.x,getH(u.x,u.z),u.z); return s.ok&&s.x>0&&s.y>0&&s.x<G.W&&s.y<G.H;})()), null); if(G.sel.length>1) EE.toast(G.sel.length+' '+kindName(kk)+' ausgewählt');
      } else select([hit.u], null);
      lastTap={t:now,u:hit.u}; EE.click(); return;
    }
    if(mine.length){ if(hostile(0,hit.u.owner)){ mine.forEach(u=>(u.auto=u.seek=u.hold=false,u.post=null,u.pin&&setPin(u,false),0)||cmdAttack(u,hit.u)); marker(hit.u.x,hit.u.z,0xff4444); iconMarker(hit.u,'sword'); EE.vib(12); drawPanel(); }
      else EE.toast('Ihr habt keinen Krieg mit '+cn(G.players[hit.u.owner],1)+' – das geht in der Diplomatie');
      return; }
    select([], null); EE.toast(UNIT[hit.u.kind].name+' aus '+cn(G.players[hit.u.owner],1)); return;
  }
  if(mine.length){
    if(hit && hit.r && hit.r.kind==='oil'){ EE.toast(RES_DE[hit.r.kind]+'-Vorkommen – kann noch nicht abgebaut werden'); return; }
    if(hit && hit.r && mine.length && mine.every(u=>u.ageSt==='greis')){ EE.toast('Zu alt zum Arbeiten'); return; }
    if(hit && hit.r){ mine.filter(u=>u.ageSt!=='greis').forEach(u=>(u.auto=u.seek=u.hold=false,u.post=null,u.pin&&setPin(u,false),0)||cmdGather(u,hit.r)); marker(hit.r.x,hit.r.z,0xffd24a); if(mine.some(u=>u.kind==='worker')) iconMarker(hit.r, resIcon(hit.r)); EE.vib(10); drawPanel(); return; }
    if(hit && hit.b && hit.b.owner===0 && hit.b.kind==='tower' && hit.b.built>=1 && mine.some(isSoldier)){ const ss=mine.filter(isSoldier), free=Math.max(0,TOWER_MAX-crew(hit.b).length);
      if(!free){ EE.toast('Der Wachturm ist voll'); return; }
      ss.slice(0,free).forEach(u=>cmdGarrison(u,hit.b)); marker(hit.b.x,hit.b.z,0xffffff); EE.vib(10);
      EE.toast(Math.min(free,ss.length)+' Krieger '+(Math.min(free,ss.length)>1?'gehen':'geht')+' in den Wachturm'+(ss.length>free?' (voll)':'')); return; }
    if(hit && hit.b && hit.b.owner===0 && (hit.b.built<1 || hit.b.hp<BUILD[hit.b.kind].hp)){ const bs=mine.filter(u=>u.kind==='worker'); if(!bs.length){ EE.toast('Nur Bürger können bauen'); return; } bs.forEach(u=>cmdBuild(u,hit.b)); iconMarker(hit.b,'hammer'); if(bs.length>1) EE.toast(bs.length+' Bürger '+(hit.b.built<1?'bauen':'reparieren')+' zusammen – das geht schneller'); marker(hit.b.x,hit.b.z,0xffd24a); EE.vib(10); drawPanel(); return; }
    if(hit && hit.b && hit.b.owner===0 && hit.b.mineR && hit.b.mineR.alive){ const ws=mine.filter(u=>u.kind==='worker'); let n=0; ws.forEach(u=>{ if(cmdGather(u,hit.b.mineR)!==false) n++; }); if(n){ marker(hit.b.x,hit.b.z,0xffffff); EE.vib(10); } return; }
    if(hit && hit.b && hit.b.owner===0 && BUILD[hit.b.kind].drop){ mine.forEach(u=>{ if(u.carry.amt>0 && u.state!=='trade'){u.state='drop';u.path=null;} }); marker(hit.b.x,hit.b.z,0xffffff); return; }
    if(hit && hit.b && hit.b.owner!==0){ if(hostile(0,hit.b.owner)){ mine.forEach(u=>(u.auto=u.seek=u.hold=false,u.post=null,u.pin&&setPin(u,false),0)||cmdAttack(u,hit.b)); marker(hit.b.x,hit.b.z,0xff4444); iconMarker(hit.b,'sword'); EE.vib(12); }   /* V3.28: Schwert über dem angegriffenen Gebäude */
      else EE.toast('Ihr habt keinen Krieg mit '+cn(G.players[hit.b.owner],1)); return; }
    if(hit && hit.b){ tapBuilding(hit.b); return; }
    // Doppeltipp auf den Boden: Auswahl aufheben
    if(now-lastTap.t<450 && lastTap.g && Math.hypot(sx-lastTap.x, sy-lastTap.y)<45){ lastTap={t:0,u:null}; select([],null); EE.click(); EE.toast('Auswahl aufgehoben'); return; }
    lastTap={t:now,u:null,g:true,x:sx,y:sy};
    const g = groundAt(sx,sy);
    if(g){ formationMove(mine, g.x, g.z); marker(g.x,g.z,0x7cff7c); EE.vib(8); drawPanel(); EE.toast(sendTxt(mine)); }
    return;
  }
  if(hit && hit.b){ tapBuilding(hit.b); return; }
  if(hit && hit.r){ EE.toast(resTipText(hit.r)); return; }
  select([],null);
}
// Formationen wie in Empire Earth 2: Block, Linie, Keil, Kreis – Nahkämpfer vorne, Bogenschützen dahinter.
// Wer hingeschickt wird, bleibt dort (Soldaten kehren nach einem Kampf an ihren Platz zurück).
const FORMS = [['block','Block'],['linie','Linie'],['keil','Keil'],['kreis','Kreis']];
const FORM_SVG = {block:'<g fill="#e8b64a"><rect x="5" y="5" width="4" height="4"/><rect x="10" y="5" width="4" height="4"/><rect x="15" y="5" width="4" height="4"/><rect x="5" y="10" width="4" height="4"/><rect x="10" y="10" width="4" height="4"/><rect x="15" y="10" width="4" height="4"/><rect x="5" y="15" width="4" height="4"/><rect x="10" y="15" width="4" height="4"/><rect x="15" y="15" width="4" height="4"/></g>',linie:'<g fill="#e8b64a"><rect x="2" y="9" width="3.5" height="3.5"/><rect x="6.5" y="9" width="3.5" height="3.5"/><rect x="11" y="9" width="3.5" height="3.5"/><rect x="15.5" y="9" width="3.5" height="3.5"/><rect x="20" y="9" width="2" height="3.5"/><rect x="4" y="14" width="3.5" height="3.5"/><rect x="9" y="14" width="3.5" height="3.5"/><rect x="14" y="14" width="3.5" height="3.5"/></g>',keil:'<g fill="#e8b64a"><rect x="10" y="3" width="4" height="4"/><rect x="7" y="9" width="4" height="4"/><rect x="13" y="9" width="4" height="4"/><rect x="4" y="15" width="4" height="4"/><rect x="10" y="15" width="4" height="4"/><rect x="16" y="15" width="4" height="4"/></g>',kreis:'<g fill="#e8b64a"><circle cx="12" cy="4" r="2"/><circle cx="19" cy="8" r="2"/><circle cx="19" cy="16" r="2"/><circle cx="12" cy="20" r="2"/><circle cx="5" cy="16" r="2"/><circle cx="5" cy="8" r="2"/></g>'};
function formationSlots(n, form){
  const P=[], sp=1.05;
  if(form==='kreis'){ const R=Math.max(1.4, n*sp/6.283); for(let i=0;i<n;i++){ const a=i/n*6.283; P.push([Math.cos(a)*R, Math.sin(a)*R]); } return P; }
  if(form==='keil'){ let row=0, k=0; for(let i=0;i<n;i++){ const w=row+1; P.push([(k-(w-1)/2)*sp, -row*sp*.9]); if(++k>=w){ row++; k=0; } } return P; }
  const cols = form==='linie' ? Math.max(1,Math.ceil(n/2)) : Math.ceil(Math.sqrt(n)), rows=Math.ceil(n/cols);
  for(let i=0;i<n;i++){ const r=Math.floor(i/cols), inRow=Math.min(cols, n-r*cols); P.push([((i%cols)-(inRow-1)/2)*sp, -r*sp]); }
  return P;
}
function formationMove(us,x,z){
  const n=us.length; if(!n) return;
  const cx=us.reduce((a,u)=>a+u.x,0)/n, cz=us.reduce((a,u)=>a+u.z,0)/n;
  let dx=x-cx, dz=z-cz; const dl=Math.hypot(dx,dz); if(dl<.5){ dx=0; dz=1; } else { dx/=dl; dz/=dl; }
  const rx=dz, rz=-dx, soldiers=us.every(isSoldier), form = soldiers ? (G.form||'block') : 'block';
  const order = us.slice().sort((a,b)=>((UNIT[a.kind]&&UNIT[a.kind].ranged)?1:0)-((UNIT[b.kind]&&UNIT[b.kind].ranged)?1:0));
  const P = formationSlots(n, form), used=new Set();
  order.forEach((u,i)=>{ const [lat,fwd]=P[i], [tx,tz]=freeSpot(x+rx*lat+dx*fwd, z+rz*lat+dz*fwd, used);
    if(u.owner===0){ u.auto=u.seek=false; u.hold=true; u.post={x:tx,z:tz}; }
    cmdMove(u, tx, tz); });
}
function boxSelect(x0,y0,x1,y1){
  const ax=Math.min(x0,x1), bx=Math.max(x0,x1), ay=Math.min(y0,y1), by=Math.max(y0,y1);
  const us = G.units.filter(u=>{ if(u.owner!==0) return false; const s=toScreen(u.x,getH(u.x,u.z)+.5,u.z); return s.ok && s.x>=ax && s.x<=bx && s.y>=ay && s.y<=by; });
  select(us,null);
  const bs=(G.boats||[]).filter(bt=>{ if(bt.owner!==0||bt.dead) return false; const p=toScreen(bt.x,WATER_Y+.3,bt.z); return p.ok && p.x>=ax && p.x<=bx && p.y>=ay && p.y<=by; });   // V1.05: Flöße im Rahmen
  if(bs.length){ G.selBoats=bs; G.selBoat=bs.length===1?bs[0]:null; drawPanel(); }
  if(us.length||bs.length) EE.click();
}
function select(us,b){
  us = us.filter(u=>!u.inside); G.buildMenu=false; G.volk=false; G.selAll=false; G.jpop=null; G.selBoat=null; G.selBoats=[];
  for(const u of G.sel) u.ring.visible=false;
  if(G.selB){ G.selB.ring.visible=false; hlRoad(G.selB,false); }
  if(G.selBs){ for(const o of G.selBs){ if(o.ring) o.ring.visible=false; hlRoad(o,false); } G.selBs=null; }
  G.sel = us; G.selB = b; if(b) hlRoad(b,true);
  for(const u of us){ u.ring.visible=true; u.ring.material.color.setHex(0xffffff); }
  if(b){ b.ring.visible=true; }
  drawPanel();
}
function selectIdle(){
  const idle = G.units.filter(u=>u.owner===0 && u.state==='idle' && u.kind!=='kid' && !u.inside);
  if(!idle.length){ EE.toast('Alle Bürger sind beschäftigt'); return; }
  G.idleI = ((G.idleI||0)+1) % idle.length;
  const u = idle[G.idleI]; select([u],null); centerCamOn(u.x,u.z-4);
}
const markers=[];
// Kleines Werkzeug-Symbol über dem Ziel, wenn man Bürger hinschickt (Axt am Baum, Spitzhacke am Stein/Gold, Hammer am Bau …)
let SWORD_CUR='';
const ICON_SVG = {
  axe:'<path d="M20 44L44 20" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/><path d="M36 10c10 0 18 8 18 18l-8 2-12-12z" fill="#cfd6dc" stroke="#2b2b2b" stroke-width="3" stroke-linejoin="round"/>',
  pick:'<path d="M22 46L42 18" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/><path d="M14 20c10-10 30-12 42 2-12-4-26-2-34 6z" fill="#cfd6dc" stroke="#2b2b2b" stroke-width="3" stroke-linejoin="round"/>',
  hammer:'<path d="M24 46L40 22" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/><path d="M30 12l18 12-6 9-18-12z" fill="#9aa3aa" stroke="#2b2b2b" stroke-width="3" stroke-linejoin="round"/>',
  spear:'<path d="M14 50L44 20" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/><path d="M40 12l12-2-2 12-8 2-4-4z" fill="#cfd6dc" stroke="#2b2b2b" stroke-width="3" stroke-linejoin="round"/>',
  sword:'<path d="M14 14l26 26M50 14L24 40" stroke="#cfd6dc" stroke-width="6" stroke-linecap="round"/><path d="M36 44l8 8M28 44l-8 8M42 38l4-4M22 38l-4-4" stroke="#c0283a" stroke-width="5" stroke-linecap="round"/>',
  pin:'<path d="M22 6h20l-3 18 9 9H16l9-9z" fill="#e23b3b" stroke="#7a1010" stroke-width="3" stroke-linejoin="round"/><path d="M32 33v25" stroke="#e8eef2" stroke-width="5" stroke-linecap="round"/>',
  basket:'<path d="M14 28h36l-5 20H19z" fill="#c8913c" stroke="#5a3a16" stroke-width="3" stroke-linejoin="round"/><path d="M20 28c0-10 24-10 24 0" fill="none" stroke="#5a3a16" stroke-width="3"/><circle cx="26" cy="25" r="4" fill="#c0283a"/><circle cx="34" cy="24" r="4" fill="#c0283a"/><circle cx="40" cy="26" r="3.5" fill="#7b1f4a"/>'
};
SWORD_CUR = 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 64 64"><g style="filter:drop-shadow(0 0 2px #000)">'+ICON_SVG.sword+'</g></svg>')+'") 16 16, crosshair';
const iconTex = {};
function iconTexture(k){
  if(iconTex[k]) return iconTex[k];
  const c=document.createElement('canvas'); c.width=c.height=64; const tex=new T.CanvasTexture(c); iconTex[k]=tex;
  const img=new Image(); img.onload=()=>{ const g=c.getContext('2d'); g.fillStyle='rgba(11,17,48,.85)'; g.beginPath(); g.arc(32,32,30,0,7); g.fill(); g.strokeStyle='#e8b64a'; g.lineWidth=3; g.stroke(); g.drawImage(img,4,4,56,56); tex.needsUpdate=true; };
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'+ICON_SVG[k]+'</svg>');
  return tex;
}
function iconMarker(obj, k){
  if(!G || !obj || !ICON_SVG[k]) return;
  let top=getH(obj.x,obj.z)+(obj.kind==='wood'?5.5:obj.kind==='stone'||obj.kind==='gold'?2.6:2.4);
  try{ if(obj.mesh){ const bb=new T.Box3().setFromObject(obj.mesh); if(isFinite(bb.max.y)) top=Math.max(top, bb.max.y+.6); } }catch(e){}
  const sp=new T.Sprite(new T.SpriteMaterial({map:iconTexture(k), transparent:true, depthTest:false, depthWrite:false}));
  sp.renderOrder=12; sp.position.set(obj.x, top, obj.z); G.scene.add(sp);
  const sz=Math.max(1.6, Math.min(3.2, G.camS.dist*.06));
  let t=0; const step=()=>{ if(!G) return; t+=1/60;
    const pop=t<.18 ? t/.18*1.15 : t<.3 ? 1.15-(t-.18)/.12*.15 : 1;          // kurz aufploppen
    sp.scale.setScalar(sz*pop); sp.position.y=top+Math.min(t,.4)*.8; sp.material.opacity = t>1.2 ? Math.max(0,1-(t-1.2)/.5) : 1;
    if(t<1.7) requestAnimationFrame(step); else { G.scene.remove(sp); sp.material.dispose(); } }; step();
}
function resIcon(r){ return r.kind==='wood'?'axe' : (r.kind==='stone'||r.kind==='gold')?'pick' : (r.deer||r.fish)?'spear' : 'basket'; }
function marker(x,z,col){
  const k=clamp(G.camS.dist/22,1,14);   // V4.23: größerer Kreis, wächst mit der Zoomstufe
  const m = new T.Mesh(new T.RingGeometry(.45,.8,32), new T.MeshBasicMaterial({color:col, transparent:true, depthWrite:false, depthTest:!G.farView}));
  m.rotation.x=-Math.PI/2; m.position.set(x,getH(x,z)+.08,z); m.renderOrder=9; G.scene.add(m);
  let t=0; const step=()=>{ if(!G) return; t+=.025; m.scale.setScalar(k*(1+t*2.2)); m.material.opacity=1-t; if(t<1) requestAnimationFrame(step); else { G.scene.remove(m); m.geometry.dispose(); } }; step();
}


/* ============================================================
   PALISADE (selbst bauen: Linie ziehen, optional Tor)
   ============================================================ */
let WALL_ID = 1;

/* V1.1 Leistung: fertige Mauerstücke gebündelt zeichnen (vorher jedes Stück einzeln: 2000+ Zeichenaufrufe, je 11 340 Eckpunkte).
   Nah: dasselbe Palisaden-Modell (wenige Aufrufe), weit weg: einfache Palisade aus ~10 Stämmen mit derselben Holztextur.
   Im Bau, Tore und Einsturz bleiben einzeln wie bisher. */
function palLod(){ if(G.palLod) return G.palLod; const src=MODELS.palisade.geo; if(!src.boundingBox) src.computeBoundingBox(); const bb=src.boundingBox, P=src.attributes.position, UV=src.attributes.uv;
  const W=bb.max.x-bb.min.x, H=bb.max.y-bb.min.y, D=Math.max(.02,bb.max.z-bb.min.z), zc=(bb.min.z+bb.max.z)/2, n=Math.max(5,Math.round(W/(H*.17))), r=W/n/2*.45, S=5;
  const pos=[], idx=[];
  for(let l=0;l<n;l++){ const cx=bb.min.x+(l+.5)*W/n, h=H*(.84+((l*7)%3)*.03), base=pos.length/3;
    for(const y of [bb.min.y, bb.min.y+h]) for(let k=0;k<S;k++){ const a=k/S*Math.PI*2; pos.push(cx+Math.cos(a)*r, y, zc+Math.sin(a)*D*.4); }
    pos.push(cx, bb.min.y+h+H*.12, zc);
    for(let k=0;k<S;k++){ const a=base+k, b=base+(k+1)%S, c=a+S, d=b+S; idx.push(a,d,b, a,c,d, c,base+2*S,d); } }
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.setIndex(idx);
  { // Dreiecke nach außen drehen (sonst unsichtbar von vorn)
    const v=(i)=>new T.Vector3(pos[i*3],pos[i*3+1],pos[i*3+2]); const a=v(idx[0]), b=v(idx[1]), c=v(idx[2]); const nrm=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a)); const out=new T.Vector3(a.x+b.x+c.x,0,a.z+b.z+c.z).multiplyScalar(1/3).sub(new T.Vector3(bb.min.x+.5*W/n,0,zc));
    if(nrm.dot(out)<0){ for(let i=0;i<idx.length;i+=3){ const t=idx[i+1]; idx[i+1]=idx[i+2]; idx[i+2]=t; } g.setIndex(idx); } }
  /* Farbe: Durchschnitt des echten Holzes (nur die Stellen der Textur, die das Modell wirklich nutzt) – aus der Ferne wirkt sie so wie das Original */
  let col=new T.Color(0x6b4a2c);
  try{ const img=MODELS.palisade.mat.map&&MODELS.palisade.mat.map.image; if(img && UV){ const N=128, cv=document.createElement('canvas'); cv.width=cv.height=N; const x=cv.getContext('2d'); x.drawImage(img,0,0,N,N); const D2=x.getImageData(0,0,N,N).data, fy=MODELS.palisade.mat.map.flipY;
      let r=0,gg=0,bl=0,c=0; for(let k=0;k<UV.count;k+=5){ let u=UV.getX(k)%1, v=UV.getY(k)%1; if(u<0)u+=1; if(v<0)v+=1; const o=((Math.min(N-1,((fy?1-v:v)*N)|0))*N+Math.min(N-1,(u*N)|0))*4; if(D2[o+3]<128) continue; r+=D2[o]; gg+=D2[o+1]; bl+=D2[o+2]; c++; }
      if(c) col=new T.Color().setRGB(r/c/255, gg/c/255, bl/c/255, T.SRGBColorSpace||undefined); } }catch(e){}
  if(MODELS.palisade.mat.color) col.multiply(MODELS.palisade.mat.color); col.multiplyScalar(.78);   // aus der Ferne wirkt die echte Palisade durch ihre Schatten etwas dunkler
  G.palLodMat=new T.MeshLambertMaterial({color:col}); G.palLodMatB=new T.MeshLambertMaterial({color:col, transparent:true, opacity:.55});
  const uv=[]; for(let i=0;i<pos.length;i+=3) uv.push(0,0);
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2)); g.computeVertexNormals(); g.computeBoundingSphere();
  return G.palLod=g; }
function wallBatch(ghost){ if(!MODELS.palisade) return null;
  if(!ghost) return batch('wall:pal', MODELS.palisade.geo, MODELS.palisade.mat, {shadow:true, lod:SE_HD?null:palLod(), lodMat:G.palLodMat, full:true, cs:16, lr:[20,28,40,55]});   // PC-Fassung: immer das echte Modell (gebündelt), keine vereinfachte Fern-Mauer
  const gm=G.palGhostMat||(G.palGhostMat=(()=>{ const m=MODELS.palisade.mat.clone(); m.transparent=true; m.opacity=.55; return m; })());   // Baustellen: halb durchsichtig wie bisher
  return batch('wall:palB', MODELS.palisade.geo, gm, {shadow:true, lod:SE_HD?null:palLod(), lodMat:G.palLodMatB, full:true, cs:16, lr:[20,28,40,55]}); }
function wallInst(b){ if(b.dead || b.kind!=='wall' || !b.mesh || !MODELS.palisade) return; const ghost=b.built<1;
  if(b.wRef){ if(b.wGhost===ghost) return; wallUninst(b); }
  const ch=b.mesh.children[0]; if(!ch || !ch.isMesh || ch.geometry!==MODELS.palisade.geo) return;
  const B=wallBatch(ghost); if(!B) return; b.mesh.updateMatrixWorld(true); const ref=batchAdd(B, Math.floor((b.x+G.NX/2)/16)+','+Math.floor((b.z+G.NZ/2)/16), ch.matrixWorld, null); (ref.c.refs||(ref.c.refs=[]))[ref.i]=ref; b.wRef=ref; b.wGhost=ghost; b.mesh.visible=false; if(b.mesh.parent) G.scene.remove(b.mesh); }
function wallProg(b){ const r=b.wRef; if(!r) return; if(b.built>=1 && b.wGhost){ wallInst(b); return; } const ch=b.mesh.children[0]; b.mesh.updateMatrixWorld(true); ch.matrixWorld.toArray(r.c.m, r.i*16); r.B.dirty=true; }   // Baustelle wächst: nur die Höhe im Bündel nachziehen
function wallUninst(b){ const r=b.wRef; if(!r) return; b.wRef=null; b.wGhost=null; const c=r.c, last=c.n-1;
  if(r.i!==last){ c.m.copyWithin(r.i*16, last*16, last*16+16); c.c.copyWithin(r.i*3, last*3, last*3+3); const mv=c.refs[last]; if(mv){ mv.i=r.i; c.refs[r.i]=mv; } }
  c.refs[last]=undefined; c.n=Math.max(0,c.n-1); r.B.dirty=true; if(b.mesh){ b.mesh.visible=true; if(!b.mesh.parent) G.scene.add(b.mesh); } }
function wallSweep(){ G.wSwT=(G.wSwT||0)-1; if(G.wSwT>0) return; G.wSwT=5; for(const b of G.builds) if(b.kind==='wall' && !b.dead && (!b.wRef || b.wGhost!==(b.built<1))) wallInst(b); }
function makeWallPiece(color, gate, len){
  len = len||1;
  geos();
  const g = new T.Group();
  if(gate){
    // keine braunen Pfosten: das Tor besteht nur aus Palisade (V1.78)
    // kein Querbalken oben (V1.76)
    // Zwei Torflügel aus Holzbohlen, an den Pfosten eingehängt – öffnen sich wie bei einer Burg (V1.74)
    g.doors=[];
    for(const sd of [-1,1]){ const piv=new T.Group(); piv.position.set(sd*.5*len,0,0); g.add(piv);
      const w=len*.5-.1, wood=mat(0x6b4524), dark=mat(0x3e2612);
      if(MODELS.torSt && stoneAge()){   // V2.97: Steinzeit-Tor – je Flügel ein Seiltor (Holzstämme mit Seil gebunden)
        const M=MODELS.torSt, bb=M.geo.boundingBox, bw=bb.max.x-bb.min.x, ww=len*.5-.05, sx=ww/bw, sy=2.05/(bb.max.y-bb.min.y);
        const pm=new T.Mesh(M.geo, M.mat); pm.scale.set(sx,sy,sx*.45); pm.castShadow=true; pm.receiveShadow=true;
        if(sd>0) pm.rotation.y=Math.PI;
        pm.position.set(-sd*(.03+ww/2), -bb.min.y*sy, -(bb.min.z+bb.max.z)/2*sx*.45*(sd>0?-1:1)); piv.add(pm);
      } else if(MODELS.palisade){   // Torflügel aus derselben Palisade wie die Mauer (gleiche Textur)
        const pm=modelMesh('palisade', w*1.04), bb=MODELS.palisade.geo.boundingBox; pm.scale.y=1.95/(bb.max.y-bb.min.y); pm.scale.z*=1.2;
        pm.position.set(-sd*(.06+w/2), -bb.min.y*pm.scale.y, 0); piv.add(pm);
      } else {
      for(let i=0;i<3;i++){ const pl=mesh(GEO.box, wood, -sd*(.06+(i+.5)*w/3), .95, 0); pl.scale.set(w/3-.02,1.8,.09); piv.add(pl); }
      for(const y of [.45,1.5]){ const q=mesh(GEO.box, dark, -sd*(.06+w/2), y, .06); q.scale.set(w,.12,.04); piv.add(q); } }
      g.doors.push(piv); }
    g.open=0;
    return g;
  }
  if(MODELS.palisade){ const m=modelMesh('palisade', len*1.08); const bb=MODELS.palisade.geo.boundingBox; m.scale.y = 1.95/(bb.max.y-bb.min.y); m.scale.z*=1.6; g.add(m); }
  else { for(let i=0;i<4;i++){ const p=mesh(GEO.box, mat(0x7a4d28), (-.38+i*.25)*len, .65+((i*7)%3)*.06, 0); p.scale.set(.16,1.3,.16); g.add(p); } }
  return g;
}
function wallCells(x0,z0,x1,z1){
  const NX=G.NX; const out=[];
  let i0=Math.floor(x0+NX/2), j0=Math.floor(z0+G.NZ/2), i1=Math.floor(x1+NX/2), j1=Math.floor(z1+G.NZ/2);
  const di=Math.abs(i1-i0), dj=Math.abs(j1-j0), si=i0<i1?1:-1, sj=j0<j1?1:-1; let err=di-dj;
  for(let n=0;n<60;n++){ out.push([i0,j0]); if(i0===i1&&j0===j1) break; const e2=2*err; if(e2>-dj){err-=dj;i0+=si;} if(e2<di){err+=di;j0+=sj;} }
  return out;
}
/* ---------- Wege (Steinzeit: Trampelpfad) – darauf laufen alle 50 % schneller ---------- */
let ROAD_TEX=null, ROAD_MAT=null;
function roadMat(){
  if(ROAD_MAT) return ROAD_MAT;
  const S=512, cv=document.createElement('canvas'); cv.width=cv.height=S; const x=cv.getContext('2d'), R=rng(77);
  const img=x.createImageData(S,S), n=fbmTileHD(S,91);
  for(let j=0;j<S;j++) for(let i=0;i<S;i++){ const o=(j*S+i)*4, t=n[j*S+i], e=Math.abs(i/S-.5)*2, edge=clamp((1-e)*3.2 - (t-.5)*2.4,0,1);
    img.data[o]=118+t*60; img.data[o+1]=92+t*46; img.data[o+2]=62+t*30; img.data[o+3]=edge*235; }
  x.putImageData(img,0,0);
  for(let i=0;i<70*16;i++){ const px=S*.2+R()*S*.6, py=R()*S; x.fillStyle=`rgba(${150+R()*50|0},${145+R()*45|0},${135+R()*40|0},.9)`; x.beginPath(); x.arc(px,py,(.8+R()*1.8)*1.6,0,7); x.fill(); }
  for(let k=0;k<2;k++){ x.strokeStyle='rgba(70,50,30,.35)'; x.lineWidth=5*S/128; x.beginPath(); x.moveTo(S*(.36+k*.28),0); x.lineTo(S*(.36+k*.28),S); x.stroke(); }
  ROAD_TEX=new T.CanvasTexture(cv); ROAD_TEX.wrapT=T.RepeatWrapping; ROAD_TEX.colorSpace=T.SRGBColorSpace;
  // Gemalte Straße je Epoche (V2.20): Bild laden, Ränder weich ausblenden, ersetzt dann die erzeugte Textur
  const ROADS=['steinzeit','antike','mittelalter','neuzeit','industrie','industrie','industrie','industrie','moderne','zukunft'];
  const im=new Image(); im.onload=()=>{ try{
      x.clearRect(0,0,S,S); x.drawImage(im,0,0,S,S); const d=x.getImageData(0,0,S,S), q=d.data, nn=fbmTile(S,93);
      for(let j=0;j<S;j++) for(let i=0;i<S;i++){ const o=(j*S+i)*4, e=Math.abs(i/S-.5)*2, t=nn[j*S+i]; q[o+3]=clamp((1-e)*3.4-(t-.5)*2.2,0,1)*245; }
      x.putImageData(d,0,0); ROAD_TEX.needsUpdate=true; }catch(e){} };
  { const rn=ROADS[clamp(G.era|0,0,9)]; im.src=(window.EE_ROADS&&window.EE_ROADS[rn]) || 'ui/strasse_'+rn+'.jpg'; }
  ROAD_MAT=new T.MeshLambertMaterial({map:ROAD_TEX, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2});
  ROAD_MAT.onBeforeCompile = torchLitShader; ROAD_MAT.customProgramCacheKey = () => 'roadTL';
  return ROAD_MAT;
}

/* V4.07: Fertige Wege werden pro Kachel zu EINEM Mesh zusammengefasst (vorher ein Zeichenaufruf pro Wegstück → tausende Aufrufe, 7 FPS) */
const RB_CS=48;
function rbAdd(b){ if(!G || b.rb!=null || !b.mesh) return; if(b.kind==='torch' && b.mesh.fireFx){ b.mesh.updateMatrixWorld(true); b.flameP=b.mesh.fireFx.getWorldPosition(new T.Vector3()); } const i=Math.floor(b.x/RB_CS), j=Math.floor(b.z/RB_CS), k=i+','+j; G.rbC=G.rbC||new Map();
  let c=G.rbC.get(k); if(!c){ c={list:new Set(), meshes:[], dirty:true, cx:(i+.5)*RB_CS, cz:(j+.5)*RB_CS}; G.rbC.set(k,c); }
  c.list.add(b); c.dirty=true; b.rb=k; b.mesh.visible=false; }
function rbDel(b){ if(!G || b.rb==null || !G.rbC) return; const c=G.rbC.get(b.rb); b.rb=null; if(c){ c.list.delete(b); c.dirty=true; } }
function rbUpdate(){ if(!G.rbC) return; let n=0; for(const c of G.rbC.values()){ if(!c.dirty) continue; if(n++>=4) break; c.dirty=false; try{ rbBuild(c); }catch(e){ console.error(e); } } }
function rbBuild(c){ for(const m of (c.meshes||[])){ G.scene.remove(m); m.geometry.dispose(); } c.meshes=[]; if(!c.list.size) return;
  const grp=new Map();   // V4.09: je Material ein zusammengefasstes Mesh (Wege + Fackelstäbe)
  for(const b of c.list){ if(b.dead || !b.mesh) continue; b.mesh.updateMatrixWorld(true);
    b.mesh.traverse(o=>{ if(!o.isMesh || o.isSkinnedMesh || !o.geometry || !o.geometry.attributes.position) return; let x=o; while(x&&x!==b.mesh){ if(!x.visible) return; x=x.parent; }
      const mt=Array.isArray(o.material)?o.material[0]:o.material, key=b.kind==='road'?'road':(mt.map?mt.map.uuid:'-')+(mt.color?mt.color.getHexString():'')+mt.type+(o.geometry.attributes.color&&mt.vertexColors?'c':'');
      let G2=grp.get(key); if(!G2){ G2={mt, road:b.kind==='road', col:key.endsWith('c'), parts:[], nv:0, ni:0, cast:o.castShadow}; grp.set(key,G2); }
      const g=o.geometry; G2.parts.push([g,o.matrixWorld.clone()]); G2.nv+=g.attributes.position.count; G2.ni+=g.index?g.index.count:g.attributes.position.count; }); }
  const v=new T.Vector3(), nm=new T.Matrix3();
  for(const G2 of grp.values()){ const {nv,ni}=G2; if(!nv) continue;
    const P=new Float32Array(nv*3), N=new Float32Array(nv*3), U=new Float32Array(nv*2), C=G2.col?new Float32Array(nv*3):null, I=new Uint32Array(ni); let vo=0, io=0;
    for(const [g,M] of G2.parts){ const p=g.attributes.position, nn=g.attributes.normal, uv=g.attributes.uv, cc=g.attributes.color; nm.getNormalMatrix(M);
      for(let i=0;i<p.count;i++){ const o=vo+i; v.fromBufferAttribute(p,i).applyMatrix4(M); P[o*3]=v.x; P[o*3+1]=v.y; P[o*3+2]=v.z;
        if(nn){ v.fromBufferAttribute(nn,i).applyMatrix3(nm).normalize(); N[o*3]=v.x; N[o*3+1]=v.y; N[o*3+2]=v.z; } else N[o*3+1]=1;
        if(uv){ U[o*2]=uv.getX(i); U[o*2+1]=uv.getY(i); } if(C){ if(cc){ C[o*3]=cc.getX(i); C[o*3+1]=cc.getY(i); C[o*3+2]=cc.getZ(i); } else C[o*3]=C[o*3+1]=C[o*3+2]=1; } }
      if(g.index){ const ix=g.index.array; for(let i=0;i<ix.length;i++) I[io+i]=ix[i]+vo; io+=ix.length; } else { for(let i=0;i<p.count;i++) I[io+i]=vo+i; io+=p.count; }
      vo+=p.count; }
    const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(P,3)); geo.setAttribute('normal',new T.BufferAttribute(N,3)); geo.setAttribute('uv',new T.BufferAttribute(U,2)); if(C) geo.setAttribute('color',new T.BufferAttribute(C,3)); geo.setIndex(new T.BufferAttribute(I,1)); geo.computeBoundingSphere();
    let mt; if(G2.road) mt=roadMat(); else { const src=G2.mt; mt=src.clone(); mt.transparent=false; mt.opacity=1; mt.depthWrite=true; if(src.onBeforeCompile){ mt.onBeforeCompile=src.onBeforeCompile; if(src.customProgramCacheKey) mt.customProgramCacheKey=src.customProgramCacheKey; } }
    const m=new T.Mesh(geo, mt); m.receiveShadow=true; m.castShadow=!!G2.cast; m.renderOrder=G2.road?1:0; G.scene.add(m); c.meshes.push(m); } }
function makeRoadPiece(cx,cz,len,ang){
  const ux=Math.cos(ang), uz=Math.sin(ang), W=1.5, nL=Math.max(2,Math.ceil(len/.5)), h0=getH(cx,cz);
  const P=[], U=[], I=[];
  for(let a=0;a<=nL;a++) for(let b=0;b<=2;b++){
    const t=(a/nL-.5)*(len+.35), s=(b/2-.5)*W, wx=cx+ux*t-uz*s, wz=cz+uz*t+ux*s;
    P.push(ux*t-uz*s, getH(wx,wz)-h0+.05, uz*t+ux*s); U.push(b/2, (a/nL)*(len+.35)/1.6);
  }
  for(let a=0;a<nL;a++) for(let b=0;b<2;b++){ const i=a*3+b; I.push(i,i+1,i+3, i+1,i+4,i+3); }
  const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.Float32BufferAttribute(P,3)); geo.setAttribute('uv',new T.Float32BufferAttribute(U,2)); geo.setIndex(I); geo.computeVertexNormals();
  const rm=roadMat().clone(); rm.onBeforeCompile=torchLitShader; rm.customProgramCacheKey=()=>'roadTL';   // V3.05: Weg wird von Fackeln beleuchtet
  const m=new T.Mesh(geo, rm); m.receiveShadow=true; m.renderOrder=1;
  const g=new T.Group(); g.add(m); g.position.set(cx,h0,cz); g.isRoad=true; return g;
}
// V2.61: Zurück-Pfeil beim Ziehen: nimmt den letzten angetippten Punkt weg, sonst die ganze gezogene Linie
function undoVis(){ const pl=G.place, b=$('#pUndo'); if(!b) return; b.classList.toggle('hidden', !(pl && pl.line && (pl.tapped || (pl.trail && pl.trail.length>1) || Math.hypot(pl.bx-pl.ax,pl.bz-pl.az)>.5))); }
function undoPlace(){ const pl=G.place; if(!pl || !pl.line) return; EE.click();
  if(pl.tapped && pl.trail && pl.trail.length>2){ pl.trail.pop(); const l=pl.trail[pl.trail.length-1]; pl.bx=l[0]; pl.bz=l[1]; }
  else { pl.trail=null; pl.tapped=false; pl.bx=pl.ax; pl.bz=pl.az; }
  updateWallGhost(); undoVis(); }
function startWall(kind){
  kind = kind||'wall';
  const g = groundAtNDC(0,-.1) || {x:G.camS.x, z:G.camS.z};
  G.place = {kind, line:true, ax:g.x, az:g.z, bx:g.x+4, bz:g.z, gate:false, ghosts:[], cells:[], ok:false, workers:G.sel.filter(u=>u.owner===0), all:G.selAll};
  $('#pTxt').textContent='Mit dem Finger eine Linie ziehen';
  $('#pGate').classList.toggle('hidden', kind!=='wall'); $('#pGate').classList.remove('on'); $('#pMulti').classList.add('hidden'); { const f=!!EE.S.roadFree; $('#pFree').classList.toggle('hidden', kind!=='road' && kind!=='wall'); $('#pFree').textContent=f?'Freihand':'Gerade'; $('#pFree').classList.toggle('on',f); }
  $('#placebar').classList.remove('hidden');
  drawPanel(); updateWallGhost();
}
// Enden bestehender eigener Palisaden – neue Palisaden docken dort an, damit alles geschlossen ist
function wallEnds(road){
  const pts=[];
  for(const b of G.builds){ if(b.owner!==0 || !b.seg || b.dead) continue; if(road ? b.kind!=='road' : (b.kind!=='wall'&&b.kind!=='gate')) continue;
    const a=b.seg.ang||0, h=(b.seg.len||1)/2, cx=Math.cos(a)*h, cz=Math.sin(a)*h;
    pts.push({x:b.x+cx,z:b.z+cz,cells:b.cells}, {x:b.x-cx,z:b.z-cz,cells:b.cells}); }
  // freie Enden (nicht mit einem Nachbarstück verbunden) zuerst
  for(const p of pts) p.free = pts.filter(q=>Math.hypot(q.x-p.x,q.z-p.z)<.35).length===1;
  return pts;
}
function snapEnd(x,z,ends){
  let best=null, bd=1e9;
  for(const p of ends){ const d=Math.hypot(p.x-x,p.z-z) - (p.free?.8:0); if(d<bd){ bd=d; best=p; } }
  return best && bd<1.5 ? best : null;
}
// Weg-Ende schnappt an ein eigenes Gebäude (Tür-Seite zum Weg hin) – so verbindet man Häuser
function roadEndSnap(x,z){
  let best=null, bd=1e9;
  for(const b of G.builds){ if(b.owner!==0 || b.dead || b.seg) continue; const r=b.size*.5+4, d=Math.hypot(b.x-x,b.z-z); if(d<r && d<bd){ bd=d; best=b; } }
  if(!best) return null;
  // an den Eingang: die Tür aller Gebäude zeigt nach vorne (+z, dort wo beim Hauptgebäude das Feuer brennt)
  const r=best.size*.5+(best.kind==='tc'?2.2:.6);
  return [best.x, best.z+r];
}
function roadCurveGhost(pl, pts, road=true, own=new Set(), smooth=true){
  // Chaikin-Glättung (zweimal), Ecken werden zu Kurven – Mauern im Gerade-Modus behalten scharfe Ecken
  for(let it=0; it<2 && smooth && pts.length>2; it++){ const o=[pts[0]]; for(let i=0;i<pts.length-1;i++){ const [x0,z0]=pts[i],[x1,z1]=pts[i+1]; o.push([x0*.75+x1*.25,z0*.75+z1*.25],[x0*.25+x1*.75,z0*.25+z1*.75]); } o.push(pts[pts.length-1]); pts=o; }
  // gleichmäßig abtasten
  const out=[]; let acc=0; const step=1.15; let total=0;
  for(let i=1;i<pts.length;i++) total+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
  const n=Math.max(1,Math.min(160,Math.round(total/step))), sl=total/n; let i=1, px=pts[0][0], pz=pts[0][1], need=sl/2, cx=px, cz=pz;
  const at=d=>{ let rem=d; for(let k=1;k<pts.length;k++){ const L=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]); if(rem<=L||k===pts.length-1){ const t=L>0?Math.min(1,rem/L):0; return [pts[k-1][0]+(pts[k][0]-pts[k-1][0])*t, pts[k-1][1]+(pts[k][1]-pts[k-1][1])*t]; } rem-=L; } return pts[pts.length-1]; };
  pl.cells=[]; let okCount=0;
  for(let k=0;k<n;k++){ const d=(k+.5)*sl, [x,z]=at(d), [x0,z0]=at(Math.max(0,d-sl*.5)), [x1,z1]=at(Math.min(total,d+sl*.5)), ang=Math.atan2(z1-z0,x1-x0);
    const ks=new Set(), ux=Math.cos(ang), uz=Math.sin(ang); for(let t=-.45;t<=.45;t+=.15) ks.add(cellIdx(x+ux*sl*t, z+uz*sl*t));
    const arr=[...ks], edge=k===0||k===n-1, ok=(road ? arr.every(q=>q>=0 && G.grid[q]!==1) : arr.every(q=>q>=0 && (!G.grid[q] || (edge && own.has(q))))) && getH(x,z)>WATER_Y+.15;
    pl.cells.push({ks:road?arr.filter(q=>!G.grid[q]):arr, x, z, len:sl*1.08, ang, ok, gate: !road && pl.gate && n>=3 && (n<=30 ? k===Math.floor(n/2) : k%24===12)}); }
  for(const c of pl.cells){ const gh=road ? makeRoadPiece(c.x,c.z,c.len,c.ang) : makeWallPiece(COLORS[0], c.gate, c.len);
    if(!road){ gh.position.set(c.x, getH(c.x,c.z), c.z); gh.rotation.y=-c.ang; }
    gh.traverse(o=>{ if(o.isMesh){ o.material=o.material.clone(); o.material.transparent=true; o.material.opacity=road?.8:.55; o.material.color.setHex(c.ok?0x66ff77:0xff5555); o.castShadow=false; } });
    G.scene.add(gh); pl.ghosts.push(gh); if(c.ok) okCount++; }
  pl.ang=pl.cells.length?pl.cells[0].ang:0;
  if(road){ const m=Math.round(okCount*sl), cost=roadCost(m), pay=avail(0,'stone')>=cost; pl.cost=cost; pl.ok=okCount>0; setCost({stone:cost});
    $('#pTxt').textContent = okCount ? 'Weg: '+m+' m · '+cost+' Stein'+(pay?'':' – es fehlen '+Math.ceil(cost-avail(0,'stone'))+' Stein')+' · Kurven: ziehen oder Punkte antippen' : 'Hier kann kein Weg entstehen';
    $('#pOk').classList.toggle('dim', !pl.ok || !pay); $('#pOk').disabled=false; }
  else { const cost=pl.cells.reduce((s,c)=>s+(c.ok?(c.gate?BUILD.gate.cost.wood:BUILD.wall.cost.wood):0),0), pay=G.players[0].res.wood>=cost;
    pl.cost=cost; pl.ok=okCount>0; setCost({wood:cost});
    $('#pTxt').textContent = okCount ? 'Mauer: '+okCount+' Stück · '+cost+' Holz'+(pay?'':' – es fehlen '+Math.ceil(cost-G.players[0].res.wood)+' Holz')+' · Kurven: ziehen oder Punkte antippen' : 'Hier kann keine Mauer stehen';
    $('#pOk').classList.toggle('dim', !pl.ok || !pay); $('#pOk').disabled=false; }
  undoVis();
}
// V3.72: Ziehen auf einer schon gezogenen Strecke: in der Mitte = Kurvenpunkt (wird mitgezogen), am Ende = Ende verschieben
function bendStart(sx,sy){ const pl=G.place, g=groundAt(sx,sy); if(!g) return null;
  const P=pl.trail&&pl.trail.length>=2 ? pl.trail.map(q=>q.slice()) : [[pl.ax,pl.az],[pl.bx,pl.bz]];
  const len=P.reduce((a,q,i)=>i?a+Math.hypot(q[0]-P[i-1][0],q[1]-P[i-1][1]):0,0); if(len<2) return null;
  const tol=Math.max(2.5, G.camS.dist*.06);
  const L=P[P.length-1]; if(Math.hypot(g.x-L[0],g.z-L[1])<tol*.8){ pl.trail=P; return {type:'bend', i:'end'}; }
  if(Math.hypot(g.x-P[0][0],g.z-P[0][1])<tol*.8) return null;
  for(let i=1;i<P.length-1;i++) if(Math.hypot(g.x-P[i][0],g.z-P[i][1])<tol){ pl.trail=P; return {type:'bend', i}; }
  let bi=-1, bd=tol; for(let i=1;i<P.length;i++){ const a=P[i-1], b=P[i], dx=b[0]-a[0], dz=b[1]-a[1], l2=dx*dx+dz*dz||1, t=clamp(((g.x-a[0])*dx+(g.z-a[1])*dz)/l2,0,1), d=Math.hypot(a[0]+dx*t-g.x, a[1]+dz*t-g.z); if(d<bd){ bd=d; bi=i; } }
  if(bi<0) return null; P.splice(bi,0,[g.x,g.z]); pl.trail=P; return {type:'bend', i:bi}; }
function updateWallGhost(){
  const pl=G.place, NX=G.NX, NZ=G.NZ;
  for(const gh of pl.ghosts) G.scene.remove(gh); pl.ghosts=[];
  const road = pl.kind==='road';
  const ends = wallEnds(road), sa = snapEnd(pl.ax,pl.az,ends), sb = snapEnd(pl.bx,pl.bz,ends);
  let AX = sa?sa.x:pl.ax, AZ = sa?sa.z:pl.az, BX = sb&&sb!==sa?sb.x:pl.bx, BZ = sb&&sb!==sa?sb.z:pl.bz;
  const own = new Set(); for(const p of [sa,sb]) if(p) for(const k of p.cells||[]) own.add(k);
  pl.snapA=!!sa; pl.snapB=!!(sb&&sb!==sa);
  if(road){ const R=roadEndSnap(BX,BZ); if(R && !pl.snapB){ BX=R[0]; BZ=R[1]; } const R0=roadEndSnap(AX,AZ); if(R0 && !pl.snapA){ AX=R0[0]; AZ=R0[1]; } }
  // Kurven: beim Ziehen gemalte Spur bzw. angetippte Punkte → weiche Kurve, alle 1,15 m ein Wegstück
  if(pl.trail && pl.trail.length>=2){ return roadCurveGhost(pl, [[AX,AZ], ...pl.trail.slice(1,-1), [BX,BZ]], road, own, road || !!EE.S.roadFree); }
  const dx=BX-AX, dz=BZ-AZ, L=Math.min(Math.hypot(dx,dz), 150);
  if(L<.3){ pl.cells=[]; pl.ok=false; pl.cost=0; setCost({wood:0}); $('#pTxt').textContent = road ? 'Gerade ziehen – für eine Kurve die Strecke antippen und zur Seite ziehen' : 'Mit dem Finger eine Linie ziehen'; $('#pOk').classList.add('dim'); undoVis(); return; }
  const n = Math.max(1, Math.round(L/1.15)), seg = Math.max(.6, L/n);
  const ux = L>0.01?dx/Math.hypot(dx,dz):1, uz = L>0.01?dz/Math.hypot(dx,dz):0;
  const ang = Math.atan2(uz, ux), mid = Math.floor(n/2);
  pl.cells = [];
  for(let i=0;i<n;i++){
    const x = AX + ux*seg*(i+.5), z = AZ + uz*seg*(i+.5);
    const ks = new Set();
    for(let t=-.45;t<=.45;t+=.15){ const k=cellIdx(x+ux*seg*t, z+uz*seg*t); ks.add(k); }
    const arr=[...ks];
    const edge = i===0 || i===n-1;
    const ok = arr.every(k=>k>=0 && (!G.grid[k] || (edge && own.has(k)))) && getH(x,z)>WATER_Y+.15;
    pl.cells.push({ks:arr, x, z, len:seg, ok, gate: !road && pl.gate && n>=3 && (n<=30 ? i===mid : i%24===12)});
  }
  let okCount=0;
  for(const c of pl.cells){
    const gh = road ? makeRoadPiece(c.x,c.z,c.len,ang) : makeWallPiece(COLORS[0], c.gate, c.len);
    gh.traverse(o=>{ if(o.isMesh){ o.material=o.material.clone(); o.material.transparent=true; o.material.opacity=road?.8:.55; o.material.color.setHex(c.ok?0x66ff77:0xff5555); o.castShadow=false; } });
    if(!road){ gh.position.set(c.x, getH(c.x,c.z), c.z); gh.rotation.y = -ang; }
    G.scene.add(gh); pl.ghosts.push(gh); if(c.ok) okCount++;
  }
  pl.ang = ang; undoVis();
  const cost = road ? roadCost(Math.round(okCount*seg)) : pl.cells.reduce((s,c)=>s+(c.ok?(c.gate?BUILD.gate.cost.wood:BUILD.wall.cost.wood):0),0);
  pl.cost = cost; pl.ok = okCount>0;
  const R=road?'stone':'wood', pay = avail(0,R) >= cost; setCost({[R]:cost});
  $('#pTxt').textContent = okCount ? (road ? 'Weg: '+Math.round(okCount*seg)+' m · '+cost+' Stein'+(pay?'':' – es fehlen '+Math.ceil(cost-avail(0,'stone'))+' Stein') : okCount+' Stück · '+cost+' Holz'+(pay?'':' – es fehlen '+Math.ceil(cost-G.players[0].res.wood)+' Holz')) : 'Mit dem Finger eine Linie ziehen';
  $('#pOk').classList.toggle('dim', !pl.ok || !pay); $('#pOk').disabled = false;
}
const roadCost = m => m>0 ? Math.max(1, Math.ceil(m/3)) : 0;   /* V1.3: Weg = 1 Stein je angefangene 3 m (30 m = 10 Stein) */
function confirmWall(){
  const pl=G.place, p=G.players[0];
  if(!pl.ok){ EE.toast(pl.kind==='road'?'Hier kann kein Weg entstehen':'Hier kann keine Mauer stehen'); return; }
  const R=pl.kind==='road'?'stone':'wood', RN=pl.kind==='road'?'Stein':'Holz';   /* V1.2: Wege kosten etwas Stein */
  if(avail(0,R) < pl.cost){ EE.toast('Es fehlen '+Math.ceil(pl.cost-avail(0,R))+' '+RN+' ('+pl.cost+' nötig)'); EE.sfx('error'); EE.vib(30); return; }
  p.res[R] -= pl.cost;
  const id = WALL_ID++, ang = pl.ang||0, segs=[];
  for(const c of pl.cells){ if(!c.ok) continue; segs.push(addWall(0, c, c.ang!=null?c.ang:ang, id, pl.kind==='road')); }
  if(pl.all && segs.length) pl.workers=nearIn(pl.workers,segs[0].x,segs[0].z,Math.min(4,Math.max(1,Math.ceil(segs.length/4))));
  const auto=!pl.workers.length; if(auto && segs.length) pl.workers=nearFree(segs[0].x,segs[0].z,Math.min(4,Math.max(1,Math.ceil(segs.length/4))));
  const ws = pl.workers;
  ws.forEach((u,i)=>{ const seg = segs[Math.floor(i*segs.length/Math.max(1,ws.length))]; if(seg) cmdBuild(u,seg); });
  if(auto && segs.length){ if(!ws.length) segs.forEach(o=>o.needB=true); autoBuildMsg(segs[0], ws.length); }
  EE.sfx('place'); EE.vib(20);
  endPlace(); updateHUD(); if(auto){ G.buildMenu=false; drawPanel(); } else select(ws,null);
}
/* ===== Mauertürme (wie Empire Earth II): in die Palisade/Mauer eingebaut, ca. alle 10 m, Ecken und Enden immer.
   Sie schießen selbst (Steinzeit: Pfeile, später andere Munition). Krieger darauf kämpfen von oben mit. ===== */
const WT_COST = BUILD.tower.cost, WT_GAP = 10;   // kostet so viel wie ein einzelner Wachturm
const GATE_W = 4.1;   // Torbreite ca. 6 m (halb so breit wie vorher)
function gateParts(w){
  // V4.31: nur direkt anschließende Stücke in derselben Flucht (keine Stücke aus anderen Mauerschenkeln/Ecken)
  const a=w.seg.ang||0, ux=Math.cos(a), uz=Math.sin(a), pr=o=>(o.x-w.x)*ux+(o.z-w.z)*uz, pp=o=>Math.abs(-(o.x-w.x)*uz+(o.z-w.z)*ux);
  const angOk=o=>{ let d=Math.abs(((o.seg.ang||0)-a)%Math.PI); d=Math.min(d,Math.PI-d); return d<.35; };
  const C=wallLine(w).filter(o=>o===w || (o.kind==='wall' && angOk(o) && pp(o)<.45));
  const out=[w]; let lo=w, hi=w, len=w.seg.len||1;
  const nb=(e,sd)=>{ let best=null, bd=1e9; for(const o of C){ if(out.includes(o)) continue; const d=(pr(o)-pr(e))*sd, need=((o.seg.len||1)+(e.seg.len||1))/2;
      if(d>need*.4 && d<need*1.35 && d<bd){ bd=d; best=o; } } return best; };
  while(len<GATE_W-.3){ const h=nb(hi,1), l=nb(lo,-1); if(!h && !l) break;
    if(h && (!l || pr(hi)<=-pr(lo))){ out.push(h); hi=h; len+=h.seg.len||1; } else { out.push(l); lo=l; len+=l.seg.len||1; } }
  return out.sort((p,q)=>pr(p)-pr(q));
}
function wallLine(b){ return G.builds.filter(o=>o.owner===b.owner && o.wallId===b.wallId && o.seg && !o.dead && (o.kind==='wall'||o.kind==='gate'||o.kind==='tower')); }
// Alle zusammenhängenden Palisaden (auch mehrere gezogene Linien, die aneinander andocken) bekommen Türme
// ausgewählte Wegstücke leuchten hell auf, damit man sieht, was gewählt ist
let ROAD_HL=null;
function hlRoad(b,on){ if(!b || b.kind!=='road' || !b.mesh) return;
  if(!ROAD_HL && ROAD_MAT){ ROAD_HL=ROAD_MAT.clone(); ROAD_HL.color=new T.Color(0xffe27a); ROAD_HL.emissive=new T.Color(0x6a4a00); }
  b.mesh.traverse(o=>{ if(!o.isMesh) return; if(on){ if(!o.userData.m0) o.userData.m0=o.material; if(ROAD_HL) o.material=ROAD_HL; } else if(o.userData.m0){ o.material=o.userData.m0; } });
  if(b.ring) b.ring.visible=false; }
const isWallPart = b => b && b.seg && (b.kind==='wall'||b.kind==='gate'||b.kind==='tower'||b.kind==='road');
// Tipp auf Gebäude; Doppeltipp auf ein Mauerteil wählt die ganze zusammenhängende Mauer (wie Empire Earth II)
let lastBT={t:0,b:null};
function tapBuilding(b){
  const now=performance.now();
  if(b.owner===0 && isWallPart(b) && lastBT.b && isWallPart(lastBT.b) && (lastBT.b.kind==='road')===(b.kind==='road') && now-lastBT.t<420){ lastBT={t:0,b:null}; selectWallNet(b); return; }
  lastBT={t:now,b}; select([],b); EE.click();
}
function selectWallNet(b){
  const all=wallNet(b).flat().filter(o=>!o.dead);
  select([],b); G.selBs=all; for(const o of all){ if(o.ring && o.kind!=='road') o.ring.visible=true; hlRoad(o,true); }
  EE.click(); EE.toast(all.length+(b.kind==='road'?' Wegstücke':' Mauerteile')+' ausgewählt'); drawPanel();
}
function wallNet(b){
  const rd=b.kind==='road', own=G.builds.filter(o=>o.owner===b.owner && o.seg && !o.dead && (rd ? o.kind==='road' : (o.kind==='wall'||o.kind==='gate'||o.kind==='tower')));
  const byId={}; for(const o of own) (byId[o.wallId]||(byId[o.wallId]=[])).push(o);
  const ends=o=>{ const a=o.seg.ang||0, h=(o.seg.len||1)/2; return [[o.x+Math.cos(a)*h,o.z+Math.sin(a)*h],[o.x-Math.cos(a)*h,o.z-Math.sin(a)*h]]; };
  const net=new Set([b.wallId]), todo=[b.wallId];
  while(todo.length){ const id=todo.pop(); const E=byId[id].flatMap(ends);
    for(const k in byId){ const kid=byId[k][0].wallId; if(net.has(kid)) continue;
      if(byId[k].some(o=>ends(o).some(([x,z])=>E.some(([X,Z])=>Math.hypot(X-x,Z-z)<.6)))){ net.add(kid); todo.push(kid); } } }
  return [...net].map(id=>byId[id]);
}
function wallTowerPlan(b){
  const lines=wallNet(b), towers=[], out=[];
  for(const L of lines) for(const o of L) if(o.kind==='tower') towers.push([o.x,o.z]);
  const near=(x,z)=>towers.some(([X,Z])=>Math.hypot(X-x,Z-z)<WT_GAP*.55);
  for(const L of lines){
    const r=L[0], a=r.seg.ang||0, ux=Math.cos(a), uz=Math.sin(a), pr=o=>(o.x-r.x)*ux+(o.z-r.z)*uz;
    L.sort((p,q)=>pr(p)-pr(q));
    const walls=L.filter(o=>o.kind==='wall'); if(!walls.length) continue;
    const t0=pr(L[0]), t1=pr(L[L.length-1]);
    const want=[t0]; for(let t=t0+WT_GAP; t<t1-WT_GAP*.5; t+=WT_GAP) want.push(t); if(t1-t0>1) want.push(t1);
    for(const t of want){ let best=null, bd=1e9;
      for(const w of walls){ const d=Math.abs(pr(w)-t); if(d<bd && !out.includes(w)){ bd=d; best=w; } }
      if(best && bd<WT_GAP*.5 && !near(best.x,best.z)){ out.push(best); towers.push([best.x,best.z]); } }
  }
  return out;
}
/* ===== V2.61 Weg-Beleuchtung: fertigen Weg antippen → „Beleuchtung“. Auf allen zusammenhängenden Wegstücken
   kommt etwa alle 12 m ein Licht an den Wegrand (abwechselnd links/rechts). Licht je Epoche: Steinzeit Holz-Standfackel,
   später Laterne, Gaslaterne, Straßenlampe … (gleiches System, nur anderes Modell). ===== */
const LIGHT_GAP = 12;
function roadLightPlan(b){
  if(!b || b.kind!=='road') return [];
  const net=wallNet(b).flat().filter(o=>o.kind==='road' && o.built>=1 && !o.dead);
  const have=G.builds.filter(o=>o.kind==='torch' && !o.dead && o.owner===b.owner).map(o=>[o.x,o.z]);
  const out=[]; let pn=null, n=0;   // V2.90: nur auf EINER Seite des Weges · V2.93: alle 3 Kacheln
  for(const r of net){
    if((n++)%TORCH_EVERY) continue;
    if(have.some(([x,z])=>Math.hypot(x-r.x,z-r.z)<1.5) || out.some(o=>Math.hypot(o.x-r.x,o.z-r.z)<1.5)) continue;
    const a=r.seg.ang||0, nx=-Math.sin(a), nz=Math.cos(a);
    const s = pn ? (nx*pn[0]+nz*pn[1]>=0 ? 1 : -1) : 1; pn=[nx*s, nz*s];
    { const x=r.x+nx*s*.9, z=r.z+nz*s*.9, k=cellIdx(x,z);   // direkt am Wegrand (Weg ist 1,5 m breit)
      if(k<0 || G.grid[k] || getH(x,z)<WATER_Y+.2) continue;
      out.push({x,z}); } }
  return out;
}
// V2.93: Abstand der Fackeln: alle 3 Kacheln eine (vorher jede zweite)
const TORCH_EVERY = 5;   // V3.07: weniger Fackeln am Weg – alle 5 Kacheln eine (vorher 3)
// V2.91: Wege bekommen beim Bau gleich ihre Beleuchtung – jede dritte Kachel eine Fackel, immer auf derselben Seite (gehört zum Weg, kostet nichts extra)
// V3.08: Fackeln direkt am Wegrand ausdünnen, sodass nur noch etwa alle TORCH_EVERY Wegstücke eine steht (einmalig für alte Spielstände)
function thinRoadTorches(){
  const torches=G.builds.filter(o=>o.kind==='torch' && !o.dead), gone=new Set(), kept=[]; let n=0;
  const rs=G.builds.filter(r=>r.kind==='road' && !r.dead && r.seg); if(!rs.length) return 0;
  const len=rs.reduce((a,r)=>a+(r.seg.len||1),0)/rs.length, minD=len*(TORCH_EVERY-.6);
  for(const r of rs){ for(const t of torches){ if(gone.has(t) || kept.includes(t) || t.owner!==r.owner || Math.hypot(t.x-r.x,t.z-r.z)>1.4) continue;
      if(kept.some(k=>k.owner===t.owner && Math.hypot(t.x-k.x,t.z-k.z)<minD)) gone.add(t); else kept.push(t); } }
  for(const t of gone){ t.quietRemove=true; destroyBuilding(t); n++; }
  return n; }
function roadAutoLights(b){
  const pieces=G.builds.filter(o=>o.kind==='road' && o.wallId===b.wallId && !o.dead && o.seg);
  const have=G.builds.filter(o=>o.kind==='torch' && !o.dead).map(o=>[o.x,o.z]); let pn=null;
  pieces.forEach((r,i)=>{ const a=r.seg.ang||0, nx=-Math.sin(a), nz=Math.cos(a), s=pn ? (nx*pn[0]+nz*pn[1]>=0?1:-1) : 1; pn=[nx*s,nz*s];
    if(i%TORCH_EVERY) return; const x=r.x+nx*s*.9, z=r.z+nz*s*.9, k=cellIdx(x,z);
    if(k<0 || G.grid[k] || getH(x,z)<WATER_Y+.2 || have.some(([hx,hz])=>Math.hypot(hx-x,hz-z)<1.5)) return;
    const q=G.quiet; G.quiet=1; const t=addBuilding('torch', b.owner, x, z, true); G.quiet=q; have.push([t.x,t.z]); }); }
function buildRoadLights(b){
  const p=G.players[0], plan=roadLightPlan(b), c1=BUILD.torch.cost.wood;
  if(!plan.length){ EE.toast('Dieser Weg ist schon beleuchtet'); return; }
  const can=Math.min(plan.length, Math.floor(p.res.wood/c1));
  if(can<1){ EE.sfx('error'); EE.toast('Fackeln: '+missingTxt(p,BUILD.torch.cost)); return; }
  pay(p,{wood:c1*can});
  const ws=G.units.filter(u=>u.owner===0 && u.kind==='worker' && !u.job && !u.inside && !u.dead);
  for(const s of plan.slice(0,can)){ const t=addBuilding('torch',0,s.x,s.z,false);
    ws.sort((a,c)=>Math.hypot(a.x-t.x,a.z-t.z)-Math.hypot(c.x-t.x,c.z-t.z)); if(ws[0]) cmdBuild(ws[0],t); }
  EE.toast(can<plan.length ? 'Holz reicht für '+can+' von '+plan.length+' Fackeln – später nochmal tippen' : '🔥 '+can+' Fackeln werden am Weg aufgestellt');
  EE.sfx('place'); select([],null); updateHUD(); drawPanel();
}
function buildWallTowers(b, one){
  if(!b || !b.seg) return; const p=G.players[0]; let plan=one?[b]:wallTowerPlan(b);
  if(!plan.length){ EE.toast('Diese Mauer hat schon genug Türme'); return; }
  // So viele Türme wie die Rohstoffe reichen – zuerst die Enden, dann die Mitte
  const all=plan.length, can=Math.min(all, ...Object.keys(WT_COST).map(r=>Math.floor(p.res[r]/WT_COST[r])));
  if(can<1){ EE.sfx('error'); EE.toast('Mauerturm: '+missingTxt(p,WT_COST)); return; }
  if(can<all){ const ends=[plan[0], plan[plan.length-1]], mid=plan.slice(1,-1); plan=[...new Set([...ends, ...mid])].slice(0,can); }
  const cost={}; for(const r in WT_COST) cost[r]=WT_COST[r]*plan.length;
  pay(p,cost);
  if(can<all) EE.toast('Rohstoffe reichen für '+can+' von '+all+' Türmen – tippe später nochmal für den Rest');
  const made=[];
  for(const w of plan){ const seg={...w.seg}, id=w.wallId; w.quietRemove=true; destroyBuilding(w); made.push(addWallTower(0, seg, id, false)); }
  const ws=G.units.filter(u=>u.owner===0 && u.kind==='worker' && !u.inside && !u.dead);
  made.forEach(t=>{ ws.sort((a,c)=>Math.hypot(a.x-t.x,a.z-t.z)-Math.hypot(c.x-t.x,c.z-t.z)); ws.slice(0,2).forEach(u=>cmdBuild(u,t)); });
  G.selB=null; if(plan.length===all) EE.toast(plan.length+' Mauertürme werden gebaut'); EE.sfx('place'); updateHUD(); drawPanel();
}
function addWallTower(owner, seg, id, done){
  const inner=makeTower(COLORS[owner], owner), S=.6; inner.scale.setScalar(S);
  const m=new T.Group(); m.add(inner); m.platY=(inner.platY||4.9)*S; m.slotX=(inner.slotX||.55)*S; m.slotZ=(inner.slotZ||.55)*S;
  m.position.set(seg.x, getH(seg.x,seg.z)-.05, seg.z); m.rotation.y=-(seg.ang||0); G.scene.add(m);
  const cells=(seg.ks||[]).filter(k=>k>=0); for(const k of cells) G.grid[k]=1;
  const ring=new T.Mesh(new T.RingGeometry(.95,1.08,28), new T.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.85, depthWrite:false}));
  ring.rotation.x=-Math.PI/2; ring.position.set(seg.x, m.position.y+.08, seg.z); ring.visible=false; G.scene.add(ring);
  const b={kind:'tower', wallT:true, owner, x:seg.x, z:seg.z, size:1.6, mesh:m, ring, cells, built:done?1:0, hp:done?BUILD.tower.hp:1, queue:[], qT:0, wallId:id, seg:{...seg, gate:false}};
  if(!done){ m.scale.y=.25; m.traverse(o=>{ if(o.material && o.isMesh){ o.material=o.material.clone(); o.material.transparent=true; o.material.opacity=.55; } }); }
  G.builds.push(b); return b;
}
function towerAutoFire(b,dt){
  b.shotT=(b.shotT||G.rand()*1.5)-dt; if(b.shotT>0) return;
  const bowIn=crew(b).some(u=>u.kind==='bow'); const R=bowIn?30:12, t=nearestFoe(b,R);   /* V1.8: ohne Besatzung 12, mit Bogenschütze in der Besatzung 30 */
  if(!alive(t)){ b.shotT=.6; return; }
  b.shotT=2.2;
  const y=b.mesh.position.y+(b.mesh.platY||4.9)*b.mesh.scale.y+.6;
  shootArrow(b, t, (t.size?3:7)*(.85+G.rand()*.3), y);
  if(b.owner===0 || (G.follow && Math.hypot(b.x-G.camS.x,b.z-G.camS.z)<30)) sfxAt('bow',b.x,b.z,.5);
}
function addWall(owner, c, ang, id, road){
  if(!road) G.wallVer=(G.wallVer||0)+1;
  const kind = road?'road':c.gate?'gate':'wall', d=BUILD[kind];
  const m = road ? makeRoadPiece(c.x,c.z,c.len,ang) : makeWallPiece(COLORS[owner], c.gate, c.len);
  if(!road){ m.position.set(c.x, getH(c.x,c.z)-.03, c.z); m.rotation.y = -ang; }
  G.scene.add(m);
  if(!c.gate && !road) for(const k of c.ks) if(k>=0) G.grid[k]=1;
  if(c.gate && !road){ G.gateAt=G.gateAt||{}; }
  const ring = new T.Mesh(new T.RingGeometry(.55,.68,20), new T.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.85, depthWrite:false}));
  ring.rotation.x=-Math.PI/2; ring.position.set(c.x, m.position.y+.08, c.z); ring.visible=false; G.scene.add(ring);
  const b = {kind, owner, x:c.x, z:c.z, size:1, mesh:m, ring, cells:(c.gate||road)?[]:c.ks.filter(k=>k>=0), roadCells:road?c.ks.filter(k=>k>=0):null, built:0, hp:1, queue:[], qT:0, wallId:id, seg:{ks:c.ks, x:c.x, z:c.z, len:c.len, gate:!!c.gate, ang}};
  if(!road) m.scale.y=.25;
  m.traverse(o=>{ if(o.material && o.isMesh){ o.material=o.material.clone(); o.material.transparent=true; o.material.opacity=road?.35:.55; if(road){ o.material.onBeforeCompile=torchLitShader; o.material.customProgramCacheKey=()=>'roadTL'; } } });
  if(c.gate && !road) for(const k of c.ks) if(k>=0) G.gateAt[k]=b;
  G.builds.push(b);
  return b;
}

/* ---------- Gebäude platzieren ---------- */
/* ============================================================
   GEBIETE (wie Empire Earth 2): Die Welt ist in feste Gebiete aufgeteilt (ein Land hat mehrere).
   Ein Stadtzentrum macht das ganze Gebiet zu deinem. Weitere Gebiete holt man sich mit neuen
   Stadtzentren in Nachbargebieten – fremde Gebiete erst, wenn deren Stadtzentrum zerstört ist.
   ============================================================ */
const REG_S0 = 70;
// V3.38: auf der kleinen Karte kleinere Gebiete, damit z. B. Europa genug Gebiete zum Ausbreiten hat
const REG_BY_NX={1920:30, 2880:30, 4160:30, 6400:30, 3840:60, 5760:73, 8320:92, 12800:126};   // V3.63: Türkei Klein 2 · Mittel 3 · Groß 4 · Riesig 5 Gebiete;   // V3.62: Gebiete 60 × 60 m (doppelt so groß) – Türkei auf Klein weiter 2–3 Gebiete
const regS = () => !G ? REG_S0 : (REG_BY_NX[G.NX] || (G.NX<=1400 ? 45 : REG_S0));
function initRegions(){
  if(G.cR){ initCountryRegions(); return; }
  // V3.63: alle Gebiete gleich groß und symmetrisch – regelmäßige Sechsecke (Bienenwaben), gleiche Fläche wie ein Quadrat der Gebietsgröße
  if(!G.hexR){ const S=regS(), gw=Math.ceil(G.NX/S), gh=Math.ceil(G.NZ/S), R=rng(G.seed^0x5bd1e995);   // alte Spielstände: alte Gebietsform
    G.reg={S, gw, gh, seeds:new Array(gw*gh).fill(null), owner:new Map(), poly:new Map()};
    for(let j=0;j<gh;j++) for(let i=0;i<gw;i++){ const x=(i+.2+R()*.6)*S-G.NX/2, z=(j+.2+R()*.6)*S-G.NZ/2; if(rawLand(x,z)>.62) G.reg.seeds[j*gw+i]={id:j*gw+i, x, z}; }
    return; }
  const S0=regS(), S=S0/Math.sqrt(.866), SZ=S*.866, gw=Math.ceil(G.NX/S)+1, gh=Math.ceil(G.NZ/SZ)+1;
  G.reg={S, SZ, hex:1, gw, gh, seeds:new Array(gw*gh).fill(null), owner:new Map(), poly:new Map()};
  for(let j=0;j<gh;j++) for(let i=0;i<gw;i++){
    const x=(i+(j&1?.5:0))*S-G.NX/2, z=j*SZ-G.NZ/2;
    let land=rawLand(x,z)>.62; for(let k=0;k<6 && !land;k++){ const a=k/6*Math.PI*2; if(rawLand(x+Math.cos(a)*S*.33, z+Math.sin(a)*S*.33)>.62) land=true; }
    if(land) G.reg.seeds[j*gw+i]={id:j*gw+i, x, z};
  }
}
function regionAt(x,z){
  const g=G.reg; if(!g) return -1;
  if(g.cr){ const i=Math.floor((x+G.NX/2)/g.cs), j=Math.floor((z+G.NZ/2)/g.cs); return (i<0||j<0||i>=g.cw||j>=g.ch) ? -1 : g.id[j*g.cw+i]; } const gi=Math.floor((x+G.NX/2)/g.S), gj=Math.floor((z+G.NZ/2)/(g.SZ||g.S));
  let best=-1, bd=1e18;
  for(let j=gj-2;j<=gj+2;j++) for(let i=gi-2;i<=gi+2;i++){ if(i<0||j<0||i>=g.gw||j>=g.gh) continue; const s=g.seeds[j*g.gw+i]; if(!s) continue; const d=(s.x-x)**2+(s.z-z)**2; if(d<bd){ bd=d; best=s.id; } }
  return best;
}
/* V3.67: Gebiete nach echten Ländern – jedes Land wird gerade in gleich große Stücke geschnitten
   (Türkei: Klein 2 · Mittel 3 · Groß 4 · Riesig 5). Kleine Länder sind ein eigenes Gebiet, winzige gehen im Nachbarn auf. */
function initCountryRegions(){
  const NX=G.NX, NZ=G.NZ, cs=Math.max(2,NX/1920), cw=Math.ceil(NX/cs), ch=Math.ceil(NZ/cs), N=cw*ch;
  const ct=new Int16Array(N).fill(-1), gx=lon=>(lon+180)/360*NX/cs, gz=lat=>(LAT0-lat)/(LAT0-LAT1)*NZ/cs, xs=[];
  for(let c=0;c<CTRY_P.length;c++){ let z0m=1e9, z1m=-1e9; const E=[];
    for(const r of CTRY_P[c]){ const n=r.length/2; for(let k=0;k<n;k++){ const k2=(k+1)%n, x0=gx(r[2*k]/20), z0=gz(r[2*k+1]/20), x1=gx(r[2*k2]/20), z1=gz(r[2*k2+1]/20); if(z0===z1) continue; E.push(x0,z0,x1,z1); if(z0<z0m) z0m=z0; if(z1<z0m) z0m=z1; if(z0>z1m) z1m=z0; if(z1>z1m) z1m=z1; } }
    for(let j=Math.max(0,Math.floor(z0m)); j<=Math.min(ch-1,Math.ceil(z1m)); j++){ const zc=j+.5; xs.length=0;
      for(let e=0;e<E.length;e+=4){ const a=E[e+1], b=E[e+3]; if((a<=zc)!==(b<=zc)) xs.push(E[e]+(zc-a)/(b-a)*(E[e+2]-E[e])); }
      xs.sort((a,b)=>a-b);
      for(let k=0;k+1<xs.length;k+=2){ const a=Math.max(0,Math.ceil(xs[k]-.5)), b=Math.min(cw-1,Math.floor(xs[k+1]-.5)); for(let i=a;i<=b;i++) ct[j*cw+i]=c; } } }
  const land=new Uint8Array(N);
  for(let j=0;j<ch;j++) for(let i=0;i<cw;i++){ const k=j*cw+i; land[k]=rawLand((i+.5)*cs-NX/2,(j+.5)*cs-NZ/2)>.5?1:0; if(!land[k]) ct[k]=-1; }
  const Q=new Int32Array(N);
  const fill=(arr,ok,dist,maxD)=>{ let h=0,t=0; for(let k=0;k<N;k++) if(arr[k]>=0){ Q[t++]=k; if(dist) dist[k]=0; }
    while(h<t){ const k=Q[h++], i=k%cw, v=arr[k], d=dist?dist[k]+1:0; if(dist && d>maxD) continue;
      const nb=[i>0?k-1:-1, i<cw-1?k+1:-1, k-cw, k+cw];
      for(const n of nb){ if(n<0||n>=N||arr[n]>=0||!ok(n)) continue; arr[n]=v; if(dist) dist[n]=d; Q[t++]=n; } } };
  fill(ct, k=>land[k]);   // Land ohne Staat → Nachbarland
  { let nc=CTRY_P.length; for(let k0=0;k0<N;k0++){ if(!land[k0]||ct[k0]>=0) continue; const st=[k0]; ct[k0]=nc;   // V4.31: Inseln ohne Land (z. B. Malediven) = eigenes Land
      while(st.length){ const k=st.pop(), i=k%cw; for(const n of [i>0?k-1:-1, i<cw-1?k+1:-1, k-cw, k+cw]) if(n>=0&&n<N&&land[n]&&ct[n]<0){ ct[n]=nc; st.push(n); } } nc++; }
    for(const [lo,la,ex,ey] of OWN_LAND){ const ci=gx(lo), cj=gz(la), ri=ex/360*NX/cs, rj=ey/(LAT0-LAT1)*NZ/cs;   // V1.4: Kleinstaat = eigenes Land
      for(let j=Math.max(0,Math.floor(cj-rj-1)); j<=Math.min(ch-1,Math.ceil(cj+rj+1)); j++) for(let i=Math.max(0,Math.floor(ci-ri-1)); i<=Math.min(cw-1,Math.ceil(ci+ri+1)); i++){
        const k=j*cw+i; if(land[k] && Math.hypot((i+.5-ci)/ri,(j+.5-cj)/rj)<=1.05) ct[k]=nc; } nc++; } }
  const TUR=CTRY_ID.indexOf('TUR'); let nT=0; for(let k=0;k<N;k++) if(ct[k]===TUR) nT++;
  const A=Math.max(30, nT/([2,3,4,5][{3840:0,5760:1,8320:2,12800:3}[NX]??1])), minA=Math.max(4, A*.05);
  const reg=new Int32Array(N).fill(-1), seen=new Uint8Array(N), rc=[]; let RN=0;
  const split=(cells,k)=>{ if(k<=1){ const id=RN++; rc[id]=ct[cells[0]]; for(const c of cells) reg[c]=id; return; }
    let i0=1e9,i1=-1,j0=1e9,j1=-1; for(const c of cells){ const i=c%cw, j=(c/cw)|0; if(i<i0)i0=i; if(i>i1)i1=i; if(j<j0)j0=j; if(j>j1)j1=j; }
    const byI=(i1-i0)>=(j1-j0); cells.sort(byI ? (a,b)=>(a%cw)-(b%cw)||a-b : (a,b)=>a-b);
    const k1=k>>1, m=Math.round(cells.length*k1/k); split(cells.slice(0,m),k1); split(cells.slice(m),k-k1); };
  const comps=[];
  for(let s=0;s<N;s++){ if(!land[s]||ct[s]<0||seen[s]) continue; const c=ct[s], cells=[s]; seen[s]=1;
    for(let q=0;q<cells.length;q++){ const k=cells[q], i=k%cw; for(const n of [i>0?k-1:-1, i<cw-1?k+1:-1, k-cw, k+cw]){ if(n<0||n>=N||seen[n]||ct[n]!==c||!land[n]) continue; seen[n]=1; cells.push(n); } }
    comps.push([c,cells]); }
  // V4.34: jedes Land bekommt mindestens ein eigenes Gebiet (Zypern, Malta …) – sein größtes Stück, auch wenn es klein ist
  { const best=new Map(), has=new Set(); for(const [c,cl] of comps){ if(cl.length>=minA) has.add(c); if(!best.has(c) || cl.length>best.get(c).length) best.set(c,cl); }
    for(const [c,cl] of comps){ if(cl.length>=minA) split(cl, Math.max(1,Math.round(cl.length/A))); else if(!has.has(c) && best.get(c)===cl && cl.length>=3) split(cl,1); } }
  const dw=new Int32Array(N).fill(-1);
  { const tmp=Int32Array.from(reg); fill(tmp, k=>land[k]); for(let k=0;k<N;k++) if(land[k]) reg[k]=tmp[k]; }   // Inselchen/Zwergstaaten → nächstes Gebiet über Land
  fill(reg, ()=>true, dw, 1e9);                                                                                   // dann übers Wasser
  for(let k=0;k<N;k++) if(!land[k] && dw[k]>6) reg[k]=-1;                                                        // offene See gehört niemandem
  // Zellen je Gebiet (sortiert) und Nachbarn
  const off=new Int32Array(RN+1); for(let k=0;k<N;k++) if(reg[k]>=0) off[reg[k]+1]++; for(let r=0;r<RN;r++) off[r+1]+=off[r];
  const cells=new Int32Array(off[RN]), fp=off.slice(0,RN); for(let k=0;k<N;k++) if(reg[k]>=0) cells[fp[reg[k]]++]=k;
  const nbs=Array.from({length:RN},()=>new Set());
  for(let k=0;k<N;k++){ const a=reg[k]; if(a<0) continue; const i=k%cw; const r=i<cw-1?reg[k+1]:-1, d=k+cw<N?reg[k+cw]:-1;
    if(r>=0&&r!==a){ nbs[a].add(r); nbs[r].add(a); } if(d>=0&&d!==a){ nbs[a].add(d); nbs[d].add(a); } }
  // Mitte jedes Gebiets: der Punkt mit dem meisten Bauplatz ringsum, möglichst nah am Schwerpunkt
  // V3.70: Bauplatz = Flachland unter der Baumgrenze (kein Start auf Schneebergen)
  const good=new Uint8Array(N); for(let k=0;k<N;k++){ if(!land[k]||reg[k]<0) continue; const x=(k%cw+.5)*cs-NX/2, z=(((k/cw)|0)+.5)*cs-NZ/2, hh=rawH(x,z)-WATER_Y; good[k]=hh>.6 && hh<snowLineAt(x,z)-10 ? 1 : 0; }
  const gc=new Int32Array(RN); for(let k=0;k<N;k++) if(good[k]) gc[reg[k]]++;
  for(let k=0;k<N;k++) if(land[k] && reg[k]>=0 && !gc[reg[k]]) good[k]=1;   // Gebiet ganz aus Bergen: dann eben dort
  const dist=new Int32Array(N).fill(-1); let h=0,t=0;
  for(let k=0;k<N;k++){ if(reg[k]<0||!good[k]) continue; const i=k%cw, a=reg[k];
    if(i===0||i===cw-1||k<cw||k>=N-cw||reg[k-1]!==a||reg[k+1]!==a||reg[k-cw]!==a||reg[k+cw]!==a||!good[k-1]||!good[k+1]||!good[k-cw]||!good[k+cw]){ dist[k]=0; Q[t++]=k; } }
  while(h<t){ const k=Q[h++], i=k%cw; for(const n of [i>0?k-1:-1, i<cw-1?k+1:-1, k-cw, k+cw]){ if(n<0||n>=N||dist[n]>=0||!good[n]||reg[n]!==reg[k]) continue; dist[n]=dist[k]+1; Q[t++]=n; } }
  const seeds=new Array(RN).fill(null), cx=new Float64Array(RN), cz=new Float64Array(RN), cn=new Float64Array(RN), md=new Int32Array(RN).fill(-1);
  for(let k=0;k<N;k++){ const a=reg[k]; if(a<0||!good[k]) continue; cx[a]+=k%cw; cz[a]+=(k/cw)|0; cn[a]++; if(dist[k]>md[a]) md[a]=dist[k]; }
  const bd=new Float64Array(RN).fill(1e18), bk=new Int32Array(RN).fill(-1);
  for(let k=0;k<N;k++){ const a=reg[k]; if(a<0||!good[k]||dist[k]<md[a]*.8) continue; const e=(k%cw-cx[a]/cn[a])**2+(((k/cw)|0)-cz[a]/cn[a])**2; if(e<bd[a]){ bd[a]=e; bk[a]=k; } }
  for(let a=0;a<RN;a++){ const k=bk[a]; if(k<0) continue; seeds[a]={id:a, x:(k%cw+.5)*cs-NX/2, z:(((k/cw)|0)+.5)*cs-NZ/2}; }
  G.reg={cr:1, cs, cw, ch, id:reg, seeds, ctry:rc, off, cells, nb:nbs.map(s=>[...s]), owner:new Map(), poly:new Map(), S:Math.sqrt(A)*cs};
}
// Umriss eines Länder-Gebiets: Rasterkanten ablaufen, Treppen zu schrägen Kanten glätten. P.loops = alle Teilstücke (Inseln)
function regPolyC(g,id){
  const cw=g.cw, ch=g.ch, cs=g.cs, A=g.id, E=[], L=(i,j)=>(i<0||j<0||i>=cw||j>=ch)?-1:A[j*cw+i];
  for(let q=g.off[id]; q<g.off[id+1]; q++){ const c=g.cells[q], i=c%cw, j=(c/cw)|0; let n;
    if((n=L(i,j-1))!==id) E.push([i,j,i+1,j,n]);
    if((n=L(i+1,j))!==id) E.push([i+1,j,i+1,j+1,n]);
    if((n=L(i,j+1))!==id) E.push([i+1,j+1,i,j+1,n]);
    if((n=L(i-1,j))!==id) E.push([i,j+1,i,j,n]); }
  const key=(x,z)=>z*(cw+1)+x, by=new Map(); E.forEach((e,ix)=>{ const k=key(e[0],e[1]); let a=by.get(k); if(!a) by.set(k,a=[]); a.push(ix); });
  const used=new Uint8Array(E.length), loops=[];
  for(let s=0;s<E.length;s++){ if(used[s]) continue; const lp=[]; let e=s;
    for(;;){ used[e]=1; lp.push(E[e]); const cand=by.get(key(E[e][2],E[e][3])); let nx=-1, best=-9;
      if(cand) for(const c of cand){ if(used[c]) continue; const dx=E[e][2]-E[e][0], dz=E[e][3]-E[e][1], ex=E[c][2]-E[c][0], ez=E[c][3]-E[c][1], cr=dx*ez-dz*ex; if(cr>best){ best=cr; nx=c; } }
      if(nx<0) break; e=nx; }
    const n=lp.length, P=lp.map(e=>[(e[0]+e[2])/2*cs-G.NX/2, (e[1]+e[3])/2*cs-G.NZ/2, e[4]]), O=[];
    for(let k=0;k<n;k++){ const a=P[(k-1+n)%n], b=P[k], c=P[(k+1)%n], cr=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]); if(Math.abs(cr)<1e-9 && a[2]===b[2]) continue; O.push(b); }
    if(O.length>=3) loops.push(O); }
  loops.sort((a,b)=>b.length-a.length);
  const P=loops[0]||[]; P.loops=loops; return P;
}
const regLoops = id => { const P=regPoly(id); return P.loops||[P]; };
// Nach innen zeigende Richtung einer Umrisskante (alle Umrisse laufen gleich herum)
const inN = (a,b) => { let nx=-(b[1]-a[1]), nz=b[0]-a[0]; const L=Math.hypot(nx,nz)||1; return [nx/L, nz/L]; };
const regOwner = id => (id>=0 && G.reg.owner.has(id)) ? G.reg.owner.get(id) : -1;
const inOwn = (owner,x,z) => regOwner(regionAt(x,z))===owner;
function regNeighbors(id){
  const g=G.reg, s=g.seeds[id], out=[]; if(!s) return out;
  if(g.cr) return g.nb[id].map(n=>g.seeds[n]).filter(Boolean);
  const gi=id%g.gw, gj=(id/g.gw)|0;
  for(let j=gj-2;j<=gj+2;j++) for(let i=gi-2;i<=gi+2;i++){ if(i<0||j<0||i>=g.gw||j>=g.gh) continue; const n=g.seeds[j*g.gw+i]; if(n && n!==s) out.push(n); }
  return out;
}
// Umriss eines Gebiets (Voronoi-Zelle): Quadrat Schritt für Schritt an den Mittelsenkrechten abschneiden
function regPoly(id){
  const g=G.reg; if(g.poly.has(id)) return g.poly.get(id);
  if(g.cr){ const P=regPolyC(g,id); g.poly.set(id,P); return P; }
  const s=g.seeds[id], S=g.S*2.2; let P=[[s.x-S,s.z-S,-1],[s.x+S,s.z-S,-1],[s.x+S,s.z+S,-1],[s.x-S,s.z+S,-1]];
  for(const n of regNeighbors(id)){
    const mx=(s.x+n.x)/2, mz=(s.z+n.z)/2, dx=n.x-s.x, dz=n.z-s.z, f=p=>(p[0]-mx)*dx+(p[1]-mz)*dz, out=[];
    for(let k=0;k<P.length;k++){ const a=P[k], b=P[(k+1)%P.length], fa=f(a), fb=f(b);
      if(fa<=0) out.push(a);
      if((fa<=0)!==(fb<=0)){ const t=fa/(fa-fb); out.push([a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, fa<=0 ? n.id : a[2]]); }   // V2.88: beim Wiedereintritt gehört die Kante weiter zum alten Nachbarn (sonst fehlten Grenzpfosten nach dem Erweitern)
      // Kante ab Punkt a gehört zu dem Nachbarn, der sie erzeugt hat (3. Wert)
    }
    for(let k=0;k<out.length;k++){ const a=out[k], b=out[(k+1)%out.length]; if(f(a)>-1e-6 && f(b)>-1e-6) a[2]=n.id; }
    P=out;
  }
  g.poly.set(id,P); return P;
}
function claimRegion(b){ const id=regionAt(b.x,b.z); if(id>=0){ G.reg.owner.set(id,b.owner); b.region=id; } }
/* V4.14: Ein Gebiet gehört nur dem, der dort ein fertiges Stadtzentrum hat – alte „eroberte“ Gebiete ohne Hauptgebäude werden wieder frei */
function regionCheck(){ if(!G.reg || !G.reg.owner) return; const has=new Set(); let ch=false;
  for(const b of G.builds) if(b.kind==='tc' && b.built>=1 && !b.dead){ const id=b.region!=null&&b.region>=0?b.region:regionAt(b.x,b.z); if(id>=0){ b.region=id; has.add(id+':'+b.owner); if(!G.reg.owner.has(id)){ G.reg.owner.set(id,b.owner); ch=true; } } }
  for(const [id,o] of [...G.reg.owner]) if(!has.has(id+':'+o)){ G.reg.owner.delete(id); ch=true; }
  if(ch){ G.regMCsig=null; try{ buildBorders(); }catch(e){} } }
function releaseRegion(b){ const id=b.region; if(id==null||id<0) return; if(!G.builds.some(o=>o!==b && o.kind==='tc' && o.built>=1 && o.region===id && o.owner===b.owner)) G.reg.owner.delete(id); }
function terrCheck(owner, kind, x, z){
  if(kind==='road') return null;
  if(kind==='quarry' && !depositAt(x,z,'stone') && !veinAt(x,z,'stone')) return 'Steinbruch nur direkt auf einen Steinfelsen setzen';
  if(kind==='goldmine' && !depositAt(x,z,'gold') && !veinAt(x,z,'gold')) return 'Goldmine nur direkt auf ein Golderz setzen';
  if(kind==='ironmine' && !depositAt(x,z,'metal') && !veinAt(x,z,'metal')) return 'Eisenmine nur direkt auf ein Eisenerz setzen';
  const id=regionAt(x,z), o=regOwner(id);
  if(kind==='tc'){
    if(id<0) return 'Hier kann man kein Gebiet gründen';
    if(o===owner) return 'Dieses Gebiet gehört dir schon – baue im Nachbargebiet';
    if(o>=0) return 'Das Gebiet gehört '+cn(G.players[o],1)+' – erst das Stadtzentrum zerstören';
    if(G.builds.some(b=>b.kind==='tc' && b.built<1 && regionAt(b.x,b.z)===id)) return 'Hier wird schon ein Stadtzentrum gebaut';
    return null;   // V4.15: jedes freie Gebiet darf beansprucht werden – auch weit entfernt (Bürger müssen nur hinkommen)
  }
  if(id<0) return 'Hier kann man nicht bauen';
  /* V1.5: Eigene Gebäude nur in einem Gebiet, in dem man ein fertiges eigenes Stadtzentrum hat (Wege ausgenommen, s.o.) */
  if(!G.builds.some(b=>b.kind==='tc' && b.owner===owner && !b.dead && b.built>=1 && regionAt(b.x,b.z)===id)) return 'Hier brauchst du zuerst dein eigenes Stadtzentrum';
  if(kind==='house' && G.builds.filter(b=>b.kind==='house' && b.owner===owner && regionAt(b.x,b.z)===id).length>=houseMax()) return 'Höchstens '+houseMax()+' Hütten pro Gebiet in dieser Epoche – erweitere dein Land';
  return null;
}
// Wie in Empire Earth 2: Außerhalb des eigenen (oder verbündeten) Gebiets darf man bauen, aber es dauert dreimal so lange
// V2.46: Hütten pro Gebiet wachsen mit der Epoche – aus Dörfern werden Städte (Steinzeit 15 … ab Neuzeit 50)
const HOUSE_BY_ERA = [15, 25, 35, 45, 50];
const houseMax = () => HOUSE_BY_ERA[Math.min(HOUSE_BY_ERA.length-1, G.era|0)];
function friendlyLand(owner,x,z){ const o=regOwner(regionAt(x,z)); if(o<0) return false; if(o===owner) return true; const p=o===0?owner:owner===0?o:-1; return p>=0 && G.dip[p] && G.dip[p].state==='ally'; }
// Grenzen zeichnen: Außengrenze in Teamfarbe (leicht nach innen versetzt), innere Gebietsgrenzen zart,
// freie Nachbargebiete weiß gestrichelt
// Hauptfarbe der Flagge eines Volkes (erste nicht-weiße Füllfarbe im Wappen)
const flagCache={};
function flagColor(owner){
  const civ=G.players[owner].civ; if(flagCache[civ[0]]!=null) return flagCache[civ[0]];
  const fills=[...String(civ[2]).matchAll(/fill="(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})"/g)].map(m=>new T.Color(m[1]));
  const c = fills.find(c=>c.r+c.g+c.b<2.5) || fills[0] || new T.Color(COLORS[owner]);
  return flagCache[civ[0]] = c.getHex();
}
// Beim Platzieren eines Stadtzentrums: Umriss des Gebiets anzeigen, das man damit bekommt (grün = möglich, rot = nicht)
function regionPreview(pl, id, ok){
  const key=id+'/'+ok; if(pl.regKey===key) return; pl.regKey=key;
  if(pl.regM){ G.scene.remove(pl.regM); pl.regM.geometry.dispose(); pl.regM=null; }
  if(id<0) return;
  const pos=[];
  for(const P of regLoops(id)) for(let k=0;k<P.length;k++){ const a=P[k], b=P[(k+1)%P.length]; const [nx,nz]=inN(a,b);
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(1,Math.ceil(len/1.5));
    for(let i=0;i<n;i++){ const t0=i/n, t1=(i+1)/n, ax=a[0]+(b[0]-a[0])*t0, az=a[1]+(b[1]-a[1])*t0, bx=a[0]+(b[0]-a[0])*t1, bz=a[1]+(b[1]-a[1])*t1, w=.5;
      const y=(x,z)=>Math.max(getH(x,z),WATER_Y)+.15;
      pos.push(ax,y(ax,az),az, ax+nx*w,y(ax+nx*w,az+nz*w),az+nz*w, bx,y(bx,bz),bz, bx,y(bx,bz),bz, ax+nx*w,y(ax+nx*w,az+nz*w),az+nz*w, bx+nx*w,y(bx+nx*w,bz+nz*w),bz+nz*w); } }
  const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  pl.regM=new T.Mesh(geo,new T.MeshBasicMaterial({color:ok?0x55ff77:0xff5544, transparent:true, opacity:.8, depthWrite:false, side:T.DoubleSide, polygonOffset:true, polygonOffsetFactor:-4}));
  pl.regM.renderOrder=3; pl.regM.frustumCulled=false; G.scene.add(pl.regM);
}
function buildBorders(){
  if(G.borderGrp){ G.scene.remove(G.borderGrp); G.borderGrp.traverse(o=>{ if(o.geometry && o.geometry!==GEO.post) o.geometry.dispose(); if(o.material) o.material.dispose(); }); }
  const grp=new T.Group(); G.borderGrp=grp; G.scene.add(grp);
  const lines=new Map(); // farbe+art -> positions
  const add=(key,col,op,w,x0,z0,x1,z1,nx,nz,inset,dash)=>{
    let L=lines.get(key); if(!L){ L={col,op,pos:[]}; lines.set(key,L); }
    const len=Math.hypot(x1-x0,z1-z0), n=Math.max(1,Math.ceil(len/1.5));
    for(let k=0;k<n;k++){ if(dash && k%2) continue; const t0=k/n, t1=(k+1)/n;
      const ax=x0+(x1-x0)*t0+nx*inset, az=z0+(z1-z0)*t0+nz*inset, bx=x0+(x1-x0)*t1+nx*inset, bz=z0+(z1-z0)*t1+nz*inset;
      if(getH(ax,az)<WATER_Y+.05 && getH(bx,bz)<WATER_Y+.05) continue;
      const y=(x,z)=>Math.max(getH(x,z),WATER_Y)+.14;
      const cx=ax+nx*w, cz=az+nz*w, dx=bx+nx*w, dz=bz+nz*w;
      L.pos.push(ax,y(ax,az),az, cx,y(cx,cz),cz, bx,y(bx,bz),bz,  bx,y(bx,bz),bz, cx,y(cx,cz),cz, dx,y(dx,dz),dz); }
  };
  // Außengrenzen: kleine Holzpfosten in gleichmäßigem Abstand (ein einziges InstancedMesh)
  const P=[], POST_GAP=1.5;
  let PC=0, PH=1;
  const posts=(x0,z0,x1,z1,nx,nz)=>{ const len=Math.hypot(x1-x0,z1-z0), n=Math.max(1,Math.round(len/POST_GAP));
    for(let k=0;k<n;k++){ const t=(k+.5)/n, x=x0+(x1-x0)*t+nx*.3, z=z0+(z1-z0)*t+nz*.3; if(getH(x,z)<WATER_Y+.1) continue; P.push(x,z,PC,PH); } };
  const owned=[...G.reg.owner.entries()];
  const shownFree=new Set();
  for(const [id,ow] of owned){
    PC=flagColor(ow); PH=1;
    for(const P of regLoops(id)) for(let k=0;k<P.length;k++){
      const a=P[k], b=P[(k+1)%P.length], nb=a[2];
      const [nx,nz]=inN(a,b);
      const other = nb>=0 ? regOwner(nb) : -1;
      if(other!==ow) posts(a[0],a[1],b[0],b[1], nx,nz);
      if(ow===0 && nb>=0 && other<0) shownFree.add(nb);
    }
  }
  // Gebiete, in denen gerade ein Stadtzentrum entsteht: niedrige Pfosten (werden erst noch eingeschlagen)
  for(const b of G.builds){ if(b.kind!=='tc' || b.built>=1 || b.dead) continue; const id=regionAt(b.x,b.z); if(id<0 || regOwner(id)>=0) continue;
    PC=flagColor(b.owner); PH=.45+.55*b.built;
    for(const P of regLoops(id)) for(let k=0;k<P.length;k++){ const a=P[k], c=P[(k+1)%P.length]; if(a[2]>=0 && regOwner(a[2])===b.owner) continue;
      const [nx,nz]=inN(a,c); posts(a[0],a[1],c[0],c[1], nx,nz); }
    shownFree.delete(id); }
  if(P.length){
    if(!GEO.post){ const I=new T.Matrix4(); GEO.post=mergeParts([[new T.CylinderGeometry(.06,.07,.5,6,1,true), new T.Matrix4().makeTranslation(0,.2,0)],[new T.ConeGeometry(.06,.12,6,1,true), new T.Matrix4().makeTranslation(0,.51,0)]]); }
    const NP=P.length/4, im=new T.InstancedMesh(GEO.post, new T.MeshLambertMaterial({color:0xffffff}), NP), m4=new T.Matrix4(), q=new T.Quaternion(), e=new T.Euler(), sc=new T.Vector3(), ps=new T.Vector3();
    const R=rng(77);
    const col=new T.Color();
    for(let i=0;i<NP;i++){ const x=P[i*4], z=P[i*4+1]; e.set((R()-.5)*.12,R()*6.28,(R()-.5)*.12); q.setFromEuler(e); const s=(.85+R()*.3)*P[i*4+3]; sc.set(1,s,1); ps.set(x,getH(x,z)-.04,z); m4.compose(ps,q,sc); im.setMatrixAt(i,m4);
      col.setHex(P[i*4+2]).multiplyScalar(1.05+R()*.3); im.setColorAt(i, col); }
    im.castShadow=G.gfx>0; im.frustumCulled=false; grp.add(im);
  }
  for(const L of lines.values()){ if(!L.pos.length) continue;
    const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.Float32BufferAttribute(L.pos,3));
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:L.col, transparent:true, opacity:L.op, depthWrite:false, side:T.DoubleSide, polygonOffset:true, polygonOffsetFactor:-4}));
    m.renderOrder=3; m.frustumCulled=false; grp.add(m); }
  if(G.miniBase) drawMinimap();
}
// Eroberte Gebiete auf der Minikarte: durchsichtig in der Farbe des Volkes, nur auf Land, kräftige Außengrenze
function landMaskCanvas(W,H){
  if(G.landMC && G.landMC.width===W) return G.landMC;
  const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'), im=x.createImageData(W,H);
  for(let j=0;j<H;j++) for(let i=0;i<W;i++){ const wx=(i+.5)/W*G.NX-G.NX/2, wz=(j+.5)/H*G.NZ-G.NZ/2; im.data[(j*W+i)*4+3]=rawLand(wx,wz)>.5?255:0; }
  x.putImageData(im,0,0); G.landMC=c; return c;
}
function drawRegionsMini(x, px, pz){
  const W=x.canvas.width, H=x.canvas.height;
  if(!G.regMC || G.regMC.width!==W) { G.regMC=document.createElement('canvas'); G.regMC.width=W; G.regMC.height=H; }
  const sig=[...G.reg.owner].join(';');
  if(G.regMCsig!==sig){ G.regMCsig=sig; const c=G.regMC.getContext('2d'); c.clearRect(0,0,W,H);
    for(const [id,ow] of G.reg.owner){ const LL=regLoops(id), col='#'+COLORS[ow].toString(16).padStart(6,'0');
      c.beginPath(); for(const P of LL){ P.forEach((p,i)=>i?c.lineTo(px(p[0]),pz(p[1])):c.moveTo(px(p[0]),pz(p[1]))); c.closePath(); } c.globalAlpha=.5; c.fillStyle=col; c.fill('evenodd');
      c.globalAlpha=1; c.strokeStyle=col; c.lineWidth=1.6;
      for(const P of LL) for(let k=0;k<P.length;k++){ const a=P[k], b=P[(k+1)%P.length]; if(a[2]>=0 && regOwner(a[2])===ow) continue; c.beginPath(); c.moveTo(px(a[0]),pz(a[1])); c.lineTo(px(b[0]),pz(b[1])); c.stroke(); } }
    c.globalAlpha=1; c.globalCompositeOperation='destination-in'; c.drawImage(landMaskCanvas(W,H),0,0); c.globalCompositeOperation='source-over'; }
  x.drawImage(G.regMC,0,0);
}
/* ---------- Eroberte Gebiete beim Herauszoomen: durchsichtige Farbfläche und Grenzlinie (nur auf Land) ---------- */
function regOverlayMat(lines){
  if(!G.landTex){ const W=WMW||2, H=WMH||2, d=new Uint8Array(W*H); if(WMASK) for(let i=0;i<W*H;i++) d[i]=WMASK[i]>.5?255:0;
    G.landTex=new T.DataTexture(d,W,H,T.RedFormat,T.UnsignedByteType); G.landTex.magFilter=T.LinearFilter; G.landTex.minFilter=T.LinearFilter; G.landTex.needsUpdate=true; }
  return new T.ShaderMaterial({ transparent:true, depthTest:false, depthWrite:false, vertexColors:true, side:T.DoubleSide,
    uniforms:{ uMask:{value:G.landTex}, uSize:{value:new T.Vector2(G.NX,G.NZ)}, uA:{value:0} },
    vertexShader:`varying vec3 vC; varying vec2 vUv; uniform vec2 uSize; void main(){ vC=color; vUv=(position.xz+uSize*.5)/uSize; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec3 vC; varying vec2 vUv; uniform sampler2D uMask; uniform float uA; void main(){ if(texture2D(uMask,vUv).r<.5) discard; gl_FragColor=vec4(vC,uA*${lines?'1.0':'.42'}); }` });
}
/* ---------- Vogelschwärme: Vogel mit automatischem Skelett (Körper, Flügel, Flügelspitzen), schlägt mit den Flügeln ---------- */
function birdGeo(){
  const M=MODELS.bird; if(M.skinGeo) return M.skinGeo;
  const g=M.geo.clone(); g.computeBoundingBox(); const bb=g.boundingBox, P=g.attributes.position, n=P.count;
  const cx=(bb.min.x+bb.max.x)/2, half=(bb.max.x-bb.min.x)/2, sh=half*.13;
  const si=new Uint16Array(n*4), sw=new Float32Array(n*4);
  for(let i=0;i<n;i++){ const x=P.getX(i)-cx, ax=Math.abs(x), side=x<0?0:1, w=T.MathUtils.smoothstep(ax, sh*.6, sh*1.6), tip=T.MathUtils.smoothstep(ax, half*.45, half*.7);
    si[i*4]=0; si[i*4+1]=side?3:1; si[i*4+2]=side?4:2; si[i*4+3]=0;
    sw[i*4]=1-w; sw[i*4+1]=w*(1-tip); sw[i*4+2]=w*tip; sw[i*4+3]=0; }
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(si,4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(sw,4));
  M.skinGeo=g; M.bird={cx, half, sh, y0:(bb.min.y+bb.max.y)/2}; return g;
}
function makeBird(){
  const g=birdGeo(), B=MODELS.bird.bird;
  const root=new T.Bone(); root.position.set(B.cx,B.y0,0);
  const lw=new T.Bone(); lw.position.set(-B.sh,0,0); root.add(lw); const lt=new T.Bone(); lt.position.set(-B.half*.55+B.sh,0,0); lw.add(lt);
  const rw=new T.Bone(); rw.position.set(B.sh,0,0); root.add(rw); const rt=new T.Bone(); rt.position.set(B.half*.55-B.sh,0,0); rw.add(rt);
  const m=new T.SkinnedMesh(g, MODELS.bird.mat); m.add(root); m.bind(new T.Skeleton([root,lw,lt,rw,rt])); m.frustumCulled=false;
  const k=1.1/(B.half*2); const o=new T.Group(); o.add(m); m.scale.setScalar(k); o.wings=[lw,lt,rw,rt]; return o;
}
function updateBirds(dt){
  if(!MODELS.bird || !G.cam) return;
  if(!G.birds){ G.birds=[]; const NF=G.gfx===0?1:G.gfx>=3?4:3; for(let f=0;f<NF;f++) G.birds.push({x:0,z:0,t:0,new:true,members:[]}); }
  const s=G.camS, show=!G.farView;
  for(const F of G.birds){
    if(F.new || Math.hypot(F.x-s.x,F.z-s.z)>110){ F.new=false; const a=G.rand()*6.28, r=25+G.rand()*45; F.x=s.x+Math.cos(a)*r; F.z=s.z+Math.sin(a)*r; F.dir=G.rand()*6.28; F.turn=(G.rand()-.5)*.35; F.sp=7+G.rand()*4; F.h=7+G.rand()*4;
      if(!F.members.length){ const n=(G.gfx===0?5:8)+(G.rand()*6|0); for(let i=0;i<n;i++){ const b=makeBird(); b.off=[(G.rand()-.5)*9,(G.rand()-.5)*3,(G.rand()-.5)*9]; b.ph=G.rand()*6.28; b.rate=7+G.rand()*2; G.scene.add(b); F.members.push(b); } } }
    F.t+=dt; F.dir+=F.turn*dt+Math.sin(F.t*.4)*.12*dt; F.x+=Math.sin(F.dir)*F.sp*dt; F.z+=Math.cos(F.dir)*F.sp*dt;
    const gy=Math.max(getH(F.x,F.z),WATER_Y);
    for(const b of F.members){ b.visible=show; if(!show) continue;
      const o=b.off, wob=Math.sin(F.t*1.3+b.ph);
      b.position.set(F.x+o[0]+Math.sin(F.t*.9+b.ph)*1.2, gy+F.h+o[1]+wob*.6, F.z+o[2]+Math.cos(F.t*.8+b.ph)*1.2);
      b.rotation.y=F.dir+(G.birdFlip||0); b.rotation.z=-F.turn*1.2;
      const glide=Math.sin(F.t*.5+b.ph*.3)>.45, fl=glide? .15+Math.sin(F.t*2+b.ph)*.05 : Math.sin(F.t*b.rate+b.ph);
      const A=glide?0:.75, base=-.35;
      const [lw,lt,rw,rt]=b.wings; lw.rotation.z=-(base+fl*A); rw.rotation.z=(base+fl*A); lt.rotation.z=-(fl*A*.5); rt.rotation.z=(fl*A*.5);
    }
  }
}
function updateRegionOverlay(){
  if(!G.reg || !G.cam) return;
  const s=G.camS, a=clamp((s.dist-170)/60,0,1);   // erst deutlich weiter herausgezoomt sichtbar
  if(!G.regOv){ const f=new T.Mesh(new T.BufferGeometry(), regOverlayMat(false)), l=new T.LineSegments(new T.BufferGeometry(), regOverlayMat(true));
    f.renderOrder=7; l.renderOrder=8; f.frustumCulled=l.frustumCulled=false; G.scene.add(f); G.scene.add(l); G.regOv={f,l,sig:''}; }
  const o=G.regOv; o.f.visible=o.l.visible=a>0; if(a<=0) return;
  o.f.material.uniforms.uA.value=a; o.l.material.uniforms.uA.value=a;
  const sig=[...G.reg.owner].join(';'); if(sig===o.sig) return; o.sig=sig;
  const fp=[], fc=[], lp=[], lc=[], Y=WATER_Y+.5, c=new T.Color(), cl=new T.Color();
  const g=G.reg;
  for(const [id,ow] of G.reg.owner){ const sd=g.seeds[id]; c.setHex(COLORS[ow]); cl.copy(c).offsetHSL(0,.1,.12);
    if(g.cr){ const e=g.off[id+1], cs=g.cs; let q=g.off[id];   // Fläche aus Zeilenstücken – passt auch für verwinkelte Länder
      while(q<e){ const c0=g.cells[q]; let c1=c0; while(q+1<e && g.cells[q+1]===c1+1 && (c1+1)%g.cw!==0){ q++; c1++; } q++;
        const x0=(c0%g.cw)*cs-G.NX/2, x1=(c1%g.cw+1)*cs-G.NX/2, z0=((c0/g.cw)|0)*cs-G.NZ/2, z1=z0+cs;
        fp.push(x0,Y,z0, x1,Y,z0, x1,Y,z1, x0,Y,z0, x1,Y,z1, x0,Y,z1); for(let t=0;t<6;t++) fc.push(c.r,c.g,c.b); } }
    for(const P of regLoops(id)) for(let k=0;k<P.length;k++){ const p=P[k], q=P[(k+1)%P.length];
      if(!g.cr){ fp.push(sd.x,Y,sd.z, p[0],Y,p[1], q[0],Y,q[1]); for(let t=0;t<3;t++) fc.push(c.r,c.g,c.b); }
      if(p[2]>=0 && regOwner(p[2])===ow) continue;
      lp.push(p[0],Y,p[1], q[0],Y,q[1]); lc.push(cl.r,cl.g,cl.b, cl.r,cl.g,cl.b); } }
  const set=(m,P,C)=>{ m.geometry.dispose(); const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.setAttribute('color',new T.Float32BufferAttribute(C,3)); m.geometry=g; };
  set(o.f,fp,fc); set(o.l,lp,lc);
}
function validPlace(kind,x,z,owner){
  if(terrCheck(owner|0, kind, x, z)) return false;
  const fp = footprint(kind,x,z);
  const onDep = isMineK(kind);   // Minen dürfen auf Felsen/Bäume (Feld 2) – die verschwinden darunter
  if(kind==='fisher'){ // V1.05: Fischerhütte genau an der Küste – etwa halb auf dem Wasser, halb an Land
    const sz=BUILD.fisher.size, x0=Math.round(x-sz/2), z0=Math.round(z-sz/2); let wet=0, n=0;
    for(let j=0;j<sz;j++) for(let i=0;i<sz;i++){ const cx=x0+i+.5, cz=z0+j+.5, k=cellIdx(cx,cz); if(k<0) return false; n++;
      if(getH(cx,cz)<WATER_Y+.15) wet++; else if(G.grid[k]) return false; }
    const f=wet/n; if(f<.3 || f>.7) return false;
    for(const b of G.builds){ if(b.dead) continue; const hs=(BUILD[b.kind]?BUILD[b.kind].size:2)/2+sz/2; if(Math.abs(b.x-fp.cx)<hs && Math.abs(b.z-fp.cz)<hs) return false; }
    return true; }
  if(fp.cells.some(k=>k<0||(G.grid[k] && !(onDep && G.grid[k]===2)))) return false;
  for(const u of G.units){ if(Math.abs(u.x-fp.cx)<BUILD[kind].size/2+.2 && Math.abs(u.z-fp.cz)<BUILD[kind].size/2+.2 && u.owner!==0) return false; }
  return true;
}
function startPlace(kind){
  const col = COLORS[0];
  const ghost = kind==='house'?makeHouse(col,0):kind==='barracks'?makeBarracks(col,0):kind==='tower'?makeTower(col,0):kind==='market'?makeMarket(col,0):kind==='elder'?makeElder(col,0):kind==='lumber'?makeLumber(col,0) : isMineK(kind)?makeMine(kind) : kind==='goldhut'?makeGoldhut(col,0) : kind==='forester'?makeForester(col,0):kind==='mason'?makeMason(col,0):kind==='hunter'?makeHunter(col,0):kind==='fisher'?makeFisher(col,0):kind==='pen'?makePen(col,0):kind==='shrine'?makeShrine(col,0):kind==='torch'?makeTorch():makeStore(col,0);
  ghost.traverse(o=>{ if(o.isMesh){ o.material=o.material.clone(); o.material.transparent=true; o.material.opacity=.6; o.castShadow=false; } });
  const pad = new T.Mesh(new T.PlaneGeometry(BUILD[kind].size,BUILD[kind].size), new T.MeshBasicMaterial({color:0x44ff66, transparent:true, opacity:.4, depthWrite:false}));
  pad.rotation.x=-Math.PI/2; G.scene.add(ghost); G.scene.add(pad);
  const g = groundAtNDC(0,-.1) || {x:G.camS.x, z:G.camS.z};
  G.place = {kind, ghost, pad, x:g.x, z:g.z, ok:false, workers:G.sel.filter(u=>u.owner===0), all:G.selAll, sel0:G.sel.filter(u=>u.owner===0), nB:0}; $('#pUndo').classList.add('hidden'); $('#pFree').classList.toggle('hidden', kind==='tc'||kind==='torch'); { const f=!!EE.S.roadFree; $('#pFree').textContent=f?'Freihand':'Gerade'; $('#pFree').classList.toggle('on',f); } $('#pMulti').classList.add('hidden');   /* V3.76: statt „Mehrere bauen“ jetzt Reihe ziehen */ G.multiB=false; $('#pMulti').classList.remove('on'); $('#pMulti').textContent = kind==='house' ? 'Mehrere Hütten bauen' : 'Mehrere bauen';   /* V3.16: „Mehrere“ ist bei jedem neuen Bauen wieder aus */
  $('#placebar').classList.remove('hidden');
  drawPanel();
}
// Gebäude schnappen an einen eigenen Weg: stehen dann sauber direkt neben der Straße
function snapToRoad(pl){
  const sz=BUILD[pl.kind].size||3; let best=null, bd=1e9;
  for(const b of G.builds){ if(b.kind!=='road' || b.owner!==0 || b.dead || !b.seg) continue; const d=Math.hypot(b.x-pl.x,b.z-pl.z); if(d<bd){ bd=d; best=b; } }
  if(!best || bd>sz*.5+2.6) return;
  const a=best.seg.ang||0, nx=-Math.sin(a), nz=Math.cos(a), side=Math.sign((pl.x-best.x)*nx+(pl.z-best.z)*nz)||1;
  const along=(pl.x-best.x)*Math.cos(a)+(pl.z-best.z)*Math.sin(a), off=pl.kind==='torch' ? .9 : .75+sz*.5+.15;
  pl.x=best.x+Math.cos(a)*along+nx*side*off; pl.z=best.z+Math.sin(a)*along+nz*side*off; pl.snapRoad=true;
}
function updateGhost(){
  if(G.place && G.place.row) return;   // Reihe: eigene Anzeige
  const pl=G.place; pl.snapRoad=false; if(pl.kind!=='tc' && !pl.line) snapToRoad(pl);
  const fp=footprint(pl.kind,pl.x,pl.z);
  const y = getH(fp.cx,fp.cz);
  pl.ghost.position.set(fp.cx,y,fp.cz); pl.pad.position.set(fp.cx,y+.1,fp.cz);
  pl.ok = validPlace(pl.kind,pl.x,pl.z,0);
  pl.why = terrCheck(0, pl.kind, fp.cx, fp.cz);
  if(pl.kind==='tc') regionPreview(pl, regionAt(fp.cx,fp.cz), pl.ok);
  const slow = pl.ok && pl.kind!=='tc' && !friendlyLand(0,fp.cx,fp.cz);
  $('#pTxt').textContent = pl.why || (BUILD[pl.kind].name + (!pl.ok ? ' – hier ist kein Platz' : slow ? ' – außerhalb deines Landes: Bau dauert 3× so lange' : ' – hier bauen?'));
  const pay = canPay(G.players[0], bcost(0,pl.kind)); setCost(bcost(0,pl.kind));
  if(pl.ok && !pay) $('#pTxt').textContent = missingTxt(G.players[0], bcost(0,pl.kind));
  pl.pad.material.color.setHex(!pl.ok||!pay?0xff4444:slow?0xffcc33:0x44ff66);
  $('#pOk').classList.toggle('dim', !pl.ok || !pay); $('#pOk').disabled = false;
}
// V3.76: Häuser in einer Reihe – gerade gezogen oder frei gemalt, gleicher Abstand, nur freie Plätze
function rowClear(pl){ if(!pl) return; if(pl.rowGh) for(const g of pl.rowGh) G.scene.remove(g); pl.rowGh=null; pl.rowPos=null; pl.row=null; if(pl.ghost) pl.ghost.visible=true; if(pl.pad) pl.pad.visible=true; }
function rowUpdate(pl){
  if(pl.rowGh) for(const g of pl.rowGh) G.scene.remove(g); pl.rowGh=[]; pl.rowPos=[];
  const P=pl.row.pts; if(P.length<2) return; const sz=BUILD[pl.kind].size||3, step=sz+1.2;
  let total=0; for(let i=1;i<P.length;i++) total+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
  const at=d=>{ for(let k=1;k<P.length;k++){ const L=Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]); if(d<=L||k===P.length-1){ const t=L>0?Math.min(1,d/L):0; return [P[k-1][0]+(P[k][0]-P[k-1][0])*t, P[k-1][1]+(P[k][1]-P[k-1][1])*t]; } d-=L; } return P[0]; };
  const taken=[]; const n=Math.min(30, Math.floor(total/step)+1);
  for(let k=0;k<n;k++){ const [x,z]=at(k*step); if(taken.some(q=>Math.hypot(q[0]-x,q[1]-z)<step*.9)) continue;
    if(!validPlace(pl.kind,x,z,0) || terrCheck(0,pl.kind,x,z)) continue; taken.push([x,z]);
    const fp=footprint(pl.kind,x,z), y=getH(fp.cx,fp.cz), gh=pl.ghost.clone(); gh.position.set(fp.cx,y,fp.cz); gh.visible=true; G.scene.add(gh); pl.rowGh.push(gh); pl.rowPos.push([x,z]); }
  pl.ghost.visible=false; pl.pad.visible=false;
  const c=bcost(0,pl.kind), p=G.players[0]; let afford=0; const tmp={...p.res}; while(afford<pl.rowPos.length && Object.keys(c).every(r=>(tmp[r]||0)>=c[r])){ for(const r in c) tmp[r]-=c[r]; afford++; }
  const tot={}; for(const r in c) tot[r]=c[r]*pl.rowPos.length; setCost(tot);
  $('#pTxt').textContent = pl.rowPos.length ? pl.rowPos.length+'× '+BUILD[pl.kind].name+(afford<pl.rowPos.length?' – Rohstoffe reichen für '+afford:' – hier bauen?') : 'Hier ist kein Platz';
  $('#pOk').classList.toggle('dim', !afford);
}
function confirmRow(){ const pl=G.place, p=G.players[0], pos=pl.rowPos||[]; let n=0; const used=[];
  for(const [x,z] of pos){ if(!canPay(p,bcost(0,pl.kind))) break; if(!validPlace(pl.kind,x,z,0)) continue;
    const rest=pl.sel0.filter(u=>!u.dead && !used.includes(u)); let ws=nearIn(rest,x,z,2); if(!ws.length) ws=nearFree(x,z,1).filter(u=>!used.includes(u)); used.push(...ws);
    pay(p,bcost(0,pl.kind)); const b=addBuilding(pl.kind,0,x,z,false); ws.forEach(u=>cmdBuild(u,b)); iconMarker(b,'hammer'); if(!ws.length) b.needB=true; n++; }
  if(!n){ EE.toast(missingTxt(p,bcost(0,pl.kind))); EE.sfx('error'); return; }
  EE.toast('🔨 '+n+'× '+BUILD[pl.kind].name+' bestellt'+(n<pos.length?' (Rohstoffe reichten nicht für alle)':'')); EE.sfx('place'); EE.vib(20);
  rowClear(pl); endPlace(); updateHUD(); G.buildMenu=false; drawPanel(); }
function confirmPlace(){
  if(G.place && G.place.line) return confirmWall();
  if(G.place && G.place.rowPos && G.place.rowPos.length) return confirmRow();
  const pl=G.place, p=G.players[0];
  if(!pl.ok){ EE.toast(pl.why || 'Hier kann nicht gebaut werden'); EE.sfx('error'); return; }
  if(!canPay(p,bcost(0,pl.kind))){ EE.toast(BUILD[pl.kind].name+': '+missingTxt(p,bcost(0,pl.kind))); EE.sfx('error'); EE.vib(30); return; }
  const multi=G.multiB && pl.kind!=='tc';
  if(multi){ const rest=pl.sel0.filter(u=>!u.dead && !(pl.usedW&&pl.usedW.includes(u))); pl.workers=nearIn(rest,pl.x,pl.z,2); }   // V3.15: mehrere Hütten – je Baustelle die 2 nächsten der gewählten Bürger, danach freie Bürger
  else if(pl.all) pl.workers=nearIn(pl.workers,pl.x,pl.z,pl.kind==='tc'?4:2);   // alle freien Bürger gewählt: nur die nächsten gehen
  const auto=!pl.workers.length; if(auto) pl.workers=nearFree(pl.x,pl.z,pl.kind==='tc'?4:2);
  if(multi) pl.usedW=(pl.usedW||[]).concat(pl.workers);
  { const c=bcost(0,pl.kind); if(pl.kind!=='lumber' && (c.wood||0)>0 && !G.builds.some(b=>b.owner===0 && !b.dead && b.kind==='lumber') && avail(0,'wood')-c.wood < BUILD.lumber.cost.wood) EE.toast('⚠ Achtung: Ohne Holzfällerhütte kommt kein Holz mehr rein – bau bald eine!'); }   // V1.01: warnen, nicht verbieten
  pay(p,bcost(0,pl.kind));
  const b = addBuilding(pl.kind,0,pl.x,pl.z,false);
  pl.workers.forEach(u=>cmdBuild(u,b)); iconMarker(b,'hammer');
  if(auto) autoBuildMsg(b, pl.workers.length);
  else if(pl.kind==='tc') EE.toast('Stadtzentrum wird gebaut – deine Bürger sind unterwegs');
  EE.sfx('place'); EE.vib(20);
  if(multi){ pl.nB=(pl.nB||0)+1; const sz=BUILD[pl.kind].size||3, ox=pl.x, oz=pl.z;   // gleich das nächste daneben setzen (frei wählbar)
    for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){ pl.x=ox+dx*(sz+1.2); pl.z=oz+dz*(sz+1.2); updateGhost(); if(pl.ok) break; }
    $('#pTxt').textContent=pl.nB+' gesetzt – nächstes platzieren'; updateHUD(); return; }
  endPlace(); updateHUD(); if(auto){ G.buildMenu=false; drawPanel(); } else select(pl.workers,null);
}
// V2.94: die nächsten freien Bürger (ohne Beruf, nicht beschäftigt) gehen bauen
// V3.78: gleiche Gebäude arbeiten zusammen – neue Ausbildung geht an das gleichartige fertige Gebäude mit der kürzesten Warteschlange
function qPush(b,k){ if(isBoatK(k)){ b.queue.push(k); return b; }
  let t=b; for(const o of G.builds){ if(o===b || o.owner!==b.owner || o.kind!==b.kind || o.dead || o.built<1 || !o.queue) continue; if(o.queue.length<t.queue.length) t=o; }
  t.queue.push(k); return t; }
function nearFree(x,z,n){ return freeFarmers(0).filter(u=>u.state==='idle'||u.state==='gather'||u.state==='explore').sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)).slice(0,n); }
function nearIn(ws,x,z,n){ return ws.slice().sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)).slice(0,n); }
function autoBuildMsg(b,n){ if(n) EE.toast('🔨 '+n+' '+(n===1?'Bürger geht':'Bürger gehen')+' bauen: '+BUILD[b.kind].name); else { b.needB=true; EE.toast('⏳ '+BUILD[b.kind].name+': Wartet auf freie Bürger'); } }
// Baustellen ohne Bürger: sobald ein Bürger frei ist, geht er hin
function updateNeedB(){ for(const b of G.builds){ if(!b.needB) continue; if(b.dead || b.built>=1 || b.owner!==0){ b.needB=false; continue; }
  if(G.units.some(u=>u.site===b && u.state==='build' && !u.dead)){ b.needB=false; continue; }
  const w=freeFarmers(0).filter(u=>u.state==='idle').sort((a,c)=>Math.hypot(a.x-b.x,a.z-b.z)-Math.hypot(c.x-b.x,c.z-b.z))[0]; if(w){ cmdBuild(w,b); b.needB=false; } } }
function cancelPlace(){ EE.click(); endPlace(); drawPanel(); }
function endPlace(){
  const pl=G.place; if(!pl) return;
  if(pl.ghost) G.scene.remove(pl.ghost); if(pl.pad) G.scene.remove(pl.pad);
  if(pl.ghosts) for(const gh of pl.ghosts) G.scene.remove(gh);
  if(pl.rowGh) for(const gh of pl.rowGh) G.scene.remove(gh);
  if(pl.regM){ G.scene.remove(pl.regM); pl.regM.geometry.dispose(); }
  G.place=null; G.costH=null; G.multiB=false; $('#pMulti').classList.remove('on');   /* V3.19: nach dem Bauen ist „Mehrere“ immer wieder aus */ $('#pCost').innerHTML=''; $('#placebar').classList.add('hidden'); $('#pGate').classList.add('hidden'); $('#pTxt').textContent='Gebäude mit dem Finger platzieren';
}

function startOnline(cfg, me){
  if(window.SE_DESKTOP && window.SE_DESKTOP.modded){ EE.toast('🔒 Online gesperrt – Spieldateien wurden verändert. Bitte Siles Empire neu installieren.'); return; }   // V1.0: Echtheits-Prüfung der PC-Fassung
  // eigenes Volk immer als Spieler 0, die anderen in der Reihenfolge der Raumplätze
  const order=[me, ...cfg.slots.map((_,i)=>i).filter(i=>i!==me)], slots=order.map(i=>cfg.slots[i]);
  EE.S.diff=cfg.diff;
  start({online:true, map:cfg.map, seed:cfg.seed, civs:slots.map(s=>s.civ), slots, me});
  setTimeout(()=>EE.toast('Online-Spiel gestartet – du spielst die '+slots[0].civ), 1500);
}

/* V4.06: Leistungstest – läuft auf dem eigenen Gerät, schaltet nacheinander Teile ab und misst die Bildrate */
/* V4.12: Profi-Leistungstest – über 100 Messungen: Kamera (Zoom, Schwenken, Drehen), jede Ebene, jede Gebäude-/Einheitenart,
   jedes Volk, Fenster, Auflösung, Tag/Nacht; misst Durchschnitt, 1-%-Tiefstwert, schlimmstes Bild, Ruckler und wer sie verursacht */
async function perfTest(){ if(!G || !G.running || G.perfRun) return; G.perfRun=true;
  document.querySelectorAll('.dlg:not(.hidden)').forEach(d=>d.classList.add('hidden')); if(G.paused) G.paused=false; G.inMenu=false;
  const R=G.renderer, S=G.camS, cam0={...S}, sleep=ms=>new Promise(r=>setTimeout(r,ms)), box=document.createElement('div'); box.id='perfBox'; document.body.appendChild(box);
  let stop=false; box.onclick=()=>{ stop=true; }; box.style.pointerEvents='auto';
  const sec={}, secN={n:0}; let worst={dt:0};
  const meas=async(name, mv, k, tot)=>{ box.textContent='⏱ '+k+'/'+tot+' · '+name+' · tippen = abbrechen'; G.prof={}; G.prfF={}; let ph=0, last=performance.now();
    await new Promise(r=>{ const t0=performance.now(); (function f(){ const n=performance.now(); ph+=(n-last)/1000; last=n; if(mv) mv(ph); G.prfF={}; if(n-t0<220) requestAnimationFrame(f); else r(); })(); });
    const dts=[]; let u=0, rr=0, calls=0, frames=0; const t0=performance.now(); last=t0;
    await new Promise(res=>{ (function f(){ const n=performance.now(), dt=n-last; last=n; ph+=dt/1000; if(mv) mv(ph);
      if(frames>0){ dts.push(dt); u+=G.msU||0; rr+=G.msR||0; calls+=R.info.render.calls; if(dt>worst.dt) worst={dt, test:name, f:{...G.prfF}, r:G.msR||0}; }
      frames++; G.prfF={}; if(n-t0<720) requestAnimationFrame(f); else res(); })(); });
    for(const [kk,v] of Object.entries(G.prof||{})) sec[kk]=(sec[kk]||0)+v; secN.n+=dts.length; G.prof=null;
    const n=dts.length||1, avg=dts.reduce((a,b)=>a+b,0)/n, so=dts.slice().sort((a,b)=>b-a), p99=so[Math.min(so.length-1,Math.floor(so.length*.01))]||avg;
    return {name, fps:Math.round(1000/avg), low:Math.round(1000/p99), max:Math.round(so[0]||0), stut:dts.filter(d=>d>50).length, u:(u/n).toFixed(1), r:(rr/n).toFixed(1), calls:Math.round(calls/n)}; };
  const hide=list=>{ const L=[]; for(const o of list) if(o&&o.traverse) o.traverse(x=>L.push([x,x.layers.mask])); L.forEach(([x])=>x.layers.set(30)); return ()=>L.forEach(([x,m])=>x.layers.mask=m); };
  const all=f=>{ const L=[]; G.scene.traverse(o=>{ if(f(o)) L.push(o); }); return L; };
  const T=[]; const add=(nm,fn,mv)=>T.push([nm,fn||(()=>()=>{}),mv]);
  const d0=Math.min(S.dist,40);
  // A) Kamera: 7 Zoomstufen × Stillstand / Schwenken links-rechts / vor-zurück, dazu Drehen und Zoomfahrten
  for(const z of [8,12,20,30,45,60,90,150,250]){ add('Kamera '+z+' still', ()=>{ S.dist=z; return ()=>{}; });
    add('Kamera '+z+' links/rechts', ()=>{ S.dist=z; return ()=>{}; }, ph=>{ S.x=cam0.x+Math.sin(ph*1.6)*z*1.4; S.z=cam0.z; });
    add('Kamera '+z+' vor/zurück', ()=>{ S.dist=z; return ()=>{}; }, ph=>{ S.z=cam0.z+Math.sin(ph*1.6)*z*1.4; S.x=cam0.x; }); }
  for(const z of [20,45,90]) add('Kamera '+z+' schnell schwenken', ()=>{ S.dist=z; return ()=>{}; }, ph=>{ S.x=cam0.x+Math.sin(ph*4)*z*2; S.z=cam0.z+Math.cos(ph*2.7)*z; });
  add('Kamera 30 still Nacht', ()=>{ S.dist=30; const dn=G.dn; if(!dn) return ()=>{}; const o=dn.night; dn.night=1; return ()=>{ dn.night=o; }; });
  add('Kamera drehen', ()=>{ S.dist=d0; return ()=>{ S.yaw=cam0.yaw; }; }, ph=>{ S.yaw=cam0.yaw+ph*1.2; });
  add('Zoomfahrt rein/raus', null, ph=>{ S.dist=20+(Math.sin(ph*1.5)*.5+.5)*120; });
  add('schnell schwenken weit', ()=>{ S.dist=80; return ()=>{}; }, ph=>{ S.x=cam0.x+Math.sin(ph*3)*160; });
  add('Diagonal schwenken', ()=>{ S.dist=45; return ()=>{}; }, ph=>{ S.x=cam0.x+Math.sin(ph*1.5)*70; S.z=cam0.z+Math.cos(ph*1.5)*70; });
  // B) Ebenen (bei normaler Kamera)
  const base=()=>{ S.x=cam0.x; S.z=cam0.z; S.dist=d0; S.yaw=cam0.yaw; };
  const L=(nm,f)=>add(nm,()=>{ base(); return f(); });
  L('Normal', ()=>()=>{});
  L('ohne Wasser', ()=>hide([G.water]));
  L('ohne Gelände', ()=>hide((G.tileMeshes||[]).map(t=>t.mesh).concat((G.coarse||[]).map(c=>c.m))));
  L('ohne Bäume/Natur', ()=>hide(all(o=>o.isInstancedMesh)));
  L('ohne alle Gebäude', ()=>hide(G.builds.map(b=>b.mesh)));
  L('ohne Wege+Fackeln (zusammengefasst)', ()=>hide(G.rbC?[...G.rbC.values()].flatMap(c=>c.meshes||[]):[]));
  L('ohne Fackelflammen', ()=>hide(G.tfx?[G.tfx.pts]:[]));
  L('ohne Leute', ()=>hide(G.units.map(u=>u.mesh)));
  L('ohne Tiere', ()=>hide((G.deer||[]).map(d=>d.mesh).concat(G.pets||[]).filter(Boolean)));
  L('ohne Sprites', ()=>hide(all(o=>o.isSprite)));
  L('ohne Punkte/Linien', ()=>hide(all(o=>o.isPoints||o.isLine)));
  L('ohne Durchsichtiges', ()=>hide(all(o=>o.material&&!Array.isArray(o.material)&&o.material.transparent&&o!==G.water)));
  L('ohne Grenzen 3D', ()=>hide(G.border3D?[G.border3D]:[]));
  L('ohne Ringe/Balken', ()=>hide(G.units.flatMap(u=>[u.ring,u.bar]).concat(G.builds.flatMap(b=>[b.ring,b.bar]))));
  const keepOnly=f=>()=>hide(G.scene.children.filter(o=>!f(o)));
  L('nur Leute', keepOnly(o=>G.units.some(u=>u.mesh===o)||o===G.water||(G.tileMeshes||[]).some(t=>t.mesh===o)));
  L('nur Gebäude', keepOnly(o=>G.builds.some(b=>b.mesh===o)||(G.rbC&&[...G.rbC.values()].some(c=>(c.meshes||[]).includes(o)))||o===G.water||(G.tileMeshes||[]).some(t=>t.mesh===o)));
  L('nur Natur', keepOnly(o=>o.isInstancedMesh||o===G.water||(G.tileMeshes||[]).some(t=>t.mesh===o)));
  L('nur Gelände+Wasser', ()=>hide(G.scene.children.filter(o=>o!==G.water && !(G.tileMeshes||[]).some(t=>t.mesh===o) && !(G.coarse||[]).some(c=>c.m===o))));
  // C) jede Gebäudeart und Einheitenart einzeln
  const kinds=[...new Set(G.builds.filter(b=>!b.dead).map(b=>b.kind))]; for(const k of kinds) L('ohne Gebäude: '+((BUILD[k]&&BUILD[k].name)||k), ()=>hide(G.builds.filter(b=>b.kind===k).map(b=>b.mesh)));
  const uk=[...new Set(G.units.filter(u=>!u.dead).map(u=>u.kind))]; for(const k of uk) L('ohne Einheiten: '+((UNIT[k]&&UNIT[k].name)||k), ()=>hide(G.units.filter(u=>u.kind===k).map(u=>u.mesh)));
  // D) jedes Volk einzeln
  for(const p of G.players){ if(p.out) continue; L('ohne Volk '+(p.id?NM(p):'Du'), ()=>hide(G.builds.filter(b=>b.owner===p.id).map(b=>b.mesh).concat(G.units.filter(u=>u.owner===p.id).map(u=>u.mesh)))); }
  // E) Darstellung
  const prS=f=>()=>{ base(); const p=R.getPixelRatio(); R.setPixelRatio(p*f); R.setSize(G.W,G.H,false); return ()=>{ R.setPixelRatio(p); R.setSize(G.W,G.H,false); }; };
  add('Auflösung 75 %', prS(.75)); add('Auflösung 50 %', prS(.5)); add('Auflösung 35 %', prS(.35));
  L('Nacht', ()=>{ const dn=G.dn; if(!dn) return ()=>{}; const o=dn.night; dn.night=1; return ()=>{ dn.night=o; }; });
  L('nichts zeichnen', ()=>{ const o=R.render; R.render=()=>{}; return ()=>{ R.render=o; }; });
  add('nichts zeichnen + schwenken', ()=>{ S.dist=60; const o=R.render; R.render=()=>{}; return ()=>{ R.render=o; }; }, ph=>{ S.x=cam0.x+Math.sin(ph*1.6)*90; });
  for(const z of [20,60,150]){ add('nur Logik, Kamera '+z, ()=>{ S.dist=z; const o=R.render; R.render=()=>{}; return ()=>{ R.render=o; }; });
    add('nur Logik, Kamera '+z+' schwenken', ()=>{ S.dist=z; const o=R.render; R.render=()=>{}; return ()=>{ R.render=o; }; }, ph=>{ S.x=cam0.x+Math.sin(ph*1.6)*z*1.4; }); }
  // F) Fenster offen
  const win=(nm,open,close)=>L(nm, ()=>{ try{ open(); }catch(e){} return ()=>{ try{ close(); }catch(e){} }; });
  const p0=G.players[0];
  win('Fenster: Stadtzentrum', ()=>{ if(p0.tc){ G.selB=p0.tc; G.sel=[]; drawPanel(); } }, ()=>{ G.selB=null; drawPanel(); });
  win('Fenster: Baumenü', ()=>{ const ws=G.units.filter(u=>u.owner===0&&u.kind==='worker').slice(0,3); select(ws,null); G.buildMenu=true; drawPanel(); }, ()=>{ G.buildMenu=false; select([],null); drawPanel(); });
  win('Fenster: Diplomatie', ()=>openDip('rel'), ()=>closeDip());
  win('Fenster: Weltkarte', ()=>openBigMap(), ()=>$('#bigmap').classList.add('hidden'));
  win('Alle eigenen Leute ausgewählt', ()=>{ select(G.units.filter(u=>u.owner===0&&!u.dead),null); drawPanel(); }, ()=>{ select([],null); drawPanel(); });
  const res=[]; let k=0;
  for(const [nm,fn,mv] of T){ if(stop) break; k++; let undo=()=>{}; try{ undo=fn()||(()=>{}); res.push(await meas(nm,mv,k,T.length)); }catch(e){ res.push({name:nm, fps:'–', low:'', max:'', stut:'', u:'', r:'', calls:''}); } try{ undo(); }catch(e){} Object.assign(S,cam0); }
  Object.assign(S,cam0); box.remove(); G.perfRun=false;
  let gpu='?'; try{ const gl=R.getContext(), x=gl.getExtension('WEBGL_debug_renderer_info'); gpu=x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER); }catch(e){}
  const nrm=res.find(r=>r.name==='Normal')||res[0], bf=nrm.fps|0, cv=R.domElement; let objs=0; G.scene.traverse(()=>objs++);
  const gain=res.filter(r=>/^ohne |^Auflösung|^nichts/.test(r.name)&&r.fps!=='–').map(r=>[r.name,r.fps-bf]).sort((a,b)=>b[1]-a[1]).slice(0,8).map(a=>a[0]+' +'+a[1]).join(' · ');
  const cams=res.filter(r=>/^Kamera|^Zoom|schwenken|^Diagonal/.test(r.name)).sort((a,b)=>a.low-b.low).slice(0,5).map(r=>r.name+' '+r.fps+'/'+r.low+' fps').join(' · ');
  const secS=Object.entries(sec).map(([kk,v])=>[kk,v/Math.max(1,secN.n)]).sort((a,b)=>b[1]-a[1]).filter(a=>a[1]>=.05).map(a=>a[0]+' '+a[1].toFixed(1)).join(' · ');
  const wS=worst.dt? Math.round(worst.dt)+' ms bei „'+worst.test+'“ – Zeichnen '+worst.r.toFixed(0)+' ms · '+Object.entries(worst.f).sort((a,b)=>b[1]-a[1]).filter(a=>a[1]>=.5).map(a=>a[0]+' '+a[1].toFixed(0)).join(' · ') : '';
  const kinds2={}; for(const b of G.builds) if(!b.dead) kinds2[b.kind]=(kinds2[b.kind]||0)+1; const kS=Object.entries(kinds2).sort((a,b)=>b[1]-a[1]).slice(0,10).map(a=>a[0]+' '+a[1]).join(' · ');
  const head='V'+(EE.VER||'')+' · Grafik '+['Niedrig','Mittel','Hoch','Ultra'][G.gfx|0]+' · '+cv.width+'×'+cv.height+' (dpr '+(devicePixelRatio||1)+') · '+objs+' Objekte · '+G.units.length+' Einheiten · '+G.builds.length+' Bauten · '+(G.players.length-1)+' Gegner · Karte '+(EE.S.map|0);
  const txt='LEISTUNGSTEST PRO · '+res.length+' Messungen\n'+head+'\nGPU '+gpu+'\nGrößte Gewinne: '+gain+'\nSchwächste Kamera (Schnitt/1%-tief): '+cams+'\nSchlimmstes Bild: '+wS+'\nLogik je Bereich (ms/Bild, alle Tests): '+secS+'\nBauten: '+kS
    +'\nNr | Test | FPS | 1%tief | max ms | Ruckler | Logik | Zeichnen | Aufrufe\n'+res.map((r,i)=>[i+1,r.name,r.fps,r.low,r.max,r.stut,r.u,r.r,r.calls].join(' | ')).join('\n');
  const rows=res.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+r.name+'</td><td><b>'+r.fps+'</b></td><td>'+r.low+'</td><td>'+r.max+'</td><td>'+r.stut+'</td></tr>').join('');
  let d=document.getElementById('dPerf'); if(!d){ d=document.createElement('div'); d.id='dPerf'; d.className='dlg'; document.body.appendChild(d); }
  d.innerHTML='<div class="card"><button class="winx" aria-label="Schließen">✕</button><h2>Leistungstest Pro · '+res.length+' Messungen</h2><div class="perfi"><b>Normal: '+nrm.fps+' FPS</b> (1 % tief '+nrm.low+') · Größte Gewinne: '+gain+'</div><div class="perfi">Schlimmstes Bild: '+wS+'</div>'
    +'<div class="perfs"><table class="perft"><tr><th>#</th><th>Test</th><th>FPS</th><th>1%</th><th>max ms</th><th>Ruckler</th></tr>'+rows+'</table></div>'
    +'<div class="perfi">'+head+'</div><div class="acts"><button class="btn main small" id="perfCopy">📋 Ergebnis kopieren</button></div></div>';
  d.classList.remove('hidden'); d.querySelector('.winx').onclick=()=>d.classList.add('hidden');
  d.querySelector('#perfCopy').onclick=async()=>{ let ok=false; try{ await navigator.clipboard.writeText(txt); ok=true; }catch(e){}
    if(!ok){ try{ const t=document.createElement('textarea'); t.value=txt; document.body.appendChild(t); t.select(); ok=document.execCommand('copy'); t.remove(); }catch(e){} }
    EE.toast(ok?'📋 Kopiert – jetzt im Chat einfügen':'Kopieren ging nicht – bitte Screenshot machen'); };
  G.perfTxt=txt;
}
document.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('#bPerf')){ if(G&&G.running) perfTest(); else EE.toast('Der Leistungstest läuft nur im Spiel'); } });
window.EEGame = { perfTest:()=>perfTest(), tutSet:on=>{ if(!G || !G.players) return; if(!on){ if((G.tut|0)<TUT.length){ tutOff(); EE.toast('Tutorial aus'); } } else if((G.tut|0)>=TUT.length) EE.toast('Tutorial ist ab dem nächsten neuen Spiel wieder an'); }, spawnU:(o,x,z,k)=>spawnWorker(o,x,z,k), fmove:(us,x,z)=>formationMove(us,x,z), blocked:(x,z)=>!freeCell(x,z), gather:(u,r)=>cmdGather(u,r), models:()=>MODELS, gift, spawnA:(k,x,z)=>spawnDeer(x,z,k), panel:()=>drawPanel(), offer:(i,s)=>showOffer(i,s), addB:(k,o,x,z)=>{ const b=addBuilding(k,o,x,z,false); finishBuilding(b); return b; }, icon:(o,k)=>iconMarker(o,k), quit:()=>toMenu(), online:()=>!!(G&&G.online), start:()=>start(), startOnline, load:loadGame, hasSave:()=>!!readSave(), save:saveGame, stop, resume, running:()=>!!G, dbg:()=>G, rg:{civPos:()=>CIV_POS, rigPic:(kind,mode,ph,yaw)=>{ const g=makeSoldier(kind,COLORS[0]); poseRig(g,mode||'idle',ph||0); g.rotation.y=yaw||0; const r=G.renderer, S=300, sc=new T.Scene(); sc.add(new T.HemisphereLight(0xfff6e8,0x5a4a38,1.7)); const d=new T.DirectionalLight(0xffffff,2.3); d.position.set(3,6,5); sc.add(d); sc.add(g); g.updateMatrixWorld(true); const cam=new T.PerspectiveCamera(30,1,.02,500); const H=1.6*HUMAN; cam.position.set(0,H*.6,H*3.4); cam.lookAt(0,H*.5,0); const rt=new T.WebGLRenderTarget(S,S); r.setRenderTarget(rt); r.setClearColor(0x2a3040,1); r.clear(); r.render(sc,cam); const px=new Uint8Array(S*S*4); r.readRenderTargetPixels(rt,0,0,S,S,px); r.setRenderTarget(null); const cv=document.createElement('canvas'); cv.width=cv.height=S; const x=cv.getContext('2d'), im=x.createImageData(S,S); for(let j=0;j<S;j++) im.data.set(px.subarray((S-1-j)*S*4,(S-j)*S*4), j*S*4); x.putImageData(im,0,0); return cv.toDataURL(); }, extort:i=>extort(i), news:()=>{ G.newsT=0; allyNews(1); },ask:(i,pay)=>showAsk(i, pay?pickL(G.players[i],'hp',KING_HELP_PAY).replace('{L}','120 Holz'):pickL(G.players[i],'h',KING_HELP),'Krieger schicken',()=>{},()=>{}, pay?{h:`Lohn: <img src="${mkI(MKI_R.wood)}" alt="">120 Holz`}:{h:'⚔ '+CN(G.players[i])+' wird angegriffen',warn:1},'Nicht helfen'),  offerAlly:i=>showOffer(i||1,'ally'), hh:(x,z)=>getH(x,z), openEra:e=>{ ERA_OPEN[e]=true; }, wallT:(pts)=>{ const id=(G.wallIdN=(G.wallIdN||0)+1)+9000, out=[]; for(let i=0;i+1<pts.length;i++){ const [x0,z0]=pts[i], [x1,z1]=pts[i+1], L=Math.hypot(x1-x0,z1-z0), n=Math.round(L), ang=Math.atan2(z1-z0,x1-x0); for(let k=0;k<n;k++){ const t=(k+.5)/n, x=x0+(x1-x0)*t, z=z0+(z1-z0)*t; const b=addWall(0,{ks:[cellIdx(x,z)],x,z,len:L/n,gate:false},ang,id,false); b.built=1; b.hp=BUILD.wall.hp; out.push(b); } } return out.length; }, act:a=>action(a), spawnW:(x,z)=>spawnWorker(0,x,z), spawnU:(k,x,z)=>spawnWorker(0,x,z,k), gatherAll:()=>{ const P=G.players[0]; const r=G.res.filter(r=>r.alive&&r.kind==='wood').sort((a,b)=>Math.hypot(a.x-P.tc.x,a.z-P.tc.z)-Math.hypot(b.x-P.tc.x,b.z-P.tc.z)).find(r=>Math.hypot(r.x-P.tc.x,r.z-P.tc.z)>22); for(const u of G.units) if(u.owner===0&&u.kind==='worker'){ u.job='holz'; cmdGather(u,r); } return r&&Math.round(Math.hypot(r.x-P.tc.x,r.z-P.tc.z)); }, addB:(k,x,z)=>addBuilding(k,0,x,z,true), put:(t,a)=>{ const r=putRes(0,t,a); updateHUD(); return r; }, panel:()=>drawPanel(), cap:()=>storeCap(0), setEra:e=>setEra(e), roadLine:(x0,z0,n)=>{ for(let i=0;i<n;i++){ const x=x0+i*1.2, ks=[]; for(const dz of [-.6,0,.6]) for(const dx of [-.6,0,.6]) ks.push(cellIdx(x+dx,z0+dz)); const b=addWall(0,{ks:[...new Set(ks)],x,z:z0,len:1.2,gate:false},0,800,true); finishBuilding(b); } return true; }, path:(x0,z0,x1,z1)=>findPath(x0,z0,x1,z1), pathR:(x0,z0,x1,z1)=>findPath(x0,z0,x1,z1,true), onRoad:(x,z)=>{ const c=cellIdx(x,z); return c>=0&&!!G.road[c]; }, roads:(n,done)=>{ const p=G.players[0].tc||G.builds[0]; let k=0; for(let i=0;i<n;i++){ const a=i*0.37, r=8+i*.04, x=p.x+Math.cos(a)*r, z=p.z+Math.sin(a)*r; const b=addWall(0,{ks:[],x,z,len:1.2,gate:false},a+1.57,900+i,true); if(done!==false) finishBuilding(b); k++; } return k; }, place:k=>startPlace(k), bm:()=>{ const ws=G.units.filter(u=>u.owner===0&&u.kind==='worker').slice(0,3); select(ws,null); G.buildMenu=true; G.bTab='wirt'; drawPanel(); }, selW:()=>{ const ws=G.units.filter(u=>u.owner===0&&u.kind==='worker').slice(0,3); select(ws,null); }, mstyle:v=>{ G.mapStyle=v; G.bVar=null; G.bmBaseC=null; }, bvar:v=>{ G.bVar=v; if(G.border3D){ G.scene.remove(G.border3D); G.border3D=null; } }, look:(lon,lat,d)=>{ G.camS.x=fromLon(lon); G.camS.z=fromLat(lat); G.camS.dist=d; }, bmLook:(lon,lat,z)=>{ G.bmView={z, cx:fromLon(lon), cz:fromLat(lat)}; openBigMap(); }, army:n=>{ const t=G.players[0].tc; const us=[]; for(let i=0;i<n;i++){ const u=spawnWorker(0,t.x+8+(i%10),t.z+8+(i/10|0),['club','spear','bow'][i%3]); us.push(u); } select(us,null); }, atk:()=>{ const e=G.players[1].tc; for(const u of G.units) if(u.owner===0 && !u.dead) cmdAttack(u,e); G.selB=e; G.sel=[]; G.camS.x=e.x; G.camS.z=e.z; drawPanel(); }, hit:()=>{ const t=G.players[0].tc, e=G.players[1]; damage(t,1,{owner:1,x:t.x+3,z:t.z}); const et=e.tc; if(et) damage(et,1,{owner:0,x:et.x,z:et.z}); }, big:()=>openBigMap(), job:(k,pop)=>{ const t=G.players[0].tc; const b=addBuilding(k,0,t.x-9,t.z+7,true); b.built=1; G.selB=b; G.sel=[]; if(pop){ const j=JOB_OF_B[k]; G.jpop=j; G.jpopB=b; G.jh=G.jh||{}; } drawPanel(); }, dip:t=>{ openDip(t); }, selBar:()=>{ const t=G.players[0].tc; const b=addBuilding('barracks',0,t.x+9,t.z+6,true); b.built=1; b.queue.push('bow'); b.qT=4; G.selB=b; G.sel=[]; drawPanel(); }, offer:()=>{ showOffer(1,'peace'); document.querySelector('#oMore').click(); }, selTc:()=>{ const t=G.players[0].tc; t.queue.push('worker','worker'); t.qT=7; G.selB=t; G.sel=[]; drawPanel(); }, mk:()=>{ const t=G.players[0].tc; const b=addBuilding('market',0,t.x+9,t.z+6,true); b.built=1; G.selB=b; G.sel=[]; drawPanel(); return !!b; }, row:(pts,free)=>{ const pl=G.place; rowClear(pl); pl.row={pts,free}; rowUpdate(pl); return pl.rowPos.length; }, ok:()=>confirmPlace(), regionAt:(x,z)=>regionAt(x,z), regLoops:id=>regLoops(id), regPoly:id=>regPoly(id), ID:()=>CTRY_ID}, dev:{spawnBoat:h=>spawnBoat(h,'fish'), fishTest:()=>{ const p=G.players[0], t=p.tc; p.tech=Object.assign(p.tech||{},{trap:1}); p.res.wood=3000; const W=coastNear(t.x,t.z,150); if(!W) return 'keine Küste'; const ok=aiPlace(p,'fisher',W.x,W.z,0,6,[],0); const h=G.builds.find(b=>b.owner===0&&b.kind==='fisher'&&!b.dead); if(!h) return 'Hütte nicht gesetzt'; finishBuilding(h); const D=boatDock(h); const bt=D?spawnBoat(h,'fish'):null; const near=FISH.filter(r=>r.alive&&D&&Math.hypot(r.x-D.x,r.z-D.z)<BOAT.range).length; window._bt=bt; return {coast:[Math.round(W.x-t.x),Math.round(W.z-t.z)], dock:!!D, boat:!!bt, fischImUmkreis:near, fischGesamt:FISH.filter(r=>r.alive).length}; }, mktDiag:(r,a,price)=>{ const f={id:-7, from:0, r, a, price}; return G.players.slice(1).map(p=>{ const i=p.id, M=bidMax(i,f); return p.civ[0].slice(0,8)+' trade'+(canTrade(i)?1:0)+' sea:'+(seaBlock(0,i)||'-').slice(0,18)+' need'+needOf(i,r).toFixed(2)+' G'+Math.round(p.res.gold)+' F'+Math.round(p.res.food)+' max'+Math.round(M.v||0)+'('+(M.r||'')+')'; }); }, rm:r=>removeRes(r), needs:()=>({t:Math.round(happyTarget(0)), a:adultsOf(0), s:soldiersOf(0), n:needsNow().map(N=>N.k+':'+N.v(0)).join(' ')}), tip:r=>resTipText(r), move:(u,x,z,used)=>cmdMove(u,x,z,used), showOffer:(i,s)=>showOffer(i,s), extort:i=>extort(i), allyReq:(p,s,t,th)=>allyRequests(p,s,t,th), boat:(h,ty)=>spawnBoat(h,ty,{nm:'Test',sx:'m'}), selBoats:(l)=>setBoatSel(l), sel:(us)=>select(us,null), wp:(a,b,c,d)=>waterPath(a,b,c,d), fl:(lon,lat)=>({x:fromLon(lon),z:fromLat(lat)}), dockB:(b)=>boatDock(b), seaErr:(a,b)=>seaErr(a,b), isW:(x,z)=>isWater(x,z,.35), raftFor:(o,A,B)=>raftFor(o,A,B), mkt:(o)=>marketOf(o), glb:(b)=>parseGLB(b), rig:(k,h,c)=>makeRigged(k,h,c), pose:(g,m,ph)=>poseRig(g,m,ph), T:()=>T, road:(ax,az,bx,bz)=>{ G.sel=G.units.filter(u=>u.owner===0&&u.kind==='worker').slice(0,2); startWall('road'); const pl=G.place; Object.assign(pl,{ax,az,bx,bz}); updateWallGhost(); G.players[0].res.wood+=999; confirmWall(); const rs=G.builds.filter(o=>o.kind==='road'&&o.built<1); rs.forEach(o=>finishBuilding(o)); return rs.length; }, fin:(b)=>finishBuilding(b), rem:(r)=>removeRes(r), poly:(id)=>regPoly(id), fjw:()=>{ fillJobWants(); return G.jwWhy; }, regAt:(x,z)=>regionAt(x,z), landAt:(x,z)=>rawLand(x,z), mesh:(k,m,w)=>{ MODELS[k]=m; return modelMesh(k,w); }, h:(x,z)=>getH(x,z), fell:(r)=>removeRes(r), killU:(u)=>killUnit(u), regrowNow:()=>{ for(const e of G.regrow||[]) e.t=0; G.rgT=0; }, finish:(b)=>finishBuilding(b), tapB:(b)=>tapBuilding(b), act:(a)=>action(a), wall:{start:(k)=>startWall(k), upd:()=>updateWallGhost(), ok:()=>confirmWall()}, send:(o)=>sendGoods(o), removeRes:(r)=>removeRes(r), modelMesh:(k,sz)=>modelMesh(k,sz), dip:{open:(t)=>openDip(t), propose:(i,s)=>propose(i,s), offer:(i,s,g)=>showOffer(i,s,g)}, chunks:(n)=>{ for(let i=0;i<(n||40);i++){ G.chunkT=0; updateChunks(); } }, build:(k,o,x,z,d)=>addBuilding(k,o,x,z,d), unit:(o,x,z,k)=>spawnWorker(o,x,z,k), attack:(u,t)=>cmdAttack(u,t), tiles:()=>{ updateCam(); updateTiles(true); updateChunks(); }, tap:(x,y)=>tapAt(x,y), addRes:(t,x,z)=>addRes(t,x,z), spawnDeer:(x,z,k)=>spawnDeer(x,z,k), reg:{regionAt, regNeighbors, regOwner, terrCheck, regPoly}, kill:(b)=>destroyBuilding(b), bowT:BOW_T, sea:()=>({DOLPH,FISH,SCHOOL}), hb:(v)=>{HEADBAND_Y=v;},  place:(k,x,z)=>{ startPlace(k); G.place.x=x; G.place.z=z; updateGhost(); }}, tick:(n)=>{for(let i=0;i<n;i++){ G.pfDeadline=performance.now()+4; update(.05); }}, scr:(x,y,z)=>toScreen(x,y,z), h:(x,z)=>getH(x,z) };
})();
// V3.67: Ländergrenzen (Natural Earth, vereinfacht, 1/20 Grad) – nur für die Gebiete, nie als Namen auf der Karte
const CTRY_ID=["AFG","AGO","ALB","ARE","ARG","ARM","ATF","AUS","AUT","AZE","BDI","BEL","BEN","BFA","BGD","BGR","BHS","BIH","BLR","BLZ","BMU","BOL","BRA","BRN","BTN","BWA","CAF","CAN","CHE","CHL","CHN","CIV","CMR","COD","COG","COL","CRI","CUB","NOR","CYP","CZE","DEU","DJI","DNK","DOM","DZA","ECU","EGY","ERI","ESP","EST","ETH","FIN","FJI","FLK","FRA","GAB","GBR","GEO","GHA","GIN","GMB","GNB","GNQ","GRC","GRL","GTM","GUF","GUY","HND","HRV","HTI","HUN","IDN","IND","IRL","IRN","IRQ","ISL","ISR","ITA","JAM","JOR","JPN","KAZ","KEN","KGZ","KHM","KOR","CS-KM","KWT","LAO","LBN","LBR","LBY","LKA","LSO","LTU","LUX","LVA","MAR","MDA","MDG","MEX","MKD","MLI","MLT","MMR","MNE","MNG","MOZ","MRT","MWI","MYS","NAM","NCL","NER","NGA","NIC","NLD","NOR","NPL","NZL","OMN","PAK","PAN","PER","PHL","PNG","POL","PRI","PRK","PRT","PRY","QAT","ROU","RUS","RWA","ESH","SAU","SDN","SSD","SEN","SLB","SLE","SLV","SOM","SOM","SRB","SUR","SVK","SVN","SWE","SWZ","SYR","TCD","TGO","THA","TJK","TKM","TLS","TTO","TUN","TUR","TWN","TZA","UGA","UKR","URY","USA","UZB","VEN","VNM","VUT","PSE","YEM","ZAF","ZMB","ZWE"];
const CTRY_P=[[[1224,713,1245,705,1260,708,1264,717,1280,720,1291,726,1295,742,1312,746,1315,753,1324,748,1330,747,1342,747,1357,743,1363,740,1377,747,1384,743,1390,752,1402,752,1405,755,1408,763,1416,770,1427,765,1425,759,1431,758,1429,741,1437,735,1444,739,1453,741,1465,750,1479,748,1500,748,1503,743,1492,740,1481,737,1458,734,1437,730,1425,721,1430,713,1432,703,1422,695,1423,687,1418,680,1399,680,1406,667,1394,662,1385,650,1386,638,1379,632,1371,634,1356,632,1354,626,1339,626,1328,615,1327,598,1301,589,1287,591,1283,587,1271,589,1251,586,1217,597,1236,615,1234,628,1219,631,1217,644,1211,660,1219,671,1211,674,1216,688,1224,713]],[[327,-118,331,-132,337,-144,342,-151,349,-161,363,-160,369,-157,380,-160,383,-155,388,-143,401,-142,402,-139,412,-139,410,-146,435,-146,435,-158,439,-166,436,-178,438,-190,444,-198,443,-222,469,-217,478,-219,480,-225,478,-234,482,-244,479,-251,480,-258,439,-258,438,-322,451,-338,464,-350,428,-359,379,-356,365,-346,284,-347,281,-348,269,-339,256,-339,244,-342,235,-346,233,-333,236,-316,242,-298,244,-289,250,-271,255,-263,266,-250,273,-241,275,-226,274,-215,268,-207,262,-195,258,-183,259,-179,265,-171,259,-152,255,-139,245,-126,246,-122,268,-117,327,-118],[249,-114,244,-116,238,-101,246,-92,252,-89,260,-96,253,-100,249,-105,249,-114]],[[412,837,409,830,412,822,420,817,420,812,413,809,412,802,403,792,400,794,399,798,388,805,386,815,388,828,391,834,387,838,386,844,395,854,396,850,401,852,406,846,410,844,412,837]],[[1032,485,1035,486,1036,480,1052,484,1068,483,1080,482,1121,521,1125,514,1128,498,1118,498,1116,485,1120,483,1111,479,1111,470,1105,462,1104,454,1100,450,1040,460,1032,480,1032,485]],[[-1310,-1104,-1329,-1105,-1339,-1098,-1351,-1097,-1373,-1097,-1373,-1053,-1365,-1062,-1355,-1077,-1329,-1089,-1301,-1094,-1310,-1104],[-1299,-442,-1288,-456,-1280,-440,-1257,-441,-1254,-445,-1217,-478,-1201,-481,-1176,-495,-1156,-503,-1153,-512,-1172,-542,-1152,-548,-1130,-551,-1114,-548,-1096,-532,-1093,-515,-1083,-511,-1073,-522,-1073,-538,-1090,-549,-1103,-558,-1126,-577,-1153,-604,-1157,-620,-1163,-641,-1163,-661,-1167,-665,-1169,-678,-1170,-689,-1145,-706,-1147,-720,-1135,-728,-1136,-738,-1155,-764,-1185,-774,-1225,-779,-1247,-777,-1243,-788,-1247,-803,-1243,-814,-1255,-821,-1275,-823,-1295,-816,-1302,-821,-1300,-841,-1286,-847,-1275,-841,-1269,-851,-1288,-857,-1304,-870,-1307,-890,-1311,-901,-1330,-901,-1346,-911,-1352,-926,-1332,-941,-1313,-945,-1320,-963,-1343,-974,-1356,-997,-1375,-1005,-1383,-1015,-1376,-1035,-1363,-1047,-1371,-1046,-1390,-1043,-1438,-1040,-1447,-1029,-1446,-1014,-1460,-1015,-1467,-1008,-1468,-986,-1453,-978,-1447,-965,-1449,-955,-1438,-938,-1431,-911,-1433,-899,-1424,-896,-1427,-888,-1436,-884,-1429,-876,-1438,-868,-1443,-845,-1435,-841,-1438,-817,-1434,-796,-1428,-778,-1416,-771,-1422,-752,-1422,-733,-1407,-720,-1408,-703,-1396,-684,-1396,-665,-1401,-662,-1411,-627,-1398,-607,-1400,-587,-1393,-569,-1380,-550,-1366,-538,-1372,-530,-1368,-524,-1368,-490,-1347,-481,-1340,-460,-1342,-455,-1325,-437,-1299,-442]],[[872,822,899,825,904,820,911,816,907,811,918,804,912,798,921,793,930,789,930,775,923,775,915,786,915,789,906,789,900,795,896,794,888,800,873,805,875,815,872,822]],[[1379,-972,1392,-979,1410,-981,1411,-985,1406,-994,1375,-996,1374,-985,1377,-977,1379,-972]],[[2908,-816,2927,-823,2938,-820,2954,-816,2966,-818,2967,-841,2960,-848,2958,-864,2951,-859,2937,-873,2933,-872,2921,-871,2909,-854,2906,-841,2894,-823,2895,-814,2908,-816],[2871,-275,2878,-291,2891,-283,2898,-292,2907,-300,2905,-309,2910,-326,2913,-336,2918,-338,2923,-355,2921,-366,2928,-379,2949,-390,2964,-399,2977,-408,2974,-413,2986,-425,2994,-447,3002,-442,3010,-451,3015,-448,3018,-469,3032,-482,3041,-489,3057,-505,3063,-521,3063,-533,3062,-545,3071,-562,3070,-580,3067,-589,3061,-607,3062,-618,3058,-633,3049,-651,3034,-661,3027,-676,3020,-686,3014,-703,3007,-713,3002,-728,2999,-742,3000,-749,2988,-755,2966,-756,2948,-764,2938,-772,2926,-781,2910,-772,2898,-768,2901,-758,2890,-762,2872,-776,2813,-760,2800,-748,2796,-733,2791,-723,2782,-715,2762,-712,2769,-703,2764,-688,2754,-702,2737,-705,2747,-694,2750,-683,2758,-673,2756,-658,2740,-675,2727,-682,2720,-698,2704,-690,2705,-679,2692,-664,2682,-657,2685,-652,2660,-640,2646,-640,2627,-630,2591,-632,2565,-639,2542,-646,2523,-644,2502,-655,2484,-659,2481,-670,2473,-678,2456,-678,2444,-680,2426,-676,2412,-679,2398,-680,2386,-690,2380,-689,2370,-695,2360,-701,2346,-701,2333,-701,2311,-688,2301,-684,2301,-672,2311,-670,2314,-665,2314,-658,2316,-644,2314,-632,2303,-612,2300,-601,2301,-589,2293,-576,2292,-570,2283,-562,2281,-547,2270,-531,2267,-522,2276,-531,2269,-512,2279,-518,2285,-526,2284,-516,2268,-488,2270,-476,2274,-471,2277,-461,2275,-450,2283,-435,2285,-450,2293,-437,2309,-430,2319,-421,2334,-414,2343,-412,2349,-415,2365,-407,2377,-405,2380,-401,2385,-399,2396,-400,2417,-394,2428,-385,2433,-374,2445,-364,2446,-356,2446,-345,2460,-328,2469,-345,2477,-341,2470,-332,2476,-322,2485,-327,2488,-311,2499,-302,2503,-294,2513,-290,2514,-285,2523,-287,2523,-282,2532,-279,2541,-276,2556,-286,2567,-297,2580,-298,2592,-299,2588,-288,2598,-272,2607,-267,2604,-262,2612,-251,2624,-244,2635,-246,2652,-242,2651,-232,2636,-225,2647,-223,2660,-228,2671,-236,2688,-241,2694,-239,2706,-245,2718,-239,2725,-241,2730,-237,2739,-247,2734,-258,2726,-266,2719,-266,2722,-274,2716,-284,2709,-294,2710,-300,2726,-311,2741,-317,2752,-324,2766,-336,2772,-336,2782,-341,2785,-347,2804,-354,2818,-347,2834,-301,2831,-291,2833,-285,2830,-274,2833,-259,2837,-255,2834,-248,2839,-238,2842,-227,2843,-221,2850,-213,2856,-223,2857,-236,2862,-238,2863,-247,2870,-257,2872,-268,2871,-275]],[[340,962,338,954,327,954,331,950,324,937,320,934,303,933,293,929,276,930,248,935,243,942,223,939,221,935,209,938,199,938,190,942,193,947,192,951,198,952,208,946,211,951,229,950,243,954,252,953,259,949,261,953,258,966,265,968,272,978,287,971,298,979,305,981,321,975,330,976,339,972,338,969,340,962]],[[900,795,906,789,915,789,915,786,923,775,909,777,899,787,896,794,900,795],[947,824,956,823,960,828,972,836,982,826,992,811,1002,811,1008,805,991,804,988,788,984,781,977,776,978,766,973,765,960,776,967,786,961,792,954,790,930,775,930,789,921,793,912,798,918,804,907,811,911,816,904,820,899,825,904,828,919,822,930,821,933,824,923,834,928,837,934,837,947,824]],[[587,-90,586,-66,580,-57,593,-58,599,-47,609,-48,611,-56,615,-61,615,-67,595,-89,587,-90]],[[66,1027,81,1025,99,1030,112,1021,123,1016,121,1003,116,1002,113,991,96,1000,86,998,72,1008,62,1016,53,1016,50,1023,66,1027]],[[54,125,37,123,32,137,33,183,29,187,29,197,22,204,15,209,18,220,25,222,29,231,39,233,43,239,50,245,57,245,72,233,71,227,76,215,72,207,74,201,64,189,58,183,54,170,55,157,54,125]],[[-57,193,-70,198,-80,197,-87,192,-96,196,-99,203,-108,207,-109,219,-104,228,-104,234,-89,251,-86,265,-80,269,-70,267,-62,271,-59,276,-44,285,-40,291,-21,299,-10,302,-5,298,7,299,6,289,9,280,20,267,20,257,44,253,43,239,39,233,29,231,25,222,18,220,0,220,-9,222,-15,219,-24,220,-59,219,-59,208,-57,193]],[[1853,441,1853,426,1846,430,1847,413,1842,424,1841,434,1837,444,1828,455,1810,456,1812,448,1805,437,1797,441,1794,437,1788,439,1781,441,1778,458,1771,473,1774,485,1762,490,1766,497,1779,505,1764,515,1771,529,1787,520,1797,519,1798,505,1817,503,1836,503,1848,500,1838,483,1829,481,1823,470,1834,460,1837,472,1843,473,1853,441]],[[453,885,459,876,467,878,482,875,511,874,521,879,545,884,559,876,571,874,561,866,553,852,560,840,543,843,522,837,522,827,504,825,490,832,474,826,459,827,458,840,448,846,451,849,449,852,452,858,460,864,450,873,448,880,453,885]],[[-1551,475,-1556,474,-1561,486,-1568,492,-1564,504,-1558,503,-1551,487,-1551,475],[-1556,532,-1578,528,-1580,536,-1570,537,-1557,537,-1556,532],[-1540,532,-1543,518,-1547,520,-1547,531,-1556,539,-1556,541,-1540,532]],[[380,897,387,897,382,888,392,881,389,871,384,870,381,869,374,864,371,853,353,861,346,869,338,873,329,881,325,887,315,896,319,905,326,900,331,904,340,905,357,901,371,902,380,897]],[[470,1078,489,1078,511,1086,515,1097,532,1103,530,1112,542,1116,564,1123,585,1118,587,1113,598,1116,617,1111,619,1102,615,1096,628,1083,636,1079,635,1076,648,1072,654,1067,646,1063,630,1063,626,1061,631,1055,636,1042,619,1041,612,1036,611,1026,603,1028,585,1027,580,1032,572,1029,565,1031,549,1032,527,1037,507,1038,491,1038,480,1032,471,1032,470,1040,464,1050,476,1054,476,1062,471,1069,470,1078]],[[-1783,356,-1783,359,-1781,360,-1777,358,-1770,370,-1766,370,-1766,367,-1762,367,-1762,362,-1766,353,-1764,350,-1767,331,-1771,325,-1775,325,-1779,318,-1785,318,-1783,340,-1783,356]],[[-1296,646,-1293,647,-1296,646]],[[-1257,-441,-1280,-440,-1288,-456,-1299,-442,-1325,-437,-1342,-455,-1357,-457,-1364,-430,-1375,-407,-1369,-388,-1379,-380,-1382,-365,-1392,-352,-1379,-330,-1388,-313,-1383,-306,-1387,-299,-1379,-289,-1379,-272,-1378,-258,-1373,-251,-1391,-219,-1376,-221,-1365,-220,-1361,-214,-1343,-206,-1333,-199,-1307,-195,-1309,-210,-1306,-218,-1308,-231,-1286,-249,-1264,-253,-1256,-260,-1243,-264,-1234,-270,-1222,-270,-1210,-276,-1209,-287,-1205,-293,-1205,-302,-1211,-302,-1203,-325,-1165,-326,-1168,-338,-1166,-345,-1155,-351,-1150,-363,-1154,-379,-1159,-388,-1157,-399,-1163,-404,-1164,-397,-1182,-387,-1201,-387,-1236,-393,-1245,-410,-1246,-421,-1254,-445,-1257,-441]],[[-1153,-604,-1126,-577,-1103,-558,-1090,-549,-1073,-538,-1073,-522,-1083,-511,-1093,-515,-1089,-503,-1086,-491,-1086,-480,-1093,-477,-1101,-480,-1108,-479,-1110,-471,-1112,-453,-1116,-447,-1129,-442,-1138,-446,-1159,-442,-1157,-415,-1163,-404,-1157,-399,-1159,-388,-1154,-379,-1150,-363,-1155,-351,-1166,-345,-1168,-338,-1165,-326,-1203,-325,-1211,-302,-1205,-302,-1205,-293,-1209,-287,-1210,-276,-1222,-270,-1234,-270,-1243,-264,-1256,-260,-1264,-253,-1286,-249,-1308,-231,-1306,-218,-1309,-210,-1307,-195,-1333,-199,-1343,-206,-1361,-214,-1365,-220,-1376,-221,-1391,-219,-1402,-222,-1411,-220,-1410,-190,-1426,-202,-1444,-201,-1451,-190,-1465,-189,-1460,-181,-1471,-168,-1480,-150,-1474,-147,-1474,-138,-1462,-133,-1464,-122,-1459,-115,-1458,-105,-1435,-92,-1419,-88,-1416,-85,-1398,-86,-1389,-31,-1388,-22,-1392,-11,-1400,-4,-1400,11,-1389,14,-1385,12,-1384,20,-1396,22,-1396,34,-1357,34,-1351,41,-1345,34,-1341,23,-1338,25,-1327,14,-1311,16,-1307,22,-1292,27,-1284,30,-1282,38,-1267,44,-1268,48,-1285,50,-1288,63,-1287,76,-1296,81,-1293,83,-1278,80,-1262,75,-1256,80,-1242,83,-1219,91,-1212,98,-1215,104,-1204,105,-1200,100,-1202,91,-1195,88,-1191,79,-1196,72,-1199,55,-1194,45,-1193,36,-1181,26,-1171,25,-1169,29,-1162,30,-1153,34,-1147,39,-1120,36,-1118,40,-1121,44,-1119,50,-1111,48,-1102,50,-1090,46,-1082,42,-1076,48,-1071,47,-1068,41,-1059,42,-1051,50,-1045,65,-1033,83,-1026,84,-1021,73,-1010,38,-999,35,-999,21,-1014,4,-1008,-2,-972,-5,-972,-25,-956,-12,-931,-19,-898,-31,-888,-43,-892,-54,-868,-48,-829,-58,-800,-57,-770,-74,-744,-96,-729,-102,-712,-103,-705,-109,-698,-135,-695,-147,-703,-180,-713,-193,-741,-221,-754,-243,-768,-261,-773,-261,-779,-276,-778,-313,-783,-344,-785,-357,-792,-365,-795,-392,-815,-418,-819,-439,-835,-447,-840,-459,-861,-459,-893,-467,-907,-476,-929,-482,-953,-498,-970,-518,-973,-532,-969,-544,-973,-564,-978,-573,-992,-584,-1014,-620,-1032,-636,-1045,-645,-1054,-664,-1067,-675,-1073,-664,-1064,-655,-1076,-641,-1091,-630,-1112,-617,-1119,-618,-1140,-602,-1153,-604]],[[2284,91,2292,98,2309,109,2308,99,2307,86,2297,87,2293,80,2284,91]],[[1834,555,1842,549,1841,537,1824,536,1807,538,1795,534,1777,542,1776,546,1790,561,1800,566,1815,561,1825,561,1834,555]],[[513,-371,517,-374,523,-386,546,-408,554,-410,555,-417,560,-430,576,-433,589,-442,560,-457,542,-471,536,-485,530,-492,519,-494,515,-503,513,-510,501,-514,484,-513,475,-508,466,-505,456,-510,452,-520,442,-526,432,-535,418,-537,413,-530,415,-517,403,-498,398,-495,398,-437,418,-436,418,-365,433,-364,464,-357,472,-366,484,-358,490,-358,502,-353,505,-355,513,-371]],[[306,148,322,150,326,155,329,155,334,150,359,158,368,166,378,173,376,180,382,181,401,180,420,190,434,211,445,219,457,223,460,214,471,202,471,194,468,185,469,179,502,157,502,150,516,140,524,131,529,119,544,111,547,105,541,103,528,103,513,105,506,103,503,99,496,98,488,102,466,92,457,94,454,93,448,81,433,84,419,86,406,94,389,101,379,94,371,84,369,70,356,71,343,75,331,64,320,45,318,51,317,60,308,67,301,77,299,84,290,95,291,101,289,109,291,125,296,128,306,148]],[[-1273,931,-1259,928,-1240,929,-1250,921,-1257,919,-1283,928,-1288,935,-1280,941,-1273,931],[-1236,982,-1246,982,-1272,988,-1290,997,-1283,999,-1257,994,-1237,986,-1236,982],[-2470,970,-2480,967,-2513,977,-2519,984,-2537,991,-2541,996,-2561,1000,-2569,1011,-2567,1015,-2546,1011,-2534,1008,-2515,1006,-2508,999,-2498,990,-2478,981,-2470,970],[-1123,1014,-1136,996,-1123,1003,-1109,999,-1116,992,-1099,986,-1089,991,-1070,985,-1076,970,-1062,974,-1059,963,-1053,951,-1061,933,-1070,932,-1084,936,-1079,953,-1085,955,-1108,938,-1120,938,-1106,948,-1125,953,-1147,951,-1185,952,-1188,958,-1176,965,-1185,970,-1168,983,-1147,1014,-1135,1026,-1117,1033,-1108,1032,-1112,1026,-1123,1014],[-2654,1081,-2635,1082,-2641,1060,-2624,1044,-2632,1044,-2644,1053,-2651,1062,-2661,1068,-2665,1077,-2664,1083,-2654,1081],[-1585,1243,-1593,1233,-1602,1234,-1607,1240,-1606,1242,-1599,1248,-1590,1247,-1585,1243],[-1638,1254,-1661,1243,-1675,1244,-1680,1249,-1665,1258,-1638,1258,-1638,1254],[-1703,1313,-1700,1304,-1689,1307,-1678,1302,-1656,1295,-1633,1289,-1631,1280,-1616,1281,-1602,1275,-1620,1268,-1651,1273,-1662,1282,-1682,1271,-1710,1261,-1717,1273,-1744,1271,-1727,1281,-1724,1296,-1718,1315,-1703,1313],[-1517,1343,-1540,1342,-1545,1352,-1536,1363,-1518,1366,-1502,1360,-1502,1352,-1504,1349,-1517,1343],[-1913,1382,-1925,1375,-1952,1381,-1969,1379,-1996,1388,-1978,1394,-1964,1403,-1943,1397,-1931,1394,-1925,1390,-1913,1382],[-1811,1390,-1811,1369,-1784,1385,-1760,1372,-1766,1357,-1747,1344,-1726,1358,-1712,1376,-1710,1398,-1682,1396,-1652,1393,-1626,1383,-1624,1373,-1639,1363,-1625,1352,-1628,1342,-1667,1328,-1695,1325,-1715,1331,-1721,1321,-1741,1304,-1746,1296,-1770,1282,-1798,1281,-1814,1272,-1815,1259,-1839,1257,-1863,1240,-1885,1218,-1893,1202,-1894,1179,-1864,1176,-1855,1157,-1846,1142,-1818,1146,-1781,1137,-1761,1129,-1746,1120,-1721,1114,-1700,1106,-1667,1105,-1645,1103,-1649,1086,-1643,1066,-1628,1043,-1598,1024,-1583,1031,-1572,1051,-1582,1083,-1597,1093,-1565,1103,-1542,1117,-1531,1131,-1532,1144,-1546,1161,-1570,1176,-1547,1197,-1555,1215,-1562,1246,-1548,1251,-1514,1246,-1493,1244,-1477,1249,-1458,1242,-1434,1231,-1427,1223,-1392,1221,-1392,1204,-1386,1179,-1367,1176,-1353,1164,-1324,1175,-1305,1197,-1292,1207,-1228,1139,-1236,1127,-1209,1116,-1191,1104,-1160,1099,-1147,1093,-1139,1076,-1123,1073,-1115,1065,-1114,1043,-1128,1035,-1143,1028,-1175,1021,-1201,1005,-1234,1002,-1277,1006,-1307,1006,-1328,1005,-1345,990,-1370,981,-1399,955,-1422,936,-1405,940,-1373,966,-1331,983,-1301,985,-1283,975,-1302,961,-1296,940,-1289,925,-1263,915,-1230,918,-1210,940,-1209,926,-1196,918,-1221,905,-1265,893,-1285,885,-1307,871,-1322,872,-1323,889,-1289,906,-1321,905,-1343,903,-1356,914,-1356,941,-1365,947,-1378,944,-1385,949,-1400,934,-1406,918,-1413,909,-1422,906,-1428,905,-1430,900,-1467,900,-1497,900,-1506,896,-1528,882,-1530,880,-1536,873,-1555,873,-1574,873,-1583,869,-1580,865,-1578,859,-1579,857,-1605,847,-1626,844,-1649,834,-1654,834,-1661,837,-1663,840,-1662,842,-1658,849,-1649,860,-1643,871,-1647,889,-1651,907,-1672,916,-1669,920,-1672,922,-1678,922,-1682,926,-1683,930,-1687,928,-1692,929,-1691,931,-1696,933,-1698,938,-1768,966,-1785,960,-1792,960,-1817,965,-1833,963,-1852,969,-1873,972,-1887,973,-1893,977,-1896,988,-1903,988,-1903,980,-2459,980,-2498,1000,-2512,1008,-2549,1017,-2560,1034,-2557,1047,-2583,1055,-2586,1071,-2610,1086,-2611,1096,-2600,1106,-2600,1118,-2634,1131,-2655,1154,-2667,1168,-2685,1177,-2699,1185,-2710,1196,-2730,1189,-2749,1178,-2767,1191,-2781,1200,-2800,1206,-2820,1206,-2820,1320,-2820,1394,-2782,1389,-2751,1380,-2730,1378,-2713,1386,-2688,1393,-2659,1390,-2629,1399,-2596,1404,-2582,1396,-2567,1400,-2563,1410,-2549,1408,-2515,1390,-2488,1403,-2486,1388,-2461,1391,-2454,1397,-2429,1396,-2399,1388,-2352,1380,-2325,1377,-2305,1378,-2278,1368,-2306,1358,-2270,1354,-2216,1356,-2199,1360,-2178,1348,-2156,1358,-2176,1366,-2163,1373,-2139,1374,-2123,1376,-2107,1371,-2087,1360,-2064,1362,-2029,1353,-1998,1356,-1969,1356,-1971,1368,-1953,1372,-1922,1365,-1923,1346,-1910,1362,-1894,1361,-1885,1381,-1906,1394,-1929,1402,-1928,1424,-1904,1438,-1878,1435,-1858,1426,-1830,1404,-1848,1394,-1811,1390],[-2283,1462,-2293,1453,-2249,1459,-2221,1449,-2198,1459,-2180,1453,-2164,1433,-2154,1441,-2168,1462,-2150,1465,-2130,1462,-2108,1453,-2095,1434,-2089,1420,-2056,1410,-2020,1400,-2022,1392,-2055,1390,-2042,1382,-2049,1375,-2085,1378,-2119,1384,-2142,1382,-2180,1376,-2231,1373,-2266,1371,-2277,1380,-2304,1386,-2322,1383,-2347,1399,-2333,1401,-2303,1405,-2274,1404,-2248,1407,-2287,1412,-2330,1410,-2358,1411,-2369,1418,-2322,1426,-2353,1426,-2388,1431,-2371,1446,-2357,1454,-2304,1466,-2283,1462],[-2090,1468,-2108,1455,-2139,1469,-2132,1472,-2105,1473,-2090,1468],[-1527,1462,-1525,1457,-1546,1457,-1568,1458,-1590,1455,-1596,1456,-1618,1467,-1617,1474,-1607,1475,-1561,1473,-1527,1462],[-1731,1463,-1715,1451,-1697,1467,-1646,1475,-1612,1454,-1615,1441,-1575,1447,-1556,1455,-1512,1445,-1485,1435,-1482,1427,-1445,1431,-1424,1418,-1376,1411,-1358,1402,-1339,1384,-1376,1374,-1329,1361,-1297,1357,-1268,1339,-1237,1337,-1243,1323,-1278,1300,-1303,1309,-1334,1328,-1360,1325,-1363,1314,-1342,1302,-1315,1293,-1306,1288,-1293,1268,-1300,1253,-1326,1259,-1376,1275,-1347,1258,-1327,1246,-1323,1239,-1378,1247,-1420,1258,-1445,1268,-1438,1274,-1468,1284,-1497,1294,-1496,1288,-1554,1285,-1571,1291,-1558,1306,-1520,1307,-1479,1309,-1486,1316,-1479,1326,-1453,1346,-1459,1355,-1466,1361,-1497,1371,-1537,1378,-1525,1383,-1546,1395,-1563,1397,-1579,1403,-1590,1397,-1626,1395,-1699,1399,-1741,1405,-1774,1408,-1790,1415,-1769,1424,-1798,1424,-1804,1445,-1789,1463,-1768,1471,-1717,1476,-1731,1463],[-2007,1477,-1983,1473,-1948,1475,-1942,1469,-1961,1460,-1931,1451,-1934,1433,-1967,1425,-1986,1427,-2000,1435,-2050,1450,-2050,1457,-2009,1454,-2031,1467,-2007,1477],[-1864,1455,-1885,1440,-1908,1441,-1921,1459,-1920,1469,-1910,1477,-1890,1483,-1848,1482,-1810,1477,-1840,1459,-1864,1455],[-2409,1428,-2462,1418,-2472,1427,-2519,1437,-2510,1446,-2496,1460,-2479,1474,-2498,1486,-2431,1489,-2402,1485,-2351,1484,-2332,1478,-2310,1470,-2335,1464,-2384,1450,-2409,1436,-2409,1428],[-1872,1500,-1883,1492,-1912,1493,-1936,1499,-1926,1508,-1897,1513,-1880,1506,-1872,1500],[-1970,1534,-1955,1525,-1954,1515,-1963,1500,-1996,1498,-2018,1501,-2017,1513,-2050,1511,-2051,1527,-2030,1526,-2000,1533,-1972,1532,-1970,1534],[-2164,1524,-2156,1517,-2139,1520,-2118,1519,-2114,1510,-2126,1500,-2194,1497,-2244,1488,-2275,1488,-2277,1494,-2236,1503,-2326,1501,-2354,1504,-2327,1524,-2308,1530,-2252,1523,-2216,1511,-2181,1509,-2210,1529,-2192,1536,-2171,1534,-2164,1524],[-1894,1542,-1871,1536,-1832,1536,-1815,1529,-1819,1521,-1796,1517,-1784,1512,-1757,1511,-1728,1510,-1696,1514,-1655,1516,-1623,1514,-1601,1507,-1597,1498,-1609,1493,-1639,1489,-1665,1491,-1722,1488,-1763,1488,-1795,1490,-1848,1497,-1855,1508,-1858,1518,-1878,1526,-1919,1529,-1942,1535,-1935,1543,-1894,1542],[-2324,1553,-2327,1538,-2342,1531,-2361,1530,-2398,1521,-2430,1518,-2457,1522,-2423,1537,-2382,1550,-2351,1550,-2324,1553],[-1877,1550,-1886,1550,-1923,1551,-1929,1557,-1888,1556,-1874,1553,-1877,1550],[-2204,1554,-2241,1548,-2271,1555,-2254,1561,-2225,1563,-2197,1560,-2204,1554],[-2193,1572,-2218,1568,-2251,1568,-2251,1571,-2230,1577,-2219,1576,-2193,1572],[-1917,1561,-1946,1557,-1962,1562,-1971,1569,-1973,1577,-1947,1577,-1935,1575,-1911,1568,-1917,1561],[-2001,1566,-1993,1558,-2026,1560,-2059,1567,-2104,1568,-2084,1574,-2108,1578,-2110,1586,-2071,1583,-2017,1576,-2001,1566],[-1740,1593,-1716,1587,-1744,1581,-1781,1566,-1816,1564,-1858,1567,-1879,1575,-1879,1582,-1863,1588,-1899,1587,-1922,1594,-1934,1603,-1920,1612,-1906,1618,-1886,1620,-1895,1624,-1848,1625,-1823,1614,-1789,1610,-1756,1606,-1740,1593],[-1370,1662,-1317,1661,-1274,1658,-1237,1653,-1238,1647,-1287,1639,-1335,1635,-1353,1630,-1310,1630,-1357,1618,-1389,1612,-1424,1596,-1465,1593,-1478,1589,-1538,1586,-1511,1584,-1524,1580,-1508,1571,-1527,1564,-1558,1558,-1567,1550,-1595,1544,-1592,1540,-1558,1540,-1558,1536,-1611,1524,-1663,1529,-1722,1526,-1752,1528,-1790,1529,-1792,1539,-1755,1544,-1765,1558,-1753,1559,-1700,1551,-1727,1564,-1759,1567,-1743,1575,-1708,1580,-1702,1587,-1730,1595,-1739,1605,-1684,1604,-1668,1602,-1637,1609,-1682,1612,-1752,1610,-1787,1617,-1804,1625,-1827,1631,-1832,1638,-1802,1642,-1779,1642,-1739,1646,-1710,1653,-1685,1652,-1664,1646,-1648,1657,-1622,1660,-1586,1663,-1525,1663,-1514,1661,-1457,1665,-1413,1663,-1370,1662]],[[192,951,193,947,190,942,199,938,209,938,207,930,198,926,184,929,179,921,170,920,166,923,155,916,145,916,137,920,130,929,120,925,121,935,135,946,135,951,144,949,149,952,166,952,170,957,192,951]],[[-1373,-1053,-1373,-1097,-1351,-1097,-1339,-1098,-1346,-1106,-1363,-1112,-1373,-1112,-1385,-1110,-1399,-1104,-1420,-1101,-1445,-1090,-1466,-1079,-1493,-1057,-1477,-1061,-1449,-1074,-1422,-1081,-1412,-1072,-1405,-1059,-1387,-1050,-1373,-1053],[-1364,-430,-1357,-457,-1342,-455,-1340,-460,-1347,-481,-1368,-490,-1368,-524,-1372,-530,-1366,-538,-1380,-550,-1393,-569,-1400,-587,-1398,-607,-1411,-627,-1401,-662,-1396,-665,-1396,-684,-1408,-703,-1407,-720,-1422,-733,-1422,-752,-1416,-771,-1428,-778,-1434,-796,-1438,-817,-1435,-841,-1443,-845,-1438,-868,-1429,-876,-1436,-884,-1427,-888,-1424,-896,-1433,-899,-1431,-911,-1438,-938,-1449,-955,-1447,-965,-1453,-978,-1468,-986,-1467,-1008,-1460,-1015,-1446,-1014,-1447,-1029,-1438,-1040,-1390,-1043,-1371,-1046,-1389,-1046,-1399,-1051,-1417,-1058,-1420,-1077,-1429,-1077,-1451,-1071,-1474,-1057,-1499,-1045,-1505,-1033,-1500,-1021,-1510,-1008,-1512,-973,-1504,-954,-1483,-939,-1513,-933,-1494,-915,-1487,-882,-1465,-889,-1454,-848,-1468,-842,-1474,-867,-1487,-864,-1480,-836,-1474,-799,-1464,-785,-1470,-766,-1472,-743,-1463,-742,-1451,-710,-1437,-678,-1429,-648,-1433,-618,-1427,-602,-1430,-577,-1418,-553,-1414,-514,-1408,-473,-1402,-428,-1403,-395,-1407,-367,-1397,-362,-1392,-352,-1382,-365,-1379,-380,-1369,-388,-1375,-407,-1364,-430]],[[2207,374,2190,364,2173,370,2173,387,2182,396,2204,402,2216,402,2220,394,2211,385,2207,374],[2553,995,2588,989,2612,975,2620,956,2650,956,2667,964,2701,970,2690,952,2682,944,2675,922,2662,903,2638,906,2621,899,2626,882,2623,859,2613,858,2613,848,2600,860,2592,848,2561,840,2564,829,2547,830,2537,836,2524,822,2502,811,2485,799,2457,793,2443,783,2421,778,2432,787,2428,795,2443,808,2433,819,2415,812,2393,798,2380,785,2361,784,2351,775,2361,761,2378,758,2378,749,2394,743,2416,757,2434,750,2447,749,2450,739,2422,733,2413,722,2393,712,2383,698,2405,687,2412,668,2425,649,2438,634,2438,619,2425,614,2430,603,2442,597,2439,580,2434,565,2423,563,2408,541,2392,515,2373,491,2346,472,2318,456,2295,453,2283,444,2276,451,2265,441,2237,431,2216,428,2209,407,2198,406,2193,420,2197,428,2170,434,2161,431,2141,436,2131,444,2135,456,2116,460,2107,467,2090,456,2070,454,2054,454,2043,449,2033,446,2036,423,2025,424,2024,429,2023,437,2008,431,2000,435,1985,442,1991,459,1978,463,1973,481,1952,478,1954,502,1973,518,1974,535,1974,550,1965,555,1958,567,1947,565,1925,568,1932,577,1922,589,1908,581,1891,586,1868,573,1850,558,1834,555,1825,561,1815,561,1800,566,1790,561,1776,546,1775,562,1762,558,1739,559,1716,564,1700,573,1685,577,1678,586,1667,589,1647,602,1631,608,1622,604,1594,618,1575,630,1569,652,1584,650,1584,660,1576,670,1578,686,1557,710,1524,718,1518,733,1503,743,1500,748,1497,760,1497,768,1485,772,1479,770,1474,789,1479,793,1476,798,1496,807,1509,811,1531,809,1538,821,1564,824,1571,832,1602,842,1605,847,1604,858,1617,864,1599,898,1639,906,1649,911,1664,947,1703,940,1714,949,1715,969,1732,971,1747,984,1755,986,1760,972,1777,961,1806,954,1819,938,1812,914,1819,906,1843,902,1870,900,1894,887,1906,885,1915,866,1927,855,1949,855,1990,850,2017,853,2037,850,2066,838,2090,838,2099,832,2123,843,2155,850,2185,850,2208,857,2223,868,2237,875,2233,881,2227,889,2237,902,2249,900,2269,896,2289,907,2320,915,2334,928,2348,933,2377,936,2393,934,2395,941,2377,955,2361,961,2346,954,2326,957,2315,955,2310,963,2324,983,2334,998,2358,990,2386,1003,2386,1012,2404,1033,2415,1039,2415,1050,2404,1055,2420,1065,2445,1069,2471,1069,2501,1063,2519,1056,2546,1015,2553,995]],[[-57,100,-66,100,-80,104,-93,103,-117,100,-131,94,-150,87,-154,87,-153,104,-151,106,-151,114,-160,123,-166,124,-172,129,-168,138,-170,148,-169,154,-166,154,-164,162,-166,166,-164,169,-157,172,-162,188,-166,196,-165,203,-161,204,-158,206,-152,203,-137,203,-133,209,-130,208,-124,210,-121,202,-116,204,-108,207,-99,203,-96,196,-87,192,-80,197,-70,198,-57,193,-51,164,-60,148,-65,125,-56,108,-57,100]],[[262,45,259,46,247,44,235,47,226,45,193,46,196,61,188,75,179,78,175,87,170,90,170,95,175,110,185,129,190,129,202,141,210,141,221,133,235,140,244,166,255,174,259,188,263,193,266,203,271,216,288,231,289,238,292,242,284,250,284,256,290,257,298,244,299,231,298,218,309,200,298,200,293,198,283,200,279,191,291,179,300,176,302,168,309,154,306,148,296,128,291,125,289,109,291,101,290,95,299,84,301,77,308,67,317,60,318,51,320,45,319,35,303,39,287,45,262,45]],[[617,70,615,47,623,44,617,37,609,32,602,21,598,12,596,-4,592,-12,592,-27,586,-32,585,-44,582,-46,580,-57,586,-66,587,-90,590,-108,588,-119,592,-130,604,-142,615,-167,607,-165,580,-168,575,-171,569,-183,573,-192,570,-216,567,-236,573,-239,587,-247,592,-244,594,-265,579,-265,570,-254,563,-245,548,-243,543,-232,531,-238,515,-236,508,-227,496,-225,486,-225,485,-219,478,-219,469,-217,443,-222,444,-198,438,-190,436,-178,439,-166,435,-158,435,-146,410,-146,412,-139,402,-139,401,-142,388,-143,383,-155,380,-160,369,-157,363,-160,349,-161,342,-151,337,-144,331,-132,327,-118,268,-117,246,-122,244,-116,249,-114,249,-105,253,-100,260,-96,265,-98,272,-90,283,-90,284,-96,292,-99,320,-71,319,-54,328,-35,337,-25,350,-15,353,-8,353,-1,357,6,355,17,358,35,362,47,368,58,369,70,371,84,379,94,389,101,406,94,419,86,433,84,448,81,454,93,457,94,466,92,488,102,496,98,503,99,506,103,513,105,528,103,541,103,547,105,560,88,569,86,574,89,583,88,594,92,599,83,617,70]],[[260,-96,252,-89,246,-92,238,-101,222,-80,237,-69,230,-55,236,-50,250,-48,252,-39,262,-49,280,-49,286,-40,289,-27,286,-11,277,1,286,24,281,28,266,26,260,37,262,45,287,45,303,39,319,35,320,45,331,64,343,75,356,71,369,70,368,58,362,47,358,35,355,17,357,6,353,-1,353,-8,350,-15,337,-25,328,-35,319,-54,320,-71,292,-99,284,-96,283,-90,272,-90,265,-98,260,-96]],[[-1507,-3,-1516,2,-1526,8,-1532,5,-1548,8,-1553,17,-1557,16,-1577,28,-1580,34,-1572,35,-1573,45,-1569,53,-1559,54,-1550,67,-1543,77,-1550,82,-1546,93,-1551,112,-1546,117,-1550,134,-1558,144,-1555,154,-1549,153,-1545,159,-1549,170,-1547,173,-1537,173,-1522,187,-1513,189,-1513,195,-1510,212,-1498,222,-1486,222,-1484,226,-1468,225,-1453,235,-1445,239,-1435,249,-1428,248,-1423,242,-1427,236,-1439,232,-1445,222,-1452,216,-1458,209,-1461,195,-1466,183,-1456,182,-1453,173,-1449,168,-1447,160,-1450,153,-1449,148,-1444,147,-1439,140,-1413,142,-1402,139,-1388,122,-1380,124,-1365,123,-1354,125,-1347,122,-1350,111,-1355,104,-1356,90,-1352,77,-1347,71,-1346,66,-1356,56,-1349,52,-1344,45,-1338,25,-1341,23,-1345,34,-1351,41,-1357,34,-1396,34,-1396,22,-1384,20,-1385,12,-1389,14,-1400,11,-1400,-4,-1392,-11,-1388,-22,-1389,-31,-1398,-86,-1408,-75,-1414,-75,-1401,-55,-1416,-45,-1428,-47,-1435,-43,-1447,-49,-1461,-46,-1473,-25,-1482,-20,-1489,-11,-1502,-1,-1507,-3]],[[-1659,165,-1670,169,-1674,173,-1672,177,-1673,181,-1678,186,-1686,190,-1693,192,-1694,198,-1700,202,-1698,196,-1702,191,-1707,197,-1713,199,-1716,203,-1716,209,-1713,215,-1719,218,-1714,222,-1711,224,-1698,219,-1693,222,-1687,220,-1684,216,-1678,215,-1673,219,-1668,208,-1660,200,-1651,191,-1659,190,-1659,181,-1654,179,-1657,176,-1657,173,-1658,168,-1659,165]],[[-1645,464,-1628,462,-1612,462,-1594,455,-1586,448,-1567,450,-1530,424,-1524,424,-1512,420,-1513,415,-1499,414,-1484,406,-1486,401,-1499,398,-1513,397,-1526,399,-1555,397,-1542,408,-1550,413,-1563,415,-1570,421,-1574,432,-1586,431,-1604,437,-1610,441,-1636,444,-1643,448,-1636,453,-1656,454,-1670,443,-1678,443,-1681,438,-1691,436,-1699,438,-1689,444,-1685,451,-1676,456,-1645,464]],[[655,703,656,703,659,708,673,707,692,713,678,705,679,701,670,700,669,702,668,703,655,703]],[[679,701,680,700,660,691,650,694,645,702,655,703,658,702,664,703,668,703,669,702,670,700,679,701]],[[339,972,330,976,321,975,305,981,298,979,287,971,272,978,261,986,250,991,248,999,245,1005,259,1010,267,1015,281,1019,286,1022,291,1020,300,1022,310,1016,325,1014,324,1008,334,1004,337,1009,351,1007,353,1001,368,1000,377,990,371,990,368,986,363,985,362,981,358,980,358,978,351,976,342,976,339,972]],[[198,1100,199,1092,219,1087,219,1080,239,1084,250,1089,273,1082,282,1075,287,1065,281,1060,289,1052,294,1042,292,1035,300,1022,291,1020,286,1022,281,1019,267,1015,259,1010,245,1005,248,999,250,991,261,986,272,978,265,968,258,966,261,953,259,949,252,953,243,954,229,950,211,951,208,946,198,952,192,951,170,957,166,952,149,952,152,967,162,980,133,984,124,989,125,998,121,1003,123,1016,120,1037,132,1037,137,1045,142,1063,138,1070,142,1074,159,1075,162,1071,176,1080,171,1088,171,1099,186,1097,198,1100]],[[862,254,866,248,866,239,854,235,863,229,856,219,851,222,846,221,835,221,835,227,833,233,840,242,847,251,856,249,862,254]],[[254,1112,242,1096,221,1107,218,1116,247,1122,254,1112],[218,1129,213,1122,207,1124,193,1109,198,1100,186,1097,171,1099,162,1110,162,1131,165,1136,171,1142,188,1143,196,1149,212,1155,211,1144,205,1138,207,1132,218,1129]],[[-1434,394,-1432,398,-1416,398,-1404,392,-1399,393,-1395,386,-1384,386,-1385,380,-1376,380,-1366,372,-1374,364,-1383,368,-1392,368,-1399,369,-1403,365,-1410,364,-1413,369,-1420,366,-1428,352,-1433,355,-1434,361,-1434,366,-1439,372,-1434,376,-1432,383,-1434,394]],[[240,469,171,431,114,392,85,383,63,381,63,394,54,397,41,403,36,412,-174,548,-173,577,-141,592,-121,595,-105,600,-97,610,-74,618,-73,633,-61,634,-52,642,-26,645,-22,653,-28,657,-35,678,-36,691,-43,703,-24,714,-3,718,10,726,29,732,63,736,96,737,106,734,125,742,147,742,155,738,168,739,164,729,168,710,163,693,150,682,152,667,169,655,169,650,181,642,190,606,196,588,197,579,194,563,195,554,193,543,194,530,186,522,198,507,199,499,206,488,215,491,231,482,240,469]],[[-1606,-68,-1595,-53,-1600,-44,-1607,-54,-1619,-45,-1615,-39,-1619,-21,-1612,-18,-1608,-6,-1600,7,-1602,15,-1591,20,-1577,28,-1557,16,-1553,17,-1548,8,-1532,5,-1526,8,-1516,2,-1507,-3,-1505,-18,-1511,-31,-1533,-52,-1557,-60,-1569,-77,-1573,-91,-1584,-99,-1592,-89,-1601,-87,-1609,-89,-1609,-81,-1604,-76,-1606,-68]],[[698,590,693,582,689,567,683,556,678,553,672,559,663,568,648,597,646,595,655,574,667,554,682,523,689,512,696,501,714,479,710,475,711,462,734,444,737,440,500,440,500,514,500,585,494,601,499,613,496,622,503,631,530,632,578,617,594,624,602,629,620,631,634,629,639,619,644,625,660,620,675,619,685,624,698,590]],[[847,251,840,257,832,269,823,275,818,282,801,290,787,291,782,295,770,290,758,299,752,284,729,288,726,296,735,326,737,339,743,345,758,349,768,360,780,337,785,318,796,309,824,290,852,260,862,254,856,249,847,251]],[[-181,838,-180,852,-188,861,-160,875,-135,871,-108,871,-87,868,-70,869,-38,868,-30,861,7,852,14,856,37,847,60,849,61,838,42,825,16,820,14,814,2,802,-6,786,2,775,-9,766,-14,753,-29,749,-43,733,-68,733,-87,734,-100,726,-108,719,-117,721,-125,727,-130,739,-149,742,-151,749,-143,756,-141,762,-147,767,-142,781,-150,793,-141,794,-141,804,-137,807,-137,822,-128,828,-133,838,-145,838,-148,836,-160,836,-165,846,-173,843,-181,838]],[[486,1156,489,1168,481,1165,469,1172,467,1184,492,1189,517,1192,539,1189,560,1190,563,1186,548,1174,554,1156,546,1149,529,1150,512,1157,503,1159,486,1156]],[[758,299,770,290,782,295,787,291,801,290,818,282,823,275,832,269,840,257,847,251,840,242,833,233,835,227,835,221,846,221,851,222,856,219,851,211,859,200,866,191,874,184,939,160,956,160,899,100,873,99,855,85,843,85,837,78,823,78,815,85,797,77,791,68,778,70,773,72,769,72,762,72,737,89,723,89,716,96,716,107,706,110,694,132,685,137,682,145,671,154,659,156,666,167,677,168,679,174,679,192,685,213,695,218,697,226,705,242,717,252,725,271,729,288,752,284,758,299]],[[572,1381,569,1367,600,1354,581,1339,604,1316,591,1299,609,1284,601,1271,630,1257,623,1247,604,1236,561,1210,525,1208,490,1201,457,1197,446,1208,426,1214,431,1234,421,1252,431,1264,449,1276,495,1298,508,1302,506,1311,478,1320,471,1328,471,1359,440,1372,413,1382,425,1387,447,1377,473,1378,495,1373,514,1382,524,1397,555,1403,580,1395,572,1381]],[[3567,-347,3574,-353,3571,-363,3559,-366,3548,-363,3546,-354,3553,-348,3563,-350,3567,-347],[3587,-336,3575,-340,3572,-333,3582,-329,3588,-328,3600,-321,3600,-331,3587,-336],[-3598,-330,-3600,-331,-3600,-321,-3596,-320,-3598,-330]],[[-1224,-1037,-1200,-1025,-1183,-1030,-1171,-1022,-1155,-1031,-1161,-1038,-1188,-1044,-1197,-1037,-1214,-1046,-1224,-1037]],[[191,843,185,828,176,832,171,845,175,853,188,860,191,843],[72,1008,86,998,96,1000,113,991,118,989,124,989,133,984,162,980,152,967,149,952,144,949,135,951,135,946,121,935,120,925,130,929,137,920,136,914,142,907,135,901,140,885,151,883,149,874,131,863,91,868,62,862,60,849,37,847,14,856,7,852,-30,861,-38,868,-28,880,-24,920,-45,941,-59,951,-90,959,-92,974,-66,978,-32,973,-39,996,-20,987,27,1003,33,1019,50,1023,53,1016,62,1016,72,1008]],[[222,-80,201,-59,188,-43,176,-22,177,-16,181,-9,186,5,190,20,197,21,226,21,226,45,235,47,247,44,259,46,262,45,260,37,266,26,281,28,286,24,277,1,286,-11,289,-27,286,-40,280,-49,262,-49,252,-39,250,-48,236,-50,230,-55,237,-69,222,-80]],[[-113,1091,-124,1077,-139,1081,-151,1081,-147,1092,-151,1103,-135,1103,-113,1091],[-60,1173,-81,1151,-61,1154,-39,1154,-44,1137,-62,1119,-42,1118,-40,1116,-22,1092,-9,1089,4,1067,9,1059,34,1055,31,1042,21,1036,29,1026,11,1015,-16,1015,-50,1010,-59,1014,-72,1005,-91,1007,-105,999,-116,1003,-86,1024,-68,1029,-100,1032,-105,1040,-84,1046,-95,1057,-92,1070,-62,1068,-59,1080,-72,1092,-73,1092,-97,1096,-102,1101,-94,1110,-101,1116,-112,1106,-113,1126,-123,1136,-116,1156,-100,1173,-84,1171,-60,1173]],[[831,831,834,839,829,853,818,860,806,863,799,869,802,871,818,868,848,864,875,855,879,851,891,854,909,850,916,842,928,837,923,834,933,824,930,821,919,822,904,828,899,825,872,822,852,832,831,831]],[[21,119,-10,107,-21,100,-39,94,-57,100,-56,108,-65,125,-60,148,-51,164,-57,193,-59,208,-59,219,-24,220,-15,219,-9,222,0,220,-1,214,7,204,7,189,9,174,14,166,10,148,11,138,17,126,21,119]],[[-169,154,-174,154,-179,146,-184,146,-188,151,-187,159,-195,171,-210,167,-210,174,-213,180,-212,185,-217,194,-222,201,-238,201,-243,197,-249,197,-252,192,-254,187,-265,178,-274,190,-281,198,-287,200,-292,204,-294,213,-297,218,-303,221,-294,231,-288,230,-275,236,-277,243,-274,245,-274,252,-264,252,-250,247,-246,247,-244,249,-233,248,-230,249,-229,242,-226,242,-221,244,-217,244,-212,238,-203,237,-187,247,-183,246,-168,228,-172,223,-172,216,-168,218,-166,216,-167,210,-161,204,-165,203,-166,196,-162,188,-157,172,-164,169,-166,166,-164,162,-166,154,-169,154]],[[-337,263,-334,272,-312,272,-308,277,-302,278,-294,273,-288,273,-281,276,-277,270,-286,266,-294,266,-303,270,-319,263,-337,263]],[[-303,221,-313,229,-322,230,-326,236,-326,239,-332,243,-334,248,-311,253,-274,252,-274,245,-277,243,-275,236,-288,230,-294,231,-303,221]],[[190,20,186,23,193,46,226,45,226,21,197,21,190,20]],[[474,714,485,707,501,708,515,707,515,704,526,706,523,700,494,698,495,702,470,706,474,714],[532,831,526,819,521,816,509,817,499,819,474,814,488,802,478,799,467,799,456,810,453,805,457,793,467,784,459,779,471,770,481,764,481,753,462,758,468,748,455,746,463,728,450,728,433,737,426,753,422,766,415,775,404,787,403,792,412,802,413,809,420,812,420,817,433,819,441,823,452,823,455,826,459,827,474,826,490,832,504,825,522,827,522,837,532,831]],[[-935,1653,-868,1665,-798,1664,-772,1671,-702,1673,-542,1670,-417,1655,-454,1647,-530,1646,-638,1644,-628,1640,-557,1643,-497,1636,-458,1642,-441,1635,-463,1623,-412,1630,-315,1638,-255,1634,-244,1626,-326,1612,-337,1607,-401,1604,-355,1603,-378,1588,-394,1575,-393,1553,-369,1540,-401,1539,-434,1533,-397,1522,-392,1505,-413,1503,-387,1486,-432,1484,-409,1476,-415,1469,-443,1466,-471,1466,-446,1453,-446,1444,-486,1452,-496,1447,-469,1442,-443,1429,-435,1413,-471,1409,-486,1417,-511,1429,-504,1415,-527,1405,-475,1404,-447,1403,-501,1385,-555,1369,-613,1363,-636,1362,-656,1355,-684,1334,-727,1320,-741,1319,-768,1314,-796,1309,-813,1297,-814,1283,-824,1270,-856,1254,-848,1238,-857,1221,-868,1202,-896,1201,-925,1217,-965,1217,-985,1228,-998,1248,-1033,1273,-1043,1286,-1046,1304,-1073,1322,-1066,1337,-1079,1344,-1060,1367,-1030,1375,-1022,1383,-1017,1399,-1040,1391,-1051,1389,-1069,1386,-1094,1392,-1095,1406,-1087,1416,-1069,1417,-1028,1411,-1062,1424,-1080,1431,-1100,1428,-1117,1433,-1094,1452,-1107,1459,-1122,1473,-1146,1494,-1172,1502,-1172,1510,-1225,1522,-1268,1524,-1321,1523,-1370,1521,-1393,1528,-1428,1540,-1376,1546,-1335,1548,-1421,1553,-1466,1561,-1463,1569,-1387,1578,-1314,1588,-1306,1595,-1360,1602,-1343,1610,-1274,1624,-1245,1626,-1253,1635,-1206,1641,-1144,1644,-1083,1644,-1061,1638,-1008,1649,-890,1633,-938,1644,-935,1653]],[[-1802,275,-1812,278,-1825,279,-1834,283,-1845,291,-1844,297,-1842,301,-1845,305,-1835,321,-1809,321,-1809,328,-1829,345,-1820,345,-1820,356,-1801,356,-1783,356,-1783,340,-1785,318,-1779,318,-1772,314,-1770,317,-1765,315,-1774,307,-1783,301,-1785,297,-1783,294,-1787,288,-1792,287,-1791,285,-1794,283,-1801,278,-1802,275]],[[-1051,50,-1059,42,-1068,41,-1071,47,-1076,48,-1082,42,-1090,46,-1085,55,-1084,64,-1080,72,-1088,84,-1090,98,-1079,115,-1072,113,-1058,108,-1036,91,-1033,83,-1045,65,-1051,50]],[[-1195,167,-1182,160,-1170,147,-1169,137,-1162,136,-1151,126,-1143,119,-1146,101,-1158,96,-1157,92,-1161,81,-1152,67,-1146,67,-1143,55,-1131,38,-1136,37,-1147,39,-1153,34,-1162,30,-1169,29,-1171,25,-1181,26,-1193,36,-1194,45,-1199,55,-1196,72,-1191,79,-1195,88,-1202,91,-1200,100,-1204,105,-1215,104,-1228,119,-1223,125,-1223,134,-1211,137,-1206,141,-1213,148,-1211,156,-1195,167]],[[-1746,260,-1750,266,-1756,268,-1754,276,-1757,278,-1761,279,-1770,277,-1771,280,-1777,283,-1781,287,-1787,288,-1783,294,-1785,297,-1783,301,-1774,307,-1765,315,-1762,314,-1758,317,-1738,315,-1729,316,-1722,318,-1720,320,-1714,319,-1709,318,-1704,318,-1700,320,-1691,317,-1687,317,-1668,305,-1663,300,-1670,300,-1673,298,-1689,292,-1693,293,-1696,296,-1698,296,-1701,291,-1703,291,-1703,287,-1716,277,-1722,281,-1726,275,-1730,276,-1735,275,-1735,265,-1738,265,-1740,261,-1746,260]],[[377,918,381,910,388,905,380,897,371,902,357,901,340,905,331,904,326,900,319,905,315,896,325,887,329,881,338,873,346,869,353,861,371,853,369,850,350,857,339,864,320,870,303,885,308,886,298,895,298,902,285,905,279,896,273,903,274,910,288,909,292,913,299,909,307,909,306,915,313,917,315,925,331,930,338,928,353,919,369,915,377,918]],[[-1464,398,-1452,397,-1434,394,-1432,383,-1434,376,-1439,372,-1434,366,-1434,361,-1447,364,-1457,363,-1469,364,-1478,361,-1489,367,-1487,373,-1469,371,-1454,369,-1447,373,-1456,382,-1456,390,-1468,393,-1464,398]],[[324,937,331,950,327,954,338,954,340,962,350,957,357,955,374,958,376,962,405,967,409,971,416,972,437,966,442,968,453,963,454,958,442,953,433,940,420,926,404,923,392,923,377,918,369,915,353,919,338,928,331,930,327,937,324,937]],[[2414,-205,2406,-205,2379,-191,2398,-187,2409,-193,2416,-199,2414,-205],[2489,-203,2472,-207,2469,-205,2471,-198,2480,-186,2499,-178,2501,-182,2502,-188,2489,-203],[2358,-162,2365,-167,2378,-166,2383,-174,2359,-178,2346,-181,2335,-181,2342,-169,2353,-169,2358,-162],[2458,-162,2455,-173,2425,-179,2398,-176,2398,-169,2414,-165,2427,-171,2440,-169,2458,-162],[2172,-136,2211,-138,2215,-129,2252,-139,2260,-152,2290,-156,2314,-167,2291,-175,2269,-167,2251,-168,2230,-166,2212,-162,2189,-155,2174,-153,2166,-155,2129,-147,2126,-138,2107,-137,2121,-118,2145,-119,2161,-127,2170,-128,2172,-136],[2694,-124,2684,-138,2682,-123,2686,-116,2690,-109,2695,-115,2694,-124],[2545,-69,2537,-76,2524,-72,2520,-64,2540,-63,2545,-69],[2609,-62,2617,-77,2600,-69,2583,-67,2572,-69,2558,-68,2563,-57,2587,-56,2609,-62],[2683,-23,2688,-55,2709,-67,2726,-46,2749,-34,2767,-34,2784,-41,2799,-48,2820,-52,2820,-117,2821,-182,2803,-166,2783,-162,2778,-168,2752,-168,2761,-152,2773,-146,2768,-125,2759,-108,2720,-91,2703,-89,2673,-71,2667,-80,2660,-82,2655,-75,2655,-66,2640,-56,2661,-49,2676,-50,2674,-44,2645,-44,2637,-32,2619,-29,2610,-19,2637,-14,2648,-7,2680,-16,2683,-23],[2505,28,2489,9,2474,5,2454,9,2421,8,2404,5,2401,-10,2419,-28,2430,-19,2467,-12,2465,-22,2456,-19,2448,-30,2430,-38,2449,-64,2445,-71,2463,-94,2463,-107,2453,-113,2445,-106,2454,-89,2435,-97,2430,-91,2432,-84,2418,-72,2419,-53,2406,-59,2408,-82,2409,-111,2396,-113,2387,-108,2393,-89,2390,-70,2382,-70,2375,-56,2384,-43,2386,-27,2397,3,2401,11,2418,26,2433,20,2459,18,2482,18,2501,33,2505,28],[2574,23,2573,5,2562,7,2559,-5,2568,-16,2562,-18,2554,-5,2548,20,2552,36,2559,43,2560,33,2572,31,2574,23],[2358,37,2380,18,2356,16,2350,2,2350,-16,2331,-30,2331,-50,2323,-80,2320,-73,2297,-82,2289,-70,2275,-69,2265,-62,2241,-70,2234,-60,2221,-61,2204,-59,2201,-32,2191,-26,2182,-9,2179,8,2181,27,2193,40,2197,27,2210,15,2223,20,2236,18,2248,28,2257,30,2276,24,2292,29,2303,56,2310,63,2317,86,2340,86,2358,83,2346,65,2361,46,2358,37],[2116,-117,2094,-117,2077,-101,2052,-84,2043,-72,2028,-56,2018,-41,2003,-13,1985,4,1979,21,1972,36,1954,49,1944,66,1928,77,1908,99,1906,110,1919,109,1950,105,1967,85,1983,72,1994,63,2013,42,2033,42,2050,28,2062,11,2077,2,2069,-14,2080,-21,2087,-22,2091,-36,2098,-47,2112,-49,2122,-61,2117,-86,2116,-117]],[[1557,710,1578,686,1576,670,1584,660,1584,650,1569,652,1575,630,1594,618,1622,604,1610,595,1602,576,1666,547,1694,545,1705,535,1720,533,1745,528,1761,528,1763,536,1761,549,1762,558,1775,562,1776,546,1777,542,1795,534,1807,538,1824,536,1841,537,1842,549,1834,555,1850,558,1868,573,1891,586,1908,581,1922,589,1932,577,1925,568,1947,565,1948,558,1941,554,1943,542,1928,545,1902,531,1903,520,1892,503,1891,494,1882,477,1867,482,1866,461,1861,454,1863,446,1853,441,1843,473,1837,472,1834,460,1823,470,1829,481,1838,483,1848,500,1836,503,1817,503,1798,505,1797,519,1787,520,1771,529,1764,515,1779,505,1766,497,1762,490,1774,485,1771,473,1778,458,1781,441,1778,434,1764,434,1740,430,1741,415,1730,403,1701,390,1679,366,1664,353,1644,340,1644,331,1634,326,1616,319,1606,318,1601,303,1605,277,1606,260,1597,241,1597,207,1587,206,1578,191,1584,184,1566,179,1559,165,1551,159,1532,178,1523,206,1515,226,1508,236,1497,255,1492,280,1489,292,1471,320,1462,359,1456,384,1456,408,1453,427,1424,415,1409,418,1383,442,1393,449,1387,457,1364,474,1377,487,1421,487,1417,504,1406,514,1403,530,1390,539,1412,560,1436,558,1456,579,1469,600,1488,620,1488,634,1505,645,1489,655,1482,669,1475,686,1485,695,1515,690,1537,693,1557,710]],[[-124,1077,-121,1063,-136,1045,-171,1033,-200,1036,-183,1057,-194,1078,-167,1093,-151,1103,-147,1092,-151,1081,-139,1081,-124,1077]],[[1078,744,1096,748,1110,759,1124,759,1132,762,1147,761,1169,750,1185,748,1208,731,1222,730,1224,713,1216,688,1211,674,1219,671,1211,660,1217,644,1219,631,1234,628,1236,615,1217,597,1227,586,1235,574,1255,565,1255,548,1265,544,1266,535,1237,525,1230,502,1148,515,1139,539,1130,543,1114,539,1094,530,1070,536,1050,552,1030,557,1017,576,1002,603,992,600,979,606,971,599,960,609,960,620,954,620,957,634,947,649,922,660,908,679,913,695,923,702,922,714,908,720,895,743,885,759,888,766,882,789,896,794,899,787,909,777,923,775,930,775,954,790,961,792,967,786,960,776,973,765,978,766,984,752,1003,747,1017,737,1045,734,1077,739,1078,744]],[[908,720,922,714,923,702,913,695,908,679,922,660,947,649,957,634,954,620,960,620,960,609,971,599,959,600,946,601,931,582,894,584,838,624,808,638,784,643,776,668,820,688,828,713,826,727,837,732,847,745,856,748,879,745,886,740,895,743,908,720]],[[-290,1329,-295,1316,-272,1303,-298,1287,-356,1274,-373,1270,-399,1273,-455,1279,-436,1288,-479,1298,-444,1302,-445,1308,-487,1312,-473,1325,-443,1328,-412,1315,-381,1326,-356,1320,-323,1331,-290,1329]],[[714,654,711,648,704,651,699,637,705,635,699,632,699,627,708,630,708,622,698,590,685,624,691,631,690,632,695,641,699,657,702,662,703,662,709,662,711,665,716,666,717,657,714,654]],[[310,765,303,749,306,743,302,732,287,740,277,742,249,752,251,763,275,761,295,763,310,765],[184,824,196,810,193,784,184,785,176,778,169,783,168,808,163,819,174,818,184,824],[248,935,276,930,274,920,279,912,263,915,247,908,248,898,245,892,252,882,271,872,281,855,303,839,319,839,323,835,318,831,336,824,350,818,368,807,370,803,366,796,355,806,337,809,329,796,343,788,341,778,333,777,322,760,314,758,314,764,318,775,322,779,314,791,308,801,300,803,294,812,281,816,273,824,258,825,242,834,224,847,210,859,204,878,194,881,178,887,169,885,157,875,149,874,151,883,140,885,135,901,142,907,136,914,137,920,145,916,155,916,166,923,170,920,179,921,184,929,198,926,207,930,209,938,221,935,223,939,243,942,248,935]],[[-1551,370,-1538,368,-1527,363,-1524,358,-1538,357,-1544,354,-1555,357,-1567,365,-1564,369,-1556,370,-1551,370]],[[711,648,714,654,737,646,776,668,784,643,780,640,740,630,760,610,753,607,750,600,735,597,730,590,721,584,699,587,698,590,708,622,708,630,711,636,711,648]],[[2693,683,2695,676,2684,664,2676,670,2666,666,2660,654,2647,660,2647,669,2658,681,2670,679,2678,687,2693,683],[2820,743,2812,727,2815,717,2805,703,2780,693,2744,692,2716,669,2702,677,2702,692,2667,688,2643,678,2620,678,2640,663,2627,629,2614,621,2604,628,2609,646,2596,652,2588,666,2607,672,2618,685,2638,695,2652,709,2692,715,2714,711,2734,746,2748,737,2777,757,2789,764,2801,789,2798,811,2806,824,2827,828,2838,800,2838,784,2819,763,2820,743],[2878,883,2892,879,2906,888,2911,865,2881,860,2864,840,2832,854,2821,832,2799,831,2796,851,2806,867,2828,868,2833,895,2839,911,2863,890,2878,883]],[[1419,845,1408,842,1381,828,1373,813,1365,813,1360,823,1334,823,1330,840,1320,840,1322,860,1298,875,1264,873,1240,870,1221,888,1170,912,1119,900,1119,826,1109,825,1095,841,1082,846,1059,842,1050,836,1049,841,1054,849,1050,856,1027,863,1018,881,1007,886,1006,892,1026,890,1026,905,1043,908,1061,905,1064,925,1061,937,1041,936,1024,941,1001,932,982,928,972,931,974,942,961,955,946,954,929,968,941,983,935,987,951,1009,972,997,974,1012,1015,1034,1047,1034,1091,1021,1114,1012,1136,1021,1167,1021,1193,1011,1199,1017,1227,1016,1232,1025,1199,1039,1219,1049,1215,1054,1234,1060,1220,1073,1229,1080,1304,1087,1313,1092,1363,1099,1381,1108,1417,1103,1424,1083,1444,1088,1470,1081,1469,1070,1488,1071,1538,1090,1531,1084,1556,1068,1601,1017,1611,1028,1639,1016,1668,1021,1679,1018,1688,1006,1702,1002,1711,994,1737,997,1747,984,1732,971,1715,969,1714,949,1703,940,1664,947,1649,911,1639,906,1599,898,1617,864,1604,858,1605,847,1593,850,1583,857,1553,859,1520,860,1513,858,1484,866,1473,862,1470,850,1437,857,1424,854,1419,845]],[[820,-17,832,-34,818,-42,813,-50,805,-51,802,-66,796,-74,792,-87,784,-94,755,-74,754,-62,681,-21,678,-19,678,2,684,10,693,24,701,38,692,61,690,71,680,85,692,97,706,110,716,107,716,96,723,89,737,89,762,72,769,72,773,72,778,70,791,68,797,77,815,85,823,78,837,78,820,56,820,-17]],[[1419,845,1424,854,1437,857,1470,850,1473,862,1484,866,1513,858,1520,860,1553,859,1583,857,1593,850,1605,847,1602,842,1571,832,1564,824,1538,821,1531,809,1509,811,1496,807,1476,798,1479,793,1474,789,1436,786,1411,792,1389,791,1391,802,1413,799,1420,805,1435,803,1461,817,1437,828,1423,823,1408,830,1425,843,1419,845]],[[2070,213,2062,223,2052,244,2047,268,2060,285,2086,288,2104,285,2121,278,2130,291,2148,284,2152,271,2150,247,2116,231,2125,219,2104,218,2087,210,2070,213]],[[2567,772,2584,749,2589,736,2589,713,2582,702,2564,698,2548,690,2530,688,2527,699,2531,714,2522,735,2537,738,2523,755,2525,757,2534,756,2541,765,2556,766,2564,767,2567,772]],[[415,841,414,837,412,837,410,844,406,846,401,852,405,856,410,858,413,864,416,865,433,854,436,854,433,849,431,846,432,845,427,844,415,841]],[[959,600,964,591,962,586,968,571,954,571,949,580,931,582,946,601,959,600]],[[2104,285,2111,294,2112,311,2096,329,2094,349,2079,365,2064,366,2060,359,2048,359,2042,362,2021,350,2021,368,2026,389,2012,390,2011,402,2002,408,2007,416,2024,429,2025,424,2036,423,2033,446,2043,449,2055,434,2064,415,2089,415,2096,398,2084,392,2078,385,2102,373,2119,350,2131,332,2146,318,2151,304,2148,284,2130,291,2121,278,2104,285]],[[716,666,711,665,709,662,703,662,710,678,720,692,720,693,729,692,732,684,721,676,716,666]],[[-154,87,-159,87,-180,97,-198,112,-215,123,-229,136,-224,142,-223,148,-214,159,-205,168,-200,169,-195,171,-187,159,-188,151,-184,146,-179,146,-174,154,-169,154,-170,148,-168,138,-172,129,-166,124,-160,123,-151,114,-151,106,-153,104,-154,87]],[[297,457,283,450,272,461,240,469,231,482,215,491,206,488,199,499,198,507,186,522,194,530,193,543,195,554,194,563,197,579,196,588,190,606,199,611,201,619,199,628,213,635,219,642,229,647,230,663,253,656,262,658,278,654,305,645,314,628,332,624,360,615,382,605,391,611,401,620,396,635,403,645,417,654,431,657,458,653,465,644,498,638,503,631,496,622,499,613,494,601,500,585,500,400,477,400,477,392,397,430,317,468,297,457]],[[1636,150,1633,130,1624,124,1607,119,1597,135,1594,164,1603,196,1617,185,1626,171,1636,150]],[[580,-579,587,-585,580,-595,577,-601,566,-605,562,-611,555,-613,540,-598,551,-585,561,-577,571,-573,580,-579]],[[455,1087,453,1092,455,1097,446,1100,425,1104,421,1121,444,1127,478,1125,497,1127,500,1123,511,1122,530,1112,532,1103,515,1097,511,1086,489,1078,470,1078,465,1084,455,1087]],[[121,1003,125,998,124,989,118,989,113,991,116,1002,121,1003]],[[421,1121,422,1136,432,1148,450,1155,466,1140,482,1141,486,1156,503,1159,512,1157,529,1150,546,1149,555,1145,557,1135,564,1123,542,1116,530,1112,511,1122,500,1123,497,1127,478,1125,444,1127,421,1121]],[[-104,715,-92,707,-73,708,-52,704,-43,703,-36,691,-35,678,-28,657,-22,653,-26,645,-52,642,-61,634,-73,633,-74,618,-97,610,-105,600,-121,595,-141,592,-173,577,-173,553,-176,553,-176,542,-188,542,-195,537,-204,537,-211,540,-228,538,-234,522,-241,521,-250,495,-278,474,-284,446,-293,437,-295,430,-340,428,-339,438,-332,443,-325,454,-327,460,-320,474,-309,487,-302,490,-296,502,-296,513,-289,525,-275,532,-263,553,-262,553,-252,561,-234,563,-218,577,-208,582,-191,599,-196,624,-189,641,-186,651,-173,665,-153,674,-138,682,-125,703,-119,715,-104,715]],[[532,964,537,967,550,969,565,963,573,962,582,957,581,950,588,947,591,939,598,933,597,931,600,928,595,927,583,928,581,930,577,929,579,925,573,919,570,912,565,910,561,919,563,927,563,936,538,962,532,964]],[[991,-249,996,-258,1001,-271,1004,-295,1010,-305,1008,-314,1004,-320,997,-308,993,-314,997,-329,995,-338,990,-342,989,-359,959,-448,951,-476,942,-499,926,-504,908,-512,897,-507,881,-500,875,-489,874,-471,867,-456,865,-441,869,-427,878,-423,878,-417,887,-401,889,-389,885,-379,881,-367,879,-348,886,-337,889,-324,899,-324,910,-319,917,-316,926,-316,938,-304,954,-292,960,-282,957,-273,966,-276,977,-262,977,-250,984,-241,991,-249]],[[-1943,517,-1951,500,-1954,485,-1956,459,-1957,449,-1954,438,-1948,428,-1944,413,-1931,398,-1926,386,-1918,377,-1897,371,-1889,363,-1871,368,-1828,378,-1815,386,-1811,397,-1809,414,-1806,420,-1792,425,-1771,430,-1753,429,-1741,431,-1736,427,-1737,417,-1748,405,-1752,393,-1749,389,-1752,381,-1757,365,-1762,370,-1766,370,-1770,370,-1777,358,-1781,360,-1783,359,-1783,356,-1801,356,-1820,356,-1820,345,-1829,345,-1809,328,-1809,321,-1835,321,-1845,305,-1842,301,-1844,297,-1845,291,-1867,312,-1878,319,-1894,324,-1905,323,-1921,315,-1931,313,-1945,318,-1960,322,-1979,331,-1994,334,-2017,343,-2033,353,-2038,358,-2050,360,-2070,366,-2078,375,-2100,386,-2110,399,-2115,409,-2108,411,-2110,416,-2105,422,-2105,428,-2112,437,-2114,445,-2121,455,-2138,475,-2158,491,-2168,503,-2185,512,-2189,516,-2186,529,-2196,534,-2208,543,-2213,557,-2224,559,-2235,569,-2245,579,-2245,585,-2256,600,-2263,616,-2263,623,-2277,631,-2284,630,-2296,636,-2299,628,-2295,618,-2293,603,-2265,575,-2263,568,-2259,569,-2255,556,-2249,551,-2245,543,-2232,533,-2226,515,-2220,506,-2214,497,-2213,486,-2203,485,-2195,476,-2188,467,-2189,464,-2197,456,-2201,456,-2206,469,-2219,480,-2233,490,-2244,495,-2243,509,-2246,520,-2256,526,-2269,535,-2272,533,-2277,538,-2289,543,-2301,554,-2300,556,-2291,555,-2284,562,-2283,571,-2299,586,-2310,591,-2334,633,-2343,651,-2320,652,-2294,654,-2296,651,-2266,641,-2220,627,-2181,627,-2165,627,-2165,635,-2130,635,-2123,628,-2113,622,-2101,613,-2094,602,-2089,591,-2079,585,-2062,579,-2050,595,-2033,596,-2019,588,-2009,574,-2002,562,-1990,551,-1986,537,-1980,527,-1965,521,-1951,517,-1943,517]],[[412,837,414,837,415,841,427,844,448,846,458,840,459,827,455,826,452,823,441,823,433,819,420,817,412,822,409,830,412,837]],[[-243,292,-237,296,-233,308,-227,308,-213,303,-202,307,-194,305,-191,310,-111,310,-106,324,-110,327,-119,413,-129,499,-98,499,-31,456,36,412,41,403,54,397,63,394,63,381,85,383,85,337,74,324,73,311,55,308,28,306,20,299,7,299,-5,298,-10,302,-21,299,-40,291,-44,285,-59,276,-62,271,-70,267,-80,269,-86,265,-89,251,-104,234,-104,228,-109,219,-108,207,-116,204,-121,202,-124,210,-130,208,-133,209,-137,203,-152,203,-158,206,-161,204,-167,210,-166,216,-168,218,-172,216,-172,223,-168,228,-183,246,-187,247,-203,237,-212,238,-217,244,-221,244,-226,242,-229,242,-231,263,-239,268,-242,280,-243,292]],[[291,717,291,716,289,716,287,717,287,720,291,717],[286,721,284,721,286,721]],[[1991,404,1979,395,1965,394,1956,373,1948,369,1957,351,1970,337,1978,324,1971,306,1964,302,1969,292,1982,277,1984,265,1984,256,1992,238,1981,219,1971,199,1969,214,1975,229,1969,241,1970,262,1962,273,1956,297,1952,322,1943,339,1930,329,1907,314,1896,316,1884,321,1891,346,1886,364,1871,387,1873,395,1862,397,1847,413,1846,430,1853,426,1853,441,1863,446,1861,454,1866,461,1867,482,1882,477,1891,494,1892,503,1903,520,1902,531,1928,545,1943,542,1941,554,1948,558,1947,565,1958,567,1965,555,1974,550,1974,535,1973,518,1954,502,1952,478,1973,481,1978,463,1991,459,1985,442,2000,435,2008,431,2023,437,2024,429,2007,416,2002,408,1991,404]],[[396,850,395,854,386,844,387,838,383,839,378,846,369,850,371,853,374,864,381,869,384,870,390,867,393,864,399,862,407,858,405,856,401,852,396,850]],[[1755,986,1776,989,1814,1007,1845,1016,1862,1010,1883,1010,1896,1000,1916,1000,1945,995,1965,1008,1957,1020,1977,1041,2000,1033,2018,1030,2041,1025,2045,1010,2074,1002,2092,1006,2118,1008,2138,1005,2157,996,2170,986,2188,986,2213,983,2232,988,2258,991,2287,1005,2299,1003,2310,996,2334,998,2324,983,2310,963,2315,955,2326,957,2346,954,2361,961,2377,955,2395,941,2393,934,2377,936,2348,933,2334,928,2320,915,2289,907,2269,896,2249,900,2237,902,2227,889,2233,881,2237,875,2223,868,2208,857,2185,850,2155,850,2123,843,2099,832,2090,838,2066,838,2037,850,2017,853,1990,850,1949,855,1927,855,1915,866,1906,885,1894,887,1870,900,1843,902,1819,906,1812,914,1819,938,1806,954,1777,961,1760,972,1755,986]],[[691,-230,706,-229,730,-234,736,-232,749,-231,757,-225,769,-226,790,-218,806,-206,810,-215,809,-235,811,-253,812,-284,816,-294,810,-308,802,-322,789,-334,771,-342,748,-352,726,-373,718,-377,704,-391,696,-396,694,-410,704,-425,707,-437,708,-443,711,-442,711,-461,707,-471,712,-474,709,-482,701,-490,684,-496,660,-507,651,-515,653,-523,658,-524,657,-535,641,-535,635,-510,639,-487,633,-473,624,-445,645,-422,650,-408,653,-406,655,-394,652,-388,653,-373,657,-360,657,-334,647,-328,637,-326,633,-321,623,-317,607,-318,605,-310,604,-296,664,-279,676,-289,681,-287,689,-292,690,-300,686,-310,688,-324,701,-336,707,-322,715,-318,714,-292,705,-278,698,-271,691,-272,686,-246,691,-230]],[[-243,292,-257,306,-269,321,-282,326,-292,332,-303,332,-312,327,-322,329,-329,323,-331,333,-325,343,-323,362,-325,382,-328,392,-326,402,-331,411,-341,420,-337,427,-259,427,-262,455,-257,466,-239,467,-239,519,-174,518,-174,548,-98,499,-129,499,-119,413,-110,327,-106,324,-111,310,-191,310,-194,305,-202,307,-213,303,-227,308,-233,308,-237,296,-243,292]],[[691,-230,686,-246,691,-272,698,-271,705,-278,714,-292,715,-318,707,-322,701,-336,688,-324,686,-310,690,-300,689,-292,681,-287,676,-289,664,-279,654,-274,660,-256,666,-249,662,-232,666,-216,670,-211,665,-194,655,-185,675,-188,679,-194,686,-203,691,-230]],[[2022,124,2023,114,2036,116,2043,124,2047,123,2059,110,2068,97,2069,84,2067,75,2069,68,2070,56,2077,50,2085,33,2085,26,2070,25,2051,39,2028,55,2025,65,2014,79,2011,95,2004,106,2006,121,2002,129,2005,133,2022,124],[2372,90,2358,83,2340,86,2317,86,2310,63,2303,56,2292,29,2276,24,2257,30,2248,28,2236,18,2223,20,2210,15,2197,27,2193,40,2208,33,2223,37,2227,54,2236,58,2260,62,2274,78,2284,91,2293,80,2297,87,2307,86,2308,99,2309,109,2324,123,2335,138,2343,139,2353,128,2354,120,2367,114,2384,108,2382,100,2369,99,2372,90]],[[327,-572,312,-556,304,-542,288,-477,288,-453,285,-442,277,-434,267,-417,257,-393,252,-381,236,-361,235,-346,244,-342,256,-339,269,-339,281,-348,284,-347,365,-346,379,-356,428,-359,464,-350,481,-346,494,-347,502,-352,502,-353,490,-358,484,-358,472,-366,464,-357,433,-364,418,-365,418,-436,398,-437,398,-495,398,-569,380,-579,369,-581,357,-577,348,-576,344,-567,336,-562,327,-572]],[[3316,-422,3332,-434,3342,-443,3335,-448,3324,-443,3309,-434,3297,-423,3283,-409,3281,-402,3289,-402,3316,-422]],[[43,239,44,253,20,257,20,267,9,280,6,289,7,299,20,299,28,306,55,308,73,311,74,324,85,337,85,383,114,392,171,431,240,469,272,461,283,450,297,457,302,426,309,421,310,415,318,408,314,399,306,359,305,333,279,314,271,287,279,280,279,267,292,267,290,257,284,256,284,250,280,249,266,271,262,272,246,261,231,267,220,268,214,265,202,266,190,257,180,257,156,267,147,262,136,262,129,270,109,277,87,275,82,271,79,259,74,251,72,233,57,245,50,245,43,239]],[[170,95,149,88,142,89,134,85,118,85,107,98,101,112,87,125,71,125,54,125,55,157,54,170,58,183,64,189,74,201,72,207,76,215,71,227,72,233,74,251,79,259,82,271,87,275,109,277,129,270,136,262,147,262,156,267,180,257,190,257,202,266,214,265,220,268,231,267,246,261,262,272,266,271,280,249,284,250,292,242,289,238,288,231,271,216,266,203,263,193,259,188,255,174,244,166,235,140,221,133,210,141,202,141,190,129,185,129,175,110,170,95]],[[-1714,222,-1721,228,-1731,236,-1735,243,-1743,249,-1753,258,-1751,261,-1748,258,-1746,260,-1740,261,-1738,265,-1735,265,-1735,275,-1730,276,-1726,275,-1722,281,-1716,277,-1703,287,-1703,291,-1701,291,-1698,296,-1696,296,-1693,293,-1689,292,-1673,298,-1670,300,-1663,300,-1665,298,-1666,294,-1664,286,-1668,279,-1670,271,-1669,248,-1673,246,-1674,238,-1673,233,-1677,227,-1676,222,-1673,219,-1678,215,-1684,216,-1687,220,-1693,222,-1698,219,-1711,224,-1714,222]],[[121,1070,138,1070,142,1063,137,1045,132,1037,120,1037,123,1016,112,1021,99,1030,81,1025,66,1027,77,1032,94,1062,121,1070]],[[563,1424,626,1409,600,1404,622,1391,588,1383,572,1381,580,1395,555,1403,524,1397,514,1382,495,1373,473,1378,447,1377,425,1387,413,1382,401,1381,398,1368,360,1371,355,1360,335,1360,322,1346,302,1324,271,1296,278,1289,271,1281,252,1281,239,1263,240,1236,253,1226,246,1202,229,1189,221,1177,207,1189,168,1166,141,1162,113,1172,106,1193,100,1239,118,1252,171,1269,211,1290,247,1318,295,1356,329,1371,384,1396,428,1405,460,1404,491,1421,527,1420,563,1424],[494,1557,450,1549,415,1554,428,1559,416,1565,458,1569,466,1562,494,1557],[365,1594,431,1579,381,1571,369,1557,352,1553,342,1536,318,1535,275,1548,293,1555,263,1560,224,1577,209,1593,263,1600,274,1593,303,1593,310,1600,340,1601,365,1594],[509,1608,548,1601,518,1590,460,1588,402,1591,398,1597,369,1597,347,1606,409,1612,438,1607,458,1613,509,1608]],[[1762,558,1761,549,1763,536,1761,528,1745,528,1720,533,1705,535,1694,545,1666,547,1602,576,1610,595,1622,604,1631,608,1647,602,1667,589,1678,586,1685,577,1700,573,1716,564,1739,559,1762,558]],[[3460,-818,3465,-827,3479,-819,3485,-827,3485,-835,3478,-845,3464,-859,3454,-867,3462,-877,3446,-877,3429,-885,3424,-898,3412,-918,3397,-927,3387,-933,3368,-932,3355,-926,3334,-924,3330,-917,3341,-902,3366,-882,3379,-879,3393,-871,3410,-861,3423,-850,3431,-835,3439,-830,3442,-819,3456,-810,3460,-818],[3492,-723,3507,-744,3507,-731,3516,-736,3519,-751,3535,-758,3549,-759,3560,-752,3570,-754,3565,-772,3559,-783,3544,-783,3539,-789,3541,-798,3520,-826,3505,-834,3501,-829,3493,-826,3505,-809,3498,-798,3476,-790,3477,-783,3491,-776,3495,-761,3494,-748,3486,-734,3486,-731,3477,-722,3461,-705,3453,-691,3460,-689,3471,-700,3487,-705,3492,-723]],[[1177,422,1170,409,1161,410,1157,405,1153,395,1156,381,1154,379,1145,379,1132,371,1130,362,1126,358,1113,358,1105,353,1105,345,1096,339,1085,341,1071,334,1062,333,1056,347,1040,380,1100,400,1113,440,1104,454,1105,462,1111,470,1111,479,1120,483,1116,485,1118,498,1128,498,1137,485,1148,478,1163,475,1175,471,1184,460,1189,453,1196,451,1196,446,1189,434,1186,429,1177,422],[1128,518,1125,514,1121,521,1127,528,1130,526,1128,518]],[[1503,743,1518,733,1524,718,1557,710,1537,693,1515,690,1485,695,1475,686,1482,669,1489,655,1505,645,1488,634,1488,620,1469,600,1456,579,1436,558,1412,560,1390,539,1403,530,1406,514,1417,504,1421,487,1377,487,1364,474,1349,479,1343,493,1327,509,1230,502,1237,525,1266,535,1265,544,1255,548,1255,565,1235,574,1227,586,1217,597,1251,586,1271,589,1283,587,1287,591,1301,589,1327,598,1328,615,1339,626,1354,626,1356,632,1371,634,1379,632,1386,638,1385,650,1394,662,1406,667,1399,680,1418,680,1423,687,1422,695,1432,703,1430,713,1425,721,1437,730,1458,734,1481,737,1492,740,1503,743]],[[-1558,144,-1564,150,-1569,161,-1564,166,-1569,168,-1572,174,-1582,180,-1591,179,-1595,172,-1603,167,-1608,166,-1610,162,-1600,151,-1606,148,-1608,145,-1618,144,-1621,156,-1624,153,-1630,154,-1634,162,-1643,164,-1648,166,-1656,166,-1657,161,-1659,165,-1658,168,-1657,173,-1657,176,-1654,179,-1659,181,-1659,190,-1651,191,-1644,184,-1644,180,-1636,179,-1634,181,-1629,176,-1619,177,-1610,182,-1598,186,-1591,192,-1580,191,-1581,189,-1570,188,-1561,185,-1555,179,-1547,173,-1549,170,-1545,159,-1549,153,-1555,154,-1558,144]],[[-1392,-352,-1397,-362,-1407,-367,-1428,-355,-1429,-347,-1469,-327,-1505,-305,-1520,-293,-1528,-276,-1525,-271,-1542,-244,-1562,-208,-1581,-168,-1589,-159,-1595,-144,-1611,-131,-1625,-123,-1619,-114,-1628,-95,-1622,-81,-1606,-68,-1604,-76,-1609,-81,-1609,-89,-1601,-87,-1592,-89,-1584,-99,-1573,-91,-1569,-77,-1557,-60,-1533,-52,-1511,-31,-1505,-18,-1507,-3,-1502,-1,-1489,-11,-1482,-20,-1473,-25,-1461,-46,-1447,-49,-1435,-43,-1428,-47,-1416,-45,-1401,-55,-1414,-75,-1408,-75,-1398,-86,-1416,-85,-1419,-88,-1435,-92,-1458,-105,-1459,-115,-1464,-122,-1462,-133,-1474,-138,-1474,-147,-1480,-150,-1471,-168,-1460,-181,-1465,-189,-1451,-190,-1444,-201,-1426,-202,-1410,-190,-1411,-220,-1402,-222,-1391,-219,-1373,-251,-1378,-258,-1379,-272,-1379,-289,-1387,-299,-1383,-306,-1388,-313,-1379,-330,-1392,-352]],[[2528,168,2530,155,2531,144,2524,125,2517,146,2507,136,2514,121,2508,112,2484,123,2479,138,2485,147,2472,157,2466,148,2457,149,2442,138,2438,144,2446,161,2459,166,2470,174,2477,165,2492,170,2495,179,2509,180,2508,195,2524,186,2526,176,2528,168],[2480,206,2472,199,2466,186,2460,180,2448,194,2452,200,2457,205,2459,218,2470,219,2467,205,2482,225,2480,206],[2370,186,2343,167,2353,181,2368,194,2380,208,2390,227,2394,211,2381,200,2370,186],[2438,238,2450,232,2462,232,2462,223,2453,215,2440,209,2439,218,2441,228,2438,238],[2510,243,2516,221,2500,226,2501,220,2506,207,2496,203,2495,217,2489,218,2486,230,2498,228,2498,236,2485,251,2505,251,2510,243],[2431,261,2425,244,2417,254,2406,269,2424,269,2431,261],[2426,370,2439,364,2445,370,2447,364,2443,356,2450,342,2445,325,2433,319,2430,302,2435,287,2445,284,2454,287,2479,276,2477,265,2484,260,2482,251,2466,261,2459,271,2453,264,2441,276,2423,273,2413,277,2414,285,2420,291,2414,295,2411,288,2401,299,2398,308,2398,327,2406,321,2408,352,2414,370,2426,370]],[[3118,-136,3112,-138,3103,-131,3095,-118,3090,-103,3093,-101,3095,-107,3101,-111,3111,-124,3120,-131,3118,-136],[3040,-110,3029,-111,3026,-117,3015,-122,3005,-126,2994,-126,2978,-121,2966,-115,2968,-109,2986,-112,2997,-110,3000,-101,3003,-100,3005,-111,3016,-109,3022,-102,3033,-95,3031,-83,3043,-83,3047,-86,3046,-97,3040,-110],[2944,-148,2962,-161,2975,-182,2986,-181,2985,-190,3001,-194,2995,-197,3016,-206,3014,-212,3001,-213,2996,-208,2978,-206,2958,-203,2943,-190,2931,-179,2921,-161,2895,-153,2878,-158,2866,-165,2868,-180,2853,-187,2841,-183,2821,-182,2820,-117,2820,-52,2855,-66,2892,-77,2905,-87,2917,-98,2920,-109,2953,-122,2958,-132,2939,-134,2944,-148],[3063,-90,3057,-95,3053,-84,3048,-76,3039,-69,3028,-61,3013,-55,3019,-50,3045,-65,3053,-73,3060,-80,3063,-90]],[[300,1022,292,1035,294,1042,289,1052,281,1060,287,1065,282,1075,296,1081,327,1090,352,1097,372,1094,374,1089,393,1089,418,1086,455,1087,465,1084,470,1078,471,1069,476,1062,476,1054,464,1050,470,1040,471,1032,481,1014,478,1008,469,1006,450,990,456,981,451,982,432,989,418,987,408,989,397,984,386,991,378,989,377,990,368,1000,353,1001,351,1007,337,1009,334,1004,324,1008,325,1014,310,1016,300,1022]],[[-1326,370,-1315,369,-1312,365,-1317,360,-1332,360,-1344,359,-1345,367,-1342,370,-1326,370]],[[2613,848,2616,844,2608,846,2599,839,2593,832,2594,818,2584,813,2580,810,2573,804,2559,801,2551,795,2550,786,2548,784,2556,781,2567,772,2564,767,2556,766,2541,765,2534,756,2525,757,2523,755,2514,759,2511,755,2506,753,2505,757,2500,759,2494,762,2500,771,2504,773,2503,777,2508,788,2506,791,2495,793,2485,799,2502,811,2524,822,2537,836,2547,830,2564,829,2561,840,2592,848,2600,860,2613,848]],[[-181,838,-173,843,-165,846,-160,836,-148,836,-145,838,-133,838,-128,828,-137,822,-137,807,-141,804,-141,794,-150,793,-142,781,-147,767,-141,762,-143,756,-151,749,-149,742,-157,737,-168,740,-178,737,-175,753,-177,765,-186,767,-191,775,-189,788,-181,795,-180,803,-175,815,-176,824,-180,831,-181,838]],[[-1254,-445,-1246,-421,-1245,-410,-1236,-393,-1201,-387,-1182,-387,-1164,-397,-1163,-404,-1157,-415,-1159,-442,-1138,-446,-1129,-442,-1116,-447,-1112,-453,-1110,-471,-1108,-479,-1101,-480,-1093,-477,-1086,-480,-1086,-491,-1096,-532,-1114,-548,-1130,-551,-1152,-548,-1172,-542,-1153,-512,-1156,-503,-1176,-495,-1201,-481,-1217,-478,-1254,-445]],[[1016,495,1015,510,1020,520,1026,522,1032,516,1032,504,1028,493,1022,491,1016,495]],[[454,958,463,962,475,960,488,960,497,955,504,958,519,960,524,964,532,964,538,962,563,936,563,927,561,919,565,910,574,906,583,909,592,906,593,901,583,896,577,898,571,874,559,876,545,884,521,879,511,874,482,875,467,878,459,876,453,885,449,888,454,892,449,894,443,890,431,895,430,904,417,908,415,915,404,923,420,926,433,940,442,953,454,958]],[[2873,1015,2893,980,2863,986,2851,957,2871,937,2870,923,2855,935,2842,919,2838,936,2840,956,2838,977,2843,992,2844,1019,2832,1039,2834,1066,2852,1075,2844,1085,2853,1087,2858,1074,2865,1055,2865,1035,2873,1015],[455,1087,418,1086,393,1089,398,1097,425,1104,446,1100,455,1097,453,1092,455,1087],[-3500,1332,-3487,1327,-3491,1341,-3437,1338,-3398,1320,-3418,1311,-3451,1309,-3451,1289,-3459,1285,-3478,1286,-3493,1293,-3520,1298,-3524,1307,-3544,1310,-3567,1308,-3578,1315,-3574,1322,-3598,1317,-3589,1308,-3600,1300,-3600,1379,-3551,1364,-3499,1344,-3500,1332],[3600,1417,3578,1416,3575,1422,3600,1430,3600,1417],[-3574,1418,-3600,1417,-3600,1430,-3597,1431,-3580,1431,-3552,1425,-3553,1423,-3574,1418],[2872,1464,2842,1464,2801,1466,2797,1467,2816,1475,2841,1477,2870,1470,2872,1464],[3015,1502,2992,1494,2960,1496,2922,1503,2927,1510,2964,1507,3015,1502],[2902,1511,2886,1496,2812,1497,2779,1492,2739,1505,2750,1519,2777,1523,2829,1522,2902,1511],[1151,1414,1139,1413,1074,1415,1068,1424,1032,1429,1029,1440,1050,1445,1049,1455,1089,1473,1070,1475,1118,1493,1113,1502,1157,1512,1223,1525,1290,1529,1324,1536,1363,1539,1377,1531,1364,1525,1293,1515,1232,1505,1170,1486,1140,1467,1108,1447,1112,1431,1151,1414],[2139,1539,2145,1530,2163,1534,2222,1534,2267,1524,2283,1517,2278,1507,2256,1501,2203,1490,2188,1484,2213,1481,2242,1476,2260,1480,2271,1467,2279,1472,2311,1475,2376,1472,2380,1462,2464,1459,2465,1475,2508,1471,2540,1471,2572,1461,2581,1448,2569,1440,2594,1424,2626,1416,2645,1437,2677,1428,2711,1433,2750,1427,2765,1433,2797,1430,2783,1448,2809,1457,2990,1444,3007,1432,3059,1417,3140,1421,3180,1417,3197,1409,3194,1394,3219,1389,3246,1393,3281,1393,3319,1389,3357,1392,3392,1374,3416,1380,3400,1393,3409,1402,3473,1396,3514,1398,3572,1388,3600,1379,3600,1300,3600,1299,3574,1291,3548,1292,3566,1282,3578,1265,3587,1260,3590,1251,3585,1246,3547,1250,3491,1235,3474,1233,3443,1219,3414,1207,3407,1198,3378,1211,3326,1196,3317,1203,3298,1195,3271,1197,3264,1184,3240,1165,3241,1157,3264,1152,3261,1123,3243,1122,3234,1106,3242,1097,3207,1087,3200,1064,3171,1059,3165,1039,3136,1020,3128,1034,3120,1063,3109,1108,3118,1135,3135,1147,3136,1157,3167,1161,3203,1186,3237,1207,3273,1223,3289,1251,3265,1249,3253,1233,3202,1211,3186,1235,3134,1229,3084,1195,3101,1183,3056,1178,3025,1176,3027,1190,2996,1193,2971,1183,2910,1187,2844,1181,2779,1142,2703,1095,2734,1092,2744,1080,2763,1075,2776,1085,2798,1084,2827,1062,2828,1045,2812,1025,2810,1001,2801,969,2771,940,2764,926,2697,868,2671,856,2658,856,2646,866,2619,851,2616,844,2613,848,2613,858,2623,859,2626,882,2621,899,2638,906,2662,903,2675,922,2682,944,2690,952,2701,970,2667,964,2650,956,2620,956,2612,975,2588,989,2553,995,2546,1015,2519,1056,2501,1063,2471,1069,2445,1069,2420,1065,2404,1055,2415,1050,2415,1039,2404,1033,2386,1012,2386,1003,2358,990,2334,998,2310,996,2299,1003,2287,1005,2258,991,2232,988,2213,983,2188,986,2170,986,2157,996,2138,1005,2118,1008,2092,1006,2074,1002,2045,1010,2041,1025,2018,1030,2000,1033,1977,1041,1957,1020,1965,1008,1945,995,1916,1000,1896,1000,1883,1010,1862,1010,1845,1016,1814,1007,1776,989,1755,986,1747,984,1737,997,1711,994,1702,1002,1688,1006,1679,1018,1668,1021,1639,1016,1611,1028,1601,1017,1556,1068,1531,1084,1538,1090,1488,1071,1469,1070,1470,1081,1444,1088,1424,1083,1417,1103,1381,1108,1363,1099,1313,1092,1304,1087,1229,1080,1220,1073,1234,1060,1215,1054,1219,1049,1199,1039,1232,1025,1227,1016,1199,1017,1193,1011,1167,1021,1136,1021,1114,1012,1091,1021,1047,1034,1015,1034,974,1012,972,997,951,1009,935,987,941,983,929,968,946,954,961,955,974,942,972,931,982,928,973,916,954,913,934,892,952,873,950,860,972,836,960,828,956,823,947,824,934,837,928,837,916,842,909,850,891,854,879,851,875,855,848,864,818,868,802,871,799,869,774,886,751,893,734,905,748,908,765,925,753,933,783,941,782,945,764,942,765,951,775,957,795,958,798,965,793,976,802,986,801,992,772,999,760,998,748,1008,733,1005,707,1012,708,1015,700,1024,684,1025,683,1031,688,1035,675,1047,654,1045,648,1046,643,1041,636,1042,631,1055,626,1061,630,1063,646,1063,654,1067,648,1072,635,1076,636,1079,628,1083,615,1096,619,1102,617,1111,598,1116,587,1113,585,1118,564,1123,557,1135,555,1145,546,1149,554,1156,548,1174,563,1186,560,1190,582,1201,561,1210,604,1236,623,1247,630,1257,601,1271,609,1284,591,1299,604,1316,581,1339,600,1354,569,1367,572,1381,588,1383,622,1391,643,1398,676,1386,730,1381,806,1359,821,1349,823,1336,800,1325,768,1320,678,1335,664,1333,696,1318,698,1309,699,1288,725,1282,740,1277,743,1287,731,1295,744,1303,792,1290,809,1295,795,1310,842,1330,860,1328,879,1321,891,1335,874,1347,884,1359,869,1371,925,1365,936,1354,911,1351,911,1340,927,1333,958,1338,963,1350,1005,1360,1074,1377,1089,1376,1070,1364,1095,1362,1109,1369,1146,1369,1176,1378,1199,1366,1222,1379,1201,1390,1211,1397,1270,1391,1298,1385,1370,1362,1384,1372,1363,1383,1363,1387,1339,1389,1345,1399,1334,1414,1334,1421,1371,1439,1384,1457,1399,1461,1452,1456,1456,1444,1437,1428,1449,1422,1456,1408,1451,1380,1473,1368,1465,1355,1426,1326,1448,1323,1456,1331,1478,1336,1484,1346,1501,1355,1489,1367,1499,1380,1477,1381,1472,1393,1488,1413,1462,1429,1498,1442,1493,1457,1503,1457,1514,1446,1506,1427,1527,1423,1518,1437,1552,1445,1593,1446,1630,1435,1612,1452,1610,1473,1645,1477,1693,1476,1736,1479,1720,1489,1743,1502,1766,1503,1805,1513,1858,1515,1865,1521,1917,1523,1934,1518,1978,1529,2015,1529,2021,1537,2040,1546,2087,1554,2121,1547,2094,1543,2139,1539],[2102,1566,1989,1558,2025,1585,2042,1587,2057,1586,2107,1574,2102,1566],[1023,1611,996,1608,978,1607,975,1604,952,1600,930,1605,941,1611,897,1612,936,1615,966,1616,970,1610,982,1615,1001,1618,1030,1614,1023,1611],[1999,1578,1955,1575,1899,1581,1866,1589,1851,1603,1824,1607,1876,1620,1919,1625,1958,1615,2004,1596,1999,1578]],[[608,-23,616,-34,615,-46,609,-48,599,-47,593,-58,580,-57,582,-46,585,-44,586,-32,592,-27,596,-29,608,-23]],[[-176,542,-176,553,-173,553,-174,518,-239,519,-239,467,-257,466,-262,455,-259,427,-337,427,-341,420,-340,428,-295,430,-293,437,-284,446,-278,474,-250,495,-241,521,-234,522,-228,538,-211,540,-204,537,-195,537,-188,542,-176,542]],[[856,327,853,335,847,342,845,349,835,357,824,373,819,390,805,403,796,407,783,426,780,440,781,452,770,474,760,482,750,486,743,497,744,502,739,512,733,517,725,531,713,548,703,561,693,561,699,587,721,584,730,590,735,597,750,600,753,607,760,610,740,630,780,640,784,643,808,638,838,624,894,584,931,582,949,580,954,571,968,571,976,554,986,549,989,542,1003,534,1004,526,1002,519,1005,512,1011,507,1013,500,1016,495,1022,491,1028,493,1040,460,1100,450,1104,454,1113,440,1100,400,1040,380,982,372,964,363,949,342,940,339,935,346,927,345,908,347,904,349,881,348,876,346,868,352,862,342,864,333,856,327]],[[679,189,676,190,677,200,674,207,664,214,662,229,664,244,655,245,653,240,641,239,646,234,648,222,637,211,627,196,617,194,600,206,592,202,590,196,580,192,579,188,559,188,557,192,542,193,535,189,530,191,519,203,516,208,501,205,496,196,491,178,484,175,478,172,476,173,469,179,468,185,471,194,471,202,460,214,457,223,458,228,450,234,450,245,446,253,439,252,441,259,446,267,444,276,450,282,446,287,451,299,460,314,478,312,477,392,477,400,500,400,500,440,737,440,744,420,739,417,742,396,750,372,757,367,768,360,758,349,743,345,737,339,735,326,726,296,729,288,725,271,717,252,705,242,697,226,695,218,685,213,679,192,679,189]],[[679,189,679,174,677,168,666,167,659,156,671,154,682,145,685,137,694,132,706,110,692,97,680,85,668,76,654,76,638,71,625,76,617,70,599,83,594,92,583,88,574,89,569,86,560,88,547,105,544,111,529,119,524,131,516,140,502,150,502,157,491,165,478,172,484,175,491,178,496,196,501,205,516,208,519,203,530,191,535,189,542,193,557,192,559,188,579,188,580,192,590,196,592,202,600,206,617,194,627,196,637,211,648,222,646,234,641,239,653,240,655,245,664,244,662,229,664,214,674,207,677,200,676,190,679,189]],[[-334,272,-343,287,-353,295,-344,298,-334,312,-329,323,-322,329,-312,327,-303,332,-292,332,-282,326,-269,321,-257,306,-243,292,-242,280,-239,268,-231,263,-229,255,-230,249,-233,248,-244,249,-246,247,-250,247,-264,252,-274,252,-311,253,-334,248,-337,263,-319,263,-303,270,-294,266,-286,266,-277,270,-281,276,-288,273,-294,273,-302,278,-308,277,-312,272,-334,272]],[[3242,-210,3248,-217,3234,-216,3226,-204,3238,-209,3242,-210],[3217,-197,3209,-198,3197,-196,3193,-193,3194,-185,3207,-188,3214,-192,3217,-197],[3234,-192,3231,-196,3216,-178,3212,-166,3218,-166,3226,-182,3234,-192],[3198,-167,3198,-171,3183,-162,3172,-155,3164,-148,3167,-146,3176,-151,3193,-160,3198,-167],[3151,-147,3147,-148,3138,-144,3130,-135,3131,-132,3143,-140,3151,-147]],[[-229,136,-234,137,-249,145,-259,156,-262,163,-265,178,-254,187,-252,192,-249,197,-243,197,-238,201,-222,201,-217,194,-212,185,-213,180,-210,174,-210,167,-205,168,-214,159,-223,148,-224,142,-229,136]],[[-1756,268,-1758,263,-1770,263,-1777,265,-1785,269,-1796,270,-1802,275,-1801,278,-1794,283,-1791,285,-1792,287,-1787,288,-1781,287,-1777,283,-1771,280,-1770,277,-1761,279,-1757,278,-1754,276,-1756,268]],[[979,189,970,177,956,160,939,160,874,184,866,191,859,200,851,211,856,219,863,229,869,226,873,217,882,209,892,209,911,214,933,216,951,223,960,224,968,228,979,228,979,189]],[[995,232,1005,234,1015,240,1022,240,1021,213,1017,206,1011,184,1001,162,989,136,972,107,955,84,931,57,863,6,841,-18,836,-29,832,-34,820,-17,820,56,837,78,843,85,855,85,873,99,899,100,956,160,970,177,979,189,979,228,995,232]],[[417,908,430,904,431,895,443,890,449,894,454,892,449,888,453,885,448,880,450,873,460,864,452,858,449,852,451,849,448,846,438,846,432,845,431,846,433,849,436,854,433,854,416,865,413,864,410,858,405,856,407,858,399,862,393,864,390,867,384,870,389,871,392,881,382,888,387,897,380,897,388,905,381,910,377,918,392,923,404,923,415,915,417,908]],[[-1143,119,-1119,115,-1117,119,-1101,121,-1079,115,-1090,98,-1088,84,-1080,72,-1084,64,-1085,55,-1090,46,-1102,50,-1111,48,-1119,50,-1121,44,-1118,40,-1120,36,-1131,38,-1143,55,-1146,67,-1152,67,-1161,81,-1157,92,-1158,96,-1146,101,-1143,119]],[[377,990,378,989,386,991,397,984,408,989,418,987,432,989,451,982,446,977,442,968,437,966,416,972,409,971,405,967,376,962,374,958,357,955,350,957,340,962,338,969,339,972,342,976,351,976,358,978,358,980,362,981,363,985,368,986,371,990,377,990]],[[276,930,293,929,303,933,320,934,324,937,327,937,331,930,315,925,313,917,306,915,307,909,299,909,292,913,288,909,274,910,279,912,274,920,276,930]],[[444,1314,424,1301,427,1288,396,1272,357,1255,342,1227,357,1213,376,1202,357,1179,337,1174,329,1141,318,1122,293,1124,282,1108,259,1107,253,1126,236,1149,221,1177,229,1189,246,1202,253,1226,240,1236,239,1263,252,1281,271,1281,278,1289,271,1296,302,1324,322,1346,335,1360,355,1360,360,1371,398,1368,401,1381,413,1382,440,1372,471,1359,471,1328,478,1320,444,1314],[341,1148,344,1147,329,1124,327,1131,341,1148],[387,1159,376,1153,377,1149,380,1149,379,1147,374,1146,374,1144,369,1143,366,1139,362,1138,364,1142,361,1145,363,1148,362,1151,373,1159,387,1159],[417,1276,421,1277,419,1274,416,1272,414,1272,417,1276]],[[641,-535,637,-544,626,-546,614,-535,614,-528,619,-520,621,-515,627,-513,637,-517,640,-526,641,-535]],[[776,668,737,646,714,654,717,657,716,666,721,676,732,684,729,692,720,693,718,708,723,716,728,721,734,725,735,736,741,732,763,738,774,734,790,734,813,742,824,741,847,745,837,732,826,727,828,713,820,688,776,668]],[[290,257,292,267,279,267,279,280,271,287,279,314,305,333,306,359,314,399,318,408,310,415,309,421,302,426,297,457,317,468,397,430,477,392,478,312,460,314,451,299,446,287,450,282,444,276,446,267,441,259,439,252,446,253,450,245,450,234,458,228,457,223,445,219,434,211,420,190,401,180,382,181,376,180,378,173,368,166,359,158,334,150,329,155,326,155,322,150,306,148,309,154,302,168,300,176,291,179,279,191,283,200,293,198,298,200,309,200,298,218,299,231,298,244,290,257]],[[37,123,21,119,17,126,11,138,10,148,14,166,9,174,7,189,7,204,-1,214,0,220,18,220,15,209,22,204,29,197,29,187,33,183,32,137,37,123]],[[2052,244,2034,253,2017,253,2020,268,2002,268,2000,246,1990,217,1983,199,1984,185,1997,184,2006,166,2009,149,2020,137,2032,135,2043,124,2036,116,2023,114,2022,124,2005,133,2002,129,1994,137,1990,147,1980,158,1970,168,1967,156,1963,167,1965,179,1971,199,1981,219,1992,238,1984,256,1984,265,1982,277,1969,292,1964,302,1971,306,1978,324,1970,337,1957,351,1948,369,1956,373,1965,394,1979,395,1991,404,2002,408,2011,402,2012,390,2026,389,2021,368,2021,350,2042,362,2048,359,2060,359,2064,366,2079,365,2094,349,2096,329,2112,311,2111,294,2104,285,2086,288,2060,285,2047,268,2052,244]],[[1420,805,1413,799,1391,802,1389,791,1411,792,1436,786,1474,789,1479,770,1485,772,1497,768,1497,760,1500,748,1479,748,1465,750,1453,741,1444,739,1437,735,1429,741,1431,758,1425,759,1427,765,1416,770,1408,763,1405,755,1402,752,1390,752,1384,743,1377,747,1363,740,1357,743,1368,763,1364,778,1349,783,1354,792,1371,791,1380,802,1387,815,1413,819,1409,810,1412,804,1420,805]],[[1224,713,1222,730,1208,731,1185,748,1169,750,1147,761,1132,762,1124,759,1110,759,1096,748,1078,744,1075,758,1078,779,1062,786,1067,800,1054,801,1058,818,1077,813,1095,819,1080,831,1074,842,1058,837,1056,823,1050,836,1059,842,1082,846,1095,841,1109,825,1119,826,1142,826,1139,837,1156,843,1173,855,1200,844,1202,829,1209,824,1231,825,1238,822,1247,801,1270,787,1283,778,1304,768,1331,759,1330,747,1324,748,1315,753,1312,746,1295,742,1291,726,1280,720,1264,717,1260,708,1245,705,1224,713]],[[2499,-178,2502,-173,2519,-169,2533,-168,2539,-165,2547,-168,2539,-173,2519,-182,2502,-188,2501,-182,2499,-178]],[[-1234,215,-1222,218,-1218,217,-1219,202,-1235,200,-1239,202,-1233,207,-1234,215]],[[190,606,181,642,169,650,169,655,152,667,150,682,163,693,168,710,164,729,168,739,190,747,204,745,204,734,221,742,222,738,212,728,212,719,219,714,216,697,203,687,207,676,217,675,222,666,230,663,229,647,219,642,213,635,199,628,201,619,199,611,190,606]],[[738,827,767,819,790,822,807,820,831,831,852,832,872,822,875,815,873,805,888,800,896,794,882,789,888,766,885,759,895,743,886,740,879,745,856,748,847,745,824,741,813,742,790,734,774,734,763,738,741,732,735,736,734,725,728,721,723,716,716,725,723,733,711,731,694,736,681,724,650,722,634,733,612,734,608,725,594,723,575,734,553,733,541,753,526,764,536,780,523,789,546,808,576,809,585,824,623,822,647,835,670,840,703,841,738,827],[544,814,527,803,521,812,521,816,526,819,532,831,522,837,543,843,560,840,562,832,580,826,576,821,552,820,544,814]],[[2436,488,2424,456,2415,439,2404,456,2402,471,2414,491,2430,506,2439,500,2436,488]],[[678,-19,681,-21,754,-62,755,-74,784,-94,775,-118,776,-130,789,-137,789,-142,784,-154,785,-160,784,-170,791,-182,799,-202,806,-206,790,-218,769,-226,757,-225,749,-231,736,-232,730,-234,706,-229,691,-230,686,-203,679,-194,675,-188,655,-185,644,-179,631,-175,623,-172,615,-167,604,-142,592,-130,588,-119,590,-108,587,-90,595,-89,615,-67,615,-61,611,-56,609,-48,615,-46,616,-34,608,-23,615,-20,637,-21,678,-19]],[[637,-21,615,-20,608,-23,596,-29,592,-27,592,-12,596,-4,598,12,602,21,609,32,617,37,623,44,615,47,617,70,625,76,638,71,654,76,668,76,680,85,690,71,692,61,701,38,693,24,684,10,678,2,678,-19,637,-21]],[[636,1042,643,1041,648,1046,654,1045,675,1047,688,1035,683,1031,684,1025,700,1024,708,1015,707,1012,733,1005,748,1008,760,998,772,999,801,992,802,986,793,976,798,965,795,958,775,957,765,951,764,942,749,940,735,934,716,933,699,925,700,913,710,908,731,909,727,902,705,899,678,887,667,891,671,901,649,907,653,910,672,917,666,922,635,927,634,934,615,932,608,921,592,906,583,909,574,906,565,910,570,912,573,919,579,925,577,929,581,930,583,928,595,927,600,928,597,931,598,933,591,939,588,947,581,950,582,957,573,962,565,963,550,969,537,967,532,964,524,964,519,960,504,958,497,955,488,960,475,960,463,962,454,958,453,963,442,968,446,977,451,982,456,981,450,990,469,1006,478,1008,481,1014,471,1032,480,1032,491,1038,507,1038,527,1037,549,1032,565,1031,572,1029,580,1032,585,1027,603,1028,611,1026,612,1036,619,1041,636,1042]],[[-1153,-604,-1140,-602,-1119,-618,-1112,-617,-1091,-630,-1076,-641,-1064,-655,-1073,-664,-1067,-675,-1076,-688,-1099,-699,-1113,-695,-1124,-697,-1143,-689,-1156,-689,-1169,-678,-1167,-665,-1163,-661,-1163,-641,-1157,-620,-1153,-604]],[[-3111,382,-3114,378,-3119,381,-3118,387,-3121,394,-3120,396,-3117,400,-3118,403,-3117,405,-3104,400,-3101,397,-3096,390,-3111,382],[-3122,413,-3128,411,-3134,419,-3132,420,-3125,418,-3120,415,-3122,413],[-3135,424,-3136,421,-3147,422,-3145,424,-3135,424],[-3153,426,-3163,426,-3165,431,-3166,432,-3161,434,-3159,433,-3153,426],[-3187,440,-3189,438,-3196,441,-3195,443,-3192,445,-3187,444,-3187,440],[-1896,988,-1893,977,-1887,973,-1873,972,-1852,969,-1833,963,-1817,965,-1792,960,-1785,960,-1768,966,-1698,938,-1696,933,-1691,931,-1692,929,-1687,928,-1683,930,-1682,926,-1678,922,-1672,922,-1669,920,-1672,916,-1651,907,-1647,889,-1643,871,-1649,860,-1658,849,-1662,842,-1663,840,-1661,837,-1654,834,-1649,834,-1626,844,-1605,847,-1579,857,-1578,859,-1580,865,-1583,869,-1574,873,-1555,873,-1536,873,-1530,880,-1528,882,-1506,896,-1497,900,-1467,900,-1430,900,-1428,905,-1422,906,-1413,909,-1406,918,-1400,934,-1385,949,-1378,944,-1365,947,-1356,941,-1356,914,-1343,903,-1339,896,-1361,887,-1381,880,-1402,874,-1413,862,-1416,857,-1416,847,-1410,836,-1402,836,-1404,843,-1398,838,-1399,833,-1413,830,-1422,830,-1458,824,-1474,819,-1445,822,-1439,819,-1467,813,-1480,813,-1479,815,-1485,809,-1479,809,-1484,794,-1498,779,-1500,784,-1504,785,-1511,790,-1506,779,-1501,776,-1501,768,-1508,760,-1519,744,-1521,745,-1514,759,-1525,766,-1527,783,-1531,774,-1527,762,-1540,765,-1526,758,-1525,739,-1519,738,-1517,731,-1515,711,-1527,696,-1548,690,-1561,679,-1571,677,-1581,670,-1584,663,-1606,650,-1617,641,-1627,629,-1630,615,-1626,601,-1620,584,-1611,569,-1611,561,-1601,538,-1602,524,-1603,516,-1608,504,-1614,502,-1623,504,-1627,513,-1634,517,-1645,535,-1654,550,-1657,558,-1653,571,-1659,582,-1674,599,-1682,602,-1702,593,-1706,594,-1715,603,-1728,608,-1751,605,-1768,608,-1784,606,-1792,603,-1788,598,-1789,590,-1784,586,-1788,583,-1796,586,-1803,582,-1818,583,-1833,594,-1850,591,-1865,596,-1877,594,-1894,590,-1912,575,-1932,566,-1943,557,-1947,548,-1948,534,-1947,524,-1943,517,-1951,517,-1965,521,-1980,527,-1986,537,-1990,551,-2002,562,-2009,574,-2019,588,-2033,596,-2050,595,-2062,579,-2079,585,-2089,591,-2094,602,-2101,613,-2113,622,-2123,628,-2130,635,-2165,635,-2165,627,-2181,627,-2220,627,-2266,641,-2296,651,-2294,654,-2320,652,-2343,651,-2346,661,-2359,672,-2368,675,-2370,681,-2382,682,-2389,687,-2407,689,-2412,692,-2415,703,-2434,723,-2451,751,-2450,756,-2459,762,-2475,779,-2477,795,-2488,806,-2484,823,-2484,840,-2491,855,-2483,874,-2480,892,-2478,910,-2482,937,-2488,954,-2494,964,-2491,968,-2462,961,-2452,942,-2447,947,-2450,964,-2457,980,-1903,980,-1903,988,-1896,988],[-3060,1142,-3080,1135,-3090,1140,-3093,1149,-3075,1156,-3065,1159,-3051,1158,-3043,1152,-3060,1142],[-3312,1198,-3324,1195,-3337,1199,-3349,1204,-3329,1208,-3313,1206,-3312,1198],[-3435,1276,-3422,1272,-3410,1274,-3394,1269,-3374,1266,-3375,1264,-3391,1260,-3406,1264,-3413,1268,-3431,1266,-3436,1268,-3435,1276],[-3101,1423,-3087,1414,-3078,1418,-3044,1417,-3045,1412,-3015,1409,-2994,1411,-2952,1404,-2914,1402,-2898,1400,-2872,1403,-2841,1397,-2820,1394,-2820,1320,-2820,1206,-2800,1206,-2781,1200,-2767,1191,-2749,1178,-2730,1189,-2710,1196,-2699,1185,-2685,1177,-2667,1168,-2655,1154,-2634,1131,-2600,1118,-2600,1106,-2611,1096,-2622,1104,-2639,1110,-2645,1127,-2671,1144,-2682,1162,-2701,1164,-2733,1164,-2756,1170,-2797,1191,-2817,1195,-2851,1202,-2879,1200,-2919,1209,-2942,1218,-2964,1213,-2960,1200,-2971,1198,-2995,1194,-3012,1187,-3034,1183,-3037,1195,-3028,1215,-3007,1221,-3012,1226,-3038,1215,-3052,1201,-3080,1187,-3066,1177,-3085,1163,-3106,1155,-3126,1148,-3131,1140,-3162,1129,-3169,1120,-3192,1111,-3206,1113,-3261,1094,-3296,1088,-3299,1091,-3277,1101,-3257,1107,-3236,1118,-3211,1120,-3201,1128,-3174,1140,-3169,1144,-3154,1151,-3151,1167,-3141,1178,-3164,1172,-3170,1176,-3181,1168,-3194,1179,-3200,1171,-3207,1181,-3227,1173,-3239,1173,-3241,1185,-3237,1193,-3250,1200,-3276,1196,-3293,1205,-3307,1210,-3307,1221,-3322,1230,-3315,1241,-3298,1253,-3291,1263,-3275,1264,-3261,1261,-3245,1271,-3231,1269,-3215,1275,-3219,1284,-3230,1288,-3216,1296,-3228,1296,-3249,1291,-3255,1287,-3271,1291,-3299,1289,-3329,1294,-3337,1302,-3362,1313,-3334,1322,-3289,1332,-3273,1332,-3276,1322,-3234,1322,-3250,1335,-3274,1342,-3289,1352,-3308,1361,-3335,1367,-3324,1378,-3289,1378,-3263,1387,-3259,1397,-3238,1407,-3219,1409,-3181,1418,-3162,1416,-3132,1427,-3101,1423]],[[1330,747,1331,759,1304,768,1283,778,1270,787,1247,801,1238,822,1231,825,1209,824,1202,829,1200,844,1173,855,1156,843,1139,837,1142,826,1119,826,1119,900,1170,912,1221,888,1240,870,1264,873,1298,875,1322,860,1320,840,1330,840,1334,823,1360,823,1365,813,1373,813,1381,828,1408,842,1419,845,1425,843,1408,830,1423,823,1437,828,1461,817,1435,803,1420,805,1412,804,1409,810,1413,819,1387,815,1380,802,1371,791,1354,792,1349,783,1364,778,1368,763,1357,743,1342,747,1330,747]],[[-1427,236,-1427,231,-1439,228,-1432,219,-1433,209,-1441,197,-1434,181,-1425,183,-1421,197,-1427,204,-1428,219,-1403,228,-1406,237,-1399,243,-1392,229,-1378,229,-1365,218,-1364,211,-1346,211,-1325,213,-1313,204,-1298,202,-1287,208,-1286,213,-1262,214,-1238,214,-1255,208,-1248,199,-1232,197,-1217,188,-1213,172,-1203,172,-1195,167,-1211,156,-1213,148,-1206,141,-1211,137,-1223,134,-1223,125,-1228,119,-1215,104,-1212,98,-1219,91,-1242,83,-1256,80,-1262,75,-1278,80,-1293,83,-1296,81,-1287,76,-1288,63,-1285,50,-1268,48,-1267,44,-1282,38,-1284,30,-1292,27,-1307,22,-1311,16,-1327,14,-1338,25,-1344,45,-1349,52,-1356,56,-1346,66,-1347,71,-1352,77,-1356,90,-1355,104,-1350,111,-1347,122,-1354,125,-1365,123,-1380,124,-1388,122,-1402,139,-1413,142,-1439,140,-1444,147,-1449,148,-1450,153,-1447,160,-1449,168,-1453,173,-1456,182,-1466,183,-1461,195,-1458,209,-1452,216,-1445,222,-1439,232,-1427,236]],[[2161,431,2134,414,2118,395,2113,381,2129,360,2147,334,2165,322,2178,306,2187,269,2184,233,2167,220,2144,207,2128,191,2103,172,2096,185,2102,198,2087,210,2104,218,2125,219,2116,231,2150,247,2152,271,2148,284,2151,304,2146,318,2131,332,2119,350,2102,373,2078,385,2084,392,2096,398,2089,415,2064,415,2055,434,2043,449,2054,454,2070,454,2090,456,2107,467,2116,460,2135,456,2131,444,2141,436,2161,431]],[[3357,-329,3350,-332,3344,-323,3344,-318,3357,-329],[3342,-299,3345,-315,3340,-312,3336,-313,3333,-308,3333,-293,3342,-299]],[[711,648,711,636,708,630,699,627,699,632,705,635,699,637,704,651,711,648]],[[1062,333,1048,328,1044,319,1043,312,1023,304,991,294,974,280,965,279,959,280,947,272,934,268,918,267,913,266,908,261,903,259,900,254,890,254,884,252,870,253,864,264,865,275,862,281,858,296,852,304,856,305,854,314,856,318,856,327,864,333,862,342,868,352,876,346,881,348,904,349,908,347,927,345,935,346,940,339,949,342,964,363,982,372,1040,380,1056,347,1062,333]],[[630,-585,627,-588,618,-598,612,-608,601,-623,579,-643,564,-655,549,-665,528,-672,518,-673,516,-679,503,-676,494,-680,472,-676,460,-678,451,-677,431,-685,414,-688,401,-696,392,-696,384,-689,377,-689,368,-680,368,-683,365,-677,365,-666,359,-652,365,-649,364,-633,351,-615,327,-572,336,-562,344,-567,348,-576,357,-577,369,-581,380,-579,398,-569,398,-495,403,-498,415,-517,413,-530,418,-537,432,-535,442,-526,452,-520,456,-510,466,-505,475,-508,484,-513,501,-514,513,-510,515,-503,519,-494,530,-492,536,-485,542,-471,560,-457,589,-442,597,-442,606,-445,613,-443,624,-445,633,-473,639,-487,635,-510,637,-517,627,-513,621,-515,619,-520,614,-528,614,-535,626,-546,637,-544,641,-535,657,-535,652,-549,649,-566,644,-575,630,-585]],[[655,-185,665,-194,670,-211,666,-216,662,-232,666,-249,660,-256,654,-274,664,-279,604,-296,605,-310,590,-313,579,-321,577,-328,569,-329,552,-346,541,-359,534,-359,528,-357,505,-355,494,-347,481,-346,464,-350,451,-338,438,-322,439,-258,480,-258,479,-251,482,-244,478,-234,480,-225,478,-219,485,-219,486,-225,496,-225,508,-227,515,-236,531,-238,543,-232,548,-243,563,-245,570,-254,579,-265,594,-265,592,-244,587,-247,573,-239,567,-236,570,-216,573,-192,569,-183,575,-171,580,-168,607,-165,615,-167,623,-172,631,-175,644,-179,655,-185]],[[624,-445,613,-443,606,-445,597,-442,589,-442,576,-433,560,-430,555,-417,554,-410,546,-408,523,-386,517,-374,513,-371,505,-355,528,-357,534,-359,541,-359,552,-346,569,-329,577,-328,579,-321,590,-313,605,-310,607,-318,623,-317,633,-321,637,-326,647,-328,657,-334,657,-360,653,-373,652,-388,655,-394,653,-406,650,-408,645,-422,624,-445]]];
