import { randomUUID } from "node:crypto";
import { query, one, hashPassword } from "../db.js";
import { text, reject, wrap } from "../lib/http.js";
import { admin, recordAudit } from "../lib/access.js";

export function register(app) {
  app.post(
    "/api/usuarios",
    admin,
    wrap(async (req, res) => {
      const nombre = text(req.body.nombre),
        usuario = text(req.body.usuario),
        clave = String(req.body.clave || ""),
        rol = text(req.body.rol),
        conductorId = rol === "conductor" ? text(req.body.conductorId) : null;
      reject(
        !nombre ||
          !/^[-a-zA-Z0-9_.]{3,30}$/.test(usuario) ||
          clave.length < 10 ||
          !["administrador", "coordinador", "conductor"].includes(rol) ||
          (rol === "conductor" &&
            !(await one("SELECT id FROM conductores WHERE id=?", [
              conductorId,
            ]))),
        "Completa los campos; la contraseña debe tener al menos 10 caracteres.",
      );
      reject(
        await one("SELECT id FROM usuarios WHERE usuario=?", [usuario]),
        "El nombre de usuario ya existe.",
      );
      await query(
        "INSERT INTO usuarios(id,nombre,usuario,clave,rol,conductorId) VALUES (?,?,?,?,?,?)",
        [randomUUID(), nombre, usuario, hashPassword(clave), rol, conductorId],
      );
      await recordAudit(req.user, `Creó usuario ${usuario}`);
      res.status(201).json({ ok: true });
    }),
  );
  app.patch(
    "/api/usuarios/:id",
    admin,
    wrap(async (req, res) => {
      const u = await one("SELECT * FROM usuarios WHERE id=?", [req.params.id]);
      reject(!u, "Usuario no encontrado.", 404);
      const nombre =
          req.body.nombre === undefined ? u.nombre : text(req.body.nombre),
        rol = req.body.rol === undefined ? u.rol : text(req.body.rol),
        conductorId =
          rol === "conductor"
            ? text(req.body.conductorId ?? u.conductorId)
            : null,
        activo =
          req.body.activo === undefined
            ? u.activo
            : Number(req.body.activo === true),
        clave = req.body.clave ? String(req.body.clave) : "";
      reject(
        !nombre ||
          !["administrador", "coordinador", "conductor"].includes(rol) ||
          (rol === "conductor" &&
            !(await one("SELECT id FROM conductores WHERE id=?", [
              conductorId,
            ]))) ||
          (clave && clave.length < 10),
        "Revisa nombre, rol, conductor y contraseña.",
      );
      reject(
        u.id === req.user.id && (!activo || rol !== "administrador"),
        "No puedes desactivar ni quitar el rol administrador de tu propia cuenta.",
      );
      await query(
        "UPDATE usuarios SET nombre=?,rol=?,conductorId=?,activo=?,clave=? WHERE id=?",
        [
          nombre,
          rol,
          conductorId,
          activo,
          clave ? hashPassword(clave) : u.clave,
          u.id,
        ],
      );
      if (clave || !activo)
        await query("DELETE FROM sesiones WHERE usuarioId=?", [u.id]);
      await recordAudit(req.user, `Actualizó usuario ${u.usuario}`);
      res.json({ ok: true });
    }),
  );
}
