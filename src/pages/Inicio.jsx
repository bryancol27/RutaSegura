import { Link } from "react-router-dom";
import { useData } from "../context/AppContext.jsx";
import { manager } from "../utils/format.js";
import { Lista } from "../components/Lista.jsx";
export function Inicio() {
  const { rutas, usuario } = useData();
  const critical = rutas.flatMap((r) =>
    r.registros.filter((x) => x.critica).map((x) => ({ r, x })),
  );
  return (
    <>
      <div className="hero">
        <div>
          <p className="eyebrow">CENTRO DE OPERACIONES</p>
          <h1>
            {usuario.rol === "conductor"
              ? "Mis rutas asignadas"
              : "Una mirada clara a tus rutas"}
          </h1>
          <p>
            Organiza las entregas y consulta las novedades de cada recorrido
            desde un solo lugar.
          </p>
          <Link className="button" to={manager(usuario) ? "/nueva" : "/rutas"}>
            {manager(usuario) ? "+ Crear ruta" : "Ver mis rutas"}
          </Link>
        </div>
        <div className="hero-icon">↗</div>
      </div>
      <div className="stats">
        {[
          ["Total de rutas", rutas.length],
          [
            "Programadas",
            rutas.filter((r) => r.estado === "Programada").length,
          ],
          ["En curso", rutas.filter((r) => r.estado === "En curso").length],
          [
            "Finalizadas",
            rutas.filter((r) => r.estado === "Finalizada").length,
          ],
        ].map(([t, n]) => (
          <article className="card" key={t}>
            <span>{t}</span>
            <strong>{n}</strong>
          </article>
        ))}
      </div>
      {manager(usuario) && critical.length > 0 && (
        <div className="error">
          <b>Inspecciones críticas: {critical.length}.</b> Consulta el historial
          de las rutas para evaluar la salida.
        </div>
      )}
      <div className="section-title">
        <h2>Actividad reciente</h2>
        <Link to="/rutas">Ver todas →</Link>
      </div>
      {rutas.length ? (
        <Lista rutas={rutas.slice(-3).reverse()} />
      ) : (
        <div className="empty">Aún no hay rutas registradas.</div>
      )}
    </>
  );
}
