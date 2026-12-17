const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];

let data;
let activeRegion = "All";
let activeView = "overview";
let selectedGapCity = "All";
let selectedMapCity = null;
let activeStory = "heart";
let activeSymptom = "chest pain";
let toastTimer;
let shownDoctorCount = 12;

const fmt = n => Number(n || 0).toLocaleString("en-US");
const number = (r, k) => Number(r?.[k] || 0);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const norm = s => String(s || "").trim().toLowerCase();
const isHub = r => String(r.city_tier || "").toLowerCase().includes("tier 1");
const regionCities = () => (data?.cities || []).filter(c => activeRegion === "All" || c.province === activeRegion);
const motionOn = () => document.documentElement.classList.contains("motion-on") && !matchMedia("(prefers-reduced-motion: reduce)").matches;
let mapPoppedOnce = false;

function animateNumber(el, target, formatFn, duration = 680) {
  if (!el) return;
  if (!motionOn() || !isFinite(target)) { el.textContent = formatFn(target); return; }
  const start = performance.now();
  const from = 0;
  if (el._raf) cancelAnimationFrame(el._raf);
  const tick = now => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = formatFn(from + (target - from) * eased);
    if (t < 1) el._raf = requestAnimationFrame(tick);
    else el.textContent = formatFn(target);
  };
  el._raf = requestAnimationFrame(tick);
}

function paintHeroWaffle(hubPct) {
  const host = $("#heroWaffle");
  if (!host) return;
  const hubDots = Math.max(0, Math.min(100, Math.round(hubPct)));
  let html = "";
  for (let i = 0; i < 100; i++) {
    const row = Math.floor(i / 20);
    const col = i % 20;
    const delay = (col * 16) + (row * 42);
    const cls = i < hubDots ? "hub" : "reg";
    html += `<span class="waffle-dot ${cls} pop" style="--d:${delay}ms"></span>`;
  }
  host.innerHTML = html;
}

function initScrollReveal() {
  const targets = $$(".kpi-card, .panel, .story-tabs, .spotlight-card, .case-card");
  if (!("IntersectionObserver" in window) || !motionOn()) return;
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add("in-view");
        io.unobserve(e.target);
      }
    }
  }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
  targets.forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.92) {
      el.classList.add("in-view");
    } else {
      el.classList.add("reveal-target");
      io.observe(el);
    }
  });
}

const STORIES = {
  heart: {
    title: "Heart and breathing symptoms",
    sub: "Across 1,248 medical conditions, chest pain and breathing trouble appear together far more often than by chance.",
    specialty: "cardiologist",
    specialtyLabel: "Cardiologist",
    defaultSymptom: "chest pain",
    pills: ["chest pain", "shortness of breath", "cough", "dizziness"],
    examples: ["Asthma", "Acute respiratory distress syndrome", "Chronic obstructive pulmonary disease", "Heart failure"],
    pairs: [
      { label: "Chest pain + Shortness of breath", lift: 5.5, note: "5.5× more likely together (70% of chest pain entries also list shortness of breath)" },
      { label: "Sneezing + Cough", lift: 6.7, note: "6.7× more likely together (89% of sneezing entries also list cough)" },
      { label: "Shortness of breath + Fatigue", lift: 2.3, note: "2.3× more likely together across cardiopulmonary conditions" }
    ]
  },
  mental: {
    title: "Mental health symptoms",
    sub: "Anxiety and depression form the single strongest symptom link in the entire 1,248-condition dataset.",
    specialty: "psychologist",
    specialtyLabel: "Psychologist",
    defaultSymptom: "anxiety",
    pills: ["anxiety", "depression", "fatigue", "headache"],
    examples: ["Generalized anxiety disorder", "Major depressive disorder", "Panic disorder", "Post-traumatic stress disorder"],
    pairs: [
      { label: "Anxiety + Depression", lift: 8.4, note: "8.4× more likely together (strongest pair in the entire dataset)" },
      { label: "Depression + Fatigue", lift: 2.4, note: "Commonly co-listed in mood and chronic fatigue conditions" },
      { label: "Anxiety + Dizziness", lift: 2.1, note: "Frequently appear together in stress and panic conditions" }
    ]
  },
  stomach: {
    title: "Stomach and digestive symptoms",
    sub: "Digestive symptoms cluster tightly around four core complaints: nausea, vomiting, diarrhea, and abdominal pain.",
    specialty: "gastroenterologist",
    specialtyLabel: "Gastroenterologist",
    defaultSymptom: "nausea",
    pills: ["nausea", "vomiting", "diarrhea", "abdominal pain"],
    examples: ["Acute cholecystitis", "Gastroenteritis", "Amebiasis", "Peptic ulcer disease"],
    pairs: [
      { label: "Diarrhea + Nausea + Abdominal pain + Vomiting", lift: 6.7, note: "6.7× more likely together across enteric and GI conditions" },
      { label: "Abdominal pain + Nausea + Diarrhea + Fever", lift: 6.2, note: "6.2× more likely together in acute digestive infections" },
      { label: "Fever + Vomiting + Abdominal pain", lift: 5.1, note: "5.1× more likely together in acute systemic and GI illness" }
    ]
  }
};

function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2300);
}

function setView(view) {
  activeView = view;
  $$(".view").forEach(v => v.classList.toggle("active", v.id === `view-${view}`));
  $$(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.view === view));
  $$(".mobile-nav button[data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === view));
  $("#crumbTitle").textContent = view === "finder" ? "Find a specialist" : "Healthcare gaps";
  window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
}
$$("[data-view]").forEach(b => b.addEventListener("click", () => setView(b.dataset.view)));

function initTheme() {
  const saved = localStorage.getItem("symptomap-theme");
  if (saved) document.documentElement.dataset.theme = saved;
  syncThemeLabel();
  $("#themeToggle").addEventListener("click", toggleTheme);
  $("#mobileTheme").addEventListener("click", toggleTheme);
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("symptomap-theme", next);
  syncThemeLabel();
}

function syncThemeLabel() {
  const dark = document.documentElement.dataset.theme === "dark";
  $("#themeLabel").textContent = dark ? "Light mode" : "Dark mode";
  $("#themeIcon").textContent = dark ? "☼" : "◐";
  $("#mobileTheme").innerHTML = `<span>${dark ? "☼" : "◐"}</span>${dark ? "Light" : "Theme"}`;
}

function fillFilters() {
  const regions = [...new Set(data.cities.map(c => c.province))].sort((a, b) => a.localeCompare(b));
  for (const r of regions) {
    const op = document.createElement("option");
    op.value = r;
    op.textContent = r;
    $("#provinceFilter").append(op);
  }
  const cities = [...data.cities].sort((a, b) => a.city_display.localeCompare(b.city_display));
  for (const c of cities) {
    for (const sel of ["#gapCityFilter", "#doctorCity"]) {
      const op = document.createElement("option");
      op.value = c.city;
      op.textContent = c.city_display;
      $(sel).append(op);
    }
  }
  const specs = [...new Map(data.doctors.map(d => [d.specialty, d.specialty_display])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  for (const [key, label] of specs) {
    const op = document.createElement("option");
    op.value = key;
    op.textContent = label;
    $("#doctorSpecialty").append(op);
  }
}

function paintOverview() {
  const cities = regionCities();
  const hubCities = cities.filter(isHub);
  const regional = cities.filter(c => !isHub(c));
  const allCount = cities.reduce((s, c) => s + number(c, "total_listed_doctors"), 0);
  const hubCount = hubCities.reduce((s, c) => s + number(c, "total_listed_doctors"), 0);
  const restCount = regional.reduce((s, c) => s + number(c, "total_listed_doctors"), 0);
  const share = allCount ? (hubCount / allCount) * 100 : 0;
  const hubAvg = hubCities.length ? hubCount / hubCities.length : 0;
  const regAvg = regional.length ? restCount / regional.length : 0;
  const ratio = regAvg ? hubAvg / regAvg : 0;
  const gapCount = data.gaps.filter(g => activeRegion === "All" || g.province === activeRegion).length;

  animateNumber($("#hubShare"), share, v => `${v.toFixed(1)}%`, 760);
  $("#hubCountLabel").textContent = hubCities.length;
  $("#cityCoverageLabel").textContent = `${cities.length} cities`;
  $("#regionalGapLabel").textContent = `${regional.length} regional cities`;
  $("#otherCityLabel").textContent = `${regional.length} regional cities`;
  animateNumber($("#totalListings"), allCount, v => fmt(Math.round(v)), 740);
  animateNumber($("#totalGaps"), gapCount, v => fmt(Math.round(v)), 620);
  $("#heroDescription").textContent = hubCities.length
    ? `Across ${cities.length} cities in this snapshot, ${hubCities.length} major hubs account for ${share.toFixed(1)}% of ${fmt(allCount)} listed doctors while ${regional.length} regional cities share the rest.`
    : `This province has ${regional.length} covered regional cities with ${fmt(allCount)} listed doctors in this snapshot.`;

  paintHeroWaffle(share);
  animateNumber($("#hubAverage"), Math.round(hubAvg), v => fmt(Math.round(v)), 700);
  animateNumber($("#regionalAverage"), Math.round(regAvg), v => fmt(Math.round(v)), 700);
  if (ratio) animateNumber($("#scaleRatio"), ratio, v => `${v.toFixed(1)}×`, 720);
  else $("#scaleRatio").textContent = "—";
  $("#hubBar").style.width = `${hubAvg ? 100 : 0}%`;
  $("#regionalBar").style.width = `${hubAvg ? Math.max(4, (regAvg / hubAvg) * 100) : 0}%`;

  paintFeeStrip(cities);
  paintMap(cities);
  paintMatrix(cities);
  paintGapList();
  paintStory();
  paintCensusSpotlight(cities);
  paintCensus(cities);
  paintSimulator();
}

function paintFeeStrip(cities) {
  const citySet = new Set(cities.map(c => c.city));
  const fees = data.doctors
    .filter(d => citySet.has(d.city) && Number(d.fee_mid_pkr) > 0)
    .map(d => Number(d.fee_mid_pkr))
    .sort((a, b) => a - b);

  if (!fees.length) {
    $("#feeStrip").innerHTML = "";
    $("#feeStripLegend").innerHTML = "<span>No listed fees in this selection.</span>";
    $("#medianFeeLabel").textContent = "—";
    return;
  }
  const med = fees[Math.floor(fees.length / 2)];
  const low = fees.filter(f => f <= 1500).length;
  const mid = fees.filter(f => f > 1500 && f <= 3000).length;
  const high = fees.filter(f => f > 3000).length;
  const n = fees.length;
  const pLow = (low / n) * 100;
  const pMid = (mid / n) * 100;
  const pHigh = (high / n) * 100;

  $("#medianFeeLabel").textContent = `Median PKR ${fmt(Math.round(med))}`;
  $("#feeStrip").innerHTML =
    `<span class="fee-seg-low" style="width:${pLow.toFixed(1)}%" title="Up to PKR 1,500: ${pLow.toFixed(0)}%"></span>` +
    `<span class="fee-seg-mid" style="width:${pMid.toFixed(1)}%" title="PKR 1,501–3,000: ${pMid.toFixed(0)}%"></span>` +
    `<span class="fee-seg-high" style="width:${pHigh.toFixed(1)}%" title="Above PKR 3,000: ${pHigh.toFixed(0)}%"></span>`;
  $("#feeStripLegend").innerHTML =
    `<span><i class="fee-dot" style="background:var(--accent)"></i>≤1,500 (${pLow.toFixed(0)}%)</span>` +
    `<span><i class="fee-dot" style="background:#7AB8FF"></i>1,501–3,000 (${pMid.toFixed(0)}%)</span>` +
    `<span><i class="fee-dot" style="background:var(--avoid)"></i>&gt;3,000 (${pHigh.toFixed(0)}%)</span>`;
}

const PK_PROVINCES = [{"name":"Balochistan","code":"Balochistan","rings":[[[66.69,24.91],[66.99,25.01],[67.22,25.45],[67.46,25.72],[67.46,26.03],[67.18,26.62],[67.24,27.43],[67.46,27.83],[67.84,27.86],[68.43,28.22],[68.53,28.37],[69.4,28.41],[69.34,28.52],[69.56,28.73],[69.5,28.86],[69.73,29.12],[69.76,29.25],[69.57,29.42],[69.59,29.6],[69.74,29.7],[69.95,30.03],[70.03,30.23],[69.94,30.31],[70.07,30.56],[70.05,30.68],[70.22,30.84],[70.25,31.07],[70.25,31.41],[70.05,31.32],[69.95,31.46],[69.98,31.79],[69.91,31.81],[69.85,32.0],[69.7,31.99],[69.58,31.86],[69.27,31.92],[68.89,31.61],[68.8,31.62],[68.59,31.83],[68.33,31.77],[68.18,31.84],[68.03,31.66],[67.58,31.53],[67.62,31.42],[67.8,31.41],[67.79,31.34],[67.48,31.24],[67.14,31.24],[67.07,31.34],[66.89,31.29],[66.4,30.89],[66.31,30.58],[66.36,30.27],[66.26,30.08],[66.38,29.95],[66.23,29.85],[65.13,29.57],[64.43,29.58],[64.12,29.44],[63.64,29.52],[62.51,29.42],[60.88,29.86],[61.31,29.42],[61.37,29.2],[61.79,28.67],[61.98,28.54],[62.45,28.43],[62.63,28.26],[62.81,28.27],[62.78,27.98],[62.86,27.6],[62.8,27.29],[62.99,27.24],[63.22,27.3],[63.34,27.17],[63.26,27.12],[63.18,26.66],[62.45,26.61],[62.28,26.5],[62.2,26.28],[62.05,26.36],[61.82,26.25],[61.74,25.89],[61.79,25.78],[61.64,25.75],[61.59,25.3],[61.59,25.24],[61.75,25.18],[61.69,25.05],[62.05,25.14],[62.15,25.26],[62.3,25.09],[62.37,25.12],[62.37,25.23],[62.51,25.28],[63.5,25.2],[63.67,25.37],[64.16,25.34],[64.46,25.21],[64.61,25.25],[64.63,25.15],[64.7,25.14],[64.71,25.26],[64.8,25.31],[65.24,25.28],[65.36,25.35],[65.68,25.3],[66.27,25.41],[66.51,25.36],[66.36,25.46],[66.17,25.42],[66.18,25.5],[66.35,25.53],[66.6,25.42],[66.61,25.27],[66.76,25.18],[66.69,24.91]]]},{"name":"Sindh","code":"Sindh","rings":[[[66.69,24.91],[66.7,24.84],[67.05,24.8],[67.17,24.72],[67.16,24.53],[67.46,23.91],[67.8,23.77],[67.89,23.86],[68.02,23.73],[68.06,23.85],[68.15,23.83],[68.38,23.97],[68.75,23.95],[68.76,24.28],[68.86,24.21],[68.93,24.27],[69.01,24.22],[69.6,24.27],[69.73,24.16],[70.03,24.15],[70.13,24.28],[70.51,24.39],[70.58,24.38],[70.62,24.21],[70.85,24.21],[70.94,24.32],[71.07,24.35],[71.11,24.41],[71.02,24.43],[70.99,24.55],[71.06,24.71],[70.89,25.12],[70.65,25.38],[70.64,25.68],[70.25,25.7],[70.06,25.93],[70.13,26.55],[70.01,26.6],[69.77,26.58],[69.46,26.76],[69.52,27.15],[69.96,27.57],[70.11,27.83],[69.86,28.07],[69.79,28.38],[69.51,28.47],[69.37,28.4],[68.53,28.37],[68.43,28.22],[67.84,27.86],[67.46,27.83],[67.24,27.43],[67.18,26.62],[67.46,26.03],[67.46,25.72],[67.22,25.45],[66.99,25.01],[66.69,24.91]]]},{"name":"Gilgit-Baltistan","code":"GB","rings":[[[75.49,34.61],[75.89,34.58],[76.04,34.71],[76.33,34.7],[76.53,34.85],[76.77,34.86],[77.01,35.05],[77.45,35.18],[77.81,35.47],[77.75,35.52],[77.4,35.46],[76.68,35.81],[76.66,35.92],[76.28,35.86],[76.17,35.99],[76.01,36.02],[76.06,36.4],[75.77,36.74],[75.51,36.71],[75.43,36.9],[75.16,36.99],[74.93,36.93],[74.68,37.0],[74.05,36.82],[73.78,36.89],[73.7,36.86],[73.87,36.75],[73.88,36.67],[73.35,36.71],[73.13,36.66],[72.85,36.33],[72.55,36.17],[72.57,35.84],[73.13,35.82],[73.12,35.71],[73.22,35.61],[73.76,35.46],[73.7,35.33],[73.75,35.19],[74.21,35.04],[74.53,35.08],[74.64,34.88],[74.86,34.75],[75.27,34.72],[75.49,34.61]]]},{"name":"Azad Kashmir","code":"AJK","rings":[[[74.12,35.09],[74.07,34.92],[73.97,34.82],[73.74,34.77],[73.66,34.55],[73.43,34.53],[73.39,34.32],[73.55,33.88],[73.59,33.09],[73.87,33.03],[74.34,32.8],[74.31,33.0],[74.16,33.03],[73.98,33.2],[74.16,33.44],[74.15,33.53],[73.98,33.64],[73.99,33.75],[74.22,33.85],[74.29,33.97],[73.88,34.06],[74.0,34.18],[73.96,34.28],[73.8,34.34],[73.84,34.45],[73.98,34.64],[74.31,34.75],[75.03,34.6],[75.49,34.61],[75.27,34.72],[74.86,34.75],[74.64,34.88],[74.53,35.08],[74.12,35.09]]]},{"name":"Khyber Pakhtunkhwa","code":"KPK","rings":[[[70.25,31.07],[70.42,31.13],[70.53,31.26],[70.76,31.21],[70.87,31.37],[70.85,31.6],[71.02,31.8],[71.17,32.23],[71.31,32.34],[71.3,32.46],[71.12,32.63],[71.12,32.85],[71.46,32.98],[71.42,33.17],[71.57,33.17],[71.63,33.06],[71.71,33.07],[71.72,33.32],[71.94,33.46],[72.02,33.7],[72.23,33.76],[72.24,33.87],[72.45,34.0],[72.54,34.0],[72.62,33.88],[72.74,33.94],[72.86,33.74],[73.16,33.82],[73.47,34.06],[73.39,34.32],[73.43,34.53],[73.66,34.55],[73.74,34.77],[73.97,34.82],[74.07,34.92],[74.1,35.1],[73.71,35.24],[73.76,35.46],[73.22,35.61],[73.12,35.71],[73.13,35.82],[72.68,35.8],[72.54,35.87],[72.57,36.19],[72.85,36.33],[73.11,36.64],[73.35,36.71],[73.81,36.65],[73.9,36.7],[73.86,36.76],[73.7,36.86],[72.62,36.81],[72.24,36.72],[71.81,36.42],[71.65,36.46],[71.61,36.34],[71.19,36.03],[71.47,35.83],[71.54,35.69],[71.51,35.61],[71.65,35.43],[71.53,35.29],[71.61,35.2],[71.48,34.95],[71.1,34.7],[71.08,34.56],[70.97,34.55],[71.0,34.43],[71.14,34.34],[71.12,34.12],[70.84,33.94],[70.37,33.95],[69.98,34.06],[69.87,33.99],[69.93,33.79],[70.12,33.71],[70.15,33.51],[70.3,33.34],[69.94,33.1],[69.52,33.07],[69.48,32.99],[69.62,32.94],[69.63,32.8],[69.51,32.72],[69.51,32.56],[69.27,32.42],[69.25,32.09],[69.38,31.86],[69.87,31.98],[69.84,31.92],[69.98,31.79],[69.95,31.46],[70.05,31.32],[70.25,31.41],[70.25,31.07]]]},{"name":"Punjab","code":"Punjab","rings":[[[69.4,28.42],[69.56,28.47],[69.79,28.38],[69.86,28.07],[70.11,27.83],[70.28,27.99],[70.46,28.03],[70.59,27.93],[70.7,27.71],[70.86,27.71],[71.19,27.86],[71.66,27.89],[71.83,27.98],[71.9,28.19],[72.15,28.41],[72.31,28.78],[72.87,29.04],[73.19,29.53],[73.32,29.95],[73.89,30.18],[73.89,30.33],[73.81,30.4],[73.86,30.45],[74.07,30.64],[74.23,30.66],[74.58,31.07],[74.69,31.08],[74.67,31.14],[74.5,31.17],[74.61,31.46],[74.51,31.81],[74.9,32.08],[75.22,32.1],[75.39,32.29],[75.08,32.5],[74.69,32.5],[74.62,32.6],[74.67,32.82],[74.53,32.74],[74.36,32.78],[73.87,33.03],[73.61,33.07],[73.55,33.88],[73.47,34.06],[73.15,33.81],[73.3,33.69],[73.13,33.49],[73.01,33.65],[72.81,33.62],[72.79,33.69],[72.89,33.73],[72.74,33.94],[72.62,33.88],[72.47,34.0],[72.28,33.9],[72.23,33.76],[72.02,33.7],[71.94,33.45],[71.72,33.32],[71.71,33.07],[71.63,33.06],[71.57,33.17],[71.42,33.17],[71.46,32.98],[71.12,32.85],[71.12,32.63],[71.3,32.46],[71.31,32.34],[71.17,32.23],[71.02,31.8],[70.85,31.6],[70.87,31.37],[70.78,31.22],[70.53,31.26],[70.42,31.13],[70.27,31.08],[70.22,30.84],[70.05,30.68],[70.07,30.56],[69.94,30.31],[70.03,30.21],[69.74,29.7],[69.59,29.6],[69.57,29.41],[69.76,29.23],[69.5,28.86],[69.56,28.73],[69.34,28.52],[69.4,28.42]]]},{"name":"Islamabad Capital Territory","code":"ICT","rings":[[[72.89,33.73],[72.79,33.69],[72.81,33.62],[73.01,33.65],[73.11,33.49],[73.29,33.68],[73.15,33.81],[72.89,33.73]]]}];

// Cosine-corrected projection for Pakistan (lon 60.88..77.81, lat 23.73..37.00, cos 30.4 deg = 0.8625)
function project(lon, lat) {
  const x = 68 + (lon - 60.88) * 0.8625 * 29.0;
  const y = 26 + (37.0 - lat) * 29.0;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

function provincePath(rings) {
  return rings.map(ring => "M " + ring.map(([lon, lat]) => project(lon, lat).join(",")).join(" L ") + " Z").join(" ");
}

function paintMap(cities) {
  const host = $("#pakistanMap");
  const tooltip = $("#mapTooltip");
  const censusByCity = new Map(data.census.map(c => [norm(c.city), c]));
  // Ensure Karachi includes all 7 PBS 2023 districts (including Keamari = 20,382,881) even if an older server instance is cached
  const khi = censusByCity.get("karachi");
  if (khi && Number(khi.population_2023) < 19000000) {
    censusByCity.set("karachi", { ...khi, population_2023: "20382881", pbs_district: "Karachi Division (7-district sum)" });
  }
  const max = Math.max(...cities.map(c => number(c, "total_listed_doctors")), 1);

  let html = `<svg viewBox="0 0 560 440" preserveAspectRatio="xMidYMid meet">`;
  html += `<defs>
    <radialGradient id="hubGlowMain" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#38BDF8" stop-opacity=".65"/><stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/></radialGradient>
    <filter id="pkGlow" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#020617" flood-opacity=".55"/></filter>
  </defs>`;
  // Subtle twinkling space-atlas dots & lat/lon grid
  [64, 68, 72, 76].forEach(lon => { const [x] = project(lon, 30); html += `<path class="map-grid" d="M${x},14 V426"/>`; });
  [25, 29, 33, 36].forEach(lat => { const [, y] = project(65, lat); html += `<path class="map-grid" d="M24,${y} H536"/>`; });

  // Real geoBoundaries province polygons for Pakistan with crisp elevation shadow
  html += `<g class="map-provinces" filter="url(#pkGlow)">`;
  for (const p of PK_PROVINCES) {
    const active = activeRegion !== "All" && p.code === activeRegion;
    html += `<path class="map-province ${active ? "active" : ""}" d="${provincePath(p.rings)}"><title>${esc(p.name)}</title></path>`;
  }
  html += `</g>`;

  // Subtle province watermarks + Arabian Sea caption
  const watermarks = [
    ["BALOCHISTAN", 64.9, 28.0],
    ["SINDH", 69.1, 26.7],
    ["PUNJAB", 72.1, 29.4],
    ["GILGIT-BALTISTAN", 74.6, 35.7]
  ];
  html += `<g class="map-watermarks" aria-hidden="true">`;
  for (const [label, lon, lat] of watermarks) {
    const [wx, wy] = project(lon, lat);
    html += `<text class="province-watermark" x="${wx}" y="${wy}" text-anchor="middle">${label}</text>`;
  }
  html += `<text class="sea-watermark" x="132" y="408" text-anchor="middle">ARABIAN SEA</text></g>`;

  const labelSet = new Set([...cities].sort((a, b) => number(b, "total_listed_doctors") - number(a, "total_listed_doctors")).slice(0, 9).map(c => c.city));
  // Pass 1: draw regional circles first (warm amber), then major hub circles (glowing electric cyan/blue) on top
  const ordered = [...cities].sort((a, b) => Number(isHub(a)) - Number(isHub(b)));
  const shouldPop = !mapPoppedOnce;
  const labels = [];
  let hubRippleIdx = 0;
  for (let idx = 0; idx < ordered.length; idx++) {
    const c = ordered[idx];
    const lat = number(c, "latitude"), lon = number(c, "longitude");
    if (!lat || !lon) continue;
    const [x, y] = project(lon, lat);
    const radius = 4.2 + Math.sqrt(number(c, "total_listed_doctors") / max) * 14.5;
    const fill = isHub(c) ? "#38BDF8" : "#FFB830";
    const strokeCol = isHub(c) ? "#E0F2FE" : "#0B132B";
    const isSel = selectedMapCity === c.city ? "selected" : "";
    const popCls = shouldPop ? "pop-in" : "";
    const delayMs = Math.min(540, idx * 14);
    if (isHub(c)) {
      const rDelay = (hubRippleIdx++ * 0.48).toFixed(2);
      html += `<circle cx="${x}" cy="${y}" r="${(radius * 2.1).toFixed(1)}" fill="url(#hubGlowMain)" pointer-events="none"></circle>`;
      html += `<circle class="hub-ripple" cx="${x}" cy="${y}" r="${radius.toFixed(1)}" style="--rd:${rDelay}s;stroke:#38BDF8" aria-hidden="true"></circle>`;
    }
    html += `<g tabindex="0" role="button" data-city="${esc(c.city)}" aria-label="${esc(c.city_display)}, ${fmt(c.total_listed_doctors)} listed doctors">` +
      `<circle class="city-marker ${popCls} ${isSel}" style="--cd:${delayMs}ms" cx="${x}" cy="${y}" r="${radius.toFixed(1)}" fill="${fill}" fill-opacity=".92" stroke="${strokeCol}" stroke-width="1.6"></circle></g>`;
    if (labelSet.has(c.city)) {
      const offsets = {
        peshawar: [-14, -9, "end"],
        islamabad: [15, -12, "start"],
        rawalpindi: [-14, 14, "end"],
        lahore: [18, 4, "start"],
        faisalabad: [-14, 6, "end"],
        multan: [-14, 14, "end"],
        karachi: [-18, 4, "end"],
        hyderabad: [11, 14, "start"],
        quetta: [-11, -8, "end"]
      };
      const [dx, dy, anchor] = offsets[c.city] || [lon > 72 ? 8 : -8, -7, lon > 72 ? "start" : "end"];
      labels.push(`<text class="city-label ${isHub(c) ? "major" : ""}" x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}">${esc(c.city_display)}</text>`);
    }
  }
  mapPoppedOnce = true;
  // Pass 2: draw all labels above every circle so nothing obscures text
  html += `<g class="map-labels" aria-hidden="true">${labels.join("")}</g></svg>`;
  host.innerHTML = html;

  const bySlug = new Map(cities.map(c => [c.city, c]));
  $$("g[data-city]", host).forEach(g => {
    const c = bySlug.get(g.dataset.city);
    if (!c) return;
    const ctx = censusByCity.get(norm(c.city_display)) || censusByCity.get(norm(c.city)) || {};
    const showTip = e => {
      const rect = host.getBoundingClientRect();
      const pop = ctx.population_2023 ? `${(Number(ctx.population_2023) / 1e6).toFixed(2)}M district pop.` : "No district match";
      tooltip.innerHTML = `<strong>${esc(c.city_display)}</strong> · ${esc(c.province)}<br>${fmt(c.total_listed_doctors)} doctors · ${fmt(c.specialties_covered)} specialties<br>Median fee PKR ${fmt(c.median_fee_pkr)} · ${pop}`;
      tooltip.style.display = "block";
      const left = Math.min(rect.width - 210, Math.max(8, e.clientX - rect.left + 12));
      const top = Math.max(8, e.clientY - rect.top - 58);
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${top}px`;
    };
    g.addEventListener("mousemove", showTip);
    g.addEventListener("mouseleave", () => { tooltip.style.display = "none"; });
    g.addEventListener("click", () => selectCityFromMap(c, ctx));
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectCityFromMap(c, ctx); } });
  });
}

function selectCityFromMap(c, ctx) {
  selectedMapCity = c.city;
  selectedGapCity = c.city;
  $("#gapCityFilter").value = c.city;
  const bar = $("#selectedCityBar");
  const pop = ctx?.population_2023 ? `${(Number(ctx.population_2023) / 1e6).toFixed(2)}M (${esc(ctx.pbs_district)})` : "Not mapped";
  bar.innerHTML = `<div><strong>${esc(c.city_display)}, ${esc(c.province)}</strong><div class="selected-city-meta"><span>${fmt(c.total_listed_doctors)} listed doctors</span><span>${fmt(c.specialties_covered)} specialties</span><span>${fmt(c.missing_common_specialties)} missing common specialties</span><span>Median PKR ${fmt(c.median_fee_pkr)}</span><span>2023 Pop: ${pop}</span></div></div>` +
    `<div class="selected-city-actions"><button class="mini-btn" id="jumpCityFinder">View doctors</button><button class="mini-btn subtle" id="clearCitySel">Clear</button></div>`;
  bar.classList.remove("hidden");
  $("#jumpCityFinder").onclick = () => { $("#doctorCity").value = c.city; $("#doctorSpecialty").value = "All"; setView("finder"); paintDoctors(); };
  $("#clearCitySel").onclick = () => { selectedMapCity = null; selectedGapCity = "All"; $("#gapCityFilter").value = "All"; bar.classList.add("hidden"); paintMap(regionCities()); paintMatrix(regionCities()); };
  paintMap(regionCities());
  paintMatrix(regionCities());
}

function paintMatrix(cities) {
  const regionalSorted = [...cities]
    .filter(c => !isHub(c))
    .sort((a, b) => number(b, "missing_common_specialties") - number(a, "missing_common_specialties") || number(a, "total_listed_doctors") - number(b, "total_listed_doctors"));

  let rows = regionalSorted.slice(0, 8);
  if (selectedGapCity !== "All") {
    const pinned = data.cities.find(c => c.city === selectedGapCity);
    if (pinned && !rows.some(r => r.city === pinned.city)) {
      rows = [pinned, ...rows.slice(0, 7)];
    }
  }

  const gaps = data.gaps.filter(g => activeRegion === "All" || g.province === activeRegion);
  const counts = new Map();
  for (const g of gaps) counts.set(g.missing_specialty, (counts.get(g.missing_specialty) || 0) + 1);
  const specs = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0]);
  const missing = new Set(data.gaps.map(g => `${g.city}|${g.missing_specialty}`));

  const SHORT_HEADER = {
    "gastroenterologist": "Gastro-<br>enterologist",
    "dermatologist": "Dermato-<br>logist",
    "cosmetologist": "Cosmeto-<br>logist",
    "psychologist": "Psycho-<br>logist",
    "cardiologist": "Cardio-<br>logist",
    "neurologist": "Neuro-<br>logist"
  };
  let html = '<div class="matrix-header"></div>';
  for (const s of specs) {
    const rawLabel = data.gaps.find(g => g.missing_specialty === s)?.specialty_display || s;
    const label = SHORT_HEADER[s] || esc(rawLabel).replace(" ", "<br>");
    html += `<div class="matrix-header" title="${esc(rawLabel)}">${label}</div>`;
  }
  for (let i = 0; i < rows.length; i++) {
    const c = rows[i];
    const isSel = selectedGapCity === c.city;
    html += `<div class="matrix-city"><span class="matrix-rank">${String(i + 1).padStart(2, "0")}</span><button data-city="${esc(c.city)}" title="Select ${esc(c.city_display)}">${esc(c.city_display)}</button></div>`;
    for (const s of specs) {
      const absent = missing.has(`${c.city}|${s}`);
      html += `<div class="matrix-cell ${absent ? "missing" : "present"} ${isSel ? "selected-row" : ""}" title="${esc(c.city_display)} · ${esc(s)} · ${absent ? "No listing found" : "Listing found"}">${absent ? "!" : "✓"}</div>`;
    }
  }
  $("#coverageMatrix").innerHTML = html;
  $$("#coverageMatrix button[data-city]").forEach(b => {
    b.onclick = () => {
      selectedGapCity = b.dataset.city;
      $("#gapCityFilter").value = selectedGapCity;
      paintMatrix(regionCities());
    };
  });
}

function paintGapList() {
  const items = data.gaps.filter(g => activeRegion === "All" || g.province === activeRegion);
  const counts = new Map();
  for (const g of items) {
    let x = counts.get(g.missing_specialty);
    if (!x) counts.set(g.missing_specialty, x = { slug: g.missing_specialty, label: g.specialty_display, n: 0 });
    x.n++;
  }
  const rows = [...counts.values()].sort((a, b) => b.n - a.n).slice(0, 7);
  $("#specialtyGapList").innerHTML = rows.map(x =>
    `<div class="gap-list-row"><div><div class="gap-name">${esc(x.label)}</div><div class="gap-cities">cities without a listing</div></div><div class="gap-count">${x.n}</div></div>`
  ).join("") || '<div class="small-note">No missing common specialties in this province.</div>';
}

function paintStory() {
  const story = STORIES[activeStory];
  $$(".story-tab").forEach(t => {
    const on = t.dataset.story === activeStory;
    t.classList.toggle("active", on);
    t.setAttribute("aria-selected", on ? "true" : "false");
  });

  $("#storyLeftTitle").textContent = story.title;
  $("#storyLeftSub").textContent = story.sub;
  const maxLift = 8.4;
  $("#storyPairBars").innerHTML = story.pairs.map((p, i) =>
    `<div class="pair-bar-item"><div class="pair-bar-top"><span>${esc(p.label)}</span><b>${p.lift.toFixed(1)}× stronger link</b></div>` +
    `<div class="pair-bar-track"><span style="width:${Math.min(100, (p.lift / maxLift) * 100).toFixed(0)}%;--bd:${i * 90}ms"></span></div>` +
    `<div class="pair-bar-sub">${esc(p.note)}</div></div>`
  ).join("");

  $("#storyExamples").innerHTML = story.examples.map(ex => `<span class="example-chip">${esc(ex)}</span>`).join("");

  if (!story.pills.includes(activeSymptom)) activeSymptom = story.defaultSymptom;
  $("#symptomPills").innerHTML = story.pills.map(s =>
    `<button class="sym-pill ${s === activeSymptom ? "active" : ""}" data-sym="${esc(s)}">${esc(s)}</button>`
  ).join("");
  $$("#symptomPills .sym-pill").forEach(b => {
    b.onclick = () => { activeSymptom = b.dataset.sym; paintCompanionBars(); $$("#symptomPills .sym-pill").forEach(x => x.classList.toggle("active", x.dataset.sym === activeSymptom)); };
  });
  paintCompanionBars();

  // Right panel: Missing cities for this story's specialist
  const cities = regionCities();
  const missingSet = new Set(data.gaps.filter(g => g.missing_specialty === story.specialty).map(g => g.city));
  const missingCities = cities.filter(c => missingSet.has(c.city)).sort((a, b) => a.city_display.localeCompare(b.city_display));
  const total = cities.length || 1;
  const covered = total - missingCities.length;
  const covPct = (covered / total) * 100;
  const misPct = (missingCities.length / total) * 100;

  $("#storyRightTitle").textContent = `${story.specialtyLabel} coverage across ${cities.length} cities`;
  $("#storyRightSub").textContent = `Blue shows cities with at least one listed ${story.specialtyLabel.toLowerCase()}. Coral shows cities with no listing.`;
  $("#storyMissingCount").textContent = `${missingCities.length} of ${cities.length}`;
  $("#storyMissingLabel").textContent = `cities have no listed ${story.specialtyLabel.toLowerCase()}`;
  $("#storyCoveredLbl").textContent = `Listed in ${covered} cities`;
  $("#storyMissingLbl").textContent = `Missing in ${missingCities.length}`;
  $("#storyCoveredSeg").style.width = `${covPct.toFixed(1)}%`;
  $("#storyMissingSeg").style.width = `${misPct.toFixed(1)}%`;

  $("#storyMissingCities").innerHTML = missingCities.length
    ? missingCities.map((c, i) => `<button class="missing-city-chip" style="--md:${Math.min(480, i * 26)}ms" data-city="${esc(c.city)}" title="Inspect ${esc(c.city_display)}">${esc(c.city_display)}</button>`).join("")
    : `<span class="example-chip">All cities in this province have at least one listed ${esc(story.specialtyLabel.toLowerCase())}.</span>`;

  $$("#storyMissingCities .missing-city-chip").forEach(b => {
    b.onclick = () => {
      const c = data.cities.find(x => x.city === b.dataset.city);
      if (c) {
        const ctx = data.census.find(x => norm(x.city) === norm(c.city_display));
        selectCityFromMap(c, ctx);
        $(".map-row").scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };
  });

  $("#storyFindBtn").textContent = `Find listed ${story.specialtyLabel}s →`;
  $("#storyFindBtn").onclick = () => {
    $("#doctorCity").value = "All";
    $("#doctorSpecialty").value = story.specialty;
    setView("finder");
    paintDoctors();
  };
}

function paintCompanionBars() {
  const key = norm(activeSymptom);
  let rows = (data.symptom_companions?.[key] || []).map(r => ({
    symptom: r.symptom,
    shared: Number(r.shared_diseases)
  }));
  if (!rows.length && data.cooccurrence) {
    rows = data.cooccurrence
      .filter(r => norm(r.symptom_a) === key && Number(r.is_diagonal) === 0 && Number(r.shared_diseases) > 0)
      .sort((a, b) => Number(b.shared_diseases) - Number(a.shared_diseases))
      .slice(0, 5)
      .map(r => ({ symptom: r.symptom_b, shared: Number(r.shared_diseases) }));
  }
  if (!rows.length && data.diseases) {
    const counts = new Map();
    for (const d of data.diseases) {
      const syms = String(d.top_symptoms_list || "").split(",").map(norm).filter(Boolean);
      if (!syms.includes(key)) continue;
      for (const s of syms) {
        if (s !== key) counts.set(s, (counts.get(s) || 0) + 1);
      }
    }
    rows = [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 5)
      .map(([symptom, shared]) => ({ symptom, shared }));
  }
  const maxVal = Math.max(...rows.map(r => r.shared), 1);
  $("#companionBars").innerHTML = rows.length
    ? rows.map((r, i) =>
        `<div class="comp-row"><span class="comp-name">${esc(r.symptom)}</span><div class="comp-track"><span style="width:${((r.shared / maxVal) * 100).toFixed(0)}%;--bd:${i * 65}ms"></span></div><span class="comp-val">${r.shared} conditions</span></div>`
      ).join("")
    : `<div class="micro-note">No co-occurrence rows for "${esc(activeSymptom)}".</div>`;
}

function paintCensusSpotlight(cities) {
  const censusByCity = new Map(data.census.map(c => [norm(c.city), c]));
  // Ensure Karachi includes all 7 PBS 2023 districts (including Keamari = 20,382,881) even if an older server instance is cached
  const khi = censusByCity.get("karachi");
  if (khi && Number(khi.population_2023) < 19000000) {
    censusByCity.set("karachi", { ...khi, population_2023: "20382881", pbs_district: "Karachi Division (7-district sum)" });
  }
  const exactOnly = cities
    .filter(c => !isHub(c))
    .map(c => ({ city: c, ctx: censusByCity.get(norm(c.city_display)) || censusByCity.get(norm(c.city)) }))
    .filter(x => x.ctx && Number(x.ctx.population_2023) > 0 && /exact/i.test(x.ctx.mapping_note || "") && number(x.city, "total_listed_doctors") < 120)
    .sort((a, b) => Number(b.ctx.population_2023) - Number(a.ctx.population_2023));

  const fallback = exactOnly.length >= 3 ? exactOnly : cities
    .filter(c => !isHub(c))
    .map(c => ({ city: c, ctx: censusByCity.get(norm(c.city_display)) || censusByCity.get(norm(c.city)) }))
    .filter(x => x.ctx && Number(x.ctx.population_2023) > 0)
    .sort((a, b) => Number(b.ctx.population_2023) - Number(a.ctx.population_2023));

  const top3 = fallback.slice(0, 3);
  $("#censusSpotlight").innerHTML = top3.map(({ city: c, ctx }) => {
    const popM = (Number(ctx.population_2023) / 1e6).toFixed(2);
    const per100k = (number(c, "total_listed_doctors") / (Number(ctx.population_2023) / 100000)).toFixed(1);
    return `<article class="spotlight-card"><div class="spotlight-head"><strong>${esc(c.city_display)}</strong><span>${esc(c.province)}</span></div>` +
      `<div class="spotlight-nums"><span class="spotlight-pop">${popM}M people</span><span class="spotlight-docs">${fmt(c.total_listed_doctors)} doctors</span></div>` +
      `<div class="spotlight-sub">${per100k} listed doctors per 100k residents · ${fmt(c.missing_common_specialties)} common specialties missing</div></article>`;
  }).join("");
}

function paintCensus(cities) {
  const host = $("#perCapitaBars");
  if (!host) return;
  const censusByCity = new Map(data.census.map(c => [norm(c.city), c]));
  // Ensure Karachi includes all 7 PBS 2023 districts (including Keamari = 20,382,881) even if an older server instance is cached
  const khi = censusByCity.get("karachi");
  if (khi && Number(khi.population_2023) < 19000000) {
    censusByCity.set("karachi", { ...khi, population_2023: "20382881", pbs_district: "Karachi Division (7-district sum)" });
  }
  const matched = cities
    .map(c => {
      const ctx = censusByCity.get(norm(c.city_display)) || censusByCity.get(norm(c.city));
      if (!ctx || !Number(ctx.population_2023)) return null;
      const isExactOrKarachi = /exact|karachi/i.test(ctx.mapping_note || "");
      if (!isExactOrKarachi) return null;
      const pop = Number(ctx.population_2023);
      const docs = number(c, "total_listed_doctors");
      return { city: c, ctx, pop, docs, per100k: docs / (pop / 100000) };
    })
    .filter(Boolean);

  const hubs = matched.filter(x => isHub(x.city)).sort((a, b) => b.per100k - a.per100k).slice(0, 3);
  const bigRegional = matched
    .filter(x => !isHub(x.city) && x.pop >= 2000000)
    .sort((a, b) => a.per100k - b.per100k)
    .slice(0, 5);
  const regList = bigRegional.length ? bigRegional : matched.filter(x => !isHub(x.city)).sort((a, b) => a.per100k - b.per100k).slice(0, 5);

  const combined = [...hubs, ...regList];
  const maxRate = Math.max(...combined.map(x => x.per100k), 1);

  const renderRow = (x, idx, cls) => {
    const w = Math.max(1.8, (x.per100k / maxRate) * 100);
    const popM = (x.pop / 1e6).toFixed(2);
    return `<div class="pc-row"><div class="pc-city"><strong>${esc(x.city.city_display)}</strong><small>${popM}M residents · ${fmt(x.docs)} doctors</small></div>` +
      `<div class="pc-track"><span class="pc-fill ${cls}" style="width:${w.toFixed(1)}%;--bd:${idx * 55}ms"></span></div>` +
      `<div class="pc-val">${x.per100k >= 10 ? Math.round(x.per100k) : x.per100k.toFixed(1)} <small>per 100k people</small></div></div>`;
  };

  let html = hubs.map((x, i) => renderRow(x, i, "hub")).join("");
  if (hubs.length && regList.length) {
    html += `<div class="pc-divider">LARGEST UNDERSERVED DISTRICTS (2M+ RESIDENTS)</div>`;
  }
  html += regList.map((x, i) => renderRow(x, hubs.length + i, "reg")).join("");
  host.innerHTML = html || `<div class="micro-note">No exact district matches in this province filter.</div>`;
}

function cityTableDialog() {
  const censusByCity = new Map(data.census.map(c => [norm(c.city), c]));
  // Ensure Karachi includes all 7 PBS 2023 districts (including Keamari = 20,382,881) even if an older server instance is cached
  const khi = censusByCity.get("karachi");
  if (khi && Number(khi.population_2023) < 19000000) {
    censusByCity.set("karachi", { ...khi, population_2023: "20382881", pbs_district: "Karachi Division (7-district sum)" });
  }
  const rows = [...regionCities()]
    .map(c => ({ city: c, ctx: censusByCity.get(norm(c.city_display)) || censusByCity.get(norm(c.city)) || {} }))
    .sort((a, b) => number(a.city, "total_listed_doctors") - number(b.city, "total_listed_doctors"));
  const html = `<p>Full 38-city directory snapshot paired with PBS 2023 Census district proxies.</p><div class="table-scroll"><table class="data-table"><thead><tr><th>CITY</th><th>PROVINCE</th><th class="num">DOCTORS</th><th class="num">2023 POP</th><th>CENSUS DISTRICT</th></tr></thead><tbody>` +
    rows.map(({ city: c, ctx }) => `<tr><td>${esc(c.city_display)}</td><td>${esc(c.province)}</td><td class="num">${fmt(c.total_listed_doctors)}</td><td class="num">${ctx.population_2023 ? fmt(ctx.population_2023) : "—"}</td><td>${esc(ctx.pbs_district || "—")}</td></tr>`).join("") +
    `</tbody></table></div>`;
  openDialog("All 38 cities and 2023 Census context", html);
}

function finderReferences(query) {
  const q = norm(query);
  if (!q) return "";
  const hits = data.diseases.filter(d => norm(d.disease).includes(q) || norm(d.top_symptoms_list).includes(q)).slice(0, 4);
  if (!hits.length) return "";
  return `<b>Reference conditions (educational only)</b>${hits.map(d => `<span class="reference-chip">${esc(d.disease)}</span>`).join("")}`;
}

function paintDoctors(reset = true) {
  if (reset) shownDoctorCount = 12;
  const city = $("#doctorCity").value;
  const spec = $("#doctorSpecialty").value;
  const budget = Number($("#doctorBudget").value);
  const q = norm($("#doctorSearch").value);

  let matches = data.doctors.filter(d => (city === "All" || d.city === city) && (spec === "All" || d.specialty === spec));
  if (q) matches = matches.filter(d => [d.name, d.city_display, d.specialty_display, d.hospital].some(x => norm(x).includes(q)));
  matches = matches.filter(d => { const fee = Number(d.fee_mid_pkr); return budget >= 50000 || !fee || fee <= budget; });
  matches.sort((a, b) => (Number(a.fee_mid_pkr) || Infinity) - (Number(b.fee_mid_pkr) || Infinity));

  const total = matches.length;
  $("#resultCount").textContent = `${fmt(total)} ${total === 1 ? "result" : "results"}`;
  $("#resultsTitle").textContent = city === "All" ? "Listed doctors" : `Doctors in ${data.cities.find(c => c.city === city)?.city_display || city}`;

  $("#doctorResults").innerHTML = matches.slice(0, shownDoctorCount).map(d => {
    const fee = d.fee_min_pkr && d.fee_max_pkr
      ? (Number(d.fee_min_pkr) === Number(d.fee_max_pkr) ? `PKR ${fmt(d.fee_mid_pkr)}` : `PKR ${fmt(d.fee_min_pkr)} – ${fmt(d.fee_max_pkr)}`)
      : "Fee not listed";
    const first = (d.name || "").replace(/^Dr\.?\s*/i, "").trim().slice(0, 1).toUpperCase() || "+";
    return `<article class="doctor-card"><div class="doctor-card-head"><div class="doctor-avatar">${esc(first)}</div><div><div class="doctor-name">${esc(d.name || "Doctor listing")}</div><div class="doctor-specialty">${esc(d.specialty_display)}</div></div></div>` +
      `<div class="doctor-meta"><div><span class="meta-icon">⌖</span><span>${esc(d.city_display)}</span></div><div><span class="meta-icon">⌂</span><span>${esc(d.hospital || "See linked listing for hospital")}</span></div></div>` +
      `<div class="doctor-card-foot"><div><div class="fee-label">LISTED FEE</div><div class="fee-value">${fee}</div></div><a class="listing-link" href="${esc(d.url)}" target="_blank" rel="noopener">Open listing ↗</a></div></article>`;
  }).join("");

  $("#noResults").classList.toggle("hidden", total > 0);
  $("#loadMoreWrap").classList.toggle("hidden", total <= shownDoctorCount);
  $("#shownResultsNote").textContent = `Showing ${fmt(Math.min(shownDoctorCount, total))} of ${fmt(total)} listings`;

  $(".reference-results")?.remove();
  const refs = finderReferences($("#issueSearch").value);
  if (refs) {
    const box = document.createElement("div");
    box.className = "reference-results";
    box.innerHTML = refs;
    $("#doctorResults").before(box);
  }
}

function openDialog(title, html) {
  $("#dialogTitle").textContent = title;
  $("#dialogBody").innerHTML = html;
  $("#dialogScrim").classList.remove("hidden");
  $("#dialogClose").focus();
  document.body.style.overflow = "hidden";
}

function closeDialog() {
  $("#dialogScrim").classList.add("hidden");
  document.body.style.overflow = "";
  $("#aboutButton").focus();
}

const aboutHtml = `<p>SymptoMap PK combines public Oladoc doctor listings, PBS 2023 Census district populations, and medical reference data from Wikidata, NHS, and MedlinePlus.</p>` +
  `<h3>Key limits</h3>` +
  `<div class="dialog-row">Doctor counts reflect this Oladoc snapshot only, not Pakistan's full licensed workforce.</div>` +
  `<div class="dialog-row">Lahore shows 0 Dentists in the raw snapshot due to a source scrape gap; all other gap counts reflect absent directory listings.</div>` +
  `<div class="dialog-row">Census figures are district-level totals from PBS 2023 (Karachi combines all 7 Karachi Division districts, including Keamari).</div>` +
  `<div class="dialog-row">Symptom patterns describe medical reference text and do not diagnose or estimate disease prevalence.</div>` +
  `<h3>Data sources</h3><p>Oladoc public directory · <a href="https://www.pbs.gov.pk/result-excel/" target="_blank" rel="noopener">PBS 2023 Census Table 1</a> · Wikidata, NHS, MedlinePlus.</p>`;

function districtDialog() {
  const rows = data.districts.slice().sort((a, b) => a.province.localeCompare(b.province) || a.pbs_district.localeCompare(b.pbs_district));
  const html = `<p>PBS 2023 Census Table 1 population records across all 132 districts.</p><div class="table-scroll"><table class="data-table"><thead><tr><th>DISTRICT</th><th>PROVINCE</th><th class="num">POPULATION</th><th class="num">URBAN %</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r.pbs_district)}</td><td>${esc(r.province)}</td><td class="num">${fmt(r.population_2023)}</td><td class="num">${Number(r.urban_proportion_pct || 0).toFixed(1)}%</td></tr>`).join("")}</tbody></table></div>`;
  openDialog("PBS 2023 district populations", html);
}

function clustersDialog() {
  const rows = [...(data.clusters || [])].sort((a, b) => Number(b.disease_count) - Number(a.disease_count));
  const html = `<p>All 16 symptom groups discovered by Ward hierarchical clustering across 1,248 medical conditions (shown here for technical reference; the main page highlights 3 everyday groups).</p>` +
    `<div class="table-scroll"><table class="data-table"><thead><tr><th>SYMPTOM GROUP</th><th class="num">CONDITIONS</th><th>TOP SYMPTOMS</th></tr></thead><tbody>` +
    rows.map(r => `<tr><td>${esc(r.cluster_name)}</td><td class="num">${fmt(r.disease_count)}</td><td style="white-space:normal;max-width:260px">${esc(r.top_symptoms)}</td></tr>`).join("") +
    `</tbody></table></div>`;
  openDialog("All 16 clinical symptom groups", html);
}

$("#aboutButton").onclick = () => openDialog("Sources & limits", aboutHtml);
$("#footerAbout").onclick = () => openDialog("Sources & limits", aboutHtml);
$("#finderAbout").onclick = () => openDialog("Sources & limits", aboutHtml);
$("#allClustersBtn").onclick = clustersDialog;
$("#openCityTable").onclick = cityTableDialog;
$("#openDistricts").onclick = districtDialog;
$("#dialogClose").onclick = closeDialog;
$("#dialogScrim").onclick = e => { if (e.target === $("#dialogScrim")) closeDialog(); };
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#dialogScrim").classList.contains("hidden")) closeDialog(); });
$$(".panel-menu").forEach(b => b.onclick = () => openDialog("Chart notes", `<p>${esc(b.dataset.info)}</p>`));

$("#provinceFilter").addEventListener("change", () => {
  activeRegion = $("#provinceFilter").value;
  selectedMapCity = null;
  mapPoppedOnce = false;
  $("#selectedCityBar").classList.add("hidden");
  paintOverview();
});
$("#gapCityFilter").addEventListener("change", () => { selectedGapCity = $("#gapCityFilter").value; paintMatrix(regionCities()); });
$("#jumpToMap").onclick = () => $(".map-row").scrollIntoView({ behavior: "smooth", block: "center" });
$$(".story-tab").forEach(t => t.addEventListener("click", () => { activeStory = t.dataset.story; paintStory(); }));

$("#doctorCity").onchange = () => paintDoctors();
$("#doctorSpecialty").onchange = () => paintDoctors();
$("#doctorBudget").onchange = () => paintDoctors();
$("#doctorSearch").oninput = () => paintDoctors();
$("#issueSearch").oninput = () => paintDoctors();
$("#loadMore").onclick = () => { shownDoctorCount += 12; paintDoctors(false); };
$("#clearFilters").onclick = () => {
  $("#doctorCity").value = "All";
  $("#doctorSpecialty").value = "All";
  $("#doctorBudget").value = "50000";
  $("#doctorSearch").value = "";
  $("#issueSearch").value = "";
  paintDoctors();
};
const TELE_SPECS = new Set([
  "psychologist", "dietitian", "nutritionist", "dermatologist", "cosmetologist",
  "consultant-physician", "internal-medicine-specialist", "cardiologist",
  "gastroenterologist", "neurologist"
]);
const ROTATE_SPECS = new Set([
  "general-surgeon", "laparoscopic-surgeon", "orthopedic-surgeon", "urologist",
  "dentist", "physiotherapist", "gynecologist", "obstetrician", "child-specialist"
]);

function paintSimulator() {
  const host = $("#simMap");
  if (!host || !data) return;
  const teleOn = $("#simTele")?.checked;
  const rotateOn = $("#simRotate")?.checked;
  const localOn = $("#simLocal")?.checked;

  const cities = regionCities();
  const hubs = (data.cities || []).filter(isHub);
  const censusByCity = new Map(data.census.map(c => [norm(c.city), c]));
  // Ensure Karachi includes all 7 PBS 2023 districts (including Keamari = 20,382,881) even if an older server instance is cached
  const khi = censusByCity.get("karachi");
  if (khi && Number(khi.population_2023) < 19000000) {
    censusByCity.set("karachi", { ...khi, population_2023: "20382881", pbs_district: "Karachi Division (7-district sum)" });
  }
  const scopedGaps = data.gaps.filter(g => activeRegion === "All" || g.province === activeRegion);

  const cityGapTotal = new Map();
  const cityGapCovered = new Map();
  let addressed = 0;

  for (const g of scopedGaps) {
    cityGapTotal.set(g.city, (cityGapTotal.get(g.city) || 0) + 1);
    const cObj = data.cities.find(c => c.city === g.city);
    const ctx = censusByCity.get(norm(cObj?.city_display || g.city)) || {};
    const pop = Number(ctx.population_2023 || 0);
    const hit =
      (teleOn && TELE_SPECS.has(g.missing_specialty)) ||
      (rotateOn && ROTATE_SPECS.has(g.missing_specialty) && pop >= 1500000) ||
      localOn;
    if (hit) {
      addressed++;
      cityGapCovered.set(g.city, (cityGapCovered.get(g.city) || 0) + 1);
    }
  }

  const total = scopedGaps.length;
  const remaining = Math.max(0, total - addressed);
  const donePct = total ? (addressed / total) * 100 : 100;

  $("#simTotalGaps").textContent = fmt(total);
  animateNumber($("#simAddressed"), addressed, v => fmt(Math.round(v)), 480);
  animateNumber($("#simRemaining"), remaining, v => fmt(Math.round(v)), 480);
  $("#simDoneSeg").style.width = `${donePct.toFixed(1)}%`;
  $("#simOpenSeg").style.width = `${(100 - donePct).toFixed(1)}%`;

  const activeNames = [
    teleOn ? "telemedicine" : null,
    rotateOn ? "rotating specialists" : null,
    localOn ? "local medical pipeline" : null
  ].filter(Boolean);
  $("#simSummaryNote").textContent = activeNames.length
    ? `With ${activeNames.join(" + ")}, ${donePct.toFixed(0)}% of listed specialty gaps (${fmt(addressed)} of ${fmt(total)}) fall inside the target scope.`
    : "No interventions selected. Turn on any model above to see which cities it connects.";

  // Draw glowing Kurzgesagt hub-to-spoke Pakistan scenario map (with PEW PEW light packets!)
  let html = `<svg viewBox="0 0 560 440" preserveAspectRatio="xMidYMid meet">`;
  html += `<defs>
    <radialGradient id="simHubGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#38BDF8" stop-opacity=".75"/><stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/></radialGradient>
    <radialGradient id="simMintGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#34D399" stop-opacity=".65"/><stop offset="100%" stop-color="#34D399" stop-opacity="0"/></radialGradient>
    <radialGradient id="simCoralGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FF5E7E" stop-opacity=".55"/><stop offset="100%" stop-color="#FF5E7E" stop-opacity="0"/></radialGradient>
    <filter id="simPkShadow" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#020617" flood-opacity=".6"/></filter>
  </defs>`;
  // Subtle coordinate grid + twinkling stars
  [64, 68, 72, 76].forEach(lon => { const [x] = project(lon, 30); html += `<path class="map-grid" d="M${x},14 V426"/>`; });
  [25, 29, 33, 36].forEach(lat => { const [, y] = project(65, lat); html += `<path class="map-grid" d="M24,${y} H536"/>`; });

  html += `<g class="map-provinces" filter="url(#simPkShadow)">`;
  for (const p of PK_PROVINCES) {
    const active = activeRegion !== "All" && p.code === activeRegion;
    html += `<path class="map-province ${active ? "active" : ""}" d="${provincePath(p.rings)}"></path>`;
  }
  html += `</g>`;
  html += `<text class="sea-watermark" x="132" y="408" text-anchor="middle" aria-hidden="true">ARABIAN SEA</text>`;

  // Arc color adapts to active strategy: cyan (telemedicine), amber (rotating), mint (all / local)
  const arcCls = localOn ? "mint" : (!teleOn && rotateOn ? "amber" : "");
  const packetColor = localOn ? "#34D399" : (!teleOn && rotateOn ? "#FFB830" : "#22D3EE");

  const arcs = [];
  const packets = [];
  const halos = [];
  const nodes = [];
  const hubLabels = [];
  const hubOffsets = {
    karachi: [-14, 4, "end"],
    lahore: [14, 4, "start"],
    islamabad: [13, -10, "start"],
    multan: [-12, 12, "end"],
    peshawar: [-12, -8, "end"],
    faisalabad: [-12, 4, "end"],
    rawalpindi: [-12, 12, "end"]
  };

  let arcIdx = 0;
  let alertIdx = 0;
  for (const c of cities) {
    const lat = number(c, "latitude"), lon = number(c, "longitude");
    if (!lat || !lon) continue;
    const [x, y] = project(lon, lat);
    if (isHub(c)) {
      halos.push(`<circle cx="${x}" cy="${y}" r="22" fill="url(#simHubGlow)"></circle>`);
      halos.push(`<circle class="sim-hub-ring" cx="${x}" cy="${y}" r="8.5" style="animation-delay:${(arcIdx * 0.35).toFixed(2)}s"></circle>`);
      nodes.push(`<circle class="sim-node" cx="${x}" cy="${y}" r="7.5" fill="#38BDF8" stroke="#E0F2FE" stroke-width="2"><title>${esc(c.city_display)} (Major Hub)</title></circle>`);
      const off = hubOffsets[c.city];
      if (off) {
        hubLabels.push(`<text class="sim-label" x="${(x + off[0]).toFixed(1)}" y="${(y + off[1]).toFixed(1)}" text-anchor="${off[2]}">${esc(c.city_display)}</text>`);
      }
      continue;
    }
    const tot = cityGapTotal.get(c.city) || 0;
    const cov = cityGapCovered.get(c.city) || 0;
    const isConnected = cov > 0;
    const isFullyCovered = tot === 0 || cov >= tot;

    if (isConnected && hubs.length) {
      let nearest = hubs[0], bestD = Infinity;
      for (const h of hubs) {
        const d = Math.hypot(number(h, "longitude") - lon, number(h, "latitude") - lat);
        if (d < bestD) { bestD = d; nearest = h; }
      }
      const [hx, hy] = project(number(nearest, "longitude"), number(nearest, "latitude"));
      const mx = (hx + x) / 2;
      const my = (hy + y) / 2 - Math.min(34, Math.hypot(hx - x, hy - y) * 0.28);
      const pathD = `M${hx},${hy} Q${mx.toFixed(1)},${my.toFixed(1)} ${x},${y}`;
      const pid = `simArc_${arcIdx++}`;
      arcs.push(`<path class="sim-arc-glow ${arcCls}" d="${pathD}"/>`);
      arcs.push(`<path id="${pid}" class="sim-arc ${arcCls}" d="${pathD}"/>`);
      if (motionOn()) {
        const dur = (1.3 + (arcIdx % 5) * 0.22).toFixed(2);
        const begin = ((arcIdx % 7) * 0.22).toFixed(2);
        packets.push(`<circle r="3.2" fill="${packetColor}" opacity=".95"><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${pathD}"/></circle>`);
      }
    }

    const fill = isFullyCovered ? "#34D399" : (isConnected ? "#6EE7B7" : "#FF5E7E");
    const r = isConnected ? 5.6 : 5.0;
    if (isConnected || isFullyCovered) {
      halos.push(`<circle cx="${x}" cy="${y}" r="13" fill="url(#simMintGlow)"></circle>`);
    } else if (tot >= 10 && alertIdx < 8) {
      halos.push(`<circle cx="${x}" cy="${y}" r="12" fill="url(#simCoralGlow)"></circle>`);
      halos.push(`<circle class="sim-alert-ring" cx="${x}" cy="${y}" r="5.5" style="animation-delay:${(alertIdx++ * 0.35).toFixed(2)}s"></circle>`);
    }
    const note = tot === 0 ? "No common specialty gaps" : `${cov} of ${tot} gaps targeted in scenario`;
    nodes.push(`<circle class="sim-node" cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#0B132B" stroke-width="1.5"><title>${esc(c.city_display)}: ${note}</title></circle>`);
  }

  html += `<g aria-hidden="true">${halos.join("")}${arcs.join("")}${packets.join("")}</g><g>${nodes.join("")}</g><g aria-hidden="true">${hubLabels.join("")}</g></svg>`;
  host.innerHTML = html;
}

$("#motionToggle").onchange = e => document.documentElement.classList.toggle("motion-on", e.target.checked);
["#simTele", "#simRotate", "#simLocal"].forEach(id => { const el = $(id); if (el) el.onchange = paintSimulator; });

async function start() {
  initTheme();
  try {
    const response = await fetch("/api/data");
    if (!response.ok) throw new Error("Could not load local data");
    data = await response.json();
    fillFilters();
    paintOverview();
    paintDoctors();
    initScrollReveal();
  } catch (e) {
    $(".main-area").innerHTML = `<div class="empty-state"><h3>Dashboard data could not be loaded.</h3><p>Start the local server with <code>python app.py</code> inside the dashboard folder.</p></div>`;
  }
}
start();
