/* App logic: state, rendering, wallet. Depends on js/data.js (PAY, DAYS, TRIP, TIPS). */
{
const KEY="tw-trip-wallet-v1";
let S={day:0,alt:"A",thb:5000,rate:1.05,start:null,ez0:0,log:[]};
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s)S=Object.assign(S,s)}catch(e){}
/* Starting cash in TWD: set directly, or derived from THB ÷ rate (older saves have no `start`) */
if(!(S.start>=0))S.start=Math.round(S.thb/S.rate);
if(!(S.ez0>=0))S.ez0=0;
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
  <div><p class="dh-wd">วัน${esc(x.wd)} · ${Number(x.date.slice(8))} ธ.ค. 2026</p><h2>${esc(x.name)}</h2></div>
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
  return `<li class="ev ${k}${i===nowIdx?" now":""}" style="--i:${i}"><time class="num">${t}</time><span class="dot"></span>
   <div class="card"><span class="ico">${svg(k)}</span><div><h3>${esc(w)}${tag}</h3>${n?`<p>${esc(n)}</p>`:""}${chip||map?`<div class="meta">${chip}${map}</div>`:""}</div></div></li>`;
 }).join("");
}

/* ---------- Wallet ---------- */
function wallet(){
 const start=S.start;
 let cash=start,ez=S.ez0,spent=0;
 for(const e of S.log){
  if(e.k==="cash"){cash-=e.a;spent+=e.a}
  else if(e.k==="ez"){ez-=e.a;spent+=e.a}
  else if(e.k==="card")spent+=e.a;
  else if(e.k==="topup"){cash-=e.a;ez+=e.a}
  else if(e.k==="atm")cash+=e.a;
 }
 $("cashLeft").textContent=fmt(cash);
 $("ezLeft").textContent=fmt(ez);
 $("spentAll").textContent=`ใช้ไปแล้ว ${fmt(spent)} TWD`;
 const atm=S.log.filter(e=>e.k==="atm").reduce((a,e)=>a+e.a,0);
 $("cashBar").style.width=Math.max(0,Math.min(100,cash/(start+atm||1)*100))+"%";
 let need=0;for(let i=S.day;i<DAYS.length;i++)need+=total(i);
 const w=$("warn");
 if(cash+ez<need){w.hidden=false;w.textContent=`งบที่เหลือตามแพลนตั้งแต่ ${DAYS[S.day].d} ประมาณ ${fmt(need)} TWD ยังขาดอีกราว ${fmt(need-cash-ez)} ควรกด ATM เพิ่ม`}
 else w.hidden=true;
 $("startInfo").textContent=`ยอดตั้งต้น: เงินสด ${fmt(start)} + EasyCard ${fmt(S.ez0)} = ${fmt(start+S.ez0)} TWD`;
 $("startLbl").textContent=`ตั้งต้น ${fmt(start)}`;
 const ae=document.activeElement;
 if(ae!==$("cashStart"))$("cashStart").value=S.start;
 if(ae!==$("ezStart"))$("ezStart").value=S.ez0;
 $("thb").value=S.thb;$("rate").value=S.rate;
 $("conv").textContent=`${fmt(S.thb)} บาท ÷ ${S.rate} ≈ ${fmt(S.thb/S.rate)} TWD`;
 const lbl={cash:"เงินสด",ez:"EasyCard",card:"บัตร",topup:"เติม EasyCard",atm:"กด ATM"};
 $("log").innerHTML=S.log.slice().reverse().map(e=>{
  const inflow=e.k==="atm"||e.k==="topup";
  return `<li><span>${esc(e.n||lbl[e.k])}<small>${lbl[e.k]} · ${esc(e.t)}</small></span><span class="num${inflow?" in":""}">${inflow?"+":"−"}${fmt(e.a)}</span><button type="button" data-del="${esc(e.id)}" aria-label="ลบรายการ">×</button></li>`}).join("");
 $("empty").hidden=S.log.length>0;
}

/* ---------- Tips ---------- */
function tips(){
 $("tips").innerHTML=TIPS.map(([k,t,p])=>`<article class="tip t-${k}"><span class="ico">${svg(k)}</span><h3>${esc(t)}</h3><p>${esc(p)}</p></article>`).join("");
}

function render(){route();day();wallet();hero();save()}

/* ---------- Events ---------- */
$("route").addEventListener("click",ev=>{
 const b=ev.target.closest("[data-i]");if(!b)return;
 S.day=+b.dataset.i;render();
 b.scrollIntoView({block:"nearest",inline:"center"});
 if($("day").getBoundingClientRect().top<0)$("day").scrollIntoView({block:"start"});
});
$("opt").addEventListener("click",ev=>{const b=ev.target.closest("[data-alt]");if(!b)return;S.alt=b.dataset.alt;render()});
$("f").addEventListener("submit",ev=>{
 ev.preventDefault();
 const a=parseFloat($("amt").value);if(!(a>0))return;
 const d=new Date();
 S.log.push({id:String(d.getTime()),k:$("kind").value,a,n:$("note").value.trim(),t:`${DAYS[S.day].d} ${pad(d.getHours())}:${pad(d.getMinutes())}`});
 $("amt").value="";$("note").value="";render();$("amt").focus();
});
$("log").addEventListener("click",ev=>{const b=ev.target.closest("[data-del]");if(!b)return;S.log=S.log.filter(e=>e.id!==b.dataset.del);render()});
$("cashStart").addEventListener("change",ev=>{const v=parseFloat(ev.target.value);if(v>=0){S.start=v;render()}else ev.target.value=S.start});
$("ezStart").addEventListener("change",ev=>{const v=parseFloat(ev.target.value);if(v>=0){S.ez0=v;render()}else ev.target.value=S.ez0});
$("thb").addEventListener("change",ev=>{const v=parseFloat(ev.target.value);if(v>=0){S.thb=v;render()}});
$("rate").addEventListener("change",ev=>{const v=parseFloat(ev.target.value);if(v>0){S.rate=v;render()}});
$("useConv").addEventListener("click",()=>{S.start=Math.round(S.thb/S.rate);render()});
$("editStart").addEventListener("click",()=>{const p=$("setPanel");p.open=true;p.scrollIntoView({block:"nearest"});$("cashStart").focus();$("cashStart").select()});
let armed=false;
$("clear").addEventListener("click",ev=>{
 if(!armed){armed=true;ev.target.textContent="กดอีกครั้งเพื่อยืนยัน";setTimeout(()=>{armed=false;ev.target.textContent="ล้างรายการทั้งหมด"},3000);return}
 S.log=[];armed=false;ev.target.textContent="ล้างรายการทั้งหมด";render();
});

tips();
render();
}
