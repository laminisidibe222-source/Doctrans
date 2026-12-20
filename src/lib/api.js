/**
 * Point d'entrée unique pour le réseau.
 *
 * - Auth, compte et documents passent d'abord par les fonctions serverless
 *   Vercel (/api/*, ~200 ms) et retombent sur le backend Render seulement si
 *   le chemin rapide n'est pas disponible (dev local, erreur serveur).
 * - La traduction (upload + DeepL) et le paiement restent sur Render, qui est
 *   réveillé en arrière-plan dès l'arrivée sur le site.
 */

const envUrl = (import.meta.env.VITE_BACKEND_URL || "").trim();
export const RENDER_URL = (envUrl || "https://doctrans-6o6h.onrender.com").replace(/\/+$/, "");

const FAST_TIMEOUT_MS = 7000;

function isJson(res) {
  const ct = res.headers.get("content-type") || "";
  return ct.includes("application/json");
}

export async function readJson(res) {
  if (isJson(res)) return res.json();
  throw new Error("The server is unreachable right now. Please try again in a moment.");
}

/** Chemin rapide (Vercel) puis repli sur Render si nécessaire. */
async function callFast(path, init = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FAST_TIMEOUT_MS);
  try {
    const res = await fetch(path, {
      ...init,
      signal: controller.signal,
      headers: { Accept: "application/json", ...(init.headers || {}) },
    });
    // Pas de fonction en face (dev), ou fonction en erreur → chemin lent.
    if (res.status === 404 || res.status === 405 || res.status >= 500) {
      throw new Error("fast-path-unavailable");
    }
    if (!isJson(res)) throw new Error("fast-path-not-json");
    return res;
  } catch {
    return fetch(`${RENDER_URL}${path}`, init);
  } finally {
    clearTimeout(timer);
  }
}

export const authApi = {
  login: (email, password) =>
    callFast("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }),
  signup: (email, password) =>
    callFast("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }),
};

export const accountApi = {
  get: (email) => callFast(`/api/account?email=${encodeURIComponent(email)}`),
};

export const documentsApi = {
  list: (email) => callFast(`/api/documents?email=${encodeURIComponent(email)}`),
};

export const translateUrl = `${RENDER_URL}/api/translate`;
export const checkoutUrl = `${RENDER_URL}/api/saspay/create-checkout`;

let warmAt = 0;

/**
 * Réveille le dyno Render (DeepL, paiement) sans jamais bloquer l'interface.
 * Sans ça, le premier appel utile attendait 16 à 60 s la sortie de veille.
 */
export function warmRender(force = false) {
  const now = Date.now();
  if (!force && now - warmAt < 5 * 60 * 1000) return;
  warmAt = now;
  try {
    // /api/account répond 200 (sans écriture) : le dyno se réveille sans erreur console.
    fetch(`${RENDER_URL}/api/account?email=warmup%40doctrans.local`, { mode: "cors", cache: "no-store" }).catch(() => {});
  } catch {
    /* réseau indisponible : rien à faire */
  }
}
