/*
 * Trip data — edit this file to change the itinerary.
 *
 * PAY: payment method -> [label, CSS class]
 * DAYS: one entry per day
 *   d     short label shown on the route bar
 *   date  YYYY-MM-DD (auto-selects today when the trip is on)
 *   name  day title
 *   items [time, what, note, payMethod (key of PAY or null), est. cost TWD]
 *   wd/area/color/blurb  display info (color = MRT-line accent)
 *   alt   true if the day has plan B in itemsB
 */
const PAY={cash:["เงินสด","p-cash"],ez:["EasyCard","p-ez"],card:["บัตร","p-card"],free:["ฟรี","p-free"],mix:["เงินสด/EZ","p-cash"]};
const DAYS=[
 {d:"ส. 5",date:"2026-12-05",name:"เมืองเก่าและ Ximending",wd:"เสาร์",area:"Old Town",color:"#d7192f",blurb:"เริ่มทริปตั้งแต่เช้ามืด อนุสรณ์เจียงไคเช็ก วัดหลงซาน ตรอกเก่า Bopiliao แล้วปิดวันที่ซีเหมินติง",items:[
  ["05:00","ลงเครื่อง ตรวจคนเข้าเมือง รับกระเป๋า","ซื้อ EasyCard ที่สนามบิน ค่าบัตรประมาณ 100","cash",100],
  ["07:00","Airport MRT → Taipei Main Station","Express จาก A12/A13 ไป A1 ประมาณ 36–39 นาที","ez",160],
  ["08:00","ไปโรงแรม ฝากกระเป๋า","",null,0],
  ["08:30","อาหารเช้า","","cash",80],
  ["09:00","Chiang Kai-shek Memorial Hall","MRT R08/G10 Exit 5 · 10:30 ชมพิธีเปลี่ยนเวรทหาร","free",0],
  ["11:00","Longshan Temple","MRT สายเขียวไป Ximen ต่อสายน้ำเงิน","ez",30],
  ["12:15","Bopiliao Historical Block","เดินจากวัด 5–10 นาที","free",0],
  ["13:00","Ximending และ Red House","สตรีทฟู้ดและอาหารกลางวัน","cash",300],
  ["16:30","กลับโรงแรม เช็กอิน พักผ่อน","",null,0],
  ["18:00","หม่าล่าบุฟเฟต์ Tian Wai Tian","ถามร้านว่ารับบัตรเดบิตไหม","cash",800],
  ["20:00","เดินเล่น Ximending กลางคืน","","cash",100]]},
 {d:"อา. 6",date:"2026-12-06",name:"Songshan, Taipei 101, Xinyi",wd:"อาทิตย์",area:"Xinyi",color:"#0070bd",blurb:"สวนครีเอทีฟซงซาน ตึก 101 หมู่บ้านทหารเก่า แล้วขึ้นเขาช้างดูเมืองตอนพระอาทิตย์ตก",items:[
  ["07:00","Taipei North Gate","ถ่ายรูป 15–20 นาที แล้วเดินไป MRT Beimen (G13)","free",0],
  ["08:00","Songshan Cultural and Creative Park","G13 → Ximen → BL17 Exit 5","ez",30],
  ["10:00","Taipei 101 และ Chun Shui Tang","MRT ไป R03 Exit 4","mix",250],
  ["12:00","อาหารกลางวันแถว Xinyi","ห้างรับบัตร","card",250],
  ["12:45","Fubon Art Museum","เดิน แท็กซี่ หรือรถบัส","mix",120],
  ["13:45","Four Four South Village","","mix",120],
  ["15:15","Elephant Mountain Trail","เดินขึ้นบันได ถ่ายรูป","free",0],
  ["16:45","Takemura Izakaya Photo Spot","แนะนำแท็กซี่ ทันแสงเย็น","mix",150],
  ["17:15","เดินเล่นย่าน Xinyi","Taipei 101, Breeze Nanshan, ATT 4 FUN","card",300],
  ["21:00","กดเงินสดที่ 7-Eleven","เตรียมเงินสดสำหรับวันที่ 7–8","cash",0]]},
 {d:"จ. 7",date:"2026-12-07",name:"Keelung และ Jiufen",wd:"จันทร์",area:"Keelung · Jiufen",color:"#008659",blurb:"ออกนอกเมืองไปทะเลเหนือ เกาะเหอผิง ท่าเรือสีรุ้งเจิ้งปิน แล้วขึ้นเขาไปเมืองโคมแดงจิ่วเฟิ่น",alt:true,items:[
  ["06:45","อาหารเช้า ไป Taipei Main Station","","cash",80],
  ["07:30","รถไฟ TRA ไป Keelung","40–60 นาที แล้วต่อบัส 101","ez",60],
  ["09:00","Heping Island Park","ค่าเข้าประมาณ 80–120","cash",120],
  ["11:00","Zhengbin Fishing Port","บัส 101 หรือสายที่ผ่าน Zhengbin","ez",15],
  ["11:30","อาหารทะเล Keelung","","cash",300],
  ["12:30","Agenna Shipyard","","free",0],
  ["13:00","บัส 788 ไป Jiufen","หรือ 965","ez",30],
  ["14:00","Jiufen Old Street","Taro Balls, Fish Balls, A-Mei Tea House","cash",400],
  ["18:30","บัส 965 กลับ Taipei","เที่ยวสุดท้าย 21:00 ไปต่อคิวก่อน 30 นาที","ez",100]],
 itemsB:[
  ["06:00","อาหารเช้า ไป Taipei Bus Station","","cash",80],
  ["06:30","Kuo-Kuang 1815 ไป Yehliu","1–1.5 ชม. ลงป้าย 野柳","ez",100],
  ["08:00","Yehliu Geopark","ค่าเข้า NT$120 เปิด 08:00–17:00","cash",120],
  ["10:00","บัส 790 → Keelung ต่อบัส 101","","ez",50],
  ["11:15","Heping Island Park","ค่าเข้าประมาณ 80–120","cash",120],
  ["12:15","Zhengbin Fishing Port และอาหารกลางวัน","","cash",300],
  ["13:45","บัส 788 ไป Jiufen","หรือ 965","ez",30],
  ["15:15","Jiufen Old Street","ร้านส่วนใหญ่รับแต่เงินสด","cash",400],
  ["18:00","บัส 965 กลับ Taipei","เที่ยวสุดท้าย 21:00 ไปต่อคิวก่อน 30 นาที","ez",100]]},
 {d:"อ. 8",date:"2026-12-08",name:"Wulai",wd:"อังคาร",area:"Wulai",color:"#a8721f",blurb:"หมู่บ้านชาวอตายัลกลางหุบเขา นั่งรถรางเล็ก ชมน้ำตก แล้วนั่งกระเช้าข้ามหุบ",items:[
  ["07:00","อาหารเช้า","","cash",80],
  ["08:00","MRT ไป Xindian ต่อบัส 849","30–40 นาทีขึ้นกับรถติด","ez",60],
  ["09:30","Wulai Old Street","ไส้กรอกพื้นเมือง ข้าวเหนียวไม้ไผ่","cash",150],
  ["10:15","Wulai Atayal Museum","","free",0],
  ["11:30","Wulai Scenic Trolley","ประมาณ 50 ต่อเที่ยว","cash",50],
  ["12:00","Wulai Waterfall","","free",0],
  ["13:00","Yun Hsien Resort และกระเช้า","ราคาประมาณ เช็กหน้างาน","cash",250],
  ["14:30","อาหารและเดินเล่น","","cash",200],
  ["16:30","บัส 849 กลับ Taipei Main","ออกจาก Wulai ไม่เกิน 19:00–19:30","ez",60],
  ["18:30","อาหารเย็น","","cash",200]]},
 {d:"พ. 9",date:"2026-12-09",name:"วันกลับ",wd:"พุธ",area:"Fly home",color:"#8246af",blurb:"เดินสวน 228 ตอนเช้า ใช้เงินใน EasyCard ให้หมด แล้วนั่ง Airport MRT ไปสนามบิน",items:[
  ["07:00","อาหารเช้า","","mix",100],
  ["08:00","228 Peace Memorial Park","","free",0],
  ["10:00","เช็กเอาต์","",null,0],
  ["10:45","ใช้เงิน EasyCard ที่ 7-Eleven","ของฝาก ขนม ให้เหลือไว้ 160","ez",200],
  ["11:30","Airport MRT Express","","ez",160],
  ["12:30","เช็กอิน รอขึ้นเครื่อง","ร้านในสนามบินรับบัตร","card",0]]}
];

const TRIP={start:"2026-12-05T05:00:00+08:00",end:"2026-12-09T14:00:00+08:00",arrive:"ถึงเถาหยวน ส. 5 ธ.ค. 05:00",depart:"บินกลับ พ. 9 ธ.ค. 14:00"};

/* [icon, title, text] — icon is a key of ICON in app.js */
const TIPS=[
 ["cash","เงินสดคือพระเอก","ตลาด ร้านริมทาง Jiufen, Wulai, Zhengbin และค่าเข้าสถานที่ ส่วนใหญ่รับแต่เงินสด"],
 ["transit","EasyCard ใบเดียวจบ","ซื้อที่สนามบิน ใช้กับ MRT, TRA, รถบัส, 7-Eleven, FamilyMart และแท็กซี่บางคัน"],
 ["atm","กด ATM คืนวันที่ 6","ใช้บัตรเดบิต Visa ที่ 7-Eleven ก่อนออกนอกเมือง ถ้าตู้ถามให้คิดเป็นบาท ให้ปฏิเสธแล้วเลือก TWD"],
 ["card","K PLUS สแกน UnionPay","ใช้ได้เฉพาะร้านที่มีป้าย 銀聯 ซึ่งมีน้อย เก็บไว้เป็นตัวสำรอง ส่วน LINE Pay จากไทยน่าจะใช้ไม่ได้"],
 ["flight","เหลือ 160 ไว้วันกลับ","ก่อนเข้า Airport MRT วันกลับ EasyCard ต้องเหลืออย่างน้อย 160 TWD"],
 ["ban","ห้ามพกหมูเข้าไต้หวัน","หมูหยอง แหนม ไส้กรอก หรือผลิตภัณฑ์จากหมูทุกชนิด โดนปรับหนักมาก"]
];

/* ข้อห้ามบนเครื่องบิน / ศุลกากร — [icon, title, text] */
const FLIGHT_RULES=[
 ["battery","พาวเวอร์แบงก์ไว้ถือขึ้นเครื่อง","ห้ามใส่กระเป๋าโหลด ไม่เกิน 100Wh (ราว 27,000mAh) และสายการบินส่วนใหญ่ห้ามชาร์จหรือใช้บนเครื่อง"],
 ["liquid","ของเหลวไม่เกิน 100 ml","กระเป๋าถือ ขวดละไม่เกิน 100 ml ใส่ถุงใสรวมไม่เกิน 1 ลิตร ครีม เจล สเปรย์ นับเป็นของเหลว"],
 ["ban","ห้ามบุหรี่ไฟฟ้าเด็ดขาด","ไต้หวันห้ามนำเข้าบุหรี่ไฟฟ้าและน้ำยาทุกชนิด โดนยึดและปรับหนัก ห้ามสูบบนเครื่องทุกกรณี"],
 ["ban","ห้ามเนื้อสัตว์ ผลไม้สด","นอกจากหมูแล้ว เนื้อสัตว์ทุกชนิด ผลไม้สด ต้นไม้ เมล็ดพันธุ์ ก็ห้าม ทิ้งในถังที่สนามบินก่อนผ่านด่านได้"],
 ["sharp","ของมีคมไว้กระเป๋าโหลด","มีดพับ กรรไกรใบยาว ที่ตัดเล็บแบบมีใบมีด ใส่กระเป๋าโหลด ไฟแช็กพกติดตัวได้ 1 อัน ห้ามโหลด"],
 ["cash","เงินสดเกินต้องสำแดง","เกิน 100,000 TWD หรือเทียบเท่า 10,000 USD ต้องสำแดงที่ช่องแดง ยาประจำตัวพกพร้อมฉลากหรือใบแพทย์"]
];

/* ตอบคำถาม ตม. — [คำถาม, ตัวอย่างคำตอบ, คำแปล/คำแนะนำ] */
const IMMIGRATION=[
 ["What is the purpose of your visit?","Sightseeing. I'm here on holiday.","มาทำอะไร → มาเที่ยว ตอบสั้นๆ ห้ามบอกว่ามาทำงาน"],
 ["How long will you stay?","Five days. I fly back on December 9th.","อยู่กี่วัน → 5 วัน กลับวันที่ 9 ธ.ค."],
 ["Where are you staying?","At [ชื่อโรงแรม] in Taipei. Here is my booking.","พักที่ไหน → ยื่นใบจองโรงแรมให้ดู"],
 ["Do you have a return ticket?","Yes, here it is.","มีตั๋วขากลับไหม → เปิดตั๋วในมือถือหรือพิมพ์ไว้"],
 ["Are you traveling alone?","No, I'm with my friends. / Yes, alone.","มากับใคร → ตอบตามจริง"],
 ["How much money do you have?","About 20,000 Taiwan dollars, plus my credit card.","มีเงินเท่าไร → บอกยอดคร่าวๆ และบอกว่ามีบัตรเครดิต"],
 ["Have you been to Taiwan before?","No, this is my first time. / Yes, once before.","เคยมาไหม → ตอบตามจริง"],
 ["What do you do in Thailand?","I'm an office worker. / I'm a student.","ทำงานอะไร → แสดงว่ามีงานที่ไทยต้องกลับไป"]
];
const IMMIGRATION_NOTE="กรอก Taiwan Arrival Card ออนไลน์ก่อนบิน (ฟรี เว็บ niaspeed.immigration.gov.tw) เตรียมใบจองโรงแรมและตั๋วขากลับไว้ในมือถือ ตอบสั้น สุภาพ ตรงคำถาม ถ้าฟังไม่ทันพูดว่า \"Sorry, could you say that again?\"";
