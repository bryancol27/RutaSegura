import { randomUUID } from "node:crypto";
import { query } from "../db.js";
import { text, reject, wrap } from "../lib/http.js";
import { manager, recordAudit } from "../lib/access.js";

export function register(app) {
  app.post(
    "/api/conductores",
    manager,
    wrap(async (req, res) => {
      const nombre = text(req.body.nombre);
      reject(
        !nombre || nombre.length > 120,
        "Indica un nombre de hasta 120 caracteres.",
      );
      const r = { id: randomUUID(), nombre };
      await query("INSERT INTO conductores VALUES (?,?)", [r.id, r.nombre]);
      await recordAudit(req.user, `Creó conductor ${nombre}`);
      res.status(201).json(r);
    }),
  );
  app.patch(
    "/api/conductores/:id",
    manager,
    wrap(async (req, res) => {
      const nombre = text(req.body.nombre);
      reject(
        !nombre || nombre.length > 120,
        "Indica un nombre de hasta 120 caracteres.",
      );
      const r = await query("UPDATE conductores SET nombre=? WHERE id=?", [
        nombre,
        req.params.id,
      ]);
      reject(!r.rowsAffected, "Conductor no encontrado.", 404);
      await recordAudit(req.user, `Actualizó conductor ${nombre}`);
      res.json({ ok: true });
    }),
  );
}
