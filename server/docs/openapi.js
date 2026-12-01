const apiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Ruta Segura API",
    version: "3.0.0",
    description: "API REST. Los errores responden JSON con la propiedad error.",
  },
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer" } },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    "/api/login": {
      post: {
        security: [],
        summary: "Iniciar sesión",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["usuario", "clave"],
                properties: {
                  usuario: { type: "string" },
                  clave: { type: "string", format: "password" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Token de sesión" },
          401: { description: "Credenciales inválidas" },
        },
      },
    },
    ...Object.fromEntries(
      [
        ["/api/datos", "get", "Consultar datos autorizados"],
        ["/api/conductores", "post", "Crear conductor"],
        ["/api/vehiculos", "post", "Crear vehículo"],
        ["/api/rutas", "post", "Crear ruta"],
        ["/api/rutas/{id}", "patch", "Editar ruta"],
        ["/api/rutas/{id}/registros", "post", "Registrar novedad"],
        ["/api/rutas/{id}/entregas", "post", "Registrar entrega"],
        ["/api/usuarios", "post", "Crear usuario"],
      ].map(([path, method, summary]) => [
        path,
        {
          [method]: {
            summary,
            ...(path.includes("{id}")
              ? {
                  parameters: [
                    {
                      name: "id",
                      in: "path",
                      required: true,
                      schema: { type: "string" },
                    },
                  ],
                }
              : {}),
            responses: {
              200: { description: "Operación correcta" },
              400: { description: "Validación fallida" },
              401: { description: "Autenticación requerida" },
              403: { description: "Acceso denegado" },
            },
          },
        },
      ]),
    ),
  },
};
// Los cuerpos de ejemplo hacen que las operaciones puedan probarse desde Swagger.
const exampleBodies = {
  "/api/conductores": { nombre: "Conductor de ejemplo" },
  "/api/vehiculos": { placa: "ABC123" },
  "/api/rutas": {
    origen: "Bogotá",
    destino: "Tunja",
    inicio: "2027-12-20T08:00",
    fin: "2027-12-20T10:00",
    conductorId: "c1",
    vehiculoId: "v1",
  },
  "/api/rutas/{id}": { estado: "En curso" },
  "/api/rutas/{id}/registros": {
    tipo: "Inspección",
    descripcion: "Luces revisadas",
    critica: false,
  },
  "/api/rutas/{id}/entregas": {
    cliente: "Cliente ficticio",
    direccion: "Dirección ficticia",
    orden: 1,
  },
  "/api/usuarios": {
    nombre: "Usuario de ejemplo",
    usuario: "usuario-ejemplo",
    clave: "Ejemplo2026!",
    rol: "conductor",
    conductorId: "c1",
  },
};
for (const [path, example] of Object.entries(exampleBodies)) {
  const method = path === "/api/rutas/{id}" ? "patch" : "post";
  apiSpec.paths[path][method].requestBody = {
    required: true,
    content: { "application/json": { schema: { type: "object", example } } },
  };
}
export { apiSpec };
