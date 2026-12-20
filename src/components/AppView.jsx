import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Home,
  Plus,
  FileText,
  CreditCard,
  Settings,
  LogOut,
  UploadCloud,
  Search,
  Bell,
  X,
  ArrowRightLeft,
  File,
  Check,
  Shield,
  AlertTriangle,
  Trash2,
  Download,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCheck,
  Award,
} from "lucide-react";
import "../dashboard.css";
import { translations } from "../i18n";
import { dashT, fmt } from "../i18n-dash";
import { LANGUAGES, langName } from "../lib/languages";
import { accountApi, documentsApi, readJson, translateUrl, warmRender } from "../lib/api";
import { GreetingArt, PromoArt } from "./Illustrations";

/* ── Constantes & petits utilitaires ─────────────────────────────────── */

const TAB_KEYS = ["dashboard", "new", "documents", "billing", "settings"];
const PER_PAGE_DASH = 5;
const PER_PAGE_DOCS = 8;
const UNLIMITED = 999999;
const RING_R = 26;
const RING_C = 2 * Math.PI * RING_R;

const FILE_KINDS = [
  { key: "pdf", exts: ["pdf"], badge: "PDF", color: "#e5484d" },
  { key: "word", exts: ["doc", "docx", "rtf", "odt"], badge: "DOC", color: "#2f6feb" },
  { key: "ppt", exts: ["ppt", "pptx", "odp"], badge: "PPT", color: "#e8730c" },
  { key: "xls", exts: ["xls", "xlsx", "csv", "ods"], badge: "XLS", color: "#1f8a4c" },
  { key: "other", exts: [], badge: "TXT", color: "#3a3a40" },
];

function fileKind(name) {
  const ext = String(name || "").split(".").pop().toLowerCase();
  return FILE_KINDS.find((k) => k.exts.includes(ext)) || FILE_KINDS[4];
}

function shortLang(value) {
  if (!value) return "—";
  const s = String(value).trim();
  const m = s.match(/\(([A-Za-z]{2})\)/);
  if (m) return m[1].toUpperCase();
  if (/^[a-z]{2}$/i.test(s)) return s.toUpperCase();
  return s.slice(0, 3).toUpperCase();
}

const cacheKey = (email) => `doctrans_cache_v1_${String(email || "").toLowerCase()}`;

function readCache(email) {
  try {
    const raw = localStorage.getItem(cacheKey(email));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCache(email, data) {
  try {
    localStorage.setItem(cacheKey(email), JSON.stringify(data));
  } catch {
    /* stockage bloqué */
  }
}

/* ── Graphique en courbe (SVG, sans dépendance) ──────────────────────── */

function smoothPath(nodes) {
  if (!nodes.length) return "";
  if (nodes.length === 1) return `M ${nodes[0].x} ${nodes[0].y}`;
  let d = `M ${nodes[0].x} ${nodes[0].y}`;
  for (let i = 0; i < nodes.length - 1; i++) {
    const p0 = nodes[i - 1] || nodes[i];
    const p1 = nodes[i];
    const p2 = nodes[i + 1];
    const p3 = nodes[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

function LineChart({ points, emptyText, ariaLabel }) {
  const W = 560;
  const H = 236;
  const pad = { l: 34, r: 26, t: 48, b: 34 };
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;

  const hasData = points.length > 0;
  const maxValue = hasData ? Math.max(...points.map((p) => p.value)) : 0;
  const top = maxValue <= 5 ? 5 : Math.ceil(maxValue / 2) * 2;
  const step = top <= 5 ? 1 : Math.ceil(top / 5);
  const ticks = [];
  for (let v = 0; v <= top; v += step) ticks.push(v);

  const n = points.length;
  const nodes = points.map((p, i) => ({
    ...p,
    x: n <= 1 ? pad.l + innerW / 2 : pad.l + (innerW * i) / Math.max(1, n - 1),
    y: pad.t + innerH * (1 - p.value / top),
  }));

  return (
    <svg className="dt-chart__svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel}>
      {ticks.map((tick) => {
        const y = pad.t + innerH * (1 - tick / top);
        return (
          <g key={tick}>
            <line x1={pad.l} x2={W - pad.r} y1={y} y2={y} className="dt-chart__grid" />
            <text x={pad.l - 10} y={y + 4} textAnchor="end" className="dt-chart__tick">
              {tick}
            </text>
          </g>
        );
      })}

      {!hasData && (
        <text x={W / 2} y={pad.t + innerH / 2 + 4} textAnchor="middle" className="dt-chart__empty">
          {emptyText}
        </text>
      )}

      {hasData && (
        <>
          <path d={smoothPath(nodes)} className="dt-chart__line" />
          {nodes.map((p, i) => (
            <text key={`x-${i}`} x={p.x} y={H - 10} textAnchor="middle" className="dt-chart__xl">
              {p.label}
            </text>
          ))}
          {nodes.map((p, i) => {
            const label = String(p.value);
            const w = 20 + label.length * 8;
            const x = Math.min(W - pad.r - w + 8, Math.max(4, p.x - w / 2));
            const y = Math.max(6, p.y - 38);
            return (
              <g key={`p-${i}`}>
                <circle cx={p.x} cy={p.y} r={6} className="dt-chart__dot" />
                <g className="dt-chart__pill">
                  <rect x={x} y={y} width={w} height={24} rx={12} />
                  <text x={x + w / 2} y={y + 16} textAnchor="middle">
                    {label}
                  </text>
                </g>
              </g>
            );
          })}
        </>
      )}
    </svg>
  );
}

/* ── Ligne de document ───────────────────────────────────────────────── */

function DocRow({ doc, locale, D, onOpen }) {
  const kind = fileKind(doc.name);
  const isDone = String(doc.status || "").toLowerCase() === "done";
  return (
    <li className="dt-doc">
      <span className="dt-doc__tile" aria-hidden="true">
        <span className="dt-doc__badge" style={{ backgroundColor: kind.color }}>
          {kind.badge}
        </span>
      </span>
      <div className="dt-doc__main">
        <strong title={doc.name}>{doc.name}</strong>
        <span>→ {langName(doc.lang, locale)}</span>
      </div>
      <div className="dt-doc__meta">
        <span>
          <Clock size={15} strokeWidth={2.2} /> {doc.date || "—"}
        </span>
        <span>
          <CheckCheck size={15} strokeWidth={2.2} /> {isDone ? D.statusDone : doc.status || D.statusDone}
        </span>
      </div>
      <button type="button" className="dt-pill dt-pill--sm" onClick={() => onOpen(doc)}>
        {D.open}
      </button>
    </li>
  );
}

/* ── Tableau de bord ─────────────────────────────────────────────────── */

export default function AppView({ onOpenCheckout, plan, locale, setLocale, onLogout, email }) {
  /* Onglet actif : mémorisé, le hash de l'URL reste prioritaire. */
  const [activeTab, setActiveTabState] = useState(() => {
    let saved = null;
    try {
      saved = localStorage.getItem("doctrans_tab");
    } catch {
      /* stockage bloqué */
    }
    const hash = window.location.hash.slice(1);
    if (hash && TAB_KEYS.includes(hash)) return hash;
    return TAB_KEYS.includes(saved) ? saved : "dashboard";
  });

  const setActiveTab = (tab) => {
    setActiveTabState(tab);
    setPage(1);
    try {
      localStorage.setItem("doctrans_tab", tab);
    } catch {
      /* stockage bloqué */
    }
    if (window.history?.replaceState) {
      window.history.replaceState(null, "", tab === "dashboard" ? "#" : `#${tab}`);
    }
  };

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.slice(1);
      setActiveTabState(TAB_KEYS.includes(hash) ? hash : "dashboard");
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const t = translations[locale] || translations.en;
  const D = dashT[locale] || dashT.en;

  /* ── Données : cache local d'abord, réseau ensuite ─────────────────── */
  const cached = useMemo(() => (email ? readCache(email) : null), [email]);

  const [documents, setDocuments] = useState(() => (Array.isArray(cached?.documents) ? cached.documents : []));
  const [translationsUsed, setTranslationsUsed] = useState(() => cached?.translationsUsed ?? 0);
  const [maxTranslations, setMaxTranslations] = useState(() => cached?.maxTranslations ?? 2);
  const [accountPlan, setAccountPlan] = useState(() => cached?.plan || "Free");

  useEffect(() => {
    if (!email) return undefined;
    let alive = true;

    documentsApi
      .list(email)
      .then((res) => readJson(res))
      .then((list) => {
        if (alive && Array.isArray(list)) setDocuments(list);
      })
      .catch(() => {});

    accountApi
      .get(email)
      .then((res) => readJson(res))
      .then((data) => {
        if (!alive || !data?.subscription) return;
        const sub = data.subscription;
        setTranslationsUsed(sub.translationsUsed || 0);
        if (sub.maxTranslations) setMaxTranslations(sub.maxTranslations);
        setAccountPlan(sub.plan || "Free");
      })
      .catch(() => {});

    return () => {
      alive = false;
    };
  }, [email]);

  useEffect(() => {
    if (email) {
      writeCache(email, { documents, translationsUsed, maxTranslations, plan: accountPlan });
    }
  }, [email, documents, translationsUsed, maxTranslations, accountPlan]);

  /* ── Traduction ────────────────────────────────────────────────────── */
  const [sourceLang, setSourceLang] = useState("auto");
  const [targetLang, setTargetLang] = useState("fr");
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [translating, setTranslating] = useState(false);
  const [slowServer, setSlowServer] = useState(false);
  const [translatedDoc, setTranslatedDoc] = useState(null);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setTranslatedDoc(null);
    }
  };
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setSelectedFile(file);
      setTranslatedDoc(null);
    }
  };
  const handleSwap = () => {
    if (sourceLang === "auto") return;
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
  };

  const handleTranslate = async () => {
    if (!selectedFile || translating) return;
    setTranslating(true);
    setSlowServer(false);
    setTranslatedDoc(null);
    const slowTimer = setTimeout(() => setSlowServer(true), 4000);

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("sourceLang", sourceLang);
    formData.append("targetLang", targetLang);
    formData.append("email", email);

    try {
      warmRender();
      const response = await fetch(translateUrl, { method: "POST", body: formData });
      const data = await readJson(response);

      if (!response.ok) {
        if (data.error === "LIMIT_REACHED" || data.error === "FREE_LIMIT_REACHED") {
          onOpenCheckout("Pro", 3000);
          return;
        }
        if (data.error === "FILE_TOO_LARGE") {
          alert(data.message || data.error);
          return;
        }
        throw new Error(data.error || "Translation failed.");
      }

      setTranslatedDoc(data.document);
      if (data.document) {
        setDocuments((prev) => [data.document, ...prev.filter((d) => d.id !== data.document.id)]);
      }
      if (data.translationsUsed !== undefined) setTranslationsUsed(data.translationsUsed);
    } catch {
      alert(
        locale === "fr"
          ? "Le serveur de traduction se réveille ou a expiré. Patientez 30 secondes puis réessayez."
          : "The translation server is waking up or timed out. Please wait 30 seconds and try again.",
      );
    } finally {
      clearTimeout(slowTimer);
      setTranslating(false);
      setSlowServer(false);
    }
  };

  /* ── Interface du tableau de bord ──────────────────────────────────── */
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [statsTab, setStatsTab] = useState("lang");
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const utilityRef = useRef(null);

  useEffect(() => {
    if (!menuOpen && !bellOpen) return undefined;
    const close = (e) => {
      if (utilityRef.current && !utilityRef.current.contains(e.target)) {
        setMenuOpen(false);
        setBellOpen(false);
      }
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [menuOpen, bellOpen]);

  const planName = plan?.name || accountPlan || "Free";
  const effectiveMax = Math.max(maxTranslations, planName === "Pro" ? 50 : 2);
  const unlimited = planName === "Équipe" || effectiveMax >= UNLIMITED;
  const remaining = unlimited ? Infinity : Math.max(0, effectiveMax - translationsUsed);
  const quotaPct = unlimited ? 1 : Math.min(1, effectiveMax > 0 ? translationsUsed / effectiveMax : 0);
  const limitReached = !unlimited && translationsUsed >= effectiveMax;
  const isFree = planName === "Free";
  const rawName = (email ? email.split("@")[0] : "there").replace(/[._-]+/g, " ").trim() || "there";
  const name = rawName
    .split(" ")
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(" ");
  const initials =
    rawName
      .split(/\s+/)
      .map((w) => w.charAt(0))
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  const docsWithKind = useMemo(
    () => documents.map((doc) => ({ ...doc, kind: fileKind(doc.name).key })),
    [documents],
  );

  const filteredDocs = useMemo(() => {
    let list = docsWithKind;
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (d) =>
          String(d.name || "").toLowerCase().includes(q) ||
          String(langName(d.lang, locale) || "").toLowerCase().includes(q),
      );
    }
    if (filter === "pdf") list = list.filter((d) => d.kind === "pdf");
    else if (filter === "word") list = list.filter((d) => d.kind === "word");
    else if (filter === "other") list = list.filter((d) => !["pdf", "word"].includes(d.kind));
    return list;
  }, [docsWithKind, filter, searchQuery, locale]);

  const perPage = activeTab === "documents" ? PER_PAGE_DOCS : PER_PAGE_DASH;
  const pageCount = Math.max(1, Math.ceil(filteredDocs.length / perPage));
  const safePage = Math.min(page, pageCount);
  const pageDocs = filteredDocs.slice((safePage - 1) * perPage, safePage * perPage);

  /* Graphiques construits uniquement sur les vrais documents. */
  const langChart = useMemo(() => {
    const counts = new Map();
    docsWithKind.forEach((d) => {
      const key = shortLang(d.lang);
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([label, value]) => ({ label, value }));
  }, [docsWithKind]);

  const formatChart = useMemo(() => {
    const buckets = [
      { key: "pdf", label: D.formatPdf, value: 0 },
      { key: "word", label: D.formatWord, value: 0 },
      { key: "ppt", label: D.formatPpt, value: 0 },
      { key: "xls", label: D.formatXls, value: 0 },
      { key: "other", label: D.formatOther, value: 0 },
    ];
    docsWithKind.forEach((d) => {
      const bucket = buckets.find((b) => b.key === d.kind);
      if (bucket) bucket.value += 1;
    });
    return buckets.map(({ label, value }) => ({ label, value }));
  }, [docsWithKind, D]);

  const filters = [
    { key: "all", label: D.filterAll },
    { key: "pdf", label: D.filterPdf },
    { key: "word", label: D.filterWord },
    { key: "other", label: D.filterOther },
  ];

  const changeFilter = (key) => {
    setFilter(key);
    setPage(1);
  };
  const changeSearch = (value) => {
    setSearchQuery(value);
    setPage(1);
  };

  const navItems = [
    { key: "dashboard", icon: Home, label: t.nav.dashboard },
    { key: "new", icon: Plus, label: t.nav.newTrans },
    { key: "documents", icon: FileText, label: t.nav.docs },
    { key: "billing", icon: CreditCard, label: t.nav.billing },
    { key: "settings", icon: Settings, label: t.nav.settings },
  ];

  const quotaLine = unlimited ? D.quotaUnlimited : fmt(D.quotaUsed, { used: translationsUsed, max: effectiveMax });
  const ringLabel = unlimited ? "∞" : `${Math.round(quotaPct * 100)}%`;

  return (
    <div className="dt-shell">
      {/* ── Rail noir flottant ─────────────────────────────────────────── */}
      <aside className="dt-rail" id="app-sidebar" aria-label={locale === "fr" ? "Menu principal" : "Main menu"}>
        <button type="button" className="dt-rail__logo" onClick={() => setActiveTab("dashboard")} aria-label="DocTrans">
          D<span>.</span>
        </button>
        <nav className="dt-rail__nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                className={`dt-rail__btn ${isActive ? "is-active" : ""}`}
                onClick={() => setActiveTab(item.key)}
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
                title={item.label}
              >
                <Icon size={22} strokeWidth={isActive ? 2.4 : 1.8} />
              </button>
            );
          })}
        </nav>
        <button type="button" className="dt-rail__btn dt-rail__out" onClick={onLogout} aria-label={D.logout} title={D.logout}>
          <LogOut size={22} strokeWidth={1.8} />
        </button>
      </aside>

      {/* ── Carte blanche principale ───────────────────────────────────── */}
      <main className="dt-board">
        {activeTab === "dashboard" && (
          <div className="dt-dash">
            {/* Colonne gauche */}
            <div className="dt-dash__left">
              <section className="dt-hello">
                <div className="dt-hello__text">
                  <h1>
                    {D.hello}, {name}!
                  </h1>
                  <p>{D.helloSub}</p>
                </div>
                <GreetingArt className="dt-hello__art" />
              </section>

              <section className="dt-strip">
                <div className="dt-strip__body">
                  <div className="dt-strip__tile" aria-hidden="true">
                    {planName.charAt(0).toUpperCase()}
                  </div>
                  <div className="dt-strip__text">
                    <strong>DocTrans {planName}</strong>
                    <span>{quotaLine}</span>
                  </div>
                  <div
                    className="dt-ring"
                    role="img"
                    aria-label={unlimited ? D.quotaUnlimited : `${Math.round(quotaPct * 100)} %`}
                  >
                    <svg viewBox="0 0 64 64" aria-hidden="true">
                      <circle className="dt-ring__track" cx="32" cy="32" r={RING_R} />
                      <circle
                        className="dt-ring__value"
                        cx="32"
                        cy="32"
                        r={RING_R}
                        style={{ strokeDasharray: RING_C, strokeDashoffset: RING_C * (1 - quotaPct) }}
                      />
                    </svg>
                    <span>{ringLabel}</span>
                  </div>
                  <button
                    type="button"
                    className="dt-pill"
                    onClick={() => (limitReached ? onOpenCheckout("Pro", 3000) : setActiveTab("new"))}
                  >
                    {limitReached ? D.upgrade : D.newTranslation}
                  </button>
                </div>
                <div className="dt-strip__arrows">
                  <button
                    type="button"
                    className="dt-round"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={safePage <= 1}
                    aria-label={D.prev}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="dt-round"
                    onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                    disabled={safePage >= pageCount}
                    aria-label={D.next}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </section>

              <div className="dt-section-head">
                <h2>{D.recentDocs}</h2>
                {pageCount > 1 && (
                  <span className="dt-section-page">{fmt(D.page, { page: safePage, pages: pageCount })}</span>
                )}
              </div>

              <div className="dt-filters" role="tablist" aria-label={D.recentDocs}>
                {filters.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    role="tab"
                    aria-selected={filter === f.key}
                    className={filter === f.key ? "is-active" : ""}
                    onClick={() => changeFilter(f.key)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {pageDocs.length === 0 ? (
                <div className="dt-empty">
                  <div className="dt-empty__icon" aria-hidden="true">
                    <File size={26} strokeWidth={1.8} />
                  </div>
                  <div>
                    <strong>{documents.length === 0 ? D.noDocsTitle : D.noResults}</strong>
                    {documents.length === 0 && <p>{D.noDocsSub}</p>}
                  </div>
                  {documents.length === 0 && (
                    <button type="button" className="dt-pill dt-pill--sm" onClick={() => setActiveTab("new")}>
                      {D.emptyStateCta}
                    </button>
                  )}
                </div>
              ) : (
                <ul className="dt-docs">
                  {pageDocs.map((doc) => (
                    <DocRow key={doc.id} doc={doc} locale={locale} D={D} onOpen={setSelectedDoc} />
                  ))}
                </ul>
              )}
            </div>

            {/* Colonne droite */}
            <div className="dt-dash__right">
              <div className="dt-utility" ref={utilityRef}>
                <label className="dt-search">
                  <Search size={18} strokeWidth={2} aria-hidden="true" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => changeSearch(e.target.value)}
                    placeholder={D.search}
                    aria-label={D.search}
                  />
                </label>

                <div className="dt-pop-wrap">
                  <button
                    type="button"
                    className="dt-iconbtn"
                    onClick={() => {
                      setBellOpen((v) => !v);
                      setMenuOpen(false);
                    }}
                    aria-label={D.bellTitle}
                    aria-expanded={bellOpen}
                  >
                    <Bell size={20} strokeWidth={1.9} />
                    {documents.length > 0 && <span className="dt-badge">{Math.min(99, documents.length)}</span>}
                  </button>
                  {bellOpen && (
                    <div className="dt-pop" role="dialog" aria-label={D.bellTitle}>
                      <p className="dt-pop__title">{D.bellTitle}</p>
                      {documents.length === 0 ? (
                        <p className="dt-pop__empty">{D.bellEmpty}</p>
                      ) : (
                        <ul className="dt-pop__list">
                          {documents.slice(0, 4).map((doc) => (
                            <li key={doc.id}>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedDoc(doc);
                                  setBellOpen(false);
                                }}
                              >
                                <span className="dt-pop__name">{doc.name}</span>
                                <span className="dt-pop__meta">→ {langName(doc.lang, locale)}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>

                <div className="dt-pop-wrap">
                  <button
                    type="button"
                    className="dt-avatar"
                    onClick={() => {
                      setMenuOpen((v) => !v);
                      setBellOpen(false);
                    }}
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    aria-label={D.menuAccount || "Account"}
                  >
                    <span className="dt-avatar__tile" aria-hidden="true">
                      {initials}
                    </span>
                    <ChevronDown size={14} strokeWidth={2.2} />
                  </button>
                  {menuOpen && (
                    <div className="dt-menu" role="menu">
                      <p className="dt-menu__mail" title={email}>
                        {email}
                      </p>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setActiveTab("billing");
                          setMenuOpen(false);
                        }}
                      >
                        <CreditCard size={16} /> {D.menuBilling}
                      </button>
                      <div className="dt-menu__lang">
                        <span>{D.menuLanguage}</span>
                        <div className="dt-lang">
                          <button
                            type="button"
                            className={locale === "fr" ? "is-active" : ""}
                            onClick={() => setLocale("fr")}
                          >
                            FR
                          </button>
                          <button
                            type="button"
                            className={locale === "en" ? "is-active" : ""}
                            onClick={() => setLocale("en")}
                          >
                            EN
                          </button>
                        </div>
                      </div>
                      <button type="button" role="menuitem" className="dt-menu__out" onClick={onLogout}>
                        <LogOut size={16} /> {D.logout}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="dt-stats2">
                <div className="dt-stat">
                  <b>{documents.length}</b>
                  <span>
                    {D.documentsLabel}
                    <br />
                    {D.translatedLabel}
                  </span>
                </div>
                <div className="dt-stat">
                  <b>{unlimited ? "∞" : remaining}</b>
                  <span>
                    {D.translationsLabel}
                    <br />
                    {D.remainingLabel}
                  </span>
                </div>
              </div>

              <h2 className="dt-h2">{D.statsTitle}</h2>

              <div className="dt-chart-head">
                <div className="dt-filters dt-filters--inline" role="tablist" aria-label={D.statsTitle}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={statsTab === "lang"}
                    className={statsTab === "lang" ? "is-active" : ""}
                    onClick={() => setStatsTab("lang")}
                  >
                    {D.byLang}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={statsTab === "format"}
                    className={statsTab === "format" ? "is-active" : ""}
                    onClick={() => setStatsTab("format")}
                  >
                    {D.byFormat}
                  </button>
                </div>
                <span className="dt-chip">{fmt(D.totalDocs, { n: documents.length })}</span>
              </div>

              <div className="dt-chart">
                <LineChart
                  points={statsTab === "lang" ? langChart : formatChart}
                  emptyText={D.chartEmpty}
                  ariaLabel={statsTab === "lang" ? D.byLang : D.byFormat}
                />
              </div>

              <section className="dt-promo">
                <div className="dt-promo__text">
                  <h3>{isFree ? D.promoTitle : fmt(D.promoTitlePaid, { plan: planName })}</h3>
                  <p>{isFree ? D.promoText : D.promoTextPaid}</p>
                  <button
                    type="button"
                    className="dt-pill"
                    onClick={() => (isFree ? onOpenCheckout("Pro", 3000) : setActiveTab("billing"))}
                  >
                    {isFree ? D.promoBtn : D.promoBtnPaid}
                  </button>
                </div>
                <PromoArt className="dt-promo__art" />
              </section>
            </div>
          </div>
        )}

        {/* ── Nouvelle traduction ─────────────────────────────────────── */}
        {activeTab === "new" && (
          <section className="dt-panel dt-panel--narrow">
            <header className="dt-panel__head">
              <div>
                <h2>{D.newTitle}</h2>
                <p>{D.newSub}</p>
              </div>
            </header>

            <div className="dt-new">
              {limitReached ? (
                <div className="dt-state">
                  <div className="dt-state__icon dt-state__icon--warn">
                    <Award size={28} />
                  </div>
                  <h3>{t.dash.freeLimit}</h3>
                  <p>{t.dash.freeLimitSub}</p>
                  <button type="button" className="dt-pill" onClick={() => onOpenCheckout("Pro", 3000)}>
                    {t.dash.upgradeNow}
                  </button>
                </div>
              ) : translatedDoc ? (
                <div className="dt-state">
                  <div className="dt-state__icon dt-state__icon--ok">
                    <Check size={28} />
                  </div>
                  <h3>{t.dash.success}</h3>
                  <p>{t.dash.successSub}</p>
                  <a className="dt-pill" href={translatedDoc.url} download target="_blank" rel="noreferrer">
                    <Download size={16} /> {t.dash.download}
                  </a>
                  <button
                    type="button"
                    className="dt-ghost"
                    onClick={() => {
                      setSelectedFile(null);
                      setTranslatedDoc(null);
                    }}
                  >
                    {t.dash.translateAnother}
                  </button>
                </div>
              ) : (
                <>
                  <div
                    className={`dt-drop ${isDragging ? "is-drag" : ""} ${selectedFile ? "has-file" : ""}`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    role="button"
                    tabIndex={0}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="dt-file"
                      accept=".pdf,.doc,.docx,.ppt,.pptx"
                      tabIndex={-1}
                    />
                    {!selectedFile ? (
                      <>
                        <span className="dt-drop__icon" aria-hidden="true">
                          <UploadCloud size={26} />
                        </span>
                        <strong>{t.dash.dragDrop}</strong>
                        <span>
                          {t.dash.or} <u>{t.dash.browse}</u>
                        </span>
                        <em>{t.dash.hint}</em>
                      </>
                    ) : (
                      <>
                        <span className="dt-drop__icon dt-drop__icon--file" aria-hidden="true">
                          <File size={24} />
                        </span>
                        <strong>{selectedFile.name}</strong>
                        <span>{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</span>
                        <button
                          type="button"
                          className="dt-round dt-round--xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedFile(null);
                          }}
                          aria-label={D.clear}
                        >
                          <X size={14} />
                        </button>
                      </>
                    )}
                  </div>

                  <div className="dt-langs">
                    <label className="dt-field">
                      <span>{t.dash.from}</span>
                      <select value={sourceLang} onChange={(e) => setSourceLang(e.target.value)}>
                        <option value="auto">{t.dash.auto}</option>
                        {LANGUAGES.map((l) => (
                          <option key={l.code} value={l.code}>
                            {locale === "fr" ? l.fr : l.en}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button type="button" className="dt-round dt-round--swap" onClick={handleSwap} aria-label="Swap">
                      <ArrowRightLeft size={18} />
                    </button>
                    <label className="dt-field">
                      <span>{t.dash.to}</span>
                      <select value={targetLang} onChange={(e) => setTargetLang(e.target.value)}>
                        {LANGUAGES.map((l) => (
                          <option key={l.code} value={l.code}>
                            {locale === "fr" ? l.fr : l.en}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <button
                    type="button"
                    className="dt-pill dt-pill--lg"
                    disabled={!selectedFile || translating}
                    onClick={handleTranslate}
                  >
                    {translating ? D.translating : t.dash.translateBtn}
                  </button>
                  {translating && slowServer && <p className="dt-hint">{D.waking}</p>}
                </>
              )}
            </div>
          </section>
        )}

        {/* ── Documents ──────────────────────────────────────────────── */}
        {activeTab === "documents" && (
          <section className="dt-panel">
            <header className="dt-panel__head">
              <div>
                <h2>{t.dash.docsTitle}</h2>
                <p>{t.dash.docsSub}</p>
              </div>
              <label className="dt-search dt-search--panel">
                <Search size={18} strokeWidth={2} aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => changeSearch(e.target.value)}
                  placeholder={D.search}
                  aria-label={D.search}
                />
              </label>
            </header>

            {pageDocs.length === 0 ? (
              <div className="dt-empty">
                <div className="dt-empty__icon" aria-hidden="true">
                  <File size={26} strokeWidth={1.8} />
                </div>
                <div>
                  <strong>{documents.length === 0 ? t.dash.noDocs : D.noResults}</strong>
                </div>
              </div>
            ) : (
              <ul className="dt-docs">
                {pageDocs.map((doc) => (
                  <DocRow key={doc.id} doc={doc} locale={locale} D={D} onOpen={setSelectedDoc} />
                ))}
              </ul>
            )}

            {pageCount > 1 && (
              <div className="dt-pager">
                <span>{fmt(D.page, { page: safePage, pages: pageCount })}</span>
                <div>
                  <button
                    type="button"
                    className="dt-round"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={safePage <= 1}
                    aria-label={D.prev}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="dt-round"
                    onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                    disabled={safePage >= pageCount}
                    aria-label={D.next}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ── Facturation ────────────────────────────────────────────── */}
        {activeTab === "billing" && (
          <section className="dt-panel">
            <header className="dt-panel__head">
              <div>
                <h2>{t.dash.billingTitle}</h2>
                <p>{t.dash.billingSub}</p>
              </div>
            </header>

            <div className="dt-billing">
              <div className="dt-card dt-card--plan">
                <div className="dt-card__row">
                  <h3>{t.dash.currentPlanTitle}</h3>
                  <span className={`dt-chip ${planName !== "Free" ? "dt-chip--dark" : ""}`}>{planName}</span>
                </div>
                <div className="dt-usage">
                  <div className="dt-usage__text">
                    <span>{t.dash.pagesUsed}</span>
                    <strong>
                      {translationsUsed} / {unlimited ? "∞" : effectiveMax}
                    </strong>
                  </div>
                  <div className="dt-usage__bar">
                    <i style={{ width: `${Math.round(quotaPct * 100)}%` }} />
                  </div>
                </div>
                <div className="dt-card__facts">
                  <div>
                    <span>{t.dash.amount}</span>
                    <strong>{planName === "Pro" ? "3 000 XOF" : planName === "Équipe" ? "7 500 XOF" : "0 XOF"}</strong>
                  </div>
                  <div>
                    <span>{t.dash.nextDate}</span>
                    <strong>{planName === "Free" ? D.noBilling : t.dash.mo}</strong>
                  </div>
                </div>
              </div>

              <div className="dt-card">
                <h3>{t.dash.paymentMethod}</h3>
                <p className="dt-card__muted">{t.dash.noPayment}</p>
                <button type="button" className="dt-ghost" disabled>
                  {t.dash.addCard}
                </button>
              </div>
            </div>

            <div className="dt-section-head dt-section-head--plans">
              <h2>{t.dash.availablePlans}</h2>
              <span className="dt-section-page">{t.dash.choosePlan}</span>
            </div>

            <div className="dt-plans">
              <div className="dt-plan">
                <div className="dt-plan__top">
                  <h3>Ponctuel</h3>
                  <p>
                    0 XOF<span>{t.dash.mo}</span>
                  </p>
                </div>
                <ul>
                  <li>
                    <Check size={16} /> {t.landing.pricePlan1Feat1}
                  </li>
                  <li>
                    <Check size={16} /> {t.landing.pricePlan1Feat2}
                  </li>
                  <li>
                    <Check size={16} /> {t.landing.pricePlan1Feat3}
                  </li>
                </ul>
                {planName === "Free" ? (
                  <span className="dt-plan__current">{t.dash.currentPlanTitle}</span>
                ) : (
                  <span className="dt-plan__current">{D.included}</span>
                )}
              </div>

              <div className="dt-plan dt-plan--pro">
                <span className="dt-plan__tag">{t.landing.popular}</span>
                <div className="dt-plan__top">
                  <h3>Pro</h3>
                  <p>
                    3 000 XOF<span>{t.dash.mo}</span>
                  </p>
                </div>
                <ul>
                  <li>
                    <Check size={16} /> {t.landing.pricePlan2Feat1}
                  </li>
                  <li>
                    <Check size={16} /> {t.landing.pricePlan2Feat2}
                  </li>
                  <li>
                    <Check size={16} /> {t.landing.pricePlan2Feat3}
                  </li>
                  <li>
                    <Check size={16} /> {t.landing.pricePlan2Feat4}
                  </li>
                </ul>
                {planName === "Pro" ? (
                  <span className="dt-plan__current dt-plan__current--dark">{t.dash.currentPlanTitle}</span>
                ) : (
                  <button type="button" className="dt-pill" onClick={() => onOpenCheckout("Pro", 3000)}>
                    {t.landing.priceUpgradeTo + " Pro"}
                  </button>
                )}
              </div>

              <div className="dt-plan">
                <div className="dt-plan__top">
                  <h3>Équipe</h3>
                  <p>
                    7 500 XOF<span>{t.dash.mo}</span>
                  </p>
                </div>
                <ul>
                  <li>
                    <Check size={16} /> {t.landing.pricePlan3Feat1}
                  </li>
                  <li>
                    <Check size={16} /> {t.landing.pricePlan3Feat2}
                  </li>
                  <li>
                    <Check size={16} /> {t.landing.pricePlan3Feat3}
                  </li>
                  <li>
                    <Check size={16} /> {t.landing.pricePlan3Feat4}
                  </li>
                </ul>
                {planName === "Équipe" ? (
                  <span className="dt-plan__current">{t.dash.currentPlanTitle}</span>
                ) : (
                  <button type="button" className="dt-ghost" onClick={() => onOpenCheckout("Équipe", 7500)}>
                    {t.landing.priceUpgradeTo + " Équipe"}
                  </button>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ── Paramètres ─────────────────────────────────────────────── */}
        {activeTab === "settings" && (
          <section className="dt-panel dt-panel--narrow">
            <header className="dt-panel__head">
              <div>
                <h2>{t.dash.settingsTitle}</h2>
                <p>{t.dash.settingsSub}</p>
              </div>
            </header>

            <div className="dt-settings">
              <div className="dt-card">
                <div className="dt-card__row">
                  <h3>{t.dash.profile}</h3>
                  <span className="dt-chip">Email</span>
                </div>
                <p className="dt-card__muted">{t.dash.profileSub}</p>
                <label className="dt-field">
                  <span>{t.dash.emailLabel}</span>
                  <input type="email" value={email || ""} disabled />
                </label>
                <p className="dt-card__muted">{t.dash.emailHint}</p>
              </div>

              <div className="dt-card">
                <div className="dt-card__row">
                  <h3>{t.dash.security}</h3>
                  <Shield size={18} strokeWidth={1.8} />
                </div>
                <p className="dt-card__muted">{t.dash.securitySub}</p>
                <button type="button" className="dt-ghost" disabled>
                  {t.dash.changePass}
                </button>
              </div>

              <div className="dt-card dt-card--danger">
                <div className="dt-card__row">
                  <h3>{t.dash.danger}</h3>
                  <AlertTriangle size={18} strokeWidth={1.8} />
                </div>
                <p className="dt-card__muted">{t.dash.dangerSub}</p>
                <button type="button" className="dt-ghost dt-ghost--danger" disabled>
                  <Trash2 size={16} /> {t.dash.delete}
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* ── Modale document ────────────────────────────────────────────── */}
      {selectedDoc && (
        <div className="dt-modal" onClick={() => setSelectedDoc(null)} role="dialog" aria-modal="true">
          <div className="dt-modal__card" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="dt-round dt-modal__close" onClick={() => setSelectedDoc(null)} aria-label={D.clear}>
              <X size={16} />
            </button>
            <span className="dt-doc__tile">
              <span className="dt-doc__badge" style={{ backgroundColor: fileKind(selectedDoc.name).color }}>
                {fileKind(selectedDoc.name).badge}
              </span>
            </span>
            <h3>{selectedDoc.name}</h3>
            <dl>
              <div>
                <dt>{t.dash.lang}</dt>
                <dd>{langName(selectedDoc.lang, locale)}</dd>
              </div>
              <div>
                <dt>{t.dash.date}</dt>
                <dd>{selectedDoc.date}</dd>
              </div>
              <div>
                <dt>{t.dash.status}</dt>
                <dd>{String(selectedDoc.status || "").toLowerCase() === "done" ? D.statusDone : selectedDoc.status}</dd>
              </div>
            </dl>
            <a className="dt-pill dt-pill--lg" href={selectedDoc.url} download target="_blank" rel="noreferrer">
              <Download size={16} /> {D.download}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
