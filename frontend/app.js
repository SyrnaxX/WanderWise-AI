const API_BASE = "http://127.0.0.1:8000";
const $ = (s) => document.querySelector(s);

function showToast(message) {
  const t = $("#toast");
  t.textContent = message;
  t.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => t.classList.remove("show"), 4000);
}

function escapeHTML(v) {
  return String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"})[c]);
}

async function apiRequest(endpoint, options = {}) {
  let response;
  try {
    response = await fetch(API_BASE + endpoint, {
      ...options,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    });
  } catch {
    throw new Error("Cannot connect to FastAPI. Check that your backend is running.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const d = data.detail;
    throw new Error((Array.isArray(d) ? d.map(x => x.msg).join(", ") : d) || data.error || `Server error: ${response.status}`);
  }
  return data;
}

/* ---------- NAV ---------- */
$("#menuButton").addEventListener("click", () => $("#navLinks").classList.toggle("open"));
document.querySelectorAll("#navLinks a").forEach(a => a.addEventListener("click", () => $("#navLinks").classList.remove("open")));

/* ---------- SCROLL EFFECTS ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: .12 });
document.querySelectorAll(".reveal").forEach((el, i) => {
  el.style.transitionDelay = (i % 4) * 90 + "ms";
  io.observe(el);
});

addEventListener("scroll", () => {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  $("#progress").style.width = (y / h * 100) + "%";
  document.querySelectorAll("[data-speed]").forEach(el => {
    el.style.transform = `translateY(${y * el.dataset.speed}px)`;
  });
}, { passive: true });

/* 3D tilt on destination cards */
document.querySelectorAll(".tilt").forEach(card => {
  card.addEventListener("mousemove", e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    card.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) scale(1.02)`;
  });
  card.addEventListener("mouseleave", () => card.style.transform = "");
});

/* ---------- LEAVES + FIREFLIES CANVAS ---------- */
(function nature() {
  const c = $("#nature"), ctx = c.getContext("2d");
  let W, H, items = [];
  const resize = () => { W = c.width = innerWidth; H = c.height = innerHeight; };
  resize(); addEventListener("resize", resize);
  const colors = ["#7bc47f", "#a5d86f", "#e6c98b", "#4f9a6a", "#d98d4e"];
  const make = (i) => i % 4 === 0
    ? { type: "fly", x: Math.random() * W, y: Math.random() * H, r: 1.5 + Math.random() * 2, p: Math.random() * 6 }
    : { type: "leaf", x: Math.random() * W, y: -20 - Math.random() * H, s: 6 + Math.random() * 9, vy: .5 + Math.random() * 1, a: Math.random() * 6, va: (Math.random() - .5) * .04, p: Math.random() * 6, col: colors[i % colors.length] };
  items = Array.from({ length: 36 }, (_, i) => make(i));
  let t = 0;
  (function loop() {
    ctx.clearRect(0, 0, W, H); t += .02;
    items.forEach((o, i) => {
      if (o.type === "fly") {
        o.x += Math.sin(t + o.p) * .5; o.y += Math.cos(t * .8 + o.p) * .4;
        const g = .4 + Math.sin(t * 2 + o.p) * .4;
        ctx.fillStyle = `rgba(255,236,150,${g})`; ctx.shadowColor = "#ffe27a"; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      } else {
        o.y += o.vy; o.x += Math.sin(t + o.p) * 1.1; o.a += o.va;
        if (o.y > H + 20) Object.assign(o, make(i), { y: -20 });
        ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.a);
        ctx.fillStyle = o.col; ctx.globalAlpha = .75;
        ctx.beginPath(); ctx.moveTo(0, -o.s); ctx.quadraticCurveTo(o.s, 0, 0, o.s); ctx.quadraticCurveTo(-o.s, 0, 0, -o.s); ctx.fill();
        ctx.restore();
      }
    });
    requestAnimationFrame(loop);
  })();
})();

/* ---------- DESTINATION SHORTCUTS ---------- */
document.querySelectorAll("[data-place]").forEach(b => b.addEventListener("click", () => {
  const place = b.dataset.place;
  $("#budgetForm [name=destination]").value = place;
  $("#photoForm [name=destination]").value = place;
  $("#planner").scrollIntoView({ behavior: "smooth" });
  showToast(place + " selected for your journey!");
}));

/* ---------- ITINERARY ---------- */
$("#itineraryForm").addEventListener("submit", async e => {
  e.preventDefault();
  const f = new FormData(e.currentTarget);
  const payload = {
    primary_theme: f.get("primary_theme"),
    trip_duration_days: Number(f.get("trip_duration_days")),
    max_places_per_day: Number(f.get("max_places_per_day")),
    start_location: f.get("start_location").trim()
  };
  const btn = e.currentTarget.querySelector("button");
  btn.disabled = true; btn.textContent = "Growing your journey...";
  try {
    const data = await apiRequest("/generate-itinerary", { method: "POST", body: JSON.stringify(payload) });
    displayItinerary(data);
    $("#itinerarySection").classList.remove("hidden");
    $("#itinerarySection").scrollIntoView({ behavior: "smooth" });
    showToast("Your itinerary has been generated!");
  } catch (err) { showToast(err.message); }
  finally { btn.disabled = false; btn.textContent = "Generate My Itinerary →"; }
});

function displayItinerary(data) {
  const itinerary = data.itinerary || data;
  const box = $("#itineraryResult");
  box.innerHTML = "";
  const days = Object.entries(itinerary).filter(([k, v]) => /^day\s*\d+/i.test(k) && v && typeof v === "object");
  if (!days.length) { box.innerHTML = `<div class="day-card">No day-wise itinerary was found in the API response.</div>`; return; }
  days.forEach(([day, d], i) => {
    const places = Array.isArray(d.places) ? d.places : [];
    const card = document.createElement("article");
    card.className = "day-card";
    card.style.animationDelay = i * 120 + "ms";
    card.innerHTML = `
      <h3>${escapeHTML(day)}</h3>
      <p><span class="status-pill">${d.is_feasible === false ? "Check travel time" : "Suggested travel plan"}</span>
      ${d.total_hours != null ? `<span> ${escapeHTML(d.total_hours)} estimated hours</span>` : ""}</p>
      ${places.map(p => `<div class="place-item"><strong>${escapeHTML(p.place_name || p.name || "Destination")}</strong>
        <small>${escapeHTML(p.category || "")}${p.region ? " · " + escapeHTML(p.region) : ""}</small></div>`).join("")}`;
    box.appendChild(card);
  });
}
$("#printButton").addEventListener("click", () => window.print());

/* ---------- BUDGET ---------- */
$("#budgetForm").addEventListener("submit", async e => {
  e.preventDefault();
  const f = new FormData(e.currentTarget);
  const payload = {
    destination: f.get("destination").trim(),
    travel_style: f.get("travel_style"),
    season: f.get("season"),
    duration_days: Number(f.get("duration_days")),
    group_size: Number(f.get("group_size"))
  };
  const btn = e.currentTarget.querySelector("button");
  btn.disabled = true; btn.textContent = "Calculating your budget...";
  try {
    displayBudget(await apiRequest("/estimate-budget", { method: "POST", body: JSON.stringify(payload) }));
    showToast("Your budget estimate is ready!");
  } catch (err) { showToast(err.message); }
  finally { btn.disabled = false; btn.textContent = "Calculate My Budget →"; }
});

function countUp(el, to) {
  const start = performance.now(), dur = 1400;
  (function step(n) {
    const p = Math.min((n - start) / dur, 1), v = to * (1 - Math.pow(1 - p, 3));
    el.textContent = "₹" + Math.round(v).toLocaleString("en-IN");
    if (p < 1) requestAnimationFrame(step);
  })(start);
}

function displayBudget(data) {
  const r = $("#budgetResult");
  r.classList.remove("hidden");
  if (data.error) { r.innerHTML = `<strong>${escapeHTML(data.error)}</strong>`; return; }
  const amount = data.total_budget_inr, breakdown = data.breakdown || {};
  r.innerHTML = `
    <span class="eyebrow">YOUR ESTIMATED TRIP COST</span>
    <div class="budget-total" id="budgetTotal">${amount != null ? "₹0" : "Estimate received"}</div>
    <p>${escapeHTML(data.destination || "")} · ${escapeHTML(data.duration_days || "")} days · ${escapeHTML(data.group_size || "")} travellers</p>
    <div class="breakdown">${Object.entries(breakdown).map(([k, v], i) => `
      <span style="animation-delay:${i * 100}ms"><strong>${escapeHTML(k.replaceAll("_", " "))}</strong><br>
      ₹${Number(v).toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span>`).join("")}</div>`;
  if (amount != null) countUp($("#budgetTotal"), Number(amount));
  r.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* ---------- PHOTOS ---------- */
$("#photoForm").addEventListener("submit", async e => {
  e.preventDefault();
  const destination = new FormData(e.currentTarget).get("destination").trim();
  const grid = $("#photoResults");
  grid.innerHTML = "<p>Discovering beautiful photographs...</p>";
  try {
    const data = await apiRequest("/search-destination-images?destination=" + encodeURIComponent(destination));
    const photos = Array.isArray(data) ? data : (data.results || data.photos || data.images || []);
    if (!photos.length) { grid.innerHTML = "<p>No photographs were returned.</p>"; return; }
    grid.innerHTML = photos.map((p, i) => {
      const img = p.image_url || p.urls?.regular || p.urls?.small || p.url;
      if (!img) return "";
      const who = p.photographer || p.user?.name || "Unsplash photographer";
      const whoUrl = p.photographer_url || p.user?.links?.html || "https://unsplash.com";
      const pUrl = p.photo_url || p.links?.html || "https://unsplash.com";
      return `<article class="photo-card" style="animation-delay:${i * 90}ms">
        <img src="${escapeHTML(img)}" alt="${escapeHTML(destination)}" loading="lazy">
        <div class="photo-credit">Photo by <a href="${escapeHTML(whoUrl)}" target="_blank" rel="noopener">${escapeHTML(who)}</a> ·
        <a href="${escapeHTML(pUrl)}" target="_blank" rel="noopener">View photo</a></div></article>`;
    }).join("");
    if (!grid.innerHTML.trim()) grid.innerHTML = "<p>No valid image URLs were returned.</p>";
  } catch (err) { grid.innerHTML = ""; showToast(err.message); }
});

/* ---------- SENTIMENT (Review Garden) ---------- */
document.querySelectorAll(".chip").forEach(c => c.addEventListener("click", () => {
  $("#reviewInput").value = c.dataset.sample;
  $("#reviewInput").focus();
}));

function parseSentiment(r) {
  if (typeof r === "string") r = { label: r };
  const raw = r.sentiment ?? r.label ?? r.prediction ?? r.result ?? r.class ?? "";
  const text = String(raw);
  let conf = r.confidence ?? r.score ?? r.probability ?? r.proba;
  if (conf != null) { conf = Number(conf); if (conf > 1) conf /= 100; }
  const neg = /neg|bad|unhappy|0|false/i.test(text) && !/pos/i.test(text);
  const pos = /pos|good|happy|1|true/i.test(text) && !/neg/i.test(text);
  const type = neg ? "neg" : pos ? "pos" : "neu";
  const label = /^[01]$/.test(text) ? (text === "1" ? "Positive" : "Negative") : (text || "Analysed");
  return { type, label, conf };
}

$("#sentimentForm").addEventListener("submit", async e => {
  e.preventDefault();
  const review = $("#reviewInput").value.trim();
  if (!review) return;
  const btn = e.currentTarget.querySelector("button");
  btn.disabled = true; btn.textContent = "Reading the leaves...";
  try {
    // main.py declares `review: str` as a query parameter on this POST route
    const data = await apiRequest("/analyze-sentiment?review=" + encodeURIComponent(review), { method: "POST" });
    const { type, label, conf } = parseSentiment(data);
    const box = $("#sentimentResult"), ring = $("#ringFg");
    box.classList.remove("hidden", "pos", "neg");
    ring.style.strokeDashoffset = 327;
    void box.offsetWidth;
    if (type !== "neu") box.classList.add(type);
    const emoji = $("#plantEmoji");
    emoji.style.animation = "none"; void emoji.offsetWidth; emoji.style.animation = "";
    emoji.textContent = type === "pos" ? "🌸" : type === "neg" ? "🥀" : "🌱";
    $("#sentLabel").textContent = label;
    $("#sentConf").textContent = conf != null && !isNaN(conf)
      ? `${Math.round(conf * 100)}% confidence`
      : type === "pos" ? "A happy traveller!" : type === "neg" ? "This traveller was not pleased." : "Review analysed.";
    const fill = conf != null && !isNaN(conf) ? conf : type === "neu" ? .5 : .9;
    setTimeout(() => ring.style.strokeDashoffset = 327 * (1 - fill), 50);
    showToast("Sentiment analysed!");
  } catch (err) { showToast(err.message); }
  finally { btn.disabled = false; btn.textContent = "Analyse Sentiment →"; }
});
