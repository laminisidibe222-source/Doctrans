// POST /api/auth/login — vérifie l'email + mot de passe directement sur Neon.
// Tourne en serverless sur Vercel (≈ 200 ms) au lieu du backend Render qui
// met 15 à 60 s à sortir de veille.
import bcrypt from "bcryptjs";
import { getPool } from "../_lib/db.js";
import { json, methodNotAllowed, readBody, normalizeEmail } from "../_lib/http.js";
import { signToken } from "../_lib/auth.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return methodNotAllowed(res);

  const body = await readBody(req);
  const email = normalizeEmail(body.email);
  const password = String(body.password ?? "");

  if (!email || !password) return json(res, 400, { error: "Email and password required." });

  try {
    const { rows } = await getPool().query(
      "SELECT email, password_hash FROM app_users WHERE lower(email) = $1 LIMIT 1",
      [email],
    );

    if (rows.length === 0) return json(res, 401, { error: "Invalid email or password." });

    const user = rows[0];
    if (!user.password_hash) {
      return json(res, 400, {
        error: "This account was created before secure passwords were added. Please sign up again with a new email.",
      });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return json(res, 401, { error: "Invalid email or password." });

    return json(res, 200, { token: signToken(user.email), email: user.email });
  } catch (err) {
    console.error("[api/auth/login]", err.message);
    return json(res, 500, { error: "Server error during login." });
  }
}
