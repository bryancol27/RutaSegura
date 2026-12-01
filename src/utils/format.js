export const fmt = (x) =>
  new Date(x).toLocaleString("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  });
export const manager = (u) =>
  u?.rol === "coordinador" || u?.rol === "administrador";
