// GET /api/documents?email= — liste des documents traduits (plus récents d'abord).
import { getPool } from "./_lib/db.js";
import { json, methodNotAllowed, normalizeEmail } from "./_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return methodNotAllowed(res);

  const email = normalizeEmail(req.query?.email);
  if (!email) return json(res, 400, { error: "Email required" });

  try {
    const { rows } = await getPool().query(
      "SELECT id, name, lang, date, status, url FROM app_documents WHERE lower(email) = $1 ORDER BY id DESC",
      [email],
    );
    return json(res, 200, rows);
  } catch (err) {
    console.error("[api/documents]", err.message);
    return json(res, 500, { error: "Database error" });
  }
}
