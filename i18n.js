/* ============================================================
   SILES EMPIRE · SPRACHEN (V2.66)
   Deutsch ist die Grundsprache. Englisch und Türkisch kommen aus i18n_texte.js.
   Alles, was im Bild steht (Fenster, Knöpfe, Meldungen, Karten-Beschriftung), wird beim Anzeigen übersetzt.
   ============================================================ */
(function(){
  const LANGS = ['de','en','tr','zh','ru','fr','pl','es','pt','ja'];   // V1.0: + Chinesisch, Russisch, Französisch, Polnisch
  let lang = 'de';
  // V1.0: PC-Fassung – beim Installieren gewählte Sprache gilt beim ersten Start (danach wie gewohnt in den Einstellungen)
  try{ const m=location.search.match(/[?&]instlang=(de|en|tr|zh|ru|fr|pl|es|pt|ja)/); if(m && localStorage.getItem('ee_instlang')!==m[1]){ const s0=JSON.parse(localStorage.getItem('ee_settings')||'{}'); s0.lang=LANGS.indexOf(m[1]); localStorage.setItem('ee_settings',JSON.stringify(s0)); localStorage.setItem('ee_instlang',m[1]); } }catch(e){}
  try{ const s=JSON.parse(localStorage.getItem('ee_settings')||'{}'); lang = LANGS[s.lang|0] || 'de'; }catch(e){}
  const NUR_DEUTSCH = false;   /* V1.1 (14.12.2026): alle 10 Sprachen wieder an – Übersetzungen geprüft und ergänzt */ //   // V1.04: vorerst nur Deutsch (Nutzer-Wunsch 11.12.) – andere Sprachen bleiben gespeichert, später wieder einschalten
  if(NUR_DEUTSCH) lang = 'de';   // V1.5: alle anderen Sprachen sind ausgeschaltet – in den Einstellungen steht dort „Kommt bald“ (siehe index.html)
  // weitere Sprachen: eigene Datei (i18n_zh.js …) wird nur geladen, wenn sie gebraucht wird
  const XL = ['zh','ru','fr','pl','es','pt','ja'].includes(lang);
  if(XL && document.readyState==='loading'){ const v=(document.currentScript&&document.currentScript.src.match(/\?v=[^&]+/)||[''])[0]; document.write('<script src="i18n_'+lang+'.js'+v+'"><\/script>'); }
  const trOf = (de, v) => lang==='en' ? v[0] : lang==='tr' ? v[1] : ((window.EE_TX && EE_TX[lang] && EE_TX[lang][de]) || v[0]);   // fehlt eine Übersetzung: Englisch
  const mOf = (M, i) => lang==='en' ? M[1] : lang==='tr' ? M[2] : ((window.EE_TXM && EE_TXM[lang] && EE_TXM[lang][i]) || M[1]);
  let pairs = null, rx = null, exact = null;
  const LET = '\\p{L}';
  const core = t => t.replace(/^[^\p{L}\p{N}„"“]+/u,'').replace(/[\s.!?:,;…–\-“”"]+$/u,'').replace(/^[„“]/,'');
  function build(){
    const T = window.EE_TEXTE || {}; pairs = []; exact = new Map();
    for(const de in T){ const v=T[de]; const tr=v && trOf(de, v); if(!tr) continue;
      exact.set(de, tr); const c=core(de), ct=core(tr); if(c.length>=2 && ct) pairs.push([c, ct]); }
    pairs.sort((a,b)=>b[0].length-a[0].length);
    const map = new Map(pairs);
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    rx = pairs.length ? new RegExp('(?<!['+LET+'])('+pairs.map(p=>esc(p[0])).join('|')+')(?!['+LET+'])','gu') : null;
    rx && (rx.map = map);
  }
  function t(s){
    if(lang==='de' || !s || typeof s!=='string') return s;
    if(!rx) build();
    const tm = s.trim(); if(!tm) return s;
    if(exact.has(tm)) return s.replace(tm, exact.get(tm));
    const MU=window.EE_MUSTER||[]; for(let mi=0;mi<MU.length;mi++){ const M=MU[mi]; const r=M.re||(M.re=new RegExp(M[0])); const m=tm.match(r); if(m){ const o=mOf(M,mi).replace(/\$(\d)/g,(_,i)=>t(m[+i]||'')); return s.replace(tm,o); } }
    if(!rx) return s;
    return s.replace(rx, m => rx.map.get(m) || m);
  }
  // DOM übersetzen: Texte und Beschriftungen
  const ATTR = ['aria-label','title','placeholder'];
  function node(n){
    if(n.nodeType===3){ const p=n.parentNode; if(!p || p.nodeName==='SCRIPT' || p.nodeName==='STYLE' || (p.closest && p.closest('[data-noi18n]'))) return;
      const v=n.nodeValue; if(n.__tr===v) return; if(!/[A-Za-zÄÖÜäöü]/.test(v)) return; const o=t(v); n.__tr=o; if(o!==v){ n.nodeValue=o; fitLater(p); } return; }
    if(n.nodeType!==1) return;
    for(const a of ATTR){ const v=n.getAttribute && n.getAttribute(a); if(v && n['__a'+a]!==v){ const o=t(v); n['__a'+a]=o; if(o!==v) n.setAttribute(a,o); } }
    if(n.nodeName==='INPUT' && (n.type==='button'||n.type==='submit') && n.value){ const o=t(n.value); if(o!==n.value) n.value=o; }
    for(let c=n.firstChild;c;c=c.nextSibling) node(c);
  }
  // V1.0: ist eine Übersetzung länger als der Platz (Knopf, Reiter, Karte), wird die Schrift etwas kleiner – nie abgeschnitten, nie überlagert
  const FITQ=new Set(); let fitR=0;
  function fitLater(el){ if(!el || !el.closest) return; FITQ.add(el); if(!fitR) fitR=requestAnimationFrame(()=>{ fitR=0; const L=[...FITQ]; FITQ.clear(); for(const e of L) fitOne(e); }); }
  function over(e){ if(e.scrollWidth>e.clientWidth+1 && e.clientWidth>0) return true; const b=e.closest('button,.btn,.nat,.ntab,.rst,.dw,.mb,.chip,.ab,.dtab,.dciv,.dres'); return !!(b && b!==e && b.clientWidth>0 && b.scrollWidth>b.clientWidth+1); }
  const PEND=new Set(); document.addEventListener('click',()=>setTimeout(()=>{ for(const e of PEND){ PEND.delete(e); fitLater(e); } },60),true);
  function fitOne(e){ if(!e.isConnected) return; if(!e.clientWidth){ PEND.add(e); return; } if(!e.__fs0) e.__fs0=parseFloat(getComputedStyle(e).fontSize)||12; let f=e.__fs0; e.style.removeProperty('font-size');
    let k=0; while(over(e) && k++<10 && f>e.__fs0*.62){ f-=e.__fs0*.04; e.style.setProperty('font-size',f.toFixed(1)+'px','important'); } }
  let obs=null;
  function start(){
    if(lang==='de' || obs || !document.body) return;
    node(document.body);
    obs = new MutationObserver(ms=>{ for(const m of ms){ if(m.type==='characterData') node(m.target); else if(m.type==='attributes') node(m.target); else m.addedNodes.forEach(node); } });
    obs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
    document.documentElement.lang = lang;
    if(document.title) document.title = t(document.title);
  }
  // Schrift auf Karten (Canvas) und Hinweise mit alert/confirm
  const P=CanvasRenderingContext2D.prototype, F=P.fillText, S=P.strokeText;
  P.fillText=function(s,...a){ return F.call(this, lang==='de'?s:t(String(s)), ...a); };
  P.strokeText=function(s,...a){ return S.call(this, lang==='de'?s:t(String(s)), ...a); };
  const AL=window.alert, CF=window.confirm, PR=window.prompt;
  window.alert=m=>AL.call(window,t(String(m))); window.confirm=m=>CF.call(window,t(String(m))); window.prompt=(m,d)=>PR.call(window,t(String(m)),d);
  window.EE_I18N = { t, get lang(){ return lang; }, set(l, reload=true){ const nl=LANGS[l|0]||'de'; if(nl===lang) return; if(reload) location.reload(); }, start, langs:LANGS, now(el){ if(lang!=='de' && el) node(el); } };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
