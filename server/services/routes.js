import { db } from "../db.js";
import { reject } from "../lib/http.js";
async function routeError(r, old, tx) {
  const readOne = async (sql, args) =>
    (await tx.execute({ sql, args })).rows[0];
  const readAll = async (sql, args) => (await tx.execute({ sql, args })).rows;
  if (
    ![r.origen, r.destino, r.inicio, r.fin, r.conductorId, r.vehiculoId].every(
      (x) => typeof x === "string" && x.trim(),
    ) ||
    !Number.isFinite(Date.parse(r.inicio)) ||
    !Number.isFinite(Date.parse(r.fin)) ||
    Date.parse(r.fin) <= Date.parse(r.inicio)
  )
    return "Revisa los campos y las fechas.";
  if (
    !(await readOne("SELECT id FROM conductores WHERE id=?", [r.conductorId]))
  )
    return "Conductor no encontrado.";
  const v = await readOne("SELECT * FROM vehiculos WHERE id=?", [r.vehiculoId]);
  if (!v) return "Vehículo no encontrado.";
  if (
    !v.disponible &&
    (!old || r.vehiculoId !== old.vehiculoId || old.estado === "Cancelada")
  )
    return "El vehículo está marcado como no disponible.";
  if (r.estado !== "Cancelada") {
    const rows = await readAll(
      "SELECT * FROM rutas WHERE id<>? AND estado<>'Cancelada' AND (conductorId=? OR vehiculoId=?)",
      [r.id || "", r.conductorId, r.vehiculoId],
    );
    if (
      rows.some(
        (x) =>
          Date.parse(r.inicio) < Date.parse(x.fin) &&
          Date.parse(r.fin) > Date.parse(x.inicio),
      )
    )
      return "El conductor o vehículo ya tiene una ruta en ese horario.";
  }
  return "";
}
export async function saveRoute(r, existingId) {
  const tx = await db.transaction("write");
  try {
    const old = existingId
      ? (
          await tx.execute({
            sql: "SELECT * FROM rutas WHERE id=?",
            args: [existingId],
          })
        ).rows[0]
      : null;
    if (existingId) {
      reject(!old, "Ruta no encontrada.", 404);
      r = { ...old, ...r };
    }
    reject(
      !["Programada", "En curso", "Finalizada", "Cancelada"].includes(r.estado),
      "Estado inválido.",
    );
    const error = await routeError(r, old, tx);
    reject(error, error);
    if (existingId)
      await tx.execute({
        sql: "UPDATE rutas SET origen=?,destino=?,inicio=?,fin=?,conductorId=?,vehiculoId=?,estado=? WHERE id=?",
        args: [
          r.origen,
          r.destino,
          r.inicio,
          r.fin,
          r.conductorId,
          r.vehiculoId,
          r.estado,
          r.id,
        ],
      });
    else
      await tx.execute({
        sql: "INSERT INTO rutas VALUES (?,?,?,?,?,?,?,?)",
        args: Object.values(r),
      });
    await tx.commit();
    return r;
  } catch (error) {
    await tx.rollback();
    throw error;
  }
}
