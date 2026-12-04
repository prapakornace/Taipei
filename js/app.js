/* App logic: state, rendering, wallet. Depends on js/data.js (PAY, DAYS, TRIP, TIPS). */
{
const KEY="tw-trip-wallet-v1";
let S={day:0,alt:"A",w:0,wallets:[],done:{}};
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s)S=Object.assign(S,s)}catch(e){}
/* Wallet = { name, thb, rate, accts:[{id,name,type,start}], log:[{id,k:"pay"|"move"|"add",from?,to?,a,n,t}] }
   Account types: cash, ez (stored-value card / account with a balance), credit (no balance, only counts spending). */
const TYPES={cash:["เงินสด","var(--cash)"],ez:["บัตรมียอดเงิน","var(--ez)"],credit:["บัตรเครดิต","var(--card)"]};
const mkId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const mkAcct=(name,type,start=0)=>({id:mkId(),name,type,start});
const defAccts=(cash=0,ez=0)=>[mkAcct("เงินสด","cash",cash),mkAcct("EasyCard","ez",ez),mkAcct("บัตรเครดิต / K PLUS","credit")];
const mkWallet=(name,o={})=>({id:mkId(),name,thb:5000,rate:1.05,accts:null,log:[],...o});
/* Older saves stored a single wallet at the top level */
if(!Array.isArray(S.wallets)||!S.wallets.length){
 const o={};for(const k of ["thb","rate","start","ez0","log"])if(S[k]!=null)o[k]=S[k];
 S.wallets=[mkWallet("กระเป๋าของฉัน",o)];
}
for(const k of ["thb","rate","start","ez0","log"])delete S[k];
for(const w of S.wallets){
 if(!(w.thb>=0))w.thb=5000;
 if(!(w.rate>0))w.rate=1.05;
 if(!Array.isArray(w.log))w.log=[];
 if(!w.name)w.name="กระเป๋า";
 /* Older wallets had fixed cash/EasyCard balances and kinds cash|ez|card|topup|atm */
 if(!Array.isArray(w.accts)||!w.accts.length){
  w.accts=defAccts(w.start>=0?w.start:Math.round(w.thb/w.rate),w.ez0>=0?w.ez0:0);
  const [c,e,k]=w.accts.map(a=>a.id);
  const map={cash:{k:"pay",from:c},ez:{k:"pay",from:e},card:{k:"pay",from:k},topup:{k:"move",from:c,to:e},atm:{k:"add",to:c}};
  w.log=w.log.map(x=>map[x.k]?{id:x.id,a:x.a,n:x.n,t:x.t,...map[x.k]}:x);
 }
 delete w.start;delete w.ez0;
 for(const a of w.accts){if(!(a.start>=0))a.start=0;if(!TYPES[a.type])a.type="ez";if(!a.name)a.name="บัตร"}
}
if(!(S.w>=0&&S.w<S.wallets.length))S.w=0;
const W=()=>S.wallets[S.w];
if(!S.done||typeof S.done!=="object")S.done={};
/* Checked-off itinerary items, keyed by date|time|title so plan A/B items stay separate */
const doneKey=(i,e)=>`${DAYS[i].date}|${e[0]}|${e[1]}`;
const doneCount=i=>items(i).filter(e=>S.done[doneKey(i,e)]).length;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const fmt=n=>Math.round(n).toLocaleString("en-US");
const pad=n=>String(n).padStart(2,"0");

const now=new Date();
const todayStr=`${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;
const nowHM=`${pad(now.getHours())}:${pad(now.getMinutes())}`;
const ti=DAYS.findIndex(x=>x.date===todayStr);
if(ti>=0)S.day=ti;
if(!(S.day>=0&&S.day<DAYS.length))S.day=0;

const items=i=>DAYS[i].alt&&S.alt==="B"?DAYS[i].itemsB:DAYS[i].items;
const total=i=>items(i).reduce((a,x)=>a+x[4],0);
const sumBy=(i,k)=>items(i).filter(x=>x[3]===k).reduce((a,x)=>a+x[4],0);

/* ---------- Icons (24px stroke) ---------- */
const ICON={
 sight:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 food:'<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M13 3l-2 8M19 4l-5 7"/>',
 transit:'<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 10h14M8 21l2-4M16 21l-2-4M9 13.5h.01M15 13.5h.01"/>',
 hotel:'<path d="M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="12" r="2"/>',
 flight:'<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
 atm:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
 cash:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
 shop:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
 card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
 ban:'<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
 battery:'<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2M11 9l-2 3h4l-2 3"/>',
 liquid:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
 sharp:'<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16 20 4M16 16 4 4"/>',
 passport:'<rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 17h6"/>',
 pin:'<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'
};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]||ICON.sight}</svg>`;

/* Guess an item's category from its title */
function kind(w){
 if(/MRT|บัส|รถไฟ|TRA|Kuo-Kuang|แท็กซี่|→/.test(w))return "transit";
 if(/เครื่อง/.test(w))return "flight";
 if(/โรงแรม|เช็กเอาต์/.test(w))return "hotel";
 if(/ATM|กดเงิน/.test(w))return "atm";
 if(/7-Eleven|ของฝาก/.test(w))return "shop";
 if(/อาหาร|หม่าล่า|บุฟเฟต์/.test(w))return "food";
 return "sight";
}
const mapUrl=w=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(w.replace(/และ/g," ")+" Taiwan");

/* ---------- Hero stats ---------- */
function hero(){
 const toStart=Math.round((Date.parse(DAYS[0].date)-Date.parse(todayStr))/864e5);
 let big,small;
 if(toStart>1){big=`<span class="num">${toStart}</span> วัน`;small="ก่อนออกเดินทาง"}
 else if(toStart===1){big="พรุ่งนี้!";small="เตรียมตัวขึ้นเครื่อง"}
 else if(ti>=0){big=`วันที่ <span class="num">${ti+1}</span>`;small=`จาก ${DAYS.length} วันของทริป`}
 else{big="จบทริป";small="ไว้มาเที่ยวกันใหม่"}
 let all=0,spots=0;
 DAYS.forEach((d,i)=>{all+=total(i);spots+=items(i).filter(x=>kind(x[1])==="sight").length});
 $("stats").innerHTML=
  `<div class="stat hot"><b>${big}</b><small>${small}</small></div>`+
  `<div class="stat"><b class="num">≈${fmt(all)}</b><small>TWD งบต่อคนทั้งทริป</small></div>`+
  `<div class="stat"><b class="num">${spots}</b><small>สถานที่ใน ${DAYS.length} วัน</small></div>`+
  `<div class="stat"><b class="num">05:00 → 14:00</b><small>${esc(TRIP.arrive)} · ${esc(TRIP.depart)}</small></div>`;
}

/* ---------- Day nav ---------- */
function route(){
 $("route").innerHTML=DAYS.map((x,i)=>`<button class="dn" type="button" data-i="${i}" aria-pressed="${i===S.day}" style="--c:${x.color}">
  <span class="dn-d num">${x.date.slice(8)}</span><span class="dn-w">${esc(x.wd)}${i===ti?'<span class="today">TODAY</span>':""}</span><span class="dn-a">${esc(x.area)}</span></button>`).join("");
}

/* ---------- Day detail ---------- */
function day(){
 const x=DAYS[S.day],it=items(S.day);
 $("day").style.setProperty("--c",x.color);
 $("dh").innerHTML=`<div class="dh-num num">${x.date.slice(8)}</div>
  <div><p class="dh-wd">วัน${esc(x.wd)} · ${Number(x.date.slice(8))} ธ.ค. 2026 · <span id="doneCnt">ทำแล้ว ${doneCount(S.day)}/${it.length}</span></p><h2>${esc(x.name)}</h2></div>
  <p class="dh-blurb">${esc(x.blurb)}</p>`;
 // re-trigger entrance animation
 const dh=$("dh");dh.style.animation="none";void dh.offsetWidth;dh.style.animation="";

 const o=$("opt");o.hidden=!x.alt;
 if(x.alt)o.innerHTML=[["A","แผน A · Keelung → Jiufen"],["B","แผน B · + Yehliu Geopark"]].map(([k,l])=>`<button type="button" data-alt="${k}" aria-pressed="${S.alt===k}">${l}</button>`).join("");

 const cash=sumBy(S.day,"cash")+sumBy(S.day,"mix"),ez=sumBy(S.day,"ez"),card=sumBy(S.day,"card"),tot=cash+ez+card||1;
 const parts=[["เงินสด",cash,"var(--cash)"],["EasyCard",ez,"var(--ez)"],["บัตร",card,"var(--card)"]].filter(p=>p[1]>0);
 $("est").innerHTML=`<div class="b-top"><span>งบวันนี้ต่อคน</span><span class="num">≈${fmt(total(S.day))}<small>TWD</small></span></div>
  <div class="bar" role="img" aria-label="${parts.map(p=>`${p[0]} ${fmt(p[1])}`).join(", ")}">${parts.map(p=>`<i style="flex-grow:${p[1]/tot};background:${p[2]}"></i>`).join("")}</div>
  <ul class="legend">${parts.map(p=>`<li><span class="sw" style="background:${p[2]}"></span>${p[0]} <span class="num">${fmt(p[1])}</span></li>`).join("")}</ul>`;

 let nowIdx=-1;
 if(S.day===ti)it.forEach((e,i)=>{if(e[0]<=nowHM)nowIdx=i});

 $("sched").innerHTML=it.map(([t,w,n,p,c],i)=>{
  const k=kind(w);
  const chip=p?`<span class="pay ${PAY[p][1]}">${PAY[p][0]}${c?` <span class="num">${fmt(c)}</span>`:""}</span>`:"";
  const map=(k==="sight"||k==="food")&&/[A-Za-z]{3}/.test(w)?`<a class="map" href="${mapUrl(w)}" target="_blank" rel="noopener">${svg("pin")}แผนที่</a>`:"";
  const tag=i===nowIdx?'<span class="now-tag">NOW</span>':"";
  const key=doneKey(S.day,it[i]),dn=!!S.done[key];
  return `<li class="ev ${k}${i===nowIdx?" now":""}${dn?" done":""}" style="--i:${i}"><time class="num">${t}</time><button type="button" class="dot" role="checkbox" aria-checked="${dn}" aria-label="ทำแล้ว: ${esc(w)}" data-done="${esc(key)}"></button>
   <div class="card"><span class="ico">${svg(k)}</span><div><h3>${esc(w)}${tag}</h3>${n?`<p>${esc(n)}</p>`:""}${chip||map?`<div class="meta">${chip}${map}</div>`:""}</div></div></li>`;
 }).join("");
}

/* ---------- Wallet ---------- */
const acct=id=>W().accts.find(a=>a.id===id);
const acctName=id=>{const a=acct(id);return a?a.name:"(บัตรที่ลบแล้ว)"};
function balances(w0){
 const bal={},used={},inflow={};let spent=0;
 for(const a of w0.accts){bal[a.id]=a.start;used[a.id]=0;inflow[a.id]=0}
 for(const e of w0.log){
  if(e.k==="pay"){spent+=e.a;if(e.from in bal){bal[e.from]-=e.a;used[e.from]+=e.a}}
  else if(e.k==="move"){if(e.from in bal)bal[e.from]-=e.a;if(e.to in bal){bal[e.to]+=e.a;inflow[e.to]+=e.a}}
  else if(e.k==="add"){if(e.to in bal){bal[e.to]+=e.a;inflow[e.to]+=e.a}}
 }
 return {bal,used,inflow,spent};
}
/* Fill a <select> with accounts, keeping the current choice when it still exists */
function fillSel(sel,list){
 const v=sel.value;
 sel.innerHTML=list.map(a=>`<option value="${esc(a.id)}">${esc(a.name)}</option>`).join("");
 if(list.some(a=>a.id===v))sel.value=v;
}
function formMode(){
 const k=$("kind").value,all=W().accts,bal=all.filter(a=>a.type!=="credit");
 $("fromL").hidden=k==="add";$("toL").hidden=k==="pay";
 $("fromTxt").textContent=k==="pay"?"จ่ายด้วย":"จาก";
 fillSel($("from"),k==="pay"?all:bal);
 fillSel($("to"),bal);
 if(k==="move"&&$("to").value===$("from").value){const o=bal.find(a=>a.id!==$("from").value);if(o)$("to").value=o.id}
}
function wallet(){
 const w0=W(),{bal,used,inflow,spent}=balances(w0),ae=document.activeElement;
 $("wSel").innerHTML=S.wallets.map((x,i)=>`<option value="${i}"${i===S.w?" selected":""}>${esc(x.name)}</option>`).join("")+'<option value="new">+ เพิ่มกระเป๋าใหม่</option>';
 if(ae!==$("wName"))$("wName").value=w0.name;
 $("delWallet").disabled=S.wallets.length<2;

 $("bals").innerHTML=w0.accts.map(a=>{
  const c=TYPES[a.type][1],id=esc(a.id);
  if(a.type==="credit")return `<div class="bal" style="--c:${c}"><small>${esc(a.name)} ใช้ไป</small><div class="num">${fmt(used[a.id])}</div><small class="unit">TWD</small><button class="link" type="button" data-edit="${id}">แก้ไข</button></div>`;
  const pct=Math.max(0,Math.min(100,bal[a.id]/(a.start+inflow[a.id]||1)*100));
  return `<div class="bal" style="--c:${c}"><small>${esc(a.name)} เหลือ</small><div class="num">${fmt(bal[a.id])}</div><div class="meter"><i style="width:${pct}%"></i></div><button class="link" type="button" data-edit="${id}">ตั้งต้น ${fmt(a.start)} · แก้ยอด</button></div>`;
 }).join("")+'<button class="bal add" type="button" data-add>+ เพิ่มบัตร</button>';

 $("spentAll").textContent=`ใช้ไปแล้ว ${fmt(spent)} TWD`;
 const stored=w0.accts.filter(a=>a.type!=="credit");
 const left=stored.reduce((s,a)=>s+bal[a.id],0);
 let need=0;for(let i=S.day;i<DAYS.length;i++)need+=total(i);
 const w=$("warn");
 if(left<need){w.hidden=false;w.textContent=`งบที่เหลือตามแพลนตั้งแต่ ${DAYS[S.day].d} ประมาณ ${fmt(need)} TWD ยังขาดอีกราว ${fmt(need-left)} ควรกด ATM เพิ่ม`}
 else w.hidden=true;

 /* Settings: account list (not rebuilt while someone is typing in it) */
 if(!$("accts").contains(ae))$("accts").innerHTML=w0.accts.map(a=>`<li data-id="${esc(a.id)}">
  <label class="nm">ชื่อบัตร<input data-f="name" type="text" maxlength="30" value="${esc(a.name)}"></label>
  <button type="button" class="x" data-delacct aria-label="ลบบัตร ${esc(a.name)}">×</button>
  <label>ชนิด<select data-f="type">${Object.entries(TYPES).map(([k,[l]])=>`<option value="${k}"${k===a.type?" selected":""}>${l}</option>`).join("")}</select></label>
  ${a.type==="credit"?'<span></span>':`<label>ยอดตั้งต้น (TWD)<input data-f="start" type="number" inputmode="decimal" min="0" step="1" value="${a.start}"></label>`}
 </li>`).join("");
 $("startInfo").textContent=`ยอดตั้งต้น: ${stored.map(a=>`${a.name} ${fmt(a.start)}`).join(" + ")} = ${fmt(stored.reduce((s,a)=>s+a.start,0))} TWD`;
 $("thb").value=w0.thb;$("rate").value=w0.rate;
 $("conv").textContent=`${fmt(w0.thb)} บาท ÷ ${w0.rate} ≈ ${fmt(w0.thb/w0.rate)} TWD`;
 $("useConv").disabled=!w0.accts.some(a=>a.type==="cash");

 if(!$("f").contains(ae)||ae===$("amt")||ae===$("note"))formMode();

 const title={pay:"จ่าย",move:"เติม / โอน",add:"รับเงินเข้า"};
 $("log").innerHTML=w0.log.slice().reverse().map(e=>{
  const sub=e.k==="pay"?acctName(e.from):e.k==="move"?`${acctName(e.from)} → ${acctName(e.to)}`:`เข้า ${acctName(e.to)}`;
  const sign=e.k==="pay"?"−":e.k==="add"?"+":"⇄";
  return `<li><span>${esc(e.n||title[e.k]||"")}<small>${esc(sub)} · ${esc(e.t)}</small></span><span class="num${e.k==="add"?" in":""}">${sign}${fmt(e.a)}</span><button type="button" data-del="${esc(e.id)}" aria-label="ลบรายการ">×</button></li>`}).join("");
 $("empty").hidden=w0.log.length>0;
}

/* ---------- Tips ---------- */
const tipCards=list=>list.map(([k,t,p])=>`<article class="tip t-${k}"><span class="ico">${svg(k)}</span><h3>${esc(t)}</h3><p>${esc(p)}</p></article>`).join("");
function tips(){
 $("tips").innerHTML=tipCards(TIPS);
 $("flightRules").innerHTML=tipCards(FLIGHT_RULES);
 $("imm").innerHTML=IMMIGRATION.map(([q,a,th])=>`<article class="tip qa"><p class="q" lang="en">${esc(q)}</p><p class="a" lang="en">${esc(a)}</p><p>${esc(th)}</p></article>`).join("");
 $("immNote").innerHTML=`<span class="ico">${svg("passport")}</span><p>${esc(IMMIGRATION_NOTE)}</p>`;
}

function render(){route();day();wallet();hero();save()}

/* ---------- Events ---------- */
$("route").addEventListener("click",ev=>{
 const b=ev.target.closest("[data-i]");if(!b)return;
 S.day=+b.dataset.i;render();
 b.scrollIntoView({block:"nearest",inline:"center"});
 if($("day").getBoundingClientRect().top<0)$("day").scrollIntoView({block:"start"});
});
$("sched").addEventListener("click",ev=>{
 const b=ev.target.closest("[data-done]");if(!b)return;
 const k=b.dataset.done,on=!S.done[k];
 if(on)S.done[k]=true;else delete S.done[k];
 b.setAttribute("aria-checked",on);b.closest(".ev").classList.toggle("done",on);
 $("doneCnt").textContent=`ทำแล้ว ${doneCount(S.day)}/${items(S.day).length}`;
 save();
});
$("opt").addEventListener("click",ev=>{const b=ev.target.closest("[data-alt]");if(!b)return;S.alt=b.dataset.alt;render()});
$("f").addEventListener("submit",ev=>{
 ev.preventDefault();
 const a=parseFloat($("amt").value);if(!(a>0))return;
 const k=$("kind").value,d=new Date();
 const e={id:String(d.getTime()),k,a,n:$("note").value.trim(),t:`${DAYS[S.day].d} ${pad(d.getHours())}:${pad(d.getMinutes())}`};
 if(k!=="add")e.from=$("from").value;
 if(k!=="pay")e.to=$("to").value;
 if((k!=="add"&&!e.from)||(k!=="pay"&&!e.to)||(k==="move"&&e.from===e.to))return;
 W().log.push(e);
 $("amt").value="";$("note").value="";render();$("amt").focus();
});
$("kind").addEventListener("change",formMode);
$("from").addEventListener("change",()=>{if($("kind").value==="move")formMode()});
$("log").addEventListener("click",ev=>{const b=ev.target.closest("[data-del]");if(!b)return;W().log=W().log.filter(e=>e.id!==b.dataset.del);render()});
$("thb").addEventListener("change",ev=>{const v=parseFloat(ev.target.value);if(v>=0){W().thb=v;render()}});
$("rate").addEventListener("change",ev=>{const v=parseFloat(ev.target.value);if(v>0){W().rate=v;render()}});
$("useConv").addEventListener("click",()=>{const c=W().accts.find(a=>a.type==="cash");if(c){c.start=Math.round(W().thb/W().rate);render()}});
const openSet=el=>{const p=$("setPanel");p.open=true;p.scrollIntoView({block:"nearest"});if(el){el.focus();if(el.select)el.select()}};

/* Accounts (cards) */
const addAcct=()=>{
 const a=mkAcct(`บัตร ${W().accts.length+1}`,"ez");W().accts.push(a);
 if(document.activeElement)document.activeElement.blur();
 render();
 openSet($("accts").querySelector(`[data-id="${a.id}"] [data-f="name"]`));
};
$("bals").addEventListener("click",ev=>{
 if(ev.target.closest("[data-add]"))return addAcct();
 const b=ev.target.closest("[data-edit]");if(!b)return;
 const li=$("accts").querySelector(`[data-id="${b.dataset.edit}"]`);
 openSet(li&&(li.querySelector('[data-f="start"]')||li.querySelector('[data-f="name"]')));
});
$("addAcct").addEventListener("click",addAcct);
$("accts").addEventListener("change",ev=>{
 const el=ev.target,li=el.closest("[data-id]");if(!li)return;
 const a=acct(li.dataset.id);if(!a)return;
 const f=el.dataset.f;
 if(f==="name"){const v=el.value.trim();if(v)a.name=v;else el.value=a.name}
 else if(f==="type"){if(TYPES[el.value])a.type=el.value;el.blur()} // blur so the row re-renders (start field shows/hides)
 else if(f==="start"){const v=parseFloat(el.value);if(v>=0)a.start=v;else el.value=a.start}
 render();
});
$("accts").addEventListener("click",ev=>{
 const b=ev.target.closest("[data-delacct]");if(!b)return;
 if(W().accts.length<2)return;
 if(!b.dataset.armed){b.dataset.armed="1";b.textContent="ลบ?";b.classList.add("armed");setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent="×";b.classList.remove("armed")}},3000);return}
 W().accts=W().accts.filter(a=>a.id!==b.closest("[data-id]").dataset.id);
 b.blur();render();
});

/* Wallet picker */
$("wSel").addEventListener("change",ev=>{
 if(ev.target.value==="new"){
  S.wallets.push(mkWallet(`กระเป๋า ${S.wallets.length+1}`,{rate:W().rate,thb:0,accts:defAccts(0,0)}));
  S.w=S.wallets.length-1;render();openSet($("wName"));
 }else{S.w=+ev.target.value;render()}
});
$("wName").addEventListener("input",ev=>{const v=ev.target.value.trim();if(v){W().name=v;wallet();save()}});
$("wName").addEventListener("change",ev=>{if(!ev.target.value.trim())ev.target.value=W().name});

/* Two-tap confirm for destructive buttons */
function confirmBtn(btn,label,fn){
 let armed=false,t;
 btn.addEventListener("click",()=>{
  if(!armed){armed=true;btn.textContent="กดอีกครั้งเพื่อยืนยัน";t=setTimeout(()=>{armed=false;btn.textContent=label},3000);return}
  clearTimeout(t);armed=false;btn.textContent=label;fn();
 });
}
confirmBtn($("clear"),"ล้างรายการทั้งหมด",()=>{W().log=[];render()});
confirmBtn($("delWallet"),"ลบกระเป๋านี้",()=>{
 if(S.wallets.length<2)return;
 S.wallets.splice(S.w,1);S.w=Math.max(0,S.w-1);render();
});

tips();
render();
}
