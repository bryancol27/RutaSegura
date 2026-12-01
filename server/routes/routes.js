import { randomUUID } from "node:crypto";
import { query, one } from "../db.js";
import { text, reject, wrap } from "../lib/http.js";
import { manager, recordAudit, canRoute, getRoute } from "../lib/access.js";
import { saveRoute } from "../services/routes.js";
export function register(app) {
  app.post(
    "/api/rutas",
    manager,
    wrap(async (req, res) => {
      const r = {
        id: randomUUID(),
        origen: text(req.body.origen),
        destino: text(req.body.destino),
        inicio: text(req.body.inicio),
        fin: text(req.body.fin),
        conductorId: text(req.body.conductorId),
        vehiculoId: text(req.body.vehiculoId),
        estado: "Programada",
      };
      await saveRoute(r);
      await recordAudit(req.user, `Creó ruta ${r.origen} a ${r.destino}`);
      res.status(201).json(r);
    }),
  );
  app.patch(
    "/api/rutas/:id",
    manager,
    wrap(async (req, res) => {
      const changes = {};
      for (const k of [
        "origen",
        "destino",
        "inicio",
        "fin",
        "conductorId",
        "vehiculoId",
        "estado",
      ])
        if (req.body[k] !== undefined) changes[k] = text(req.body[k]);
      const r = await saveRoute(changes, req.params.id);
      await recordAudit(req.user, `Actualizó ruta ${r.origen} a ${r.destino}`);
      res.json(r);
    }),
  );
  app.post(
    "/api/rutas/:id/registros",
    wrap(async (req, res) => {
      const r = await getRoute(req);
      const tipo = text(req.body.tipo),
        descripcion = text(req.body.descripcion),
        valor = tipo === "Gasto" ? Number(req.body.valor) : null,
        critica = tipo === "Inspección" && req.body.critica === true ? 1 : 0;
      reject(
        !["Inspección", "Incidencia", "Gasto"].includes(tipo) ||
          !descripcion ||
          descripcion.length > 1000 ||
          (tipo === "Gasto" && (!Number.isFinite(valor) || valor <= 0)),
        "Completa la descripción y un valor válido.",
      );
      const row = {
        id: randomUUID(),
        rutaId: r.id,
        tipo,
        descripcion,
        valor,
        critica,
        fecha: new Date().toISOString(),
      };
      await query(
        "INSERT INTO registros VALUES (?,?,?,?,?,?,?)",
        Object.values(row),
      );
      await recordAudit(
        req.user,
        `Agregó ${tipo} a ruta ${r.origen} - ${r.destino}`,
      );
      res.status(201).json(row);
    }),
  );
  app.post(
    "/api/rutas/:id/entregas",
    manager,
    wrap(async (req, res) => {
      const r = await getRoute(req),
        cliente = text(req.body.cliente),
        direccion = text(req.body.direccion),
        orden = Number(req.body.orden);
      reject(
        !cliente || !direccion || !Number.isInteger(orden) || orden < 1,
        "Completa cliente, dirección y orden.",
      );
      const row = {
        id: randomUUID(),
        rutaId: r.id,
        cliente,
        direccion,
        orden,
        estado: "Pendiente",
      };
      await query(
        "INSERT INTO entregas VALUES (?,?,?,?,?,?)",
        Object.values(row),
      );
      await recordAudit(req.user, `Agregó entrega para ${cliente}`);
      res.status(201).json(row);
    }),
  );
  app.patch(
    "/api/entregas/:id",
    wrap(async (req, res) => {
      const e = await one("SELECT * FROM entregas WHERE id=?", [req.params.id]);
      reject(!e, "Entrega no encontrada.", 404);
      const r = await one("SELECT * FROM rutas WHERE id=?", [e.rutaId]);
      reject(
        !r || !canRoute(req.user, r),
        "No tienes permiso para esta entrega.",
        403,
      );
      const estado = text(req.body.estado);
      reject(
        !["Pendiente", "Entregada", "No entregada"].includes(estado),
        "Estado inválido.",
      );
      await query("UPDATE entregas SET estado=? WHERE id=?", [estado, e.id]);
      await recordAudit(req.user, `Actualizó entrega para ${e.cliente}`);
      res.json({ ok: true });
    }),
  );
}
