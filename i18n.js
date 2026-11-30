/* ============================================================
   SILES EMPIRE · SPRACHEN (V2.66)
   Deutsch ist die Grundsprache. Englisch und Türkisch kommen aus i18n_texte.js.
   Alles, was im Bild steht (Fenster, Knöpfe, Meldungen, Karten-Beschriftung), wird beim Anzeigen übersetzt.
   ============================================================ */
(function(){
  const LANGS = ['de','en','tr'];
  let lang = 'de';
  try{ const s=JSON.parse(localStorage.getItem('ee_settings')||'{}'); lang = LANGS[s.lang|0] || 'de'; }catch(e){}
  let pairs = null, rx = null, exact = null;
  const LET = '\\p{L}';
  const core = t => t.replace(/^[^\p{L}\p{N}„"“]+/u,'').replace(/[\s.!?:,;…–\-“”"]+$/u,'').replace(/^[„“]/,'');
  function build(){
    const T = window.EE_TEXTE || {}; pairs = []; exact = new Map();
    for(const de in T){ const v=T[de]; const tr=v && v[lang==='en'?0:1]; if(!tr) continue;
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
    for(const M of (window.EE_MUSTER||[])){ const r=M.re||(M.re=new RegExp(M[0])); const m=tm.match(r); if(m){ const o=(lang==='en'?M[1]:M[2]).replace(/\$(\d)/g,(_,i)=>t(m[+i]||'')); return s.replace(tm,o); } }
    if(!rx) return s;
    return s.replace(rx, m => rx.map.get(m) || m);
  }
  // DOM übersetzen: Texte und Beschriftungen
  const ATTR = ['aria-label','title','placeholder'];
  function node(n){
    if(n.nodeType===3){ const p=n.parentNode; if(!p || p.nodeName==='SCRIPT' || p.nodeName==='STYLE' || (p.closest && p.closest('[data-noi18n]'))) return;
      const v=n.nodeValue; if(n.__tr===v) return; if(!/[A-Za-zÄÖÜäöü]/.test(v)) return; const o=t(v); n.__tr=o; if(o!==v) n.nodeValue=o; return; }
    if(n.nodeType!==1) return;
    for(const a of ATTR){ const v=n.getAttribute && n.getAttribute(a); if(v && n['__a'+a]!==v){ const o=t(v); n['__a'+a]=o; if(o!==v) n.setAttribute(a,o); } }
    if(n.nodeName==='INPUT' && (n.type==='button'||n.type==='submit') && n.value){ const o=t(n.value); if(o!==n.value) n.value=o; }
    for(let c=n.firstChild;c;c=c.nextSibling) node(c);
  }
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
