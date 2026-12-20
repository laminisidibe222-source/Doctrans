// POST /api/auth/signup — crée le compte sur Neon (plan Free, 2 traductions).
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
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(res, 400, { error: "Invalid email address." });
  if (password.length < 6) return json(res, 400, { error: "Password must be at least 6 characters." });

  try {
    const hashed = await bcrypt.hash(password, 10);
    const { rows } = await getPool().query(
      "INSERT INTO app_users (email, password_hash, plan, translations_used) VALUES ($1, $2, 'Free', 0) RETURNING email",
      [email, hashed],
    );

    return json(res, 200, { token: signToken(rows[0].email), email: rows[0].email });
  } catch (err) {
    if (err.code === "23505") {
      return json(res, 400, { error: "An account with this email already exists." });
    }
    console.error("[api/auth/signup]", err.message);
    return json(res, 500, { error: "Server error during signup." });
  }
}
