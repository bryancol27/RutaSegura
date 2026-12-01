import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const path =
  process.env.DB_PATH || fileURLToPath(new URL("./rutas.db", import.meta.url));
const newLocalDatabase = !process.env.TURSO_DATABASE_URL && !existsSync(path);
const { default: app } = await import("./app.js");
if (newLocalDatabase) {
  const { seed } = await import("./db.js");
  await seed();
  console.log("Base local nueva con datos de demostración.");
}
const port = process.env.PORT || 3001;
app.listen(port, () =>
  console.log(`API lista en http://localhost:${port}/api/docs`),
);
