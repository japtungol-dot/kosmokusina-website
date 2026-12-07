/**
 * Kosmokusina: receives signups and preorders from the website and writes them to this Google Sheet.
 * Signups go into your existing waitlist tab; preorders go into a new "Orders" tab.
 * Setup steps are in SETUP.md.
 */
const WAITLIST_GID  = 597741904;   // the tab of your existing waitlist (the number after gid= in the sheet URL)
const ORDER_HEADERS = ["Timestamp", "Name", "Email", "Phone", "City", "Address", "Notes", "Quantity", "Total (PHP)", "GCash reference", "Status"];

function doPost(e) {
  const p = (e && e.parameter) || {};
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (p.type === "order") {
      const sh = getOrdersSheet_(ss);
      sh.appendRow([new Date(), p.name, p.email, p.phone, p.city, p.address, p.notes, p.quantity, p.total, p.gcash_ref, "Pending verification"]);
    } else if (p.type === "signup") {
      const email = String(p.email || "").trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return out_("invalid email");
      const sh = getWaitlistSheet_(ss);
      // Columns: A = Timestamp, B = Email (same as your earlier responses)
      const existing = sh.getLastRow() > 1 ? sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().flat().map(v => String(v).trim().toLowerCase()) : [];
      if (existing.indexOf(email) === -1) sh.appendRow([new Date(), email]);
    } else {
      return out_("unknown type");
    }
    return out_("ok");
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return out_("Kosmokusina sheet endpoint is running"); }

function getWaitlistSheet_(ss) {
  const found = ss.getSheets().filter(s => s.getSheetId() === WAITLIST_GID)[0];
  if (found) return found;
  let sh = ss.getSheetByName("Signups") || ss.insertSheet("Signups");   // fallback if the tab was renamed or deleted
  if (sh.getLastRow() === 0) { sh.appendRow(["Timestamp", "Email"]); sh.setFrozenRows(1); }
  return sh;
}

function getOrdersSheet_(ss) {
  let sh = ss.getSheetByName("Orders");
  if (!sh) sh = ss.insertSheet("Orders");
  if (sh.getLastRow() === 0) { sh.appendRow(ORDER_HEADERS); sh.setFrozenRows(1); }
  return sh;
}

function out_(text) { return ContentService.createTextOutput(text); }
