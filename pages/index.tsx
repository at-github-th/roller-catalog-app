import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

/* ---------- Types ---------- */
type Status =
  | "Yes"
  | "Requires Dev"
  | "Yes – with integration partner"
  | "Need more information"
  | "Beta"
  | "Deprecated";

type EntryType = "product" | "feature" | "service";

interface DocLink { label: string; url: string; }
interface Change { date: string; change: string; author?: string; }

export interface CatalogEntry {
  id: string;
  type: EntryType;
  area: string;
  name: string;
  short_description: string;
  use_cases: string[];
  verticals: string[];
  integration_tools: string[];
  status: Status;
  owner_squad: string;
  se_contact?: string;
  dependencies?: string[];
  packaging: string;
  pricing_notes?: string;
  security_compliance?: string;
  docs?: DocLink[];
  change_log?: Change[];
  last_updated: string;
  confidence: "Low" | "Medium" | "High";
}

/* ---------- Auto-categorize rules ---------- */
const AUTO: Array<{ re: RegExp; area?: string; type?: EntryType }> = [
  { re:/^pos|till|printer|eftpos|receipt|rfid|kiosk/i, area:"POS" },
  { re:/^waiver|facepass|wrist|guest|loyalty|notifications?|sms|email/i, area:"Venue Manager" },
  { re:/^report|analytics|hq|data hub|api export|xero|reconciliation/i, area:"Reporting & Analytics" },
  { re:/^membership/i, area:"Venue Manager", type:"product" },
  { re:/^gift ?card|voucher/i, area:"Venue Manager", type:"product" },
  { re:/^self ?serve kiosk|ssk/i, area:"Apps", type:"product" },
  { re:/^payments?|adyen|westpac|payway/i, area:"Payments", type:"feature" },
  { re:/^intercard|amusement connect|emarsys|podium|zendesk|mailchimp|campaign monitor/i, area:"Integrations", type:"service" },
];

function applyAuto(e: CatalogEntry): CatalogEntry {
  for (const r of AUTO) {
    if (r.re.test(e.name)) {
      if (r.area) e.area = r.area;
      if (r.type) e.type = r.type;
      break;
    }
  }
  if (!e.area || e.area === "TBD") e.area = "Uncategorized";
  return e;
}

/* ---------- Seed parents so UI never looks empty ---------- */
const SEED: CatalogEntry[] = [
  {
    "id": "vm-bookings-capacity",
    "type": "product",
    "area": "Venue Manager",
    "name": "Bookings & Capacity Management",
    "short_description": "Audience segments, multi-product carts, capacity holds and session management.",
    "use_cases": ["Bookings","Audience Segments","Capacity"],
    "verticals": ["FEC","Trampoline","Attractions"],
    "integration_tools": ["API","Webhooks","Data Hub"],
    "status": "Yes",
    "owner_squad": "GX Squad",
    "packaging": "Included",
    "security_compliance": "PII; PCI",
    "docs": [{"label":"Public Site","url":"https://www.roller.software/features/bookings"}],
    "last_updated": "2025-09-17",
    "confidence": "High"
  },
  {
    "id": "vm-parties-groups",
    "type": "product",
    "area": "Venue Manager",
    "name": "Parties & Groups",
    "short_description": "Party packages, group bookings and run-sheet management.",
    "use_cases": ["Groups","Events"],
    "verticals": ["FEC","Attractions"],
    "integration_tools": ["API"],
    "status": "Yes",
    "owner_squad": "GX Squad",
    "packaging": "Included",
    "docs": [{"label":"Public Site","url":"https://www.roller.software/features/party-bookings"}],
    "last_updated": "2025-09-17",
    "confidence": "High"
  },
  {
    "id": "vm-memberships",
    "type": "product",
    "area": "Venue Manager",
    "name": "Memberships",
    "short_description": "Recurring passes and loyalty discounts for guests.",
    "use_cases": ["Promotions","Loyalty"],
    "verticals": ["FEC","Attractions"],
    "integration_tools": ["API","Rules Engine"],
    "status": "Yes",
    "owner_squad": "Memberships Squad",
    "packaging": "Included",
    "docs": [{"label":"Public Site","url":"https://www.roller.software/features/memberships"}],
    "last_updated": "2025-09-17",
    "confidence": "High"
  },
  {
    "id": "vm-gift-cards",
    "type": "product",
    "area": "Venue Manager",
    "name": "Gift Cards & Vouchers",
    "short_description": "Digital and physical gift cards with online redemption.",
    "use_cases": ["Gift Cards","Vouchers"],
    "verticals": ["FEC","Attractions"],
    "integration_tools": ["API"],
    "status": "Yes",
    "owner_squad": "Commerce Squad",
    "packaging": "Included",
    "docs": [{"label":"Public Site","url":"https://www.roller.software/features/gift-cards"}],
    "last_updated": "2025-09-17",
    "confidence": "High"
  },
  {
    "id": "vm-waivers-guests",
    "type": "product",
    "area": "Venue Manager",
    "name": "Waivers & Guest Profiles",
    "short_description": "Digital waiver capture, guest tagging and communication preferences.",
    "use_cases": ["Compliance","Guest Management"],
    "verticals": ["FEC","Attractions"],
    "integration_tools": ["API","Kiosk"],
    "status": "Yes",
    "owner_squad": "Guest Experience Squad",
    "packaging": "Included",
    "docs": [{"label":"Public Site","url":"https://www.roller.software/features/waivers"}],
    "last_updated": "2025-09-17",
    "confidence": "High"
  },
  {
    "id": "pos-integrated",
    "type": "product",
    "area": "POS",
    "name": "Integrated POS",
    "short_description": "Ticketing and food & beverage sales in a single POS.",
    "use_cases": ["Ticketing","Food & Beverage"],
    "verticals": ["FEC","Attractions","Karting"],
    "integration_tools": ["POS Hardware","API"],
    "status": "Yes",
    "owner_squad": "POS Squad",
    "packaging": "Included",
    "docs": [{"label":"Public Site","url":"https://www.roller.software/features/pos"}],
    "last_updated": "2025-09-17",
    "confidence": "High"
  },
  {
    "id": "pos-self-serve-kiosk",
    "type": "product",
    "area": "POS",
    "name": "Self-Serve Kiosk",
    "short_description": "Guests can book and pay without staff assistance.",
    "use_cases": ["Self Service","Check-in"],
    "verticals": ["FEC","Attractions"],
    "integration_tools": ["POS Hardware","API"],
    "status": "Yes",
    "owner_squad": "POS Squad",
    "packaging": "Included",
    "docs": [{"label":"Public Site","url":"https://www.roller.software/features/self-serve-kiosk"}],
    "last_updated": "2025-09-17",
    "confidence": "High"
  },
  {
    "id": "checkout-progressive",
    "type": "product",
    "area": "Online Ticketing",
    "name": "Progressive Checkout",
    "short_description": "Mobile-optimised online checkout with multi-product basket.",
    "use_cases": ["E-commerce","Online Ticketing"],
    "verticals": ["FEC","Attractions"],
    "integration_tools": ["API"],
    "status": "Yes",
    "owner_squad": "E-Commerce Squad",
    "packaging": "Included",
    "docs": [{"label":"Public Site","url":"https://www.roller.software/features/online-ticketing"}],
    "last_updated": "2025-09-17",
    "confidence": "High"
  },
  {
    "id": "reporting-hq-analytics",
    "type": "product",
    "area": "Reporting & Analytics",
    "name": "HQ Analytics Dashboards",
    "short_description": "Executive and operational revenue reporting.",
    "use_cases": ["Finance","Operations"],
    "verticals": ["FEC","Attractions"],
    "integration_tools": ["Analytics","Looker"],
    "status": "Yes",
    "owner_squad": "Analytics Squad",
    "packaging": "Included",
    "docs": [{"label":"Public Site","url":"https://www.roller.software/features/analytics-reporting"}],
    "last_updated": "2025-09-17",
    "confidence": "High"
  },
  {
    "id": "integrations-api",
    "type": "service",
    "area": "Integrations",
    "name": "REST / Data API",
    "short_description": "Bookings, payments, capacities and guests endpoints.",
    "use_cases": ["API Integration","Data Export"],
    "verticals": ["All"],
    "integration_tools": ["REST API","Webhooks"],
    "status": "Yes",
    "owner_squad": "Integrations Squad",
    "packaging": "Services",
    "docs": [{"label":"Help Centre","url":"https://mysupport.roller.software/hc/en-us/articles/360001653455-API-overview"}],
    "last_updated": "2025-09-17",
    "confidence": "High"
  },
  {
    "id": "integrations-marketing",
    "type": "service",
    "area": "Integrations",
    "name": "CRM & Marketing Integrations",
    "short_description": "Mailchimp, Campaign Monitor, Podium, Emarsys connectors.",
    "use_cases": ["Marketing","CRM"],
    "verticals": ["All"],
    "integration_tools": ["API","iPaaS"],
    "status": "Yes – with integration partner",
    "owner_squad": "Integrations Squad",
    "packaging": "Services",
    "docs": [{"label":"Public Site","url":"https://www.roller.software/features/api-integrations/"}],
    "last_updated": "2025-09-17",
    "confidence": "Medium"
  },
  {
    "id": "payments-integrated",
    "type": "feature",
    "area": "Payments",
    "name": "Integrated Payment Processing",
    "short_description": "3-D Secure, tokenisation and reconciliation.",
    "use_cases": ["Payments"],
    "verticals": ["All"],
    "integration_tools": ["Payment Gateway"],
    "status": "Yes",
    "owner_squad": "Payments Squad",
    "packaging": "Included",
    "docs": [{"label":"Public Site","url":"https://www.roller.software/features/payments"}],
    "last_updated": "2025-09-17",
    "confidence": "High"
  }
];

/* ---------- Helpers ---------- */
const STATUS_COLOR: Record<Status, string> = {
  "Yes": "#10b981",
  "Requires Dev": "#f59e0b",
  "Yes – with integration partner": "#6366f1",
  "Need more information": "#6b7280",
  "Beta": "#0ea5e9",
  "Deprecated": "#ef4444",
};

function cryptoRandomId() {
  return "id-" + Math.random().toString(36).slice(2, 10);
}

function normalize(raw: any): CatalogEntry {
  const base: CatalogEntry = {
    id: raw.id ?? cryptoRandomId(),
    type: (raw.type as EntryType) ?? "feature",
    area: raw.area && raw.area !== "TBD" ? raw.area : "Uncategorized",
    name: String(raw.name ?? "Unnamed"),
    short_description: raw.short_description ?? "",
    use_cases: Array.isArray(raw.use_cases) ? raw.use_cases : [],
    verticals: Array.isArray(raw.verticals) ? raw.verticals : [],
    integration_tools: Array.isArray(raw.integration_tools) ? raw.integration_tools : [],
    status: (raw.status as Status) ?? "Need more information",
    owner_squad: raw.owner_squad ?? "TBD",
    se_contact: raw.se_contact ?? "",
    dependencies: Array.isArray(raw.dependencies) ? raw.dependencies : [],
    packaging: raw.packaging ?? "Included",
    pricing_notes: raw.pricing_notes ?? "",
    security_compliance: raw.security_compliance ?? "",
    docs: Array.isArray(raw.docs) ? raw.docs : [],
    change_log: Array.isArray(raw.change_log) ? raw.change_log : [],
    last_updated: raw.last_updated ?? new Date().toISOString().slice(0, 10),
    confidence: raw.confidence ?? "Medium",
  };
  // keep parent hint for grouping
  (base as any).parent = (raw as any).parent;

    // also preserve workaround/blockers if present (used by Feature rows)
  (base as any).workaround = raw.workaround ?? (base as any).workaround ?? "";
  (base as any).blockers   = raw.blockers   ?? (base as any).blockers   ?? "";

  return applyAuto(base);
}

/* ---------- Grouping (Parents -> Features) ---------- */
type Delivery = 'Native'|'Requires Dev'|'Partner'|'Workaround'|'Unknown';

type FeatureLite = {
  id: string; name: string; status: Status; delivery: Delivery;
  workaround?: string; blockers?: string; docs?: DocLink[];
};

type Parent = {
  id: string; type: EntryType; area: string; name: string; short_description?: string;
  status: Status; docs?: DocLink[]; last_updated?: string; confidence?: "Low"|"Medium"|"High";
  features: FeatureLite[];
};

function inferParentName(name: string): {parent?: string; area?: string; type?: EntryType} {
  // Keep behavior stable to avoid layout/color changes
  if (/checkout|online\s*accounts?|progressive\s*checkout/i.test(name)) {
    return { parent: "Progressive Checkout", area: "Online Ticketing", type: "product" };
  }
  for (const r of AUTO) {
    if (r.re.test(name)) {
      return {
        parent: r.type === "service" ? "Integrations" :
                r.area === "POS" ? "Integrated POS" :
                r.area === "Venue Manager" ? "Venue Manager" :
                r.area,
        area: r.area,
        type: r.type ?? "product"
      };
    }
  }
  return {};
}

function buildParents(seed: CatalogEntry[], extra: CatalogEntry[]): Parent[] {
  const baseParents: Record<string, Parent> = {};
  for (const p of seed) {
    const key = `${p.name}|${p.type}`;
    baseParents[key] = {
      id: p.id, type: p.type, area: p.area, name: p.name,
      short_description: p.short_description, status: p.status,
      docs: p.docs, last_updated: p.last_updated, confidence: p.confidence,
      features: [],
    };
  }

  for (const raw of extra) {
    const name = raw.name.trim();
    if (!name) continue;

    // Alias any legacy "Online Checkout" parent to "Progressive Checkout"
    const parentHint = (raw as any).parent;
    const normalizedParentName =
      parentHint === "Online Checkout" ? "Progressive Checkout" : parentHint;

    const inferred = inferParentName(name);

    const parentName =
      normalizedParentName || inferred.parent || (raw.area !== "Uncategorized" ? raw.area : "Uncategorized");

    // If there's already a parent with this name, inherit its type
    const existingSameName = Object.values(baseParents).find(p => p.name === parentName);
    const parentType: EntryType = existingSameName
      ? existingSameName.type
      : (raw.type === "service" ? "service" : (inferred.type || "product"));

    const parentArea = raw.area || inferred.area || "Uncategorized";
    const pKey = `${parentName}|${parentType}`;

    if (!baseParents[pKey]) {
      baseParents[pKey] = {
        id:`p-${pKey.replace(/\W+/g,'-')}`,
        type:parentType,
        area:parentArea,
        name:parentName,
        status:"Need more information",
        features:[]
      };
    }

    const feature: FeatureLite = {
      id: raw.id,
      name,
      status: raw.status,
      delivery:
        raw.status === "Yes" ? "Native" :
        raw.status === "Requires Dev" ? "Requires Dev" :
        raw.status === "Yes – with integration partner" ? "Partner" :
        "Unknown",
      workaround: (raw as any).workaround || "",
      blockers: (raw as any).blockers || "",
      docs: raw.docs,
    };
    baseParents[pKey].features.push(feature);
  }

  const order = (s: Status) =>
    ["Yes","Beta","Requires Dev","Yes – with integration partner","Need more information","Deprecated"].indexOf(s);
  return Object.values(baseParents)
    .map(p => ({...p, features: p.features.sort((a,b)=> (order(a.status)-order(b.status)) || a.name.localeCompare(b.name))}))
    .sort((a,b)=> a.area.localeCompare(b.area) || a.name.localeCompare(b.name));
}

/* ---------- UI bits ---------- */
const StatusPill: React.FC<{ status: Status }> = ({ status }) => (
  <span style={{ background: STATUS_COLOR[status], color: "#fff", borderRadius: 999, padding: "2px 8px", fontSize: 12, fontWeight: 600 }}>
    {status}
  </span>
);

const ParentCard: React.FC<{ p: Parent; onOpen: (p: Parent) => void }> = ({ p, onOpen }) => (
  <motion.div
    layout
    whileHover={{ y: -2 }}
    transition={{ type: "spring", stiffness: 300, damping: 25 }}
    onClick={() => onOpen(p)}
    style={{ cursor: "pointer", background: "white", borderRadius: 16, padding: 16, boxShadow: "0 4px 14px rgba(0,0,0,0.08)", border: "1px solid #eee" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ fontSize: 12, letterSpacing: 0.4, opacity: 0.6, textTransform: "uppercase" }}>{p.area} • {p.type}</div>
      <span style={{ background: "#111827", color: "#fff", borderRadius: 999, padding: "2px 8px", fontSize: 12, fontWeight: 700 }}>{p.features.length}</span>
    </div>
    <h3 style={{ marginTop: 8, fontSize: 18, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</h3>

    {/* status summary */}
    <div style={{marginTop:6, display:'flex', gap:6, alignItems:'center', flexWrap:'wrap'}}>
      {(() => {
        const counts = (p.features || []).reduce((acc:any, f) => {
          acc[f.status] = (acc[f.status] || 0) + 1; return acc;
        }, {} as Record<Status, number>);
        const keys: Status[] = ["Yes","Requires Dev","Yes – with integration partner","Need more information","Beta","Deprecated"];
        return keys.filter(k => counts[k]).map(k => (
          <span key={k} title={`${k}: ${counts[k]}`}
            style={{display:'inline-flex',alignItems:'center',gap:6, fontSize:12, background:'#f3f4f6', borderRadius:999, padding:'2px 8px'}}>
            <span style={{width:8,height:8,borderRadius:999,background:STATUS_COLOR[k]}} />
            {counts[k]}
          </span>
        ));
      })()}
    </div>

    {p.short_description && <p style={{ marginTop: 6, fontSize: 13, opacity: 0.8, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{p.short_description}</p>}
  </motion.div>
);

const FeatureRowView: React.FC<{ f: FeatureLite; onShowWorkaround: (f: FeatureLite)=>void }> = ({ f, onShowWorkaround }) => (
  <tr>
    <td style={{ padding: "6px 8px", fontWeight: 600 }}>{f.name}</td>
    <td style={{ padding: "6px 8px" }}><StatusPill status={f.status as Status} /></td>
    <td style={{ padding: "6px 8px" }}>{f.delivery}</td>
    <td style={{ padding: "6px 8px", color: "#4b5563" }}>
      {f.workaround
        ? <button onClick={()=>onShowWorkaround(f)} style={{textDecoration:'underline',color:'#2563eb',cursor:'pointer',background:'none',border:'none',padding:0}}>View</button>
        : "—"}
    </td>
    <td style={{ padding: "6px 8px", color: "#b91c1c" }}>{f.blockers || "—"}</td>
    <td style={{ padding: "6px 8px" }}>
      {f.docs && f.docs.length ? f.docs.map(d => (
        <div key={d.url}><a href={d.url} target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>{d.label}</a></div>
      )) : "—"}
    </td>
  </tr>
);

/* ---------- Page ---------- */
export default function CatalogApp() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Parent | null>(null);
  const [filters, setFilters] = useState<{ area?: string; type?: EntryType; status?: Status | "" }>({});
  const [extra, setExtra] = useState<CatalogEntry[]>([]);
  const [workaroundFor, setWorkaroundFor] = useState<FeatureLite | null>(null);

  // Items — cache-busted
  useEffect(() => {
    fetch(`/roller_items.json?ts=${Date.now()}`)
      .then(r => (r.ok ? r.json() : []))
      .then(arr => Array.isArray(arr) ? setExtra(arr.map(normalize)) : setExtra([]))
      .catch(() => setExtra([]));
  }, []);

  // Features — cache-busted and docs_urls -> docs
  useEffect(() => {
  fetch(`/roller_features.json?ts=${Date.now()}`)
    .then(r => (r.ok ? r.json() : []))
    .then(arr => {
      if (!Array.isArray(arr)) return;
      const asEntries = arr.map((x:any) => normalize({
        ...x,
        parent: x.parent,
        workaround: x.workaround ?? "",   // <-- keep it
        blockers:   x.blockers   ?? "",   // <-- keep it
        docs: Array.isArray(x.docs_urls)
          ? x.docs_urls.map((u:string,i:number)=>({label:`Doc ${i+1}`, url:u}))
          : []
      }));
      setExtra(e => [...e, ...asEntries]);
    })
    .catch(() => {});
}, []);


  // Build grouped parents (seed + extra features)
  const parents = useMemo(() => buildParents(SEED, extra), [extra]);

  const filtered = useMemo(() => {
    const ql = q.toLowerCase();
    return parents.filter(p => {
      const text = [
        p.name, p.area, p.short_description || "",
        ...p.features.map(f => `${f.name} ${f.workaround || ""} ${f.blockers || ""}`)
      ].join(" ").toLowerCase();
      const passQ = !ql || text.includes(ql);
      const passArea = !filters.area || p.area === filters.area;
      const passType = !filters.type || p.type === filters.type;
      const passStatus = !filters.status || p.features.some(f => f.status === filters.status);
      return passQ && passArea && passType && passStatus;
    });
  }, [parents, q, filters]);

  const areas = useMemo(() => Array.from(new Set(parents.map(p => p.area))).sort(), [parents]);

  return (
    <div style={{ fontFamily: "ui-sans-serif, system-ui, -apple-system", background: "#f7f7fb", minHeight: "100vh" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(90deg,#111827,#1f2937)", color: "white", padding: "24px 20px", boxShadow: "0 8px 24px rgba(0,0,0,0.25)", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ fontSize: 28, fontWeight: 800 }}>ROLLER Catalog</div>
          <div style={{ opacity: 0.85, marginTop: 4 }}>Products • Features • Services — single source of truth</div>

          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, area, feature, dependency…" style={{ flex: "1 1 360px", minWidth: 260, background: "white", borderRadius: 12, padding: "10px 12px", border: "1px solid #e5e7eb", color: "#111827" }} />
            <select value={filters.area || ""} onChange={(e) => setFilters(f => ({ ...f, area: e.target.value || undefined }))} style={selectStyle}>
              <option value="">All Areas</option>
              {areas.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
            <select value={filters.type || ""} onChange={(e) => setFilters(f => ({ ...f, type: (e.target.value || undefined) as EntryType }))} style={selectStyle}>
              <option value="">All Types</option>
              <option value="product">Product</option>
              <option value="feature">Feature</option>
              <option value="service">Service</option>
            </select>
            <select value={filters.status || ""} onChange={(e) => setFilters(f => ({ ...f, status: (e.target.value || "") as any }))} style={selectStyle}>
              <option value="">All Status</option>
              {(["Yes","Requires Dev","Yes – with integration partner","Need more information","Beta","Deprecated"] as Status[]).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div style={{ marginTop: 8, opacity: 0.85, fontSize: 12 }}>
            Showing {filtered.length} of {parents.length} product/service groups
          </div>
        </div>
      </div>

      {/* Grid of small parent cards */}
      <div style={{ maxWidth: 1100, margin: "18px auto", padding: "0 20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 12 }}>
          {filtered.map(p => <ParentCard key={p.id} p={p} onOpen={setOpen} />)}
        </div>
      </div>

      {/* Drawer with feature table */}
      {open && (
        <div onClick={() => setOpen(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 20 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "white", borderRadius: 20, padding: 20, width: 760, maxHeight: "80vh", overflow: "auto", boxShadow: "0 16px 48px rgba(0,0,0,0.25)", border: "1px solid #eee" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <div>
                <div style={{ fontSize: 12, textTransform: "uppercase", opacity: 0.6 }}>{open.area} • {open.type}</div>
                <div style={{ fontSize: 22, fontWeight: 800 }}>{open.name}</div>
              </div>
              <button onClick={() => setOpen(null)} style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: "8px 12px", background: "white", cursor: "pointer" }}>Close</button>
            </div>

            <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 12, fontSize: 13 }}>
              <thead>
                <tr style={{ textAlign: "left", background: "#f3f4f6" }}>
                  <th style={{ padding: "8px" }}>Feature</th>
                  <th style={{ padding: "8px" }}>Status</th>
                  <th style={{ padding: "8px" }}>Delivery</th>
                  <th style={{ padding: "8px" }}>Workaround</th>
                  <th style={{ padding: "8px" }}>Blockers</th>
                  <th style={{ padding: "8px" }}>Docs</th>
                </tr>
              </thead>
              <tbody>
                {open.features.map(f => <FeatureRowView key={f.id} f={f} onShowWorkaround={setWorkaroundFor} />)}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Workaround modal */}
      {workaroundFor && (
        <div onClick={()=>setWorkaroundFor(null)} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.4)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:30 }}>
          <div onClick={e=>e.stopPropagation()} style={{ background:'white', borderRadius:16, padding:24, width:'600px', maxHeight:'80vh', overflow:'auto', boxShadow:'0 16px 48px rgba(0,0,0,0.3)' }}>
            <h2 style={{ fontSize:20, fontWeight:700, marginBottom:12 }}>{workaroundFor.name} — Workaround</h2>
            <div style={{ whiteSpace:'pre-wrap', fontSize:14, color:'#111827' }}>{workaroundFor.workaround}</div>
            <div style={{ marginTop:20, textAlign:'right' }}>
              <button onClick={()=>setWorkaroundFor(null)} style={{ border:'1px solid #e5e7eb', borderRadius:8, padding:'8px 16px', background:'white', cursor:'pointer' }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const selectStyle: React.CSSProperties = {
  background: "white",
  borderRadius: 12,
  padding: "10px 12px",
  border: "1px solid #e5e7eb",
  color: "#111827",
  minWidth: 160,
};
