import { query, one, tokenHash } from "../db.js";
import { reject, wrap } from "../lib/http.js";

export function register(app) {
  app.use(
    "/api",
    wrap(async (req, res, next) => {
      const token = (req.headers.authorization || "").replace(/^Bearer /, "");
      reject(!token, "Inicia sesión para continuar.", 401);
      const u = await one(
        "SELECT u.id,u.nombre,u.usuario,u.rol,u.conductorId,u.activo FROM sesiones s JOIN usuarios u ON u.id=s.usuarioId WHERE s.token=? AND s.vence>? AND u.activo=1",
        [tokenHash(token), Date.now()],
      );
      reject(!u, "Sesión no válida.", 401);
      req.user = u;
      req.token = token;
      next();
    }),
  );
  app.post(
    "/api/logout",
    wrap(async (req, res) => {
      await query("DELETE FROM sesiones WHERE token=?", [tokenHash(req.token)]);
      res.json({ ok: true });
    }),
  );
}
