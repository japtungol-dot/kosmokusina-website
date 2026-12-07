/* ===== CONFIG: edit these values ===== */
const SHEETS_ENDPOINT = "https://script.google.com/macros/s/AKfycbzB-oe5BezK4oQY-bQbTW0qWTg4QKBF66akNtPuigU7KFVE7zB2vSj5Lfn9tsElPL3YeQ/exec";  // Google Apps Script web app URL (see apps-script/SETUP.md)
const PRICE           = 339;                                 // price per pouch in PHP
const GCASH_NUMBER    = "0966 659 1020";                     // your GCash number
const GCASH_NAME      = "Kosmokusina";                       // name on the GCash account
/* ====================================== */

const sheetsReady = () => !SHEETS_ENDPOINT.includes("PASTE_YOUR");

// Sends a row to Google Sheets through the Apps Script web app.
// Apps Script doesn't allow reading the reply from another site, so we send with no-cors:
// a network failure still throws, but we can't read the script's own response.
async function sendToSheet(type, data){
  if(!sheetsReady()) throw new Error("not configured");
  const body = new URLSearchParams({ type, ...data });
  await fetch(SHEETS_ENDPOINT, { method: "POST", mode: "no-cors", body });
}

/* ---------- email signup ---------- */
document.querySelectorAll("form[data-signup]").forEach(form => {
  const msg = form.parentElement.querySelector(".form-msg");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const email = form.email.value.trim();
    if(form.website && form.website.value) return;           // honeypot: bots fill this in
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){
      msg.textContent = "Please enter a valid email."; msg.className = "form-msg err"; return;
    }
    const btn = form.querySelector("button"); btn.disabled = true;
    try{
      await sendToSheet("signup", { email, source: "kosmokusina-website" });
      msg.textContent = "You're on the list. See you in orbit!"; msg.className = "form-msg ok";
      form.reset();
    }catch(err){
      msg.textContent = err.message === "not configured"
        ? "Signup isn't connected yet (set SHEETS_ENDPOINT in js/main.js)."
        : "Something went wrong. Please try again.";
      msg.className = "form-msg err";
    }finally{ btn.disabled = false; }
  });
});

/* ---------- target-market carousel ---------- */
const car = document.querySelector(".carousel");
if(car){
  const cards = [...car.children];
  const dotsBox = document.querySelector(".dots");
  cards.forEach((_, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", "Go to card " + (i + 1));
    b.addEventListener("click", () => go(i));
    dotsBox.appendChild(b);
  });
  const dots = [...dotsBox.children];
  let idx = 0;
  function go(i){
    idx = (i + cards.length) % cards.length;                  // wraps around at both ends
    const c = cards[idx];
    car.scrollTo({ left: c.offsetLeft - (car.clientWidth - c.offsetWidth) / 2, behavior: "smooth" });
  }
  function sync(){
    const mid = car.scrollLeft + car.clientWidth / 2;
    let best = 0, bestDist = Infinity;
    cards.forEach((c, i) => {
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
      if(d < bestDist){ bestDist = d; best = i; }
    });
    idx = best;
    cards.forEach((c, i) => c.classList.toggle("active", i === idx));
    dots.forEach((d, i) => d.classList.toggle("on", i === idx));
  }
  cards.forEach((c, i) => c.addEventListener("click", () => { if(i !== idx) go(i); }));
  car.addEventListener("scroll", () => requestAnimationFrame(sync));
  document.querySelector(".arrow.prev").addEventListener("click", () => go(idx - 1));
  document.querySelector(".arrow.next").addEventListener("click", () => go(idx + 1));
  document.addEventListener("keydown", e => {
    if(e.key === "ArrowLeft") go(idx - 1);
    if(e.key === "ArrowRight") go(idx + 1);
  });
  sync();
}

/* ---------- technology tabs ---------- */
const techCopy = {
  "Freeze-drying": "Food is frozen, then placed in a vacuum where the ice turns straight into vapor (sublimation), leaving the food dry but with its structure intact. It keeps flavor, color, and nutrients far better than heat drying, and the food stays shelf-stable without preservatives. The food is already cooked and dried, so adding hot water rehydrates it instantly.",
  "Rehydration": "Just add hot water. Because the food is already cooked, it rehydrates in minutes back to its original texture and flavor, with no stove or equipment needed.",
  "Shelf-life": "With almost all moisture removed, freeze-dried adobo stays safe and flavorful for a long time with no refrigeration and no preservatives.",
  "Sustainability": "Lightweight, shelf-stable food means less spoilage and lighter shipping, and sourcing from Philippine farmers keeps value in the communities that grow the food."
};
const tabs = document.querySelectorAll(".tabs button");
const copy = document.getElementById("tech-copy");
tabs.forEach(t => t.addEventListener("click", () => {
  tabs.forEach(x => x.classList.remove("on")); t.classList.add("on");
  copy.textContent = techCopy[t.textContent.trim()];
}));

/* ---------- checkout (GCash) ---------- */
const co = document.getElementById("checkout-form");
if(co){
  const qtyEl = document.getElementById("qty");
  const fmt = n => "₱" + n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const total = () => PRICE * +qtyEl.textContent;
  function render(){
    document.getElementById("sub").textContent = fmt(total());
    document.getElementById("total").textContent = fmt(total());
    document.getElementById("pay-amount").textContent = fmt(total());
  }
  document.getElementById("gcash-num").textContent = GCASH_NUMBER;
  document.getElementById("gcash-name").textContent = GCASH_NAME;
  document.getElementById("minus").addEventListener("click", () => { qtyEl.textContent = Math.max(1, +qtyEl.textContent - 1); render(); });
  document.getElementById("plus").addEventListener("click", () => { qtyEl.textContent = Math.min(20, +qtyEl.textContent + 1); render(); });
  render();

  const msg = document.getElementById("co-msg");
  co.addEventListener("submit", async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(co));
    data.quantity = +qtyEl.textContent;
    data.total = total();
    const btn = co.querySelector("button[type=submit]"); btn.disabled = true;
    try{
      await sendToSheet("order", data);
      co.innerHTML = "<h2>Thank you!</h2><p style='margin-top:12px'>We've received your preorder and will confirm by email once we verify your GCash payment.</p>";
    }catch(err){
      msg.textContent = err.message === "not configured"
        ? "Orders aren't connected yet (set SHEETS_ENDPOINT in js/main.js)."
        : "Something went wrong. Please try again.";
      msg.className = "form-msg err"; btn.disabled = false;
    }
  });
}
