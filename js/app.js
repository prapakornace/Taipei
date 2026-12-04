/* App logic: state, rendering, wallet. Depends on js/data.js (PAY, DAYS). */
{
const P=PAY,D=DAYS;
const KEY="tw-trip-wallet-v1";
let S={day:0,alt:"A",thb:5000,rate:1.05,log:[]};
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s)S=Object.assign(S,s)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const fmt=n=>Math.round(n).toLocaleString("en-US");
const pad=n=>String(n).padStart(2,"0");
const now=new Date();
const todayStr=`${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;
const ti=D.findIndex(x=>x.date===todayStr);
if(ti>=0)S.day=ti;
const items=i=>D[i].alt&&S.alt==="B"?D[i].itemsB:D[i].items;
const total=i=>items(i).reduce((a,x)=>a+x[4],0);
const sumBy=(i,k)=>items(i).filter(x=>x[3]===k).reduce((a,x)=>a+x[4],0);

function route(){
 $("route").innerHTML=D.map((x,i)=>`<button class="stop" type="button" data-i="${i}" aria-pressed="${i===S.day}"><i class="dot"></i><b>${x.d}</b><span class="num">≈${fmt(total(i))}</span></button>`).join("");
}
function day(){
 const x=D[S.day],it=items(S.day);
 $("dayTitle").textContent=`${x.d} ธ.ค. · ${x.name}`;
 $("daySub").textContent=`ประมาณ ${fmt(total(S.day))} TWD ต่อคน`;
 const o=$("opt");o.hidden=!x.alt;
 if(x.alt)o.innerHTML=[["A","แผน A: Keelung → Jiufen"],["B","แผน B: + Yehliu"]].map(([k,l])=>`<button type="button" data-alt="${k}" aria-pressed="${S.alt===k}">${l}</button>`).join("");
 $("sched").innerHTML=it.map(([t,w,n,p,c])=>{
  const chip=p?`<span class="pay ${P[p][1]}">${P[p][0]}${c?` <span class="num">${fmt(c)}</span>`:""}</span>`:"";
  return `<li><span class="t num">${t}</span><span class="w">${esc(w)}</span>${chip}${n?`<span class="n">${esc(n)}</span>`:""}</li>`}).join("");
 const cash=sumBy(S.day,"cash")+sumBy(S.day,"mix"),ez=sumBy(S.day,"ez"),card=sumBy(S.day,"card");
 $("est").innerHTML=`<span>เตรียมเงินสด <span class="num" style="color:var(--cash)">${fmt(cash)}</span></span><span>EasyCard <span class="num" style="color:var(--ez)">${fmt(ez)}</span></span>${card?`<span>บัตร <span class="num" style="color:var(--card)">${fmt(card)}</span></span>`:""}`;
}
function wallet(){
 const start=S.thb/S.rate;
 let cash=start,ez=0,spent=0;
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
 let need=0;for(let i=S.day;i<D.length;i++)need+=total(i);
 const w=$("warn");
 if(cash+ez<need){w.hidden=false;w.textContent=`งบที่เหลือตามแพลนตั้งแต่ ${D[S.day].d} ประมาณ ${fmt(need)} TWD ยังขาดอีกราว ${fmt(need-cash-ez)} ควรกด ATM เพิ่ม`}
 else w.hidden=true;
 $("startInfo").textContent=`เงินตั้งต้น ≈ ${fmt(start)} TWD`;
 $("thb").value=S.thb;$("rate").value=S.rate;
 const lbl={cash:"เงินสด",ez:"EasyCard",card:"บัตร",topup:"เติม EasyCard",atm:"กด ATM"};
 $("log").innerHTML=S.log.slice().reverse().map(e=>{
  const sign=e.k==="atm"||e.k==="topup"?"+":"−";
  return `<li><span>${esc(e.n||lbl[e.k])}<small>${lbl[e.k]} · ${esc(e.t)}</small></span><span class="num">${sign}${fmt(e.a)}</span><button type="button" data-del="${esc(e.id)}" aria-label="ลบรายการ">×</button></li>`}).join("");
 $("empty").hidden=S.log.length>0;
}
function render(){route();day();wallet();save()}

$("route").addEventListener("click",ev=>{const b=ev.target.closest("[data-i]");if(!b)return;S.day=+b.dataset.i;render()});
$("opt").addEventListener("click",ev=>{const b=ev.target.closest("[data-alt]");if(!b)return;S.alt=b.dataset.alt;render()});
$("f").addEventListener("submit",ev=>{
 ev.preventDefault();
 const a=parseFloat($("amt").value);if(!(a>0))return;
 const d=new Date();
 S.log.push({id:String(d.getTime()),k:$("kind").value,a,n:$("note").value.trim(),t:`${D[S.day].d} ${pad(d.getHours())}:${pad(d.getMinutes())}`});
 $("amt").value="";$("note").value="";render();$("amt").focus();
});
$("log").addEventListener("click",ev=>{const b=ev.target.closest("[data-del]");if(!b)return;S.log=S.log.filter(e=>e.id!==b.dataset.del);render()});
$("thb").addEventListener("change",ev=>{const v=parseFloat(ev.target.value);if(v>=0){S.thb=v;render()}});
$("rate").addEventListener("change",ev=>{const v=parseFloat(ev.target.value);if(v>0){S.rate=v;render()}});
let armed=false;
$("clear").addEventListener("click",ev=>{
 if(!armed){armed=true;ev.target.textContent="กดอีกครั้งเพื่อยืนยัน";setTimeout(()=>{armed=false;ev.target.textContent="ล้างรายการทั้งหมด"},3000);return}
 S.log=[];armed=false;ev.target.textContent="ล้างรายการทั้งหมด";render();
});
render();
}
