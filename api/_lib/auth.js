import jwt from "jsonwebtoken";

export const PLAN_LIMITS = {
  Free: 2,
  Pro: 50,
  "Équipe": 999999,
};

export function limitFor(plan) {
  return PLAN_LIMITS[plan] ?? PLAN_LIMITS.Free;
}

/** Même jeton que le backend Render (7 jours) — le front ne fait que le stocker. */
export function signToken(email) {
  const secret = process.env.JWT_SECRET || "doctrans-dev-secret-change-me";
  return jwt.sign({ email }, secret, { expiresIn: "7d" });
}
