import { useState } from "react";

import { useData } from "../context/AppContext.jsx";
import { fmt, manager } from "../utils/format.js";
import { RutaForm } from "./RutaForm.jsx";
export function Lista({ rutas }) {
  const { conductores, vehiculos, usuario, action } = useData();
  const [selected, setSelected] = useState(""),
    [editing, setEditing] = useState(""),
    [tipo, setTipo] = useState("Incidencia"),
    [descripcion, setDescripcion] = useState(""),
    [valor, setValor] = useState(""),
    [critica, setCritica] = useState(false),
    [entrega, setEntrega] = useState({ cliente: "", direccion: "", orden: 1 });
  async function registro(e, r) {
    e.preventDefault();
    if (
      await action("post", `/rutas/${r.id}/registros`, {
        tipo,
        descripcion,
        valor,
        critica,
      })
    ) {
      setDescripcion("");
      setValor("");
      setCritica(false);
    }
  }
  async function addEntrega(e, r) {
    e.preventDefault();
    if (await action("post", `/rutas/${r.id}/entregas`, entrega))
      setEntrega({ cliente: "", direccion: "", orden: 1 });
  }
  return (
    <div className="list">
      {rutas.map((r) => (
        <article className="route card" key={r.id}>
          <div className="route-top">
            <div>
              <span className="eyebrow">RECORRIDO</span>
              <h3>
                {r.origen} <span className="arrow">→</span> {r.destino}
              </h3>
            </div>
            <span className="badge">{r.estado}</span>
          </div>
          <div className="details">
            <span>
              ◷ {fmt(r.inicio)} — {fmt(r.fin)}
            </span>
            <span>
              ♙ {conductores.find((c) => c.id === r.conductorId)?.nombre}
            </span>
            <span>▣ {vehiculos.find((v) => v.id === r.vehiculoId)?.placa}</span>
          </div>
          <div className="actions">
            {manager(usuario) && (
              <>
                <label>
                  Estado{" "}
                  <select
                    value={r.estado}
                    onChange={(e) =>
                      action("patch", `/rutas/${r.id}`, {
                        estado: e.target.value,
                      })
                    }
                  >
                    {["Programada", "En curso", "Finalizada", "Cancelada"].map(
                      (s) => (
                        <option key={s}>{s}</option>
                      ),
                    )}
                  </select>
                </label>
                <button
                  className="textbtn"
                  onClick={() => setEditing(editing === r.id ? "" : r.id)}
                >
                  Editar ruta
                </button>
              </>
            )}
            <button
              className="textbtn"
              onClick={() => setSelected(selected === r.id ? "" : r.id)}
            >
              {selected === r.id
                ? "Cerrar detalles"
                : "Ver entregas y registros +"}
            </button>
          </div>
          {editing === r.id && (
            <RutaForm ruta={r} onDone={() => setEditing("")} />
          )}
          {selected === r.id && (
            <div className="records">
              <h4>Entregas y paradas</h4>
              {r.entregas.length ? (
                r.entregas.map((x) => (
                  <div className="delivery" key={x.id}>
                    <span>
                      <b>
                        {x.orden}. {x.cliente}
                      </b>{" "}
                      · {x.direccion}
                    </span>
                    <label>
                      Estado{" "}
                      <select
                        value={x.estado}
                        onChange={(e) =>
                          action("patch", `/entregas/${x.id}`, {
                            estado: e.target.value,
                          })
                        }
                      >
                        {["Pendiente", "Entregada", "No entregada"].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                ))
              ) : (
                <p>Sin entregas registradas.</p>
              )}
              {manager(usuario) && (
                <form
                  onSubmit={(e) => addEntrega(e, r)}
                  className="record-form"
                >
                  <label>
                    Cliente
                    <input
                      required
                      value={entrega.cliente}
                      onChange={(e) =>
                        setEntrega({ ...entrega, cliente: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Dirección
                    <input
                      required
                      value={entrega.direccion}
                      onChange={(e) =>
                        setEntrega({ ...entrega, direccion: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Orden
                    <input
                      required
                      type="number"
                      min="1"
                      value={entrega.orden}
                      onChange={(e) =>
                        setEntrega({ ...entrega, orden: e.target.value })
                      }
                    />
                  </label>
                  <button className="button">Agregar entrega</button>
                </form>
              )}
              <h4>Historial de la ruta</h4>
              {r.registros.length ? (
                r.registros.map((x) => (
                  <p key={x.id}>
                    <b>
                      {x.tipo}
                      {x.critica ? " · ALERTA CRÍTICA" : ""}:
                    </b>{" "}
                    {x.descripcion}
                    {x.valor
                      ? " · $" + x.valor.toLocaleString("es-CO")
                      : ""}{" "}
                    <small>({fmt(x.fecha)})</small>
                  </p>
                ))
              ) : (
                <p>Sin registros todavía.</p>
              )}
              <form onSubmit={(e) => registro(e, r)} className="record-form">
                <label>
                  Tipo
                  <select
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value)}
                  >
                    <option>Incidencia</option>
                    <option>Inspección</option>
                    <option>Gasto</option>
                  </select>
                </label>
                <label>
                  Descripción
                  <input
                    required
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    placeholder="Describe el registro"
                  />
                </label>
                {tipo === "Gasto" && (
                  <label>
                    Valor en pesos
                    <input
                      required
                      type="number"
                      min="1"
                      value={valor}
                      onChange={(e) => setValor(e.target.value)}
                    />
                  </label>
                )}
                {tipo === "Inspección" && (
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={critica}
                      onChange={(e) => setCritica(e.target.checked)}
                    />{" "}
                    Novedad crítica
                  </label>
                )}
                <button className="button">Guardar registro</button>
              </form>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
