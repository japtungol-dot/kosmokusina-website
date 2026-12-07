/* ===== CONFIG: change these two lines when you connect your services ===== */
const SIGNUP_ENDPOINT = "https://formspree.io/f/YOUR_SIGNUP_FORM_ID";   // email signup
const ORDER_ENDPOINT  = "https://formspree.io/f/YOUR_ORDER_FORM_ID";    // preorder requests
/* ========================================================================= */

// Reusable JSON form poster
async function postForm(url, data){
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify(data)
  });
  if(!res.ok) throw new Error("Request failed");
  return res;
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
      if(SIGNUP_ENDPOINT.includes("YOUR_SIGNUP_FORM_ID")) throw new Error("not configured");
      await postForm(SIGNUP_ENDPOINT, { email, source: "kosmokusina-website" });
      msg.textContent = "You're on the list. See you in orbit!"; msg.className = "form-msg ok";
      form.reset();
    }catch(err){
      msg.textContent = err.message === "not configured"
        ? "Signup isn't connected yet (set SIGNUP_ENDPOINT in js/main.js)."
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
    car.scrollTo({ left: cards[idx].offsetLeft - car.offsetLeft, behavior: "smooth" });
  }
  function sync(){
    const mid = car.scrollLeft + car.clientWidth / 2;
    cards.forEach((c, i) => {
      if(mid >= c.offsetLeft - car.offsetLeft && mid < c.offsetLeft - car.offsetLeft + c.offsetWidth) idx = i;
    });
    dots.forEach((d, i) => d.classList.toggle("on", i === idx));
  }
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

/* ---------- checkout ---------- */
const co = document.getElementById("checkout-form");
if(co){
  const PRICE = 0, SHIP = 0;                     // TODO: set your real price and shipping
  const qtyEl = document.getElementById("qty");
  const fmt = n => "₱" + n.toLocaleString("en-PH", { minimumFractionDigits: 2 });
  function totals(){
    const q = +qtyEl.textContent;
    document.getElementById("sub").textContent = fmt(PRICE * q);
    document.getElementById("ship").textContent = fmt(SHIP);
    document.getElementById("total").textContent = fmt(PRICE * q + SHIP);
  }
  document.getElementById("minus").addEventListener("click", () => { qtyEl.textContent = Math.max(1, +qtyEl.textContent - 1); totals(); });
  document.getElementById("plus").addEventListener("click", () => { qtyEl.textContent = Math.min(20, +qtyEl.textContent + 1); totals(); });
  totals();

  const msg = document.getElementById("co-msg");
  co.addEventListener("submit", async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(co));
    data.quantity = +qtyEl.textContent;
    const btn = co.querySelector("button[type=submit]"); btn.disabled = true;
    try{
      if(ORDER_ENDPOINT.includes("YOUR_ORDER_FORM_ID")) throw new Error("not configured");
      await postForm(ORDER_ENDPOINT, data);
      co.innerHTML = "<h2>Thank you!</h2><p>Your preorder request is in. We'll email you shortly with payment details.</p>";
    }catch(err){
      msg.textContent = err.message === "not configured"
        ? "Orders aren't connected yet (set ORDER_ENDPOINT in js/main.js)."
        : "Something went wrong. Please try again.";
      msg.className = "form-msg err"; btn.disabled = false;
    }
  });
}
