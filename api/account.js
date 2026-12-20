// GET /api/account?email= — plan + quota (même forme que le backend Render).
import { getPool } from "./_lib/db.js";
import { json, methodNotAllowed, normalizeEmail } from "./_lib/http.js";
import { limitFor } from "./_lib/auth.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res);

  const email = normalizeEmail(req.query?.email);
  if (!email) return json(res, 400, { error: "Email required" });

  try {
    const { rows } = await getPool().query(
      "SELECT email, plan, translations_used FROM app_users WHERE lower(email) = $1 LIMIT 1",
      [email],
    );

    if (rows.length === 0) {
      return json(res, 200, {
        subscription: { plan: "Free", status: "inactive", translationsUsed: 0, maxTranslations: limitFor("Free") },
      });
    }

    const user = rows[0];
    return json(res, 200, {
      subscription: {
        plan: user.plan || "Free",
        status: user.plan && user.plan !== "Free" ? "active" : "inactive",
        translationsUsed: user.translations_used || 0,
        maxTranslations: limitFor(user.plan),
      },
    });
  } catch (err) {
    console.error("[api/account]", err.message);
    return json(res, 500, { error: "Database error" });
  }
}
