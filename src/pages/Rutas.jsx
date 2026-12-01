import { useState } from "react";

import { useData } from "../context/AppContext.jsx";

import { Lista } from "../components/Lista.jsx";
export function Rutas() {
  const { rutas } = useData();
  const [filtro, setFiltro] = useState("Todas");
  const list = rutas.filter((r) => filtro === "Todas" || r.estado === filtro);
  return (
    <>
      <div className="section-title top">
        <div>
          <p className="eyebrow">OPERACIÓN</p>
          <h1>Rutas registradas</h1>
          <p>Consulta los recorridos, entregas e historial.</p>
        </div>
      </div>
      <label className="filter">
        Filtrar por estado{" "}
        <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          {["Todas", "Programada", "En curso", "Finalizada", "Cancelada"].map(
            (x) => (
              <option key={x}>{x}</option>
            ),
          )}
        </select>
      </label>
      {list.length ? (
        <Lista rutas={[...list].reverse()} />
      ) : (
        <div className="empty">No hay rutas para mostrar.</div>
      )}
    </>
  );
}
