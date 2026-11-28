export const ROLES=["super_admin","manager","coordinator","finance"];
export const PHASES=[
 {key:"T7_PARTICIPANTS",title:"Before programme · Participants",group:"before"},
 {key:"T7_MATERIALS",title:"Before programme · Materials & trainer",group:"before"},
 {key:"T1_VENUE",title:"Before programme · Venue & logistics",group:"before"},
 {key:"ONLINE_SETUP",title:"Online delivery setup",group:"before"},
 {key:"DURING_OPS",title:"During programme",group:"during"},
 {key:"AFTER_T7",title:"After programme",group:"after"},
 {key:"HRDC_COMPLIANCE",title:"HRDC compliance",group:"compliance"}
];
export const CONTACT_ROLES=["Client PIC","Client Emergency","Venue PIC","Lead Trainer (On-site)","Backup Trainer"];
export const blankContacts=()=>CONTACT_ROLES.map(role=>({role,name:"",position:"",mobile:"",email:""}));
const BASE_CHECKLIST=[
 ["T7_PARTICIPANTS","Participant list received"],["T7_PARTICIPANTS","Attendance form / QR ready"],["T7_PARTICIPANTS","Name tags ready"],["T7_PARTICIPANTS","Joining info + WA group sent"],["T7_PARTICIPANTS","Reminder sent (T-3, T-1)"],["T7_PARTICIPANTS","Dietary needs collected"],["T7_PARTICIPANTS","Email Reminder for Internal"],
 ["T7_MATERIALS","Trainer slides finalised"],["T7_MATERIALS","Participant slides / handouts"],["T7_MATERIALS","Exercises & assessment ready"],["T7_MATERIALS","Evaluation form ready"],["T7_MATERIALS","Certificates prepared (Hard / Soft Copy)"],["T7_MATERIALS","Trainer briefed & contactable"],["T7_MATERIALS","Travel / stay / claim arranged"],["T7_MATERIALS","Chocolate"],["T7_MATERIALS","A4 paper & Marker Pen"],
 ["T1_VENUE","Venue & room confirmed"],["T1_VENUE","Parking info + visitor pass"],["T1_VENUE","Security clearance (if any)"],["T1_VENUE","Projector, HDMI, audio, internet tested"],["T1_VENUE","Meals: breakfast, breaks, lunch"],["T1_VENUE","Bunting / signage / photos (if required)"],["T1_VENUE","Welcome Note (Printed)"],["T1_VENUE","Safety video to play"],
 ["ONLINE_SETUP","Online meeting link created"],["ONLINE_SETUP","Host and co-host assigned"],["ONLINE_SETUP","Audio, camera and screen-share tested"],["ONLINE_SETUP","Participant joining instructions tested"],["ONLINE_SETUP","Breakout rooms / recording settings confirmed"],
 ["DURING_OPS","Attendance captured (each day)"],["DURING_OPS","Photos taken (Upload to Telegram)"],["DURING_OPS","Evaluation forms collected"],["DURING_OPS","Issues logged / trainer report"],
 ["AFTER_T7","Attendance finalised"],["AFTER_T7","Certificates issued"],["AFTER_T7","DO signed by client"],["AFTER_T7","Invoice submitted"],["AFTER_T7","Payment follow-up scheduled"],["AFTER_T7","Photos archived"],["AFTER_T7","Programme report done"],
 ["HRDC_COMPLIANCE","HRDC Grant ID approved"],["HRDC_COMPLIANCE","Trainer TTT certificate verified"],["HRDC_COMPLIANCE","JD14 official attendance log prepared"]
];
export function buildChecklistTemplate(deliveryMode="Physical",isHrdcGrant=false){
 let sort=0;
 return BASE_CHECKLIST.map(([phase,item_label])=>{
  sort+=1;
  let applicable=true;
  if(phase==="T1_VENUE"&&deliveryMode==="Online")applicable=false;
  if(phase==="ONLINE_SETUP"&&deliveryMode==="Physical")applicable=false;
  if(phase==="HRDC_COMPLIANCE")applicable=!!isHrdcGrant;
  return {phase,item_label,is_applicable:applicable,is_completed:false,item_note:null,sort_order:sort};
 });
}
export const readiness=items=>{const applicable=(items||[]).filter(x=>x.is_applicable!==false);return applicable.length?Math.round(applicable.filter(x=>x.is_completed).length/applicable.length*100):0;};
export function checklistProgress(items){const applicable=(items||[]).filter(x=>x.is_applicable!==false);return {total:applicable.length,done:applicable.filter(x=>x.is_completed).length,na:(items||[]).filter(x=>x.is_applicable===false).length,percent:readiness(items)};}
export function getAlerts(p,commercial=null){
 const contacts=Array.isArray(p.contacts)?p.contacts:[];
 const required=p.delivery_mode==="Online"?["Client PIC"]:["Client PIC","Venue PIC"];
 const missing=required.filter(role=>!contacts.some(c=>c.role===role&&c.name?.trim()&&c.mobile?.trim())).map(role=>role+" name/mobile missing");
 if(commercial&&!commercial.po_received&&p.status!=="Completed"){
  const start=p.start_date?new Date(p.start_date+"T00:00:00"):null;
  const days=start?Math.ceil((start-new Date(new Date().toDateString()))/86400000):999;
  if(p.status==="Confirmed"||(days>=0&&days<=7))missing.push("PO not received");
 }
 return missing;
}

export function generateCode(clientName,date=new Date()){const d=date instanceof Date?date:new Date(date+"T00:00:00");const initials=(clientName||"CLIENT").replace(/[^a-z0-9 ]/gi,"").split(/\s+/).filter(Boolean).map(x=>x[0]).join("").toUpperCase().slice(0,4)||"CL";return "MA-"+String(d.getFullYear()).slice(-2)+String(d.getMonth()+1).padStart(2,"0")+"-"+initials+String(Math.floor(Math.random()*90)+10);}
export const money=value=>new Intl.NumberFormat("en-MY",{style:"currency",currency:"MYR"}).format(Number(value||0));
export const phaseFor=key=>PHASES.find(p=>p.key===key);
