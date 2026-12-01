import express from "express";
import { initialize } from "./db.js";
import { HttpError, wrap } from "./lib/http.js";
import { register as registerPublic } from "./routes/public.js";
import { register as registerSession } from "./routes/session.js";
import { register as registerData } from "./routes/data.js";
import { register as registerDrivers } from "./routes/drivers.js";
import { register as registerVehicles } from "./routes/vehicles.js";
import { register as registerRoutes } from "./routes/routes.js";
import { register as registerUsers } from "./routes/users.js";
const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));
app.use(
  wrap(async (req, res, next) => {
    await initialize();
    next();
  }),
);
registerPublic(app);
registerSession(app);
registerData(app);
registerDrivers(app);
registerVehicles(app);
registerRoutes(app);
registerUsers(app);
app.use("/api", (req, res) =>
  res.status(404).json({ error: "Ruta de API no encontrada." }),
);
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed")
    return res
      .status(400)
      .json({ error: "El cuerpo de la solicitud no contiene JSON válido." });
  if (err.type === "entity.too.large")
    return res
      .status(413)
      .json({ error: "La solicitud supera el tamaño permitido." });
  const status = err instanceof HttpError ? err.status : 500;
  if (status === 500) console.error("Error interno:", err);
  res.status(status).json({
    error:
      status === 500 ? "Error interno al procesar la solicitud." : err.message,
  });
});
export default app;
