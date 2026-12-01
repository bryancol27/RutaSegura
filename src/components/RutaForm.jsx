import { useState } from "react";
import { Link } from "react-router-dom";
import { useData } from "../context/AppContext.jsx";

export function RutaForm({ ruta, onDone }) {
  const { conductores, vehiculos, action } = useData();
  const blank = {
    origen: "",
    destino: "",
    inicio: "",
    fin: "",
    conductorId: "",
    vehiculoId: "",
  };
  const [form, setForm] = useState(
      ruta
        ? Object.fromEntries(Object.keys(blank).map((k) => [k, ruta[k]]))
        : blank,
    ),
    [ok, setOk] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setOk(false);
    if (
      await action(
        ruta ? "patch" : "post",
        ruta ? `/rutas/${ruta.id}` : "/rutas",
        form,
      )
    ) {
      setOk(true);
      if (ruta) onDone();
      else setForm(blank);
    }
  }
  return (
    <form className={ruta ? "editform" : "card form"} onSubmit={submit}>
      {ok && (
        <div className="success">
          Ruta creada correctamente. <Link to="/rutas">Ver rutas</Link>
        </div>
      )}
      <h2>{ruta ? "Editar recorrido" : "Datos del recorrido"}</h2>
      <div className="grid">
        {[
          ["origen", "Origen", "text"],
          ["destino", "Destino", "text"],
          ["inicio", "Fecha y hora de inicio", "datetime-local"],
          ["fin", "Fecha y hora de finalización", "datetime-local"],
        ].map(([name, label, type]) => (
          <label key={name}>
            {label}
            <input
              name={name}
              type={type}
              value={form[name]}
              onChange={change}
              required
            />
          </label>
        ))}
        <label>
          Conductor
          <select
            name="conductorId"
            value={form.conductorId}
            onChange={change}
            required
          >
            <option value="">Selecciona un conductor</option>
            {conductores.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </label>
        <label>
          Vehículo
          <select
            name="vehiculoId"
            value={form.vehiculoId}
            onChange={change}
            required
          >
            <option value="">Selecciona un vehículo</option>
            {vehiculos
              .filter((v) => v.disponible || v.id === ruta?.vehiculoId)
              .map((v) => (
                <option key={v.id} value={v.id}>
                  {v.placa}
                  {!v.disponible ? " (no disponible)" : ""}
                </option>
              ))}
          </select>
        </label>
      </div>
      <button className="button">
        {ruta ? "Guardar cambios" : "Guardar ruta"}
      </button>
    </form>
  );
}
