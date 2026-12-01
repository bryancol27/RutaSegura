import { all } from "../db.js";
import { wrap } from "../lib/http.js";

export function register(app) {
  app.get(
    "/api/datos",
    wrap(async (req, res) => {
      const isDriver = req.user.rol === "conductor";
      const rutas = await all(
        `SELECT * FROM rutas ${isDriver ? "WHERE conductorId=?" : ""} ORDER BY rowid`,
        isDriver ? [req.user.conductorId] : [],
      );
      const [registros, entregas, conductores, vehiculos] = await Promise.all([
        all(
          `SELECT registros.* FROM registros JOIN rutas ON rutas.id=registros.rutaId ${isDriver ? "WHERE rutas.conductorId=?" : ""} ORDER BY registros.fecha`,
          isDriver ? [req.user.conductorId] : [],
        ),
        all(
          `SELECT entregas.* FROM entregas JOIN rutas ON rutas.id=entregas.rutaId ${isDriver ? "WHERE rutas.conductorId=?" : ""} ORDER BY entregas.orden`,
          isDriver ? [req.user.conductorId] : [],
        ),
        all("SELECT * FROM conductores ORDER BY nombre"),
        all("SELECT * FROM vehiculos ORDER BY placa"),
      ]);
      for (const r of rutas) {
        r.registros = registros
          .filter((x) => x.rutaId === r.id)
          .map((x) => ({ ...x, critica: !!x.critica }));
        r.entregas = entregas.filter((x) => x.rutaId === r.id);
      }
      const result = { rutas, conductores, vehiculos, usuario: req.user };
      if (req.user.rol === "administrador") {
        result.usuarios = await all(
          "SELECT id,nombre,usuario,rol,conductorId,activo FROM usuarios ORDER BY nombre",
        );
        result.auditoria = await all(
          "SELECT usuario,accion,fecha FROM auditoria ORDER BY rowid DESC LIMIT 50",
        );
      }
      res.json(result);
    }),
  );
}
