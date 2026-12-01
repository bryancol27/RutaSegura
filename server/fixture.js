/** Datos ficticios para una instalación nueva. No utiliza información local del usuario. */
export function seedDemo(db) {
  const conductores = [
    ["c3", "María Fernanda Torres"],
    ["c4", "Andrés Moreno"],
    ["c5", "Laura Martínez"],
    ["c6", "Jorge Ramírez"],
    ["c7", "Sandra Gómez"],
    ["c8", "Felipe Castro"],
  ];
  const vehiculos = [
    ["v3", "DEF234"],
    ["v4", "GHI567"],
    ["v5", "JKL890"],
    ["v6", "MNO321"],
    ["v7", "PQR654"],
    ["v8", "STU987"],
  ];
  const destinos = [
    ["Bogotá", "Medellín"],
    ["Bogotá", "Tunja"],
    ["Cali", "Palmira"],
    ["Medellín", "Rionegro"],
    ["Barranquilla", "Cartagena"],
    ["Bucaramanga", "Cúcuta"],
    ["Pereira", "Manizales"],
    ["Bogotá", "Villavicencio"],
    ["Cali", "Buga"],
    ["Cartagena", "Santa Marta"],
    ["Ibagué", "Armenia"],
    ["Neiva", "Girardot"],
    ["Tunja", "Duitama"],
    ["Medellín", "Apartadó"],
    ["Bogotá", "Fusagasugá"],
    ["Manizales", "Pereira"],
    ["Cúcuta", "Pamplona"],
    ["Santa Marta", "Valledupar"],
    ["Pasto", "Ipiales"],
    ["Cali", "Popayán"],
    ["Bogotá", "Zipaquirá"],
    ["Cartagena", "Sincelejo"],
    ["Armenia", "Ibagué"],
    ["Villavicencio", "Granada"],
  ];
  const estados = [
    "Finalizada",
    "Finalizada",
    "Finalizada",
    "En curso",
    "En curso",
    "Programada",
    "Programada",
    "Cancelada",
  ];
  const notas = [
    [
      "Inspección",
      "Inspección preoperacional completada: luces, frenos y neumáticos en buen estado.",
      null,
      0,
    ],
    [
      "Incidencia",
      "Tráfico lento; se ajustó el tiempo estimado de llegada.",
      null,
      0,
    ],
    ["Gasto", "Combustible del recorrido", 185000, 0],
    ["Gasto", "Peajes del trayecto", 52000, 0],
    [
      "Inspección",
      "Luz trasera defectuosa. Informar al coordinador antes de la salida.",
      null,
      1,
    ],
    ["Incidencia", "Entrega reprogramada por solicitud del cliente.", null, 0],
  ];
  const insert = db.transaction(() => {
    const conductor = db.prepare(
      "INSERT OR IGNORE INTO conductores(id,nombre) VALUES (?,?)",
    );
    conductores.forEach((x) => conductor.run(...x));
    const vehiculo = db.prepare(
      "INSERT OR IGNORE INTO vehiculos(id,placa) VALUES (?,?)",
    );
    vehiculos.forEach((x) => vehiculo.run(...x));
    const ruta = db.prepare(
      "INSERT INTO rutas(id,origen,destino,inicio,fin,conductorId,vehiculoId,estado) VALUES (?,?,?,?,?,?,?,?)",
    );
    const registro = db.prepare(
      "INSERT INTO registros(id,rutaId,tipo,descripcion,valor,critica,fecha) VALUES (?,?,?,?,?,?,?)",
    );
    const entrega = db.prepare(
      "INSERT INTO entregas(id,rutaId,cliente,direccion,orden,estado) VALUES (?,?,?,?,?,?)",
    );
    destinos.forEach(([origen, destino], i) => {
      const rutaId = `demo-ruta-${i + 1}`,
        dia = String(1 + Math.floor(i / 4)).padStart(2, "0"),
        hora = String(6 + (i % 4) * 3).padStart(2, "0"),
        fin = String(8 + (i % 4) * 3).padStart(2, "0");
      ruta.run(
        rutaId,
        origen,
        destino,
        `2026-12-${dia}T${hora}:00`,
        `2026-12-${dia}T${fin}:00`,
        `c${1 + (i % 8)}`,
        `v${1 + (i % 8)}`,
        estados[i % estados.length],
      );
      for (let j = 0; j < 2 + (i % 3); j++) {
        const n = notas[(i + j) % notas.length];
        registro.run(
          `demo-registro-${i + 1}-${j + 1}`,
          rutaId,
          ...n,
          `2026-12-${dia}T${hora}:20:00.000Z`,
        );
      }
      for (let j = 0; j < 2; j++)
        entrega.run(
          `demo-entrega-${i + 1}-${j + 1}`,
          rutaId,
          `Cliente de ejemplo ${i * 2 + j + 1}`,
          `Dirección de ejemplo ${j + 1}, ${destino}`,
          j + 1,
          estados[i % estados.length] === "Finalizada"
            ? "Entregada"
            : "Pendiente",
        );
    });
  });
  insert();
}
