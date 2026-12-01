import { randomUUID } from "node:crypto";
import { query, one } from "../db.js";
import { text, reject, wrap } from "../lib/http.js";
import { manager, recordAudit } from "../lib/access.js";

export function register(app) {
  app.post(
    "/api/vehiculos",
    manager,
    wrap(async (req, res) => {
      const placa = text(req.body.placa).toUpperCase();
      reject(!/^[A-Z0-9-]{5,10}$/.test(placa), "Indica una placa válida.");
      reject(
        await one("SELECT id FROM vehiculos WHERE upper(placa)=?", [placa]),
        "La placa ya está registrada.",
      );
      const r = { id: randomUUID(), placa, disponible: 1 };
      await query("INSERT INTO vehiculos VALUES (?,?,?)", [
        r.id,
        r.placa,
        r.disponible,
      ]);
      await recordAudit(req.user, `Creó vehículo ${placa}`);
      res.status(201).json(r);
    }),
  );
  app.patch(
    "/api/vehiculos/:id",
    manager,
    wrap(async (req, res) => {
      const old = await one("SELECT * FROM vehiculos WHERE id=?", [
        req.params.id,
      ]);
      reject(!old, "Vehículo no encontrado.", 404);
      const placa = text(req.body.placa ?? old.placa).toUpperCase();
      const disponible =
        req.body.disponible === undefined
          ? old.disponible
          : Number(req.body.disponible === true);
      reject(
        req.body.disponible !== undefined &&
          typeof req.body.disponible !== "boolean",
        "Disponibilidad inválida.",
      );
      reject(
        !/^[A-Z0-9-]{5,10}$/.test(placa) ||
          (await one(
            "SELECT id FROM vehiculos WHERE upper(placa)=? AND id<>?",
            [placa, old.id],
          )),
        "Placa inválida o duplicada.",
      );
      await query("UPDATE vehiculos SET placa=?,disponible=? WHERE id=?", [
        placa,
        disponible,
        old.id,
      ]);
      await recordAudit(req.user, `Actualizó vehículo ${placa}`);
      res.json({ ok: true });
    }),
  );
}
