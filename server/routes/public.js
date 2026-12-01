import { randomBytes } from "node:crypto";
import { query, one, tokenHash } from "../db.js";
import { text, reject, wrap } from "../lib/http.js";
import { recordAudit, verifyPassword } from "../lib/access.js";
import { apiSpec } from "../docs/openapi.js";
export function register(app) {
  app.get("/api/openapi.json", (req, res) => res.json(apiSpec));
  app.get(["/api/docs", "/api/docs/"], (req, res) =>
    res
      .type("html")
      .send(
        `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Ruta Segura API</title><link rel="stylesheet" href="/swagger-assets/swagger-ui.css"></head><body><div id="swagger-ui"></div><script src="/swagger-assets/swagger-ui-bundle.js"></script><script>window.onload=()=>SwaggerUIBundle({url:'/api/openapi.json',dom_id:'#swagger-ui'});</script></body></html>`,
      ),
  );
  app.get(
    "/api/health",
    wrap(async (req, res) => {
      await one("SELECT 1 AS ok");
      res.json({ status: "ok" });
    }),
  );
  app.post(
    "/api/login",
    wrap(async (req, res) => {
      const usuario = text(req.body.usuario),
        clave = String(req.body.clave || "");
      reject(!usuario || !clave, "Indica usuario y contraseña.");
      const u = await one(
        "SELECT * FROM usuarios WHERE usuario=? AND activo=1",
        [usuario],
      );
      reject(
        !u || !verifyPassword(clave, u.clave),
        "Usuario o contraseña incorrectos.",
        401,
      );
      const token = randomBytes(32).toString("hex");
      await query("INSERT INTO sesiones VALUES (?,?,?)", [
        tokenHash(token),
        u.id,
        Date.now() + 8 * 3600000,
      ]);
      await recordAudit(u, "Inicio de sesión");
      res.json({
        token,
        usuario: {
          id: u.id,
          nombre: u.nombre,
          usuario: u.usuario,
          rol: u.rol,
          conductorId: u.conductorId,
        },
      });
    }),
  );
}
