// Center on India
const map = L.map("map").setView([22.97, 79.59], 5);

// Carto's Positron (no key)
L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
  subdomains: "abcd",
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors & Carto",
}).addTo(map);

let allFeatures = [];
let cluster;
let layer;

function render(features) {
  if (cluster) {
    map.removeLayer(cluster);
  }
  cluster = L.markerClusterGroup();
  layer = L.geoJSON(
    { type: "FeatureCollection", features },
    {
      onEachFeature: (f, m) => {
        const p = f.properties || {};
        const wiki = p.wiki
          ? `<br><a href="${p.wiki}" target="_blank" rel="noopener">Wiki</a>`
          : "";
        m.bindPopup(
          `<b>${p.name || "Unknown"}</b><br>${p.city || ""}, ${
            p.state || ""
          }${wiki}`
        );
      },
    }
  );
  cluster.addLayer(layer);
  map.addLayer(cluster);
}

fetch("/static/data/museums.geojson")
  .then((r) => r.json())
  .then((geo) => {
    allFeatures = geo.features;
    // populate state dropdown
    const states = Array.from(
      new Set(allFeatures.map((f) => f.properties?.state).filter(Boolean))
    ).sort();
    const sel = document.getElementById("stateFilter");
    states.forEach((s) =>
      sel.insertAdjacentHTML("beforeend", `<option>${s}</option>`)
    );
    sel.addEventListener("change", () => {
      const v = sel.value;
      const filtered = v
        ? allFeatures.filter((f) => f.properties?.state === v)
        : allFeatures;
      render(filtered);
      if (filtered.length)
        map.fitBounds(
          L.geoJSON({
            type: "FeatureCollection",
            features: filtered,
          }).getBounds(),
          { padding: [20, 20] }
        );
    });
    render(allFeatures);
    map.fitBounds(L.geoJSON(geo).getBounds(), { padding: [20, 20] });
  });

document.getElementById("q").addEventListener("input", (e) => {
  const q = e.target.value.toLowerCase();
  const state = document.getElementById("stateFilter").value;
  const filtered = allFeatures.filter((f) => {
    const p = f.properties || {};
    const okState = state ? p.state === state : true;
    const okName = p.name?.toLowerCase().includes(q);
    return okState && okName;
  });
  render(filtered);
});
