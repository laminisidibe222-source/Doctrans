import { useEffect, useState } from "react";
import { Mail, Lock, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import LanguageSwitcher from "./LanguageSwitcher";
import { translations } from "../i18n";
import { authApi, readJson, warmRender } from "../lib/api";
import "../site.css";

export default function Login({ onLoginSuccess, goSignup, goBack, locale = "en", setLocale }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);

  const fr = locale === "fr";
  const t = (translations[fr ? "fr" : "en"] || translations.en).auth;

  // Dès l'écran de connexion : on réveille Render (translate/paiement) et on
  // précharge le code du tableau de bord pour que l'entrée soit instantanée.
  useEffect(() => {
    warmRender();
    import("./AppView");
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setNotice(null);

    try {
      const response = await authApi.login(email, password);
      const data = await readJson(response);

      if (!response.ok) {
        throw new Error(data.error || (fr ? "Identifiants invalides." : "Invalid credentials."));
      }

      localStorage.setItem("doctrans_token", data.token);
      onLoginSuccess(data.email);
    } catch (error) {
      setNotice({ type: "error", text: error.message || (fr ? "Connexion impossible." : "Unable to sign in.") });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    setNotice({
      type: "info",
      text: fr
        ? "La connexion Google arrive bientôt — utilisez votre adresse email."
        : "Google sign-in is coming soon. Please use email and password.",
    });
  };

  const handleForgot = () => {
    setNotice({
      type: "info",
      text: fr
        ? "La réinitialisation du mot de passe arrive bientôt. Contactez-nous si besoin."
        : "Password reset is coming soon. Reach out if you need help.",
    });
  };

  return (
    <div className="au">
      <header className="au-top">
        <button type="button" className="au-brand" onClick={goBack} aria-label="DocTrans">
          <span className="au-brand-mark" aria-hidden="true">
            D
          </span>
          DocTrans
        </button>
        {setLocale && <LanguageSwitcher locale={locale} setLocale={setLocale} />}
      </header>

      <div className="au-board">
        <div className="au-main">
          <button type="button" className="au-back" onClick={goBack}>
            <ArrowLeft size={16} /> {t.backHome}
          </button>

          <h1>{t.loginTitle}</h1>
          <p className="au-sub">{t.loginSub}</p>

          <button type="button" className="au-google" onClick={handleGoogleLogin}>
            <FcGoogle size={20} /> {t.google}
          </button>

          <div className="au-or">
            <span>{t.orEmail}</span>
          </div>

          {notice && (
            <p className={`au-error${notice.type === "info" ? " au-error--info" : ""}`} role="alert">
              {notice.text}
            </p>
          )}

          <form onSubmit={handleLogin} className="au-form">
            <label className="au-field">
              <span>{t.email}</span>
              <div className="au-input">
                <Mail size={17} aria-hidden="true" />
                <input
                  type="email"
                  placeholder={fr ? "vous@exemple.com" : "you@example.com"}
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </label>

            <label className="au-field">
              <span>{t.password}</span>
              <div className="au-input">
                <Lock size={17} aria-hidden="true" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder={fr ? "Votre mot de passe" : "Your password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="au-eye"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? (fr ? "Masquer le mot de passe" : "Hide password") : fr ? "Afficher le mot de passe" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            <div className="au-row">
              <label className="au-check">
                <input type="checkbox" /> {t.remember}
              </label>
              <button type="button" className="au-link" onClick={handleForgot}>
                {t.forgot}
              </button>
            </div>

            <button type="submit" className="au-submit" disabled={loading}>
              {loading ? (fr ? "Connexion…" : "Signing in…") : t.loginBtn}
            </button>
          </form>

          <p className="au-foot">
            {t.noAccount}{" "}
            <button type="button" className="au-link" onClick={goSignup}>
              {t.createAcc}
            </button>
          </p>
        </div>

        <aside className="au-aside" aria-hidden="true">
          <div className="au-aside-top">
            <span className="au-aside-mark">D.</span>
            <span className="au-aside-kicker">DocTrans</span>
          </div>
          <div className="au-aside-mid">
            <h2>{fr ? "Traduisez.\nGardez la mise en page." : "Translate.\nKeep the layout."}</h2>
            <ul className="au-aside-chips">
              <li style={{ background: "#e5484d" }}>PDF</li>
              <li style={{ background: "#2f6feb" }}>DOCX</li>
              <li style={{ background: "#e8730c" }}>PPTX</li>
              <li style={{ background: "#1f8a4c" }}>XLSX</li>
            </ul>
          </div>
          <p className="au-aside-foot">
            {fr ? "29+ langues · mise en page préservée" : "29+ languages · layout preserved"}
          </p>
        </aside>
      </div>
    </div>
  );
}
