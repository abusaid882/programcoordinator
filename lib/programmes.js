export const ROLES = ["Programme Manager", "Coordinator", "Finance"];
export const PHASES = [
  { key: "T7_PARTICIPANTS", title: "T-7 Participants", subtitle: "Before programme · Participants" },
  { key: "T7_MATERIALS", title: "T-7 Materials & Trainer", subtitle: "Before programme · Materials and trainer" },
  { key: "T1_VENUE", title: "T-1 Venue & Logistics", subtitle: "Before programme · Venue and logistics" },
  { key: "HRDC_COMPLIANCE", title: "HRDC Compliance", subtitle: "Grant compliance" },
  { key: "DURING_OPS", title: "During Programme", subtitle: "Daily execution" },
  { key: "AFTER_T7", title: "After T+7", subtitle: "Post-programme close-out" }
];
export const CONTACT_ROLES = ["Client PIC", "Client Emergency", "Venue PIC", "Lead Trainer (On-site)", "Backup Trainer"];
export const blankContacts = () => CONTACT_ROLES.map(role => ({ role, name: "", position: "", mobile: "", email: "" }));
export const readiness = items => {
  const applicable = (items || []).filter(x => x.is_applicable !== false);
  return applicable.length ? Math.round(applicable.filter(x => x.is_completed).length / applicable.length * 100) : 0;
};
export function getAlerts(p) {
  const contacts = Array.isArray(p.contacts) ? p.contacts : [];
  const missing = ["Client PIC", "Venue PIC"].filter(role => {
    const c = contacts.find(x => x.role === role);
    return !c?.name?.trim() || !c?.mobile?.trim();
  }).map(role => role + " name/mobile missing");
  const start = p.start_date ? new Date(p.start_date + "T00:00:00") : null;
  const days = start ? Math.ceil((start - new Date(new Date().toDateString())) / 86400000) : 999;
  if (!p.po_received && (p.status === "Confirmed" || (days >= 0 && days <= 7))) missing.push("PO not received");
  return missing;
}
export function generateCode(clientName, date = new Date()) {
  const d = new Date(date);
  const initials = (clientName || "CLIENT").replace(/[^a-z0-9 ]/gi, "").split(/\s+/).filter(Boolean).map(x => x[0]).join("").toUpperCase().slice(0, 4) || "CL";
  return `MA-${String(d.getFullYear()).slice(-2)}${String(d.getMonth()+1).padStart(2,"0")}-${initials}${String(Math.floor(Math.random()*90)+10)}`;
}
export const money = value => new Intl.NumberFormat("en-MY", { style: "currency", currency: "MYR" }).format(Number(value || 0));