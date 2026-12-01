if (!process.env.TURSO_DATABASE_URL) {
  console.error(
    "Falta TURSO_DATABASE_URL. Conecta la base Turso antes de desplegar.",
  );
  process.exit(1);
}
const { seed } = await import("./db.js");
try {
  const result = await seed();
  console.log(
    result.skipped
      ? "Base existente conservada."
      : "Base nueva inicializada con datos ficticios.",
  );
} catch (error) {
  console.error(
    "No se pudo inicializar la base de demostración:",
    error.message,
  );
  process.exit(1);
}
