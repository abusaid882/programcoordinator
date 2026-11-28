export const ROLES=["super_admin","programme_manager","coordinator","finance"];
export const PHASES=[
 {key:"PRE_PROGRAMME",title:"Pre-programme",subtitle:"Planning and confirmations"},
 {key:"MATERIALS",title:"Materials & trainers",subtitle:"Learning materials and trainer readiness"},
 {key:"VENUE",title:"Venue & logistics",subtitle:"Room and equipment preparation"},
 {key:"ONLINE_SETUP",title:"Online setup",subtitle:"Virtual delivery checks"},
 {key:"ONSITE_SETUP",title:"On-site setup",subtitle:"Physical delivery checks"},
 {key:"HRDC_COMPLIANCE",title:"HRDC compliance",subtitle:"Grant compliance"},
 {key:"POST_PROGRAMME",title:"Post-programme",subtitle:"Close-out and finance"}
];
export const CONTACT_ROLES=["Client PIC","Client Emergency","Venue PIC","Lead Trainer (On-site)","Backup Trainer"];
export const blankContacts=()=>CONTACT_ROLES.map(role=>({role,name:"",position:"",mobile:"",email:""}));
export const readiness=items=>{const applicable=(items||[]).filter(x=>x.is_applicable!==false);return applicable.length?Math.round(applicable.filter(x=>x.is_completed).length/applicable.length*100):0;};
export function getAlerts(p){const contacts=Array.isArray(p.contacts)?p.contacts:[];const missing=["Client PIC","Venue PIC"].filter(role=>{const c=contacts.find(x=>x.role===role);return !c?.name?.trim()||!c?.mobile?.trim();}).map(role=>role+" name/mobile missing");const start=p.start_date?new Date(p.start_date+"T00:00:00"):null;const days=start?Math.ceil((start-new Date(new Date().toDateString()))/86400000):999;if(!p.po_received&&(p.status==="Confirmed"||(days>=0&&days<=7)))missing.push("PO not received");return missing;}
export function generateCode(clientName,date=new Date()){const d=new Date(date+"T00:00:00");const initials=(clientName||"CLIENT").replace(/[^a-z0-9 ]/gi,"").split(/\s+/).filter(Boolean).map(x=>x[0]).join("").toUpperCase().slice(0,4)||"CL";return `MA-${String(d.getFullYear()).slice(-2)}${String(d.getMonth()+1).padStart(2,"0")}-${initials}${String(Math.floor(Math.random()*90)+10)}`;}
export const money=value=>new Intl.NumberFormat("en-MY",{style:"currency",currency:"MYR"}).format(Number(value||0));
