import { seed } from "./db.js";
try {
  const result = await seed();
  console.log("Datos de demostración creados:", result);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
