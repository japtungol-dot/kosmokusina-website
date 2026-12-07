/**
 * Kosmokusina: receives signups and preorders from the website and writes them to this Google Sheet.
 * Setup steps are in SETUP.md.
 */
const SIGNUP_HEADERS = ["Timestamp", "Email", "Source"];
const ORDER_HEADERS  = ["Timestamp", "Name", "Email", "Phone", "City", "Address", "Notes", "Quantity", "Total (PHP)", "GCash reference", "Status"];

function doPost(e) {
  const p = (e && e.parameter) || {};
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (p.type === "order") {
      const sh = getSheet_(ss, "Orders", ORDER_HEADERS);
      sh.appendRow([new Date(), p.name, p.email, p.phone, p.city, p.address, p.notes, p.quantity, p.total, p.gcash_ref, "Pending verification"]);
    } else if (p.type === "signup") {
      const email = String(p.email || "").trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return out_("invalid email");
      const sh = getSheet_(ss, "Signups", SIGNUP_HEADERS);
      const existing = sh.getLastRow() > 1 ? sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().flat() : [];
      if (existing.indexOf(email) === -1) sh.appendRow([new Date(), email, p.source || ""]);
    } else {
      return out_("unknown type");
    }
    return out_("ok");
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return out_("Kosmokusina sheet endpoint is running"); }

function getSheet_(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) { sh.appendRow(headers); sh.setFrozenRows(1); }
  return sh;
}

function out_(text) { return ContentService.createTextOutput(text); }
