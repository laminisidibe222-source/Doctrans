import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  Lock,
  CheckCircle2,
  Globe,
  Users,
  Sparkles,
  FileText,
  Upload,
  Download,
  Play,
  Clock,
  Layers,
  Eye,
  Database,
  Menu,
  X,
  Table2,
  Languages,
  BookMarked,
} from "lucide-react";
import LanguageSwitcher from "./LanguageSwitcher";
import { GreetingArt } from "./Illustrations";
import { translations } from "../i18n";
import { LANGUAGES } from "../lib/languages";
import "../site.css";

/* Lignes du comparatif : la table desktop et les cartes mobiles lisent la même
   source, elles ne peuvent pas diverger. */
const COMPARISON_ROWS = [{ key: "compRow1" }, { key: "compRow2" }, { key: "compRow3" }, { key: "compRow4" }];

const FORMATS = ["PDF", "DOCX", "PPTX", "XLSX"];

export default function Landing({ goApp, goPricingCheckout, goLogin, goSignup, locale, setLocale }) {
  const t = translations[locale] || translations["en"];
  const L = t.landing;
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef(null);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onPointerDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const NAV = [
    { href: "#features", label: L.navFeatures },
    { href: "#how-it-works", label: L.navHowItWorks },
    { href: "#pricing", label: L.navPricing },
    { href: "#faq", label: L.navFaq },
  ];

  /* Six fonctionnalités historiques + deux arguments déjà tenus ailleurs sur la
     page (traitement par lots, suppression automatique) — aucun argument neuf. */
  const FEATURES = [
    { icon: Table2, title: L.featFormatTitle, desc: L.featFormatDesc, lead: true },
    { icon: ShieldCheck, title: L.featPrivacyTitle, desc: L.featPrivacyDesc },
    { icon: Zap, title: L.featSpeedTitle, desc: L.featSpeedDesc },
    { icon: Globe, title: L.featLangTitle, desc: L.featLangDesc },
    { icon: FileText, title: L.featFormatTypeTitle, desc: L.featFormatTypeDesc },
    { icon: Layers, title: L.featBatchTitle, desc: L.featBatchDesc },
    { icon: Users, title: L.featTeamTitle, desc: L.featTeamDesc },
    { icon: BookMarked, title: L.featGlossaryTitle, desc: L.featGlossaryDesc },
  ];

  const STEPS = [
    { icon: Upload, tag: L.step1Title, desc: L.step1Desc },
    { icon: Sparkles, tag: L.step2Title, desc: L.step2Desc },
    { icon: Download, tag: L.step3Title, desc: L.step3Desc },
  ];

  const PLANS = [
    {
      name: L.pricePlan1,
      amount: "0",
      desc: L.pricePlan1Desc,
      feats: [L.pricePlan1Feat1, L.pricePlan1Feat2, L.pricePlan1Feat3],
      action: () => goApp(),
      label: L.priceGetStarted,
      lead: false,
      variant: "light",
    },
    {
      name: L.pricePlan2,
      amount: "3 000",
      desc: L.pricePlan2Desc,
      feats: [L.pricePlan2Feat1, L.pricePlan2Feat2, L.pricePlan2Feat3, L.pricePlan2Feat4],
      action: () => goPricingCheckout("Pro", 3000),
      label: `${L.priceUpgradeTo} ${L.pricePlan2}`,
      lead: true,
      variant: "primary",
    },
    {
      name: L.pricePlan3,
      amount: "7 500",
      desc: L.pricePlan3Desc,
      feats: [L.pricePlan3Feat1, L.pricePlan3Feat2, L.pricePlan3Feat3, L.pricePlan3Feat4],
      action: () => goPricingCheckout("Équipe", 7500),
      label: `${L.priceUpgradeTo} ${L.pricePlan3}`,
      lead: false,
      variant: "light",
    },
  ];

  return (
    <div className="dt2">
      {/* ── Barre de navigation flottante ─────────────────────────── */}
      <div className="dt2-nav-wrap" ref={navRef}>
          <nav className="dt2-nav" aria-label={L.footerProduct}>
            <button className="dt2-brand" onClick={goApp} aria-label="DocTrans">
              <span className="dt2-brand-mark" aria-hidden="true">D</span>
              DocTrans
            </button>

            <div className="dt2-nav-links">
              {NAV.map((item) => (
                <a key={item.href} href={item.href}>
                  {item.label}
                </a>
              ))}
            </div>

            <div className="dt2-nav-actions">
              <span className="dt2-lang-head">
                <LanguageSwitcher locale={locale} setLocale={setLocale} />
              </span>
              <button className="dt2-nav-login" onClick={goLogin}>
                {L.login}
              </button>
              <button className="dt2-btn dt2-btn--primary dt2-nav-cta" onClick={goSignup}>
                {L.signup}
              </button>
              <button
                className="dt2-burger"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
                aria-expanded={menuOpen}
                aria-controls="dt2-drawer"
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>

            {menuOpen && (
              <div className="dt2-drawer" id="dt2-drawer">
                {NAV.map((item) => (
                  <a key={item.href} href={item.href} onClick={closeMenu}>
                    {item.label}
                  </a>
                ))}
                <div className="dt2-drawer-lang">
                  <LanguageSwitcher locale={locale} setLocale={setLocale} />
                </div>
                <button onClick={() => { closeMenu(); goLogin(); }}>{L.login}</button>
                <button className="dt2-drawer-cta" onClick={() => { closeMenu(); goSignup(); }}>
                  {L.signup}
                </button>
              </div>
            )}
          </nav>
      </div>

      {/* ── Héros : grande carte blanche ──────────────────────────── */}
      <header className="dt2-hero">
        <div className="dt2-hero-board">
          <div className="dt2-hero-copy">
          <span className="dt2-badge">
            <span className="dt2-badge-dot" aria-hidden="true">
              <Sparkles size={12} />
            </span>
            {L.heroBadge}
          </span>

          <h1>
            {L.heroTitleLead}
            <br />
            <em>{L.heroTitleEm}</em>
          </h1>

          <p className="dt2-hero-sub">{L.heroSubtitle}</p>

          <div className="dt2-hero-actions">
            <button className="dt2-btn dt2-btn--primary" onClick={goSignup}>
              {L.getStartedFree}
              <span className="dt2-btn-chip" aria-hidden="true">
                <ArrowRight size={14} />
              </span>
            </button>
            <button className="dt2-btn dt2-btn--ghost" onClick={goApp}>
              <Play size={15} /> {L.tryApp}
            </button>
          </div>
          <p className="dt2-hero-note">{L.noCard}</p>
          </div>

          <div className="dt2-hero-art" aria-hidden="true">
            <GreetingArt />
          </div>
        </div>

        {/* Grappe de trois cartes : formats, aperçu réel, offre */}
        <div className="dt2-cluster">
          <section className="dt2-card dt2-card-facts" aria-label={L.cardFactsTitle}>
            <span className="dt2-card-label">
              <Languages size={12} /> {L.cardFactsTitle}
            </span>
            <p className="dt2-facts-title">{L.cardFactsLead}</p>
            <div className="dt2-facts-count">
              <b>{LANGUAGES.length}</b>
              <span>{L.cardFactsLangs}</span>
            </div>
            <ul className="dt2-lang-list">
              {LANGUAGES.slice(0, 8).map((lang) => (
                <li key={lang.code}>{locale === "fr" ? lang.fr : lang.en}</li>
              ))}
              <li className="dt2-lang-more">
                +{LANGUAGES.length - 8} {L.cardFactsMore}
              </li>
            </ul>

            <div className="dt2-chips">
              {FORMATS.map((f) => (
                <span className="dt2-chip" data-on={f === "DOCX" || f === "PDF"} key={f}>
                  {f}
                </span>
              ))}
            </div>
          </section>

          <section className="dt2-card dt2-card-preview" aria-label={L.cardPreviewTitle}>
            <div className="dt2-preview-head">
              <span className="dt2-preview-title">
                <Table2 size={13} /> {L.cardPreviewTitle}
              </span>
              <span className="dt2-preview-file">
                <FileText size={11} /> {L.cardPreviewFile}
              </span>
            </div>

            <div className="dt2-paper" aria-hidden="true">
              <div className="dt2-paper-langs">
                <span>{L.cardPreviewSource}</span>
                <ArrowRight size={12} />
                <span>{L.cardPreviewTarget}</span>
              </div>

              <div className="dt2-paper-cols">
                <div className="dt2-paper-col">
                  <p className="dt2-paper-h">Conditions de paiement</p>
                  <p className="dt2-paper-p">
                    Le prestataire facture au plus tard le 5 de chaque mois, à réception du bon de commande signé.
                  </p>
                </div>
                <div className="dt2-paper-col" data-target="true">
                  <p className="dt2-paper-h">Payment terms</p>
                  <p className="dt2-paper-p">
                    The provider invoices no later than the 5th of each month, upon receipt of the signed purchase order.
                  </p>
                </div>
              </div>

              <table className="dt2-paper-table">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Qté</th>
                    <th>Montant</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Prestation</td>
                    <td>1</td>
                    <td>450 000 XOF</td>
                  </tr>
                  <tr>
                    <td>Livraison</td>
                    <td>1</td>
                    <td>25 000 XOF</td>
                  </tr>
                </tbody>
              </table>

              <div className="dt2-paper-foot">
                <span>{L.cardPreviewFileMeta}</span>
                <span className="dt2-keep">
                  <CheckCircle2 size={12} /> {L.cardPreviewKept}
                </span>
              </div>
            </div>
          </section>

          <section className="dt2-card dt2-card-offer" aria-label={L.cardOfferPill}>
            <div className="dt2-offer-top">
              <span className="dt2-offer-pill">
                <Sparkles size={12} /> {L.cardOfferPill}
              </span>
            </div>
            <p className="dt2-offer-price">
              3 000 XOF <span>/ {locale === "fr" ? "mois" : "mo"}</span>
            </p>
            <ul className="dt2-offer-list">
              {[L.pricePlan2Feat1, L.pricePlan2Feat2, L.pricePlan2Feat3, L.pricePlan2Feat4].map((f) => (
                <li key={f}>
                  <CheckCircle2 size={13} /> {f}
                </li>
              ))}
            </ul>
            <button className="dt2-offer-cta" onClick={() => goPricingCheckout("Pro", 3000)}>
              {L.cardOfferCta}
              <i aria-hidden="true">
                <ArrowRight size={14} />
              </i>
            </button>
          </section>
        </div>
      </header>

      {/* ── Bandeau de compatibilité ──────────────────────────────── */}
      <div className="dt2-strip">
        <div className="dt2-strip-inner">
          <p>{L.socialProofTitle}</p>
          <div className="dt2-strip-logos">
            <span>Google Drive</span>
            <span>Dropbox</span>
            <span>OneDrive</span>
            <span>Notion</span>
            <span>Slack</span>
          </div>
        </div>
      </div>

      {/* ── Problème / solution ───────────────────────────────────── */}
      <section className="dt2-section dt2-section--tight">
        <div className="dt2-wrap">
          <div className="dt2-split">
            <div className="dt2-panel">
              <span className="dt2-panel-tag">
                <X size={12} /> {L.problemTag}
              </span>
              <h3>{L.problemTitle}</h3>
              <p>{L.problemDesc}</p>
            </div>
            <div className="dt2-panel dt2-panel--dark">
              <span className="dt2-panel-tag">
                <CheckCircle2 size={12} /> {L.solutionTag}
              </span>
              <h3>{L.solutionTitle}</h3>
              <p>{L.solutionDesc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Fonctionnalités 4 × 2 ─────────────────────────────────── */}
      <section id="features" className="dt2-section">
        <div className="dt2-wrap">
          <div className="dt2-head">
            <span className="dt2-kicker">{L.kickerFeatures}</span>
            <h2 className="dt2-h2">{L.featuresTitle}</h2>
            <p className="dt2-sub">{L.featuresSub}</p>
          </div>

          <div className="dt2-feats">
            {FEATURES.map(({ icon: Icon, title, desc, lead }) => (
              <article className={`dt2-feat${lead ? " dt2-feat--lead" : ""}`} key={title}>
                <span className="dt2-feat-icon" aria-hidden="true">
                  <Icon size={17} />
                </span>
                <h3>{title}</h3>
                <p>{desc}</p>
                {lead && (
                  <a className="dt2-feat-link" href="#how-it-works">
                    {L.featMore} <ArrowRight size={13} />
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Comment ça marche ─────────────────────────────────────── */}
      <section id="how-it-works" className="dt2-section dt2-section--tight">
        <div className="dt2-wrap">
          <div className="dt2-head">
            <span className="dt2-kicker">{L.kickerSteps}</span>
            <h2 className="dt2-h2">{L.howTitle}</h2>
            <p className="dt2-sub">{L.howSub}</p>
          </div>

          <div className="dt2-steps">
            {STEPS.map(({ icon: Icon, tag, desc }, i) => (
              <article className="dt2-step" key={tag}>
                <span className="dt2-step-num" aria-hidden="true">{i + 1}</span>
                <h4>
                  <Icon size={14} style={{ verticalAlign: "-2px", marginRight: 6 }} />
                  {tag}
                </h4>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Confiance ─────────────────────────────────────────────── */}
      <section className="dt2-section dt2-section--tight">
        <div className="dt2-wrap">
          <div className="dt2-trust">
            <span className="dt2-kicker">{L.kickerTrust}</span>
            <h2 style={{ marginTop: 14 }}>{L.trustTitle}</h2>
            <p>{L.trustSub}</p>
            <div className="dt2-trust-grid">
              {[
                { icon: Lock, label: L.trustBadge1 },
                { icon: Eye, label: L.trustBadge2 },
                { icon: Database, label: L.trustBadge3 },
                { icon: Clock, label: L.trustBadge4 },
              ].map(({ icon: Icon, label }) => (
                <div className="dt2-trust-badge" key={label}>
                  <Icon size={15} /> {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Comparaison ───────────────────────────────────────────── */}
      <section className="dt2-section dt2-section--tight">
        <div className="dt2-wrap">
          <div className="dt2-head">
            <span className="dt2-kicker">{L.kickerCompare}</span>
            <h2 className="dt2-h2">{L.compTitle}</h2>
            <p className="dt2-sub">{L.compSub}</p>
          </div>

          <div className="dt2-compare-card">
            <div className="dt2-compare-head">
              <span>{L.compFeature}</span>
              <span>{L.compDocTrans}</span>
              <span>{L.compTraditional}</span>
            </div>
            {COMPARISON_ROWS.map((row) => (
              <div className="dt2-compare-line" key={row.key}>
                <span>{L[row.key]}</span>
                <span className="yes" aria-label={L.compDocTrans}>
                  <CheckCircle2 size={15} />
                </span>
                <span className="no" aria-label={L.compTraditional}>
                  <X size={15} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tarifs ────────────────────────────────────────────────── */}
      <section id="pricing" className="dt2-section">
        <div className="dt2-wrap">
          <div className="dt2-head">
            <span className="dt2-kicker">{L.kickerPricing}</span>
            <h2 className="dt2-h2">{L.priceTitle}</h2>
            <p className="dt2-sub">{L.priceSub}</p>
          </div>

          <div className="dt2-prices">
            {PLANS.map((plan) => (
              <article className={`dt2-price${plan.lead ? " dt2-price--lead" : ""}`} key={plan.name}>
                {plan.lead && <span className="dt2-price-flag">{L.popular}</span>}
                <h3>{plan.name}</h3>
                <p className="dt2-price-amount">
                  {plan.amount} XOF <span>/ {locale === "fr" ? "mois" : "mo"}</span>
                </p>
                <p>{plan.desc}</p>
                <ul>
                  {plan.feats.map((f) => (
                    <li key={f}>
                      <CheckCircle2 size={14} /> {f}
                    </li>
                  ))}
                </ul>
                <button
                  className={`dt2-btn dt2-btn--block ${plan.lead ? "dt2-btn--primary" : "dt2-btn--light"}`}
                  onClick={plan.action}
                >
                  {plan.label}
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────────────────────── */}
      <section id="faq" className="dt2-section dt2-section--tight">
        <div className="dt2-wrap">
          <div className="dt2-head">
            <span className="dt2-kicker">{L.kickerFaq}</span>
            <h2 className="dt2-h2">{L.faqTitle}</h2>
            <p className="dt2-sub">{L.faqSub}</p>
          </div>

          <div className="dt2-faq">
            {[
              [L.faqQ1, L.faqA1],
              [L.faqQ2, L.faqA2],
              [L.faqQ3, L.faqA3],
              [L.faqQ4, L.faqA4],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA final ─────────────────────────────────────────────── */}
      <section className="dt2-section dt2-section--tight">
        <div className="dt2-wrap">
          <div className="dt2-final">
            <h2>{L.ctaTitle}</h2>
            <p>{L.ctaSub}</p>
            <div className="dt2-hero-actions">
              <button className="dt2-btn dt2-btn--primary" onClick={goSignup}>
                {L.ctaBtn}
                <span className="dt2-btn-chip" aria-hidden="true">
                  <ArrowRight size={14} />
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Pied de page ──────────────────────────────────────────── */}
      <footer className="dt2-footer">
        <div className="dt2-wrap">
          <div className="dt2-footer-grid">
            <div className="dt2-footer-brand">
              <button className="dt2-brand" onClick={goApp}>
                <span className="dt2-brand-mark" aria-hidden="true">D</span>
                DocTrans
              </button>
              <p>{L.footerDesc}</p>
            </div>

            <div className="dt2-footer-col">
              <h4>{L.footerProduct}</h4>
              <a href="#features">{L.navFeatures}</a>
              <a href="#pricing">{L.navPricing}</a>
              <a href="#how-it-works">{L.navHowItWorks}</a>
            </div>

            <div className="dt2-footer-col">
              <h4>{L.footerCompany}</h4>
              <a href="#faq">{L.navFaq}</a>
              <button onClick={goLogin}>{L.login}</button>
              <button onClick={goSignup}>{L.signup}</button>
            </div>

            <div className="dt2-footer-col">
              <h4>{L.footerLegal}</h4>
              <a href="#">{L.footerPrivacy}</a>
              <a href="#">{L.footerTerms}</a>
            </div>
          </div>

          <div className="dt2-footer-bottom">
            <p>© {new Date().getFullYear()} DocTrans. {L.rights}</p>
            <p>{L.footerTagline}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
