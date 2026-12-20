import { lazy, Suspense, useEffect, useState } from "react";
import Landing from "./components/Landing";
import Login from "./components/Login";
import Signup from "./components/Signup";
import { warmRender } from "./lib/api";
import "./doctrans.css";

// Le tableau de bord et le paiement sont chargés à la demande : l'accueil et
// l'écran de connexion s'affichent sans attendre leur code.
const AppView = lazy(() => import("./components/AppView"));
const Checkout = lazy(() => import("./components/Checkout"));

const readStored = (key) => {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
};

/** Session relue de façon synchrone : plus d'écran « Loading... » au démarrage. */
function initialScreen() {
  return readStored("doctrans_token") && readStored("doctrans_email") ? "app" : "landing";
}

export default function DocTrans() {
  const [screen, setScreen] = useState(initialScreen);
  const [checkout, setCheckout] = useState(null);
  const [plan, setPlan] = useState(null);
  const [locale, setLocale] = useState(() => {
    const saved = readStored("doctrans_locale");
    if (saved) return saved;
    return navigator.language.startsWith("fr") ? "fr" : "en";
  });

  const [email, setEmailState] = useState(() => readStored("doctrans_email"));

  const setEmail = (value) => {
    setEmailState(value);
    try {
      localStorage.setItem("doctrans_email", value);
    } catch {
      /* stockage bloqué */
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem("doctrans_locale", locale);
    } catch {
      /* stockage bloqué */
    }
  }, [locale]);

  // Réveille le backend Render pendant que l'utilisateur lit la page.
  useEffect(() => {
    warmRender();
  }, []);

  // Le tableau de bord prend toute la largeur (la landing et l'auth gardent
  // leur cadre centré de 1126 px).
  useEffect(() => {
    document.body.classList.toggle("app-mode", screen === "app");
    return () => document.body.classList.remove("app-mode");
  }, [screen]);

  const openCheckout = (planName, price) => setCheckout({ plan: planName, price });

  const handleLogout = () => {
    try {
      localStorage.removeItem("doctrans_token");
      localStorage.removeItem("doctrans_email");
      localStorage.removeItem("doctrans_tab");
    } catch {
      /* stockage bloqué */
    }
    if (window.history?.replaceState) window.history.replaceState(null, "", "#");
    setEmailState("");
    setScreen("landing");
    setPlan(null);
  };

  return (
    <div>
      {screen === "landing" && (
        <Landing
          goApp={() => setScreen("app")}
          goPricingCheckout={openCheckout}
          goLogin={() => setScreen("login")}
          goSignup={() => setScreen("signup")}
          locale={locale}
          setLocale={setLocale}
        />
      )}
      {screen === "login" && (
        <Login
          onLoginSuccess={(userEmail) => {
            setEmail(userEmail);
            setScreen("app");
            warmRender(true);
          }}
          goSignup={() => setScreen("signup")}
          goBack={() => setScreen("landing")}
          locale={locale}
          setLocale={setLocale}
        />
      )}
      {screen === "signup" && (
        <Signup
          onSignupSuccess={(userEmail) => {
            setEmail(userEmail);
            setScreen("app");
            warmRender(true);
          }}
          goLogin={() => setScreen("login")}
          goBack={() => setScreen("landing")}
          locale={locale}
          setLocale={setLocale}
        />
      )}
      <Suspense fallback={<div className="dt-boot">…</div>}>
        {screen === "app" && (
          <AppView
            onOpenCheckout={openCheckout}
            plan={plan}
            locale={locale}
            setLocale={setLocale}
            onLogout={handleLogout}
            email={email}
          />
        )}
        {checkout && (
          <Checkout
            plan={checkout.plan}
            price={checkout.price}
            email={email}
            onEmailCaptured={setEmail}
            onClose={() => setCheckout(null)}
            locale={locale}
            setLocale={setLocale}
          />
        )}
      </Suspense>
    </div>
  );
}
