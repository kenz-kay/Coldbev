/* COLDBEV — редактор айсбергів (ЛР №8). Дані зберігаються лише в localStorage браузера. */
"use strict";
const INP="w-full min-w-0 rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";
const BTN="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-line px-3 py-2 text-sm transition-colors hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";
const BTNP="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-primary bg-primary px-3 py-2 text-sm font-medium text-night transition-colors hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const KEY="coldbev-iceberg",$=id=>document.getElementById(id);
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const lvl=n=>({label:"Рівень "+n,items:[],brightness:40});
const blank=()=>({title:"",levels:Array.from({length:7},(_,i)=>lvl(i+1)),markers:[]});
function fixUrl(u){u=String(u||"").trim();if(!u)return"";if(!/^https?:\/\//i.test(u))u="https://"+u;try{new URL(u);return u}catch(e){return""}}
function norm(d){
  if(Array.isArray(d))d=d[0]; if(d&&d.icebergs)d=d.icebergs[0];
  if(!d||!Array.isArray(d.levels))throw new Error("bad");
  const hex=c=>/^#[0-9a-f]{6}$/i.test(c||"")?c:"#39c5bb";
  return{title:String(d.title||""),
    markers:(d.markers||[]).map(m=>({id:String(m.id),name:String(m.name||""),color:hex(m.color||(m.colors||[])[0]),symbol:String(m.symbol||"").slice(0,2)})),
    levels:d.levels.map((l,i)=>({label:String(l.label||"Рівень "+(i+1)),brightness:l.brightness??40,desc:String(l.desc||""),img:(u=>/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(u)?u:"")(l.img||(l.sideImages||[])[0]||""),
      items:(l.items||[]).map(x=>typeof x==="string"?{name:x,url:"",desc:"",markers:[],children:[]}:{name:String(x.name||""),url:fixUrl(x.url),desc:String(x.desc||""),markers:Array.isArray(x.markers)?x.markers:[],children:Array.isArray(x.children)?x.children:[]})}))};
}
let S;try{S=norm(JSON.parse(localStorage.getItem(KEY)))}catch(e){S=blank()}
const sel={};let ed=null,drag=null,stT;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){say("Не вистачило місця для збереження")}}
function say(t){$("st").textContent=t;clearTimeout(stT);stT=setTimeout(()=>$("st").textContent="",3000)}

function tag(i,k,it){
  const ms=(it.markers||[]).map(id=>S.markers.find(m=>m.id===id)).filter(Boolean);
  const col=ms.find(m=>!m.symbol);
  const syms=ms.filter(m=>m.symbol).map(m=>`<span class="rounded border px-0.5 text-[10px] font-bold leading-3" style="color:${m.color};border-color:${m.color};background:#0b1f3a" title="${esc(m.name)}">${esc(m.symbol)}</span>`).join("");
  const nm=esc(it.name);
  const lab=it.url?`<a class="underline decoration-dotted underline-offset-2" href="${esc(it.url)}" target="_blank" rel="noopener">🔗 ${nm}</a>`:nm;
  return `<span class="inline-flex items-center gap-0.5 rounded-full border border-white/25 bg-black/40 ${syms?"pb-0.5 pt-3":"py-0.5"} pl-3 pr-1 text-sm" style="${col?"color:"+col.color:""}" title="${esc(it.desc||"")}"><span class="relative">${lab}${syms?`<span class="absolute -right-[10px] -top-3 z-10 flex gap-0.5">${syms}</span>`:""}</span>
  <button class="min-h-8 min-w-8 rounded-full text-white/70 hover:text-white" data-noexport data-act="edit" data-i="${i}" data-k="${k}" aria-label="Редагувати «${nm}»">✏</button>
  <button class="min-h-8 min-w-8 rounded-full text-white/70 hover:text-red-300" data-noexport data-act="del" data-i="${i}" data-k="${k}" aria-label="Видалити «${nm}»">✕</button></span>`;
}
function chips(i){
  return S.markers.length?S.markers.map(m=>{const on=(sel[i]||[]).includes(m.id);
    return `<button type="button" class="rounded-full border px-2 py-0.5 text-xs ${on?"border-white bg-white/25":"border-white/30"}" style="color:${m.color}" aria-pressed="${on}" data-act="chip" data-i="${i}" data-id="${esc(m.id)}">${esc(m.symbol)} ${esc(m.name)}</button>`}).join(""):`<span class="text-xs text-white/50">Створи маркер вище, щоб позначати пункти</span>`;
}
const COLS="grid-cols-[minmax(0,1fr)_minmax(110px,34%)] gap-x-2 sm:grid-cols-[minmax(0,1fr)_240px] sm:gap-x-3 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-x-4";
const STOPS=[[42,106,153],[18,48,79],[11,31,58],[3,10,20]],POS=[0,.42,.62,1];
function colAt(t){for(let j=1;j<POS.length;j++)if(t<=POS[j]){const u=(t-POS[j-1])/(POS[j]-POS[j-1]);return STOPS[j-1].map((v,x)=>Math.round(v+(STOPS[j][x]-v)*u))}return STOPS[3]}
function lvlSty(i,n){return `background:linear-gradient(rgb(${colAt(i/n)}),rgb(${colAt((i+1)/n)}));border:1px solid #5B7FA3;border-top-width:${i?0:1}px;${i<n-1?"border-bottom-color:rgba(255,255,255,.12);":""}`}
function side(i,l){
  const img=l.img?`<div class="relative"><img class="max-h-56 w-full rounded-lg border border-white/20 object-cover" alt="Зображення до рівня ${i+1}" src="${esc(l.img)}"><button class="absolute right-1 top-1 min-h-8 min-w-8 rounded-full bg-black/60 text-white" data-noexport data-act="delimg" data-i="${i}" aria-label="Прибрати зображення">✕</button></div>`:"";
  return `<aside class="flex min-w-0 flex-col gap-2 rounded-lg border border-line bg-surface/60 p-2 text-ink sm:p-3 my-1 sm:my-2" aria-label="Деталі рівня ${i+1}">${img}
  <label data-noexport class="${BTN} cursor-pointer text-xs">🖼 ${l.img?"Замінити":"Додати"} зображення<input type="file" accept="image/*" class="sr-only" data-act="img" data-i="${i}"></label>
  <textarea class="${INP} min-h-24 flex-1 resize-y" placeholder="Що заховано на цьому рівні? Опиши детальніше…" data-act="desc" data-i="${i}" aria-label="Опис рівня ${i+1}">${esc(l.desc||"")}</textarea></aside>`;
}
function levelHTML(i,l,st,cl){
  const n=l.items.length,last=S.levels.length-1;
  const ib="min-h-9 min-w-9 rounded-lg text-white/70 hover:bg-white/10 hover:text-white disabled:opacity-30";
  return `<section class="lvl p-2 sm:p-5 ${cl}" style="${st}">
  <div class="mb-3 flex flex-wrap items-center gap-1">
    <span class="cursor-grab select-none px-1 text-white/60" draggable="true" data-drag="${i}" title="Перетягни рівень" aria-hidden="true">⠿</span>
    <span class="rounded bg-black/40 px-2 py-0.5 font-heading text-xs">#${i+1}</span>
    <input class="${INP} ml-1 min-w-[7rem] flex-1" value="${esc(l.label)}" data-act="label" data-i="${i}" aria-label="Назва рівня ${i+1}">
    <span class="px-1 text-xs text-white/70" title="Пунктів на рівні">${n}</span>
    <button class="${ib}" data-act="up" data-i="${i}" ${i?"":"disabled"} aria-label="Рівень вище">▲</button>
    <button class="${ib}" data-act="down" data-i="${i}" ${i<last?"":"disabled"} aria-label="Рівень нижче">▼</button>
    <button class="${ib}" data-act="dellvl" data-i="${i}" aria-label="Видалити рівень ${i+1}">🗑</button>
  </div>
  <div class="mb-3 flex flex-wrap gap-2">${n?l.items.map((it,k)=>tag(i,k,it)).join(""):`<span class="text-sm text-white/50">Поки порожньо</span>`}</div>
  <div data-noexport>
    <div class="grid gap-2 xl:grid-cols-3">
      <input class="${INP}" id="n-${i}" placeholder="Назва пункту" data-enter="${i}" aria-label="Назва пункту">
      <input class="${INP}" id="u-${i}" placeholder="Посилання (необов’язково)" data-enter="${i}" aria-label="Посилання">
      <input class="${INP}" id="d-${i}" placeholder="Опис (підказка)" data-enter="${i}" aria-label="Опис">
    </div>
    <div class="mt-2 flex flex-wrap items-center gap-2"><div class="flex flex-1 flex-wrap gap-1">${chips(i)}</div><button class="${BTNP}" data-act="add" data-i="${i}">+ Додати</button></div>
  </div></section>`;
}
function render(){
  $("title").value=S.title||"";
  const n=S.levels.length,wl=Math.max(1,Math.floor(n*.43));let h="";
  S.levels.forEach((l,i)=>{
    if(i===wl)h+=`<div class="grid ${COLS}"><div class="flex items-center gap-3 px-4 py-1.5 text-xs tracking-widest text-white/90" style="background:linear-gradient(rgba(255,255,255,.1),rgba(255,255,255,.1)),rgb(${colAt(wl/n)});border-inline:1px solid #5B7FA3"><span class="h-px flex-1 bg-white/50"></span>≈ Рівень води ≈<span class="h-px flex-1 bg-white/50"></span></div><div></div></div>`;
    h+=`<div class="grid ${COLS}" data-lvl="${i}">${levelHTML(i,l,lvlSty(i,n),(i?"":"rounded-t-xl ")+(i===n-1?"rounded-b-xl":""))}${side(i,l)}</div>`;
  });
  $("ice").innerHTML=h;
  $("legend").innerHTML=S.markers.length?S.markers.map(m=>`<span class="inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5"><i class="h-3 w-3 rounded-full" style="background:${m.color}"></i><b style="color:${m.color}">${esc(m.symbol)}</b> ${esc(m.name)}<button class="px-1 text-muted hover:text-ink" data-act="delmk" data-id="${esc(m.id)}" aria-label="Видалити маркер ${esc(m.name)}">✕</button></span>`).join(""):`<span class="text-muted">Маркерів поки немає. Колір фарбує текст пункту, символ додає бейдж.</span>`;
  $("total").textContent=S.levels.reduce((s,l)=>s+l.items.length,0);
}
function arm(b,fn){
  if(b.dataset.arm){fn();return}
  const old=b.innerHTML;b.dataset.arm=1;b.textContent="Точно?";
  setTimeout(()=>{if(b.isConnected){delete b.dataset.arm;b.innerHTML=old}},3000);
}
function addItem(i){
  const name=$("n-"+i).value.trim();if(!name){$("n-"+i).focus();say("Введи назву пункту");return}
  S.levels[i].items.push({name,url:fixUrl($("u-"+i).value),desc:$("d-"+i).value.trim(),markers:[...(sel[i]||[])],children:[]});
  save();render();$("n-"+i).focus();
}
function dlgOpen(h){$("dbody").innerHTML=h;$("dlg").showModal()}
function openEdit(i,k){
  const it=S.levels[i].items[k];ed={i,k};
  dlgOpen(`<h2 class="mb-3 font-heading text-lg">Редагувати пункт</h2>
  <label class="text-sm text-muted">Назва<input id="e-n" class="${INP} mt-1" value="${esc(it.name)}"></label>
  <label class="mt-3 block text-sm text-muted">Посилання<input id="e-u" class="${INP} mt-1" value="${esc(it.url||"")}"></label>
  <label class="mt-3 block text-sm text-muted">Опис<textarea id="e-d" rows="3" class="${INP} mt-1">${esc(it.desc||"")}</textarea></label>
  <div class="mt-4 flex gap-2"><button class="${BTNP}" data-act="saveedit">Зберегти</button><button class="${BTN}" data-act="close">Скасувати</button></div>`);
}
function openJson(){
  dlgOpen(`<h2 class="mb-1 font-heading text-lg">Збереження й імпорт (JSON)</h2>
  <p class="mb-4 text-sm text-muted">Збережи айсберг у файл, щоб мати копію, або відкрий раніше збережений файл.</p>
  <div class="flex flex-wrap gap-2"><button class="${BTNP}" data-act="dljson">⬇ Зберегти файл .json</button>
  <label class="${BTN} cursor-pointer">📂 Відкрити файл .json<input type="file" accept=".json,application/json" class="sr-only" data-act="jfile"></label></div>
  <details class="mt-4"><summary class="cursor-pointer text-sm text-muted">Або працюй із текстом (копіювати / вставити)</summary>
  <textarea id="jt" rows="10" class="${INP} mt-2 font-mono text-xs" spellcheck="false">${esc(JSON.stringify(S,null,2))}</textarea>
  <div class="mt-3 flex flex-wrap gap-2"><button class="${BTN}" data-act="applyjson">Завантажити текст у редактор</button><button class="${BTN}" data-act="copyjson">Копіювати</button></div></details>
  <div class="mt-4"><button class="${BTN}" data-act="close">Закрити</button></div>`);
}
function drawPng(){
  return new Promise(async res=>{
    const W=1200,SB=320,G=16,LW=W-SB-G,P=22,F="Inter,system-ui,sans-serif";
    const load=src=>new Promise(r=>{if(!src)return r(null);const im=new Image();im.onload=()=>r(im);im.onerror=()=>r(null);im.src=src});
    const imgs=await Promise.all(S.levels.map(l=>load(l.img)));
    const cv=document.createElement("canvas"),x=cv.getContext("2d");
    const rr=(a,b,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h)};
    const wrap=(t,mw)=>{const o=[];String(t).split("\n").forEach(p=>{let ln="";p.split(/\s+/).forEach(w=>{while(x.measureText(w).width>mw){let k=w.length;while(k>1&&x.measureText(w.slice(0,k)).width>mw)k--;if(ln){o.push(ln);ln=""}o.push(w.slice(0,k));w=w.slice(k)}const t2=ln?ln+" "+w:w;if(x.measureText(t2).width>mw&&ln){o.push(ln);ln=w}else ln=t2});o.push(ln)});return o};
    const n=S.levels.length,wl=Math.max(1,Math.floor(n*.43)),PH=30,PG=18;
    const rows=S.levels.map((l,i)=>{
      x.font="500 15px "+F;
      let px=P,py=0,pills=[];
      l.items.forEach(it=>{
        const ms=(it.markers||[]).map(id=>S.markers.find(m=>m.id===id)).filter(Boolean);
        const col=ms.find(m=>!m.symbol),sy=ms.filter(m=>m.symbol);
        const txt=(it.url?"🔗 ":"")+it.name,w=Math.min(LW-2*P,Math.ceil(x.measureText(txt).width)+28);
        if(px+w>LW-P&&px>P){px=P;py+=PH+PG}
        pills.push({txt,w,x:px,y:py,col:col&&col.color,sy});px+=w+10;
      });
      const ph=l.items.length?py+PH+8:24,lh=P+30+18+ph+P;
      x.font="14px "+F;const iw=SB-24,im=imgs[i];
      let sh=12,ih=0,sc=1;
      if(im){sc=Math.min(iw/im.width,220/im.height);ih=Math.round(im.height*sc);sh+=ih+10}
      const lines=l.desc?wrap(l.desc,iw):[];sh+=lines.length*20+12;
      return{pills,lh,sh,h:Math.max(lh,sh+16,110),lines,im,ih,sc};
    });
    const TOP=84,WLH=28,total=TOP+rows.reduce((s,r)=>s+r.h,0)+WLH+40;
    cv.width=W*2;cv.height=total*2;x.scale(2,2);x.textBaseline="alphabetic";
    x.fillStyle="#0B1F3A";x.fillRect(0,0,W,total);
    x.fillStyle="#EAF6FF";x.font="600 30px Unbounded,"+F;x.fillText(S.title||"Айсберг",P,52);
    let y=TOP;
    S.levels.forEach((l,i)=>{
      if(i===wl){x.fillStyle="rgba(255,255,255,.12)";x.fillRect(0,y,LW,WLH);x.fillStyle="#EAF6FF";x.font="12px "+F;x.textAlign="center";x.fillText("≈ Рівень води ≈",LW/2,y+18);x.textAlign="left";y+=WLH}
      const r=rows[i],g=x.createLinearGradient(0,y,0,y+r.h),a=colAt(i/n),b=colAt((i+1)/n);
      g.addColorStop(0,`rgb(${a})`);g.addColorStop(1,`rgb(${b})`);x.fillStyle=g;x.fillRect(0,y,LW,r.h);
      x.fillStyle="rgba(255,255,255,.12)";x.fillRect(0,y+r.h-1,LW,1);
      x.fillStyle="rgba(0,0,0,.4)";rr(P,y+P-4,46,24,6);x.fill();
      x.fillStyle="#fff";x.font="600 12px Unbounded,"+F;x.fillText("#"+(i+1),P+8,y+P+13);
      x.font="600 18px "+F;x.fillText(l.label,P+58,y+P+14);
      const oy=y+P+30+18;
      r.pills.forEach(p=>{
        const px=p.x,py=oy+p.y;
        rr(px,py,p.w,PH,15);x.fillStyle="rgba(0,0,0,.4)";x.fill();x.strokeStyle="rgba(255,255,255,.25)";x.lineWidth=1;x.stroke();
        x.font="500 15px "+F;x.fillStyle=p.col||"#fff";
        let t=p.txt;while(t.length>1&&x.measureText(t).width>p.w-24)t=t.slice(0,-2)+"…";
        x.fillText(t,px+14,py+20);
        let bx=px+p.w-6;x.font="700 10px "+F;
        p.sy.slice().reverse().forEach(m=>{const bw=Math.ceil(x.measureText(m.symbol).width)+8;bx-=bw;
          rr(bx,py-8,bw,15,3);x.fillStyle="#0b1f3a";x.fill();x.strokeStyle=m.color;x.stroke();
          x.fillStyle=m.color;x.fillText(m.symbol,bx+4,py+3);bx-=3});
      });
      const sx=LW+G;
      rr(sx,y+6,SB,r.h-12,10);x.fillStyle="rgba(18,48,79,.7)";x.fill();x.strokeStyle="#5B7FA3";x.stroke();
      let sy=y+6+12;
      if(r.im){const w=r.im.width*r.sc;x.drawImage(r.im,sx+(SB-w)/2,sy,w,r.ih);sy+=r.ih+10}
      x.font="14px "+F;x.fillStyle="#EAF6FF";
      r.lines.forEach((ln,k)=>x.fillText(ln,sx+12,sy+15+k*20));
      y+=r.h;
    });
    x.fillStyle="#9FB6CC";x.font="12px "+F;x.fillText("COLDBEV",P,total-16);
    res(cv);
  });
}
async function exportPng(){
  say("Готую PNG…");
  try{
    const c=await drawPng();
    const u=c.toDataURL("image/png");
    dlgOpen(`<h2 class="mb-3 font-heading text-lg">PNG готовий</h2><img class="max-h-[55vh] w-full rounded-lg border border-line object-contain" alt="Попередній перегляд айсберга" src="${u}">
    <div class="mt-4 flex gap-2"><a class="${BTNP}" download="${esc((S.title||"iceberg").replace(/[^\w\u0400-\u04FF-]+/g,"_"))}.png" href="${u}">⬇ Завантажити</a><button class="${BTN}" data-act="close">Закрити</button></div>`);
    say("");
  }catch(e){say("Не вдалося створити PNG")}
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-act]");if(!b)return;
  const a=b.dataset.act,i=+b.dataset.i,k=+b.dataset.k,L=S.levels;
  if(a==="add")addItem(i);
  else if(a==="del"){L[i].items.splice(k,1);save();render()}
  else if(a==="edit")openEdit(i,k);
  else if(a==="saveedit"){const n=$("e-n").value.trim();if(!n)return;Object.assign(L[ed.i].items[ed.k],{name:n,url:fixUrl($("e-u").value),desc:$("e-d").value.trim()});save();render();$("dlg").close()}
  else if(a==="close")$("dlg").close();
  else if(a==="chip"){const s=sel[i]=sel[i]||[],id=b.dataset.id,x=s.indexOf(id);x<0?s.push(id):s.splice(x,1);const on=x<0;b.setAttribute("aria-pressed",on);b.classList.toggle("bg-white/25",on);b.classList.toggle("border-white",on);b.classList.toggle("border-white/30",!on)}
  else if(a==="addlvl"){L.push(lvl(L.length+1));save();render()}
  else if(a==="dellvl")arm(b,()=>{if(L.length<2){say("Потрібен хоча б один рівень");return}L.splice(i,1);save();render()});
  else if(a==="up"||a==="down"){const j=a==="up"?i-1:i+1;if(L[j]){[L[i],L[j]]=[L[j],L[i]];save();render()}}
  else if(a==="addmk"){const n=$("mk-n").value.trim();if(!n){$("mk-n").focus();say("Введи назву маркера");return}
    S.markers.push({id:"m"+Date.now().toString(36),name:n,color:$("mk-c").value,symbol:$("mk-s").value.trim().slice(0,2)});$("mk-n").value=$("mk-s").value="";save();render()}
  else if(a==="delmk"){const id=b.dataset.id;S.markers=S.markers.filter(m=>m.id!==id);L.forEach(l=>l.items.forEach(it=>it.markers=(it.markers||[]).filter(x=>x!==id)));save();render()}
  else if(a==="json")openJson();
  else if(a==="dljson"){const u=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:"application/json"})),l=document.createElement("a");l.href=u;l.download=(S.title||"iceberg").replace(/[^\w\u0400-\u04FF-]+/g,"_")+".json";document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);say("Файл збережено")}
  else if(a==="applyjson"){try{S=norm(JSON.parse($("jt").value));save();render();$("dlg").close();say("Дані імпортовано")}catch(err){say("Некоректний JSON")}}
  else if(a==="copyjson"){const t=$("jt");t.select();(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).then(()=>say("Скопійовано"),()=>say("Виділено — натисни Ctrl+C"))}
  else if(a==="png")exportPng();
  else if(a==="delimg"){delete L[i].img;save();render()}
  else if(a==="clear")arm(b,()=>{S=blank();save();render();say("Айсберг очищено")});
});
document.addEventListener("input",e=>{
  if(e.target.dataset.act==="label"){S.levels[+e.target.dataset.i].label=e.target.value;save()}
  else if(e.target.id==="title"){S.title=e.target.value;save()}
  else if(e.target.dataset.act==="desc"){S.levels[+e.target.dataset.i].desc=e.target.value;save()}
});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.dataset.enter!==undefined)addItem(+e.target.dataset.enter)});
function shrink(f){return new Promise((ok,no)=>{const r=new FileReader();r.onerror=no;r.onload=()=>{const im=new Image();im.onerror=no;im.onload=()=>{const k=Math.min(1,640/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext("2d");x.fillStyle="#0b1f3a";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.82))};im.src=r.result};r.readAsDataURL(f)})}
document.addEventListener("change",e=>{const t=e.target;if(t.dataset&&t.dataset.act==="jfile"&&t.files[0]){const r=new FileReader();r.onload=()=>{try{S=norm(JSON.parse(r.result));save();render();$("dlg").close();say("Файл імпортовано")}catch(err){say("Некоректний JSON-файл")}};r.readAsText(t.files[0]);return}
  if(t.dataset&&t.dataset.act==="img"&&t.files[0])shrink(t.files[0]).then(u=>{S.levels[+t.dataset.i].img=u;save();render()}).catch(()=>say("Не вдалося прочитати зображення"))});
const ice=$("ice");
ice.addEventListener("dragstart",e=>{const h=e.target.closest("[data-drag]");if(h){drag=+h.dataset.drag;e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain","lvl")}});
ice.addEventListener("dragover",e=>{if(drag!==null)e.preventDefault()});
ice.addEventListener("drop",e=>{const t=e.target.closest("[data-lvl]");if(drag===null||!t)return;e.preventDefault();
  const j=+t.dataset.lvl,[m]=S.levels.splice(drag,1);S.levels.splice(j,0,m);drag=null;save();render()});
ice.addEventListener("dragend",()=>drag=null);
render();
