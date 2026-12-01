import { randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { query, one } from "../db.js";
import { HttpError, reject } from "./http.js";
const roles =
  (...allowed) =>
  (req, res, next) =>
    allowed.includes(req.user.rol)
      ? next()
      : next(new HttpError(403, "No tienes permiso para esta acción."));
export const admin = roles("administrador");
export const manager = roles("administrador", "coordinador");
export const recordAudit = (u, action) =>
  query("INSERT INTO auditoria VALUES (?,?,?,?)", [
    randomUUID(),
    u.usuario,
    action,
    new Date().toISOString(),
  ]);
export const canRoute = (u, r) =>
  u.rol !== "conductor" || r.conductorId === u.conductorId;
export const getRoute = async (req) => {
  const route = await one("SELECT * FROM rutas WHERE id=?", [req.params.id]);
  reject(!route, "Ruta no encontrada.", 404);
  reject(!canRoute(req.user, route), "No tienes permiso para esta ruta.", 403);
  return route;
};
export function verifyPassword(password, stored) {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const expected = Buffer.from(parts[1], "hex"),
    actual = scryptSync(password, parts[0], 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
