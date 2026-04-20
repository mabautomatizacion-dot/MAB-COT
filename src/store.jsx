// Store, formatting, and app-wide helpers

const LS_KEY = "mab_quotes_state_v1";

function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return {
    materials: window.SEED_MATERIALS,
    roles: window.SEED_HH_ROLES,
    quote: window.SEED_QUOTE,
    quotes: window.SEED_QUOTE_LIST,
    route: "dashboard",   // dashboard | quote | materials | hh | print
    tweaksOpen: false,
  };
}
function saveState(s) {
  try {
    const { tweaksOpen, ...persist } = s;
    localStorage.setItem(LS_KEY, JSON.stringify(persist));
  } catch (e) {}
}

// Currency (CLP, no decimals)
function clp(n) {
  if (isNaN(n) || n == null) return "$0";
  return "$" + Math.round(n).toLocaleString("es-CL");
}
function num(n) {
  if (isNaN(n) || n == null) return "0";
  const r = Math.round(n * 100) / 100;
  return r.toLocaleString("es-CL", { maximumFractionDigits: 2 });
}

// Compute line totals for an item. price is NET (unit), margin %.
function itemNet(it)    { return (+it.qty || 0) * (+it.price || 0); }
function itemMargin(it) { return itemNet(it) * ((+it.margin || 0) / 100); }
function itemClient(it) { return itemNet(it) + itemMargin(it); }

function hhNet(h) { return (+h.qty || 0) * (+h.rate || 0); }

function quoteTotals(q, tweaks) {
  const matNet   = q.items.reduce((a, it) => a + itemNet(it), 0);
  const matMarg  = q.items.reduce((a, it) => a + itemMargin(it), 0);
  const matClient = matNet + matMarg;
  const hhTotal  = q.hh.reduce((a, h) => a + hhNet(h), 0);
  const subtotal = matClient + hhTotal;       // what client sees before IVA
  const ivaRate  = tweaks?.ivaEnabled ? (tweaks.ivaRate || 19) : 0;
  const iva      = Math.round(subtotal * ivaRate / 100);
  const total    = subtotal + iva;
  return { matNet, matMarg, matClient, hhTotal, subtotal, iva, ivaRate, total };
}

function uid(prefix = "x") {
  return prefix + "-" + Math.random().toString(36).slice(2, 8);
}

function statusBadge(s) {
  const map = {
    "borrador":  { cls: "", label: "Borrador" },
    "enviada":   { cls: "deep", label: "Enviada" },
    "aprobada":  { cls: "ok", label: "Aprobada" },
    "rechazada": { cls: "", label: "Rechazada" },
  };
  const m = map[s] || { cls: "", label: s };
  return <span className={`badge dot ${m.cls}`}>{m.label}</span>;
}

// Apply tweaks to CSS variables
function applyTweaks(t) {
  const r = document.documentElement;
  if (t.brandColor) r.style.setProperty("--brand", t.brandColor);
  if (t.brandDeep)  r.style.setProperty("--brand-deep", t.brandDeep);
  document.body.setAttribute("data-density", t.density || "comfortable");
  document.body.setAttribute("data-variant", t.variant || "v1");
}

// Icon helper (inline SVGs, 18px, currentColor stroke)
const I = (path, vb = "0 0 24 24") => (props) => (
  <svg width={props.size || 18} height={props.size || 18} viewBox={vb}
       fill="none" stroke="currentColor" strokeWidth="1.7"
       strokeLinecap="round" strokeLinejoin="round" {...props}>
    {path}
  </svg>
);

const Icon = {
  dashboard: I(<>
    <rect x="3" y="3" width="7" height="9" rx="1.5"/>
    <rect x="14" y="3" width="7" height="5" rx="1.5"/>
    <rect x="14" y="12" width="7" height="9" rx="1.5"/>
    <rect x="3" y="16" width="7" height="5" rx="1.5"/>
  </>),
  quote: I(<>
    <path d="M6 3h9l4 4v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/>
    <path d="M14 3v5h5"/>
    <path d="M8 13h8M8 17h5"/>
  </>),
  box: I(<>
    <path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z"/>
    <path d="M3 7l9 5 9-5"/>
    <path d="M12 22V12"/>
  </>),
  users: I(<>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </>),
  print: I(<>
    <path d="M6 9V3h12v6"/>
    <rect x="3" y="9" width="18" height="8" rx="1.5"/>
    <path d="M6 14h12v7H6z"/>
  </>),
  plus: I(<><path d="M12 5v14M5 12h14"/></>),
  trash: I(<>
    <path d="M3 6h18"/>
    <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
  </>),
  download: I(<>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <path d="M7 10l5 5 5-5"/>
    <path d="M12 15V3"/>
  </>),
  upload: I(<>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <path d="M17 8l-5-5-5 5"/>
    <path d="M12 3v12"/>
  </>),
  search: I(<>
    <circle cx="11" cy="11" r="7"/>
    <path d="M21 21l-4.3-4.3"/>
  </>),
  settings: I(<>
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>
  </>),
  check: I(<><path d="M20 6 9 17l-5-5"/></>),
  copy: I(<>
    <rect x="9" y="9" width="13" height="13" rx="2"/>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
  </>),
  external: I(<>
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
    <path d="M15 3h6v6"/>
    <path d="M10 14 21 3"/>
  </>),
  arrow: I(<><path d="M5 12h14M13 5l7 7-7 7"/></>),
  bolt: I(<><path d="M13 2 3 14h8l-1 8 10-12h-8l1-8Z"/></>),
};

window.loadState = loadState;
window.saveState = saveState;
window.clp = clp;
window.num = num;
window.itemNet = itemNet;
window.itemMargin = itemMargin;
window.itemClient = itemClient;
window.hhNet = hhNet;
window.quoteTotals = quoteTotals;
window.uid = uid;
window.statusBadge = statusBadge;
window.applyTweaks = applyTweaks;
window.Icon = Icon;
