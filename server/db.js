import { createClient } from "@libsql/client";
import { seedDemo } from "./fixture.js";
import { scryptSync, randomBytes, randomUUID, createHash } from "node:crypto";

export const db = createClient({
  url:
    process.env.TURSO_DATABASE_URL ||
    `file:${process.env.DB_PATH || "./server/rutas.db"}`,
  authToken: process.env.TURSO_AUTH_TOKEN,
});
export const query = (sql, args = []) => db.execute({ sql, args });
export const one = async (sql, args = []) => (await query(sql, args)).rows[0];
export const all = async (sql, args = []) => (await query(sql, args)).rows;
export const hashPassword = (value) => {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(value, salt, 64).toString("hex")}`;
};
export const tokenHash = (token) =>
  createHash("sha256").update(token).digest("hex");
const schema = [
  `CREATE TABLE IF NOT EXISTS conductores(id TEXT PRIMARY KEY,nombre TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS vehiculos(id TEXT PRIMARY KEY,placa TEXT NOT NULL,disponible INTEGER NOT NULL DEFAULT 1)`,
  `CREATE TABLE IF NOT EXISTS rutas(id TEXT PRIMARY KEY,origen TEXT NOT NULL,destino TEXT NOT NULL,inicio TEXT NOT NULL,fin TEXT NOT NULL,conductorId TEXT NOT NULL REFERENCES conductores(id),vehiculoId TEXT NOT NULL REFERENCES vehiculos(id),estado TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS registros(id TEXT PRIMARY KEY,rutaId TEXT NOT NULL REFERENCES rutas(id),tipo TEXT NOT NULL,descripcion TEXT NOT NULL,valor REAL,critica INTEGER NOT NULL,fecha TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS entregas(id TEXT PRIMARY KEY,rutaId TEXT NOT NULL REFERENCES rutas(id),cliente TEXT NOT NULL,direccion TEXT NOT NULL,orden INTEGER NOT NULL,estado TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS usuarios(id TEXT PRIMARY KEY,nombre TEXT NOT NULL,usuario TEXT NOT NULL UNIQUE,clave TEXT NOT NULL,rol TEXT NOT NULL,conductorId TEXT REFERENCES conductores(id),activo INTEGER NOT NULL DEFAULT 1)`,
  `CREATE TABLE IF NOT EXISTS auditoria(id TEXT PRIMARY KEY,usuario TEXT NOT NULL,accion TEXT NOT NULL,fecha TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sesiones(token TEXT PRIMARY KEY,usuarioId TEXT NOT NULL,vence INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_rutas_conductor ON rutas(conductorId,inicio,fin)`,
  `CREATE INDEX IF NOT EXISTS idx_rutas_vehiculo ON rutas(vehiculoId,inicio,fin)`,
  `CREATE INDEX IF NOT EXISTS idx_registros_ruta ON registros(rutaId)`,
  `CREATE INDEX IF NOT EXISTS idx_entregas_ruta ON entregas(rutaId)`,
];
let initPromise;
export function initialize() {
  return (initPromise ??= (async () => {
    for (const sql of schema) await query(sql);
    const cols = await all("PRAGMA table_info(vehiculos)");
    if (!cols.some((c) => c.name === "disponible"))
      await query(
        "ALTER TABLE vehiculos ADD COLUMN disponible INTEGER NOT NULL DEFAULT 1",
      );
  })());
}
export async function seed() {
  await initialize();
  const exists = await one("SELECT COUNT(*) AS n FROM usuarios");
  if (Number(exists.n) > 0)
    return {
      skipped: true,
      reason:
        "La base ya contiene usuarios; no se modificaron los datos existentes.",
    };
  const statements = [];
  const fake = {
    prepare(sql) {
      return {
        run(...args) {
          statements.push({ sql, args });
        },
      };
    },
    transaction(fn) {
      return fn;
    },
  };
  for (const c of [
    ["c1", "Ana Rodríguez"],
    ["c2", "Carlos Pérez"],
  ])
    statements.push({
      sql: "INSERT OR IGNORE INTO conductores VALUES (?,?)",
      args: c,
    });
  for (const v of [
    ["v1", "ABC123"],
    ["v2", "XYZ456"],
  ])
    statements.push({
      sql: "INSERT OR IGNORE INTO vehiculos(id,placa) VALUES (?,?)",
      args: v,
    });
  seedDemo(fake);
  for (const [nombre, usuario, rol, conductor] of [
    ["Administrador", "admin", "administrador", null],
    ["Coordinador logístico", "coordinador", "coordinador", null],
    ["Ana Rodríguez", "conductora", "conductor", "c1"],
  ])
    statements.push({
      sql: "INSERT INTO usuarios(id,nombre,usuario,clave,rol,conductorId) VALUES (?,?,?,?,?,?)",
      args: [
        randomUUID(),
        nombre,
        usuario,
        hashPassword("RutaSegura2026!"),
        rol,
        conductor,
      ],
    });
  await db.batch(statements, "write");
  return { routes: 24, users: 3 };
}
