export const ROLES=["super_admin","manager","coordinator","finance"];

export const PHASES=[
  {key:"T7_PARTICIPANTS",title:"Before programme · Participants",group:"before"},
  {key:"T7_MATERIALS",title:"Before programme · Materials & trainer",group:"before"},
  {key:"T1_VENUE",title:"Before programme · Venue & logistics",group:"before"},
  {key:"DURING_OPS",title:"During programme",group:"during"},
  {key:"AFTER_T7",title:"After programme",group:"after"},
  {key:"HRDC_COMPLIANCE",title:"HRDC compliance",group:"compliance"}
];

export const CONTACT_ROLES=["Client PIC","Client Emergency","Venue PIC","Lead Trainer (On-site)","Backup Trainer"];
export const blankContacts=()=>CONTACT_ROLES.map(role=>({role,name:"",position:"",mobile:"",email:""}));

export const readiness=items=>{
  const applicable=(items||[]).filter(x=>x.is_applicable!==false);
  return applicable.length?Math.round(applicable.filter(x=>x.is_completed).length/applicable.length*100):0;
};

export function checklistProgress(items){
  const applicable=(items||[]).filter(x=>x.is_applicable!==false);
  return {total:applicable.length,done:applicable.filter(x=>x.is_completed).length,na:(items||[]).filter(x=>x.is_applicable===false).length,percent:readiness(items)};
}

export function getAlerts(p,commercial=null){
  const contacts=Array.isArray(p.contacts)?p.contacts:[];
  const missing=["Client PIC","Venue PIC"].filter(role=>{
    const c=contacts.find(x=>x.role===role);
    return !c?.name?.trim()||!c?.mobile?.trim();
  }).map(role=>role+" name/mobile missing");
  if(commercial && !commercial.po_received) missing.push("PO not received");
  return missing;
}

export function generateCode(clientName,date=new Date()){
  const d=new Date(date+"T00:00:00");
  const initials=(clientName||"CLIENT").replace(/[^a-z0-9 ]/gi,"").split(/\s+/).filter(Boolean).map(x=>x[0]).join("").toUpperCase().slice(0,4)||"CL";
  return `MA-${String(d.getFullYear()).slice(-2)}${String(d.getMonth()+1).padStart(2,"0")}-${initials}${String(Math.floor(Math.random()*90)+10}`;
}

export const money=value=>new Intl.NumberFormat("en-MY",{style:"currency",currency:"MYR"}).format(Number(value||0));
export const phaseFor=key=>PHASES.find(p=>p.key===key);
