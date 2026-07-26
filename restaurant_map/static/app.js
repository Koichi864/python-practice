"use strict";

// 南行徳駅付近を中心に表示
const CENTER = [35.674, 139.917];
const DEFAULT_ZOOM = 15;

const map = L.map("map").setView(CENTER, DEFAULT_ZOOM);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  maxZoom: 19,
}).addTo(map);

// ── State ──────────────────────────────────────────────
let allRestaurants = [];
let markers = {};
let selectedId = null;
let activeType = "all";
let searchQuery = "";

// ── Icons ──────────────────────────────────────────────
const ICON_COLORS = {
  restaurant: "#e84393",
  cafe:       "#1873c0",
  fast_food:  "#c07518",
  bar:        "#7518c0",
  pub:        "#7518c0",
  default:    "#555",
};

function makeIcon(amenity) {
  const color = ICON_COLORS[amenity] || ICON_COLORS.default;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
    <path fill="${color}" d="M14 0C6.27 0 0 6.27 0 14c0 9.6 14 22 14 22S28 23.6 28 14C28 6.27 21.73 0 14 0z"/>
    <circle fill="#fff" cx="14" cy="14" r="6"/>
  </svg>`;
  return L.divIcon({
    html: svg,
    className: "",
    iconSize: [28, 36],
    iconAnchor: [14, 36],
    popupAnchor: [0, -36],
  });
}

// ── Render helpers ──────────────────────────────────────
function badgeClass(amenity) {
  const known = ["restaurant", "cafe", "fast_food", "bar", "pub"];
  return known.includes(amenity) ? `badge-${amenity}` : "badge-default";
}

function buildDetailHtml(r) {
  const rows = [];
  if (r.amenity_label) rows.push(`<div>🏷 ${r.amenity_label}${r.cuisine ? " / " + r.cuisine : ""}</div>`);
  if (r.opening_hours) rows.push(`<div>🕐 ${r.opening_hours}</div>`);
  if (r.phone)         rows.push(`<div>📞 <a href="tel:${r.phone}">${r.phone}</a></div>`);
  if (r.website)       rows.push(`<div>🌐 <a href="${r.website}" target="_blank" rel="noopener">ウェブサイト</a></div>`);
  if (r.addr)          rows.push(`<div>📍 ${r.addr}</div>`);
  if (!rows.length)    rows.push("<div>詳細情報なし</div>");
  return rows.join("");
}

// ── Filter ─────────────────────────────────────────────
function filtered() {
  return allRestaurants.filter(r => {
    if (activeType !== "all" && activeType !== "bar") {
      if (r.amenity !== activeType) return false;
    } else if (activeType === "bar") {
      if (r.amenity !== "bar" && r.amenity !== "pub") return false;
    }
    if (searchQuery && !r.name.toLowerCase().includes(searchQuery)) return false;
    return true;
  });
}

// ── Render list ─────────────────────────────────────────
function renderList() {
  const list = document.getElementById("restaurant-list");
  const items = filtered();
  list.innerHTML = "";

  items.forEach(r => {
    const li = document.createElement("li");
    li.className = "restaurant-item" + (r.id === selectedId ? " selected" : "");
    li.dataset.id = r.id;
    li.innerHTML = `
      <div class="item-name">
        <span class="item-badge ${badgeClass(r.amenity)}">${r.amenity_label}</span>${r.name}
      </div>
      <div class="item-meta">${r.cuisine || ""}</div>
    `;
    li.addEventListener("click", () => selectRestaurant(r.id));
    list.appendChild(li);
  });

  document.getElementById("count-label").textContent = `${items.length} 件表示中（全 ${allRestaurants.length} 件）`;
}

// ── Render markers ──────────────────────────────────────
function renderMarkers() {
  // remove old markers
  Object.values(markers).forEach(m => map.removeLayer(m));
  markers = {};

  filtered().forEach(r => {
    const marker = L.marker([r.lat, r.lon], { icon: makeIcon(r.amenity) })
      .addTo(map)
      .bindTooltip(r.name, { permanent: false, direction: "top" });
    marker.on("click", () => selectRestaurant(r.id));
    markers[r.id] = marker;
  });
}

// ── Select ──────────────────────────────────────────────
function selectRestaurant(id) {
  selectedId = id;
  const r = allRestaurants.find(x => x.id === id);
  if (!r) return;

  // highlight list item
  document.querySelectorAll(".restaurant-item").forEach(el => {
    el.classList.toggle("selected", Number(el.dataset.id) === id);
  });

  // scroll list item into view
  const el = document.querySelector(`.restaurant-item[data-id="${id}"]`);
  if (el) el.scrollIntoView({ block: "nearest" });

  // pan map
  map.setView([r.lat, r.lon], Math.max(map.getZoom(), 17));
  if (markers[id]) markers[id].openTooltip();

  // show detail panel
  document.getElementById("detail-name").textContent = r.name;
  document.getElementById("detail-body").innerHTML = buildDetailHtml(r);
  document.getElementById("detail-panel").classList.remove("hidden");
}

// ── Loading overlay ──────────────────────────────────────
function showLoading(msg = "読み込み中...") {
  let ov = document.getElementById("loading-overlay");
  if (!ov) {
    ov = document.createElement("div");
    ov.id = "loading-overlay";
    document.body.appendChild(ov);
  }
  ov.textContent = msg;
  ov.classList.remove("hidden");
}

function hideLoading() {
  const ov = document.getElementById("loading-overlay");
  if (ov) ov.classList.add("hidden");
}

// ── Fetch restaurants ────────────────────────────────────
async function loadRestaurants(refresh = false) {
  showLoading(refresh ? "データ更新中..." : "読み込み中...");
  try {
    const url = refresh ? "/api/refresh" : "/api/restaurants";
    const res = await fetch(url);
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || "エラー");
    allRestaurants = json.restaurants;
    renderMarkers();
    renderList();
  } catch (e) {
    alert("データ取得エラー: " + e.message);
  } finally {
    hideLoading();
  }
}

// ── Event listeners ──────────────────────────────────────
document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeType = btn.dataset.type;
    renderMarkers();
    renderList();
  });
});

document.getElementById("search-input").addEventListener("input", e => {
  searchQuery = e.target.value.toLowerCase();
  renderMarkers();
  renderList();
});

document.getElementById("close-detail").addEventListener("click", () => {
  document.getElementById("detail-panel").classList.add("hidden");
  selectedId = null;
  document.querySelectorAll(".restaurant-item").forEach(el => el.classList.remove("selected"));
});

document.getElementById("refresh-btn").addEventListener("click", () => loadRestaurants(true));

// ── Init ─────────────────────────────────────────────────
loadRestaurants();
