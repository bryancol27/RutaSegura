import { useState } from "react";

import { useData } from "../context/AppContext.jsx";

export function Recursos() {
  const { conductores, vehiculos, rutas, action } = useData();
  const [nombre, setNombre] = useState(""),
    [placa, setPlaca] = useState(""),
    [inicio, setInicio] = useState(""),
    [fin, setFin] = useState(""),
    [edit, setEdit] = useState(null),
    [value, setValue] = useState("");
  const busy = (field, id) =>
    inicio &&
    fin &&
    Date.parse(fin) > Date.parse(inicio) &&
    rutas.some(
      (r) =>
        r.estado !== "Cancelada" &&
        r[field] === id &&
        Date.parse(inicio) < Date.parse(r.fin) &&
        Date.parse(fin) > Date.parse(r.inicio),
    );
  return (
    <>
      <div className="top">
        <p className="eyebrow">RECURSOS</p>
        <h1>Conductores y vehículos</h1>
        <p>Registra y administra los recursos para asignar las rutas.</p>
      </div>
      <div className="card">
        <h2>Consultar disponibilidad por horario</h2>
        <div className="grid">
          <label>
            Desde
            <input
              type="datetime-local"
              value={inicio}
              onChange={(e) => setInicio(e.target.value)}
            />
          </label>
          <label>
            Hasta
            <input
              type="datetime-local"
              value={fin}
              onChange={(e) => setFin(e.target.value)}
            />
          </label>
        </div>
        {inicio && fin && Date.parse(fin) <= Date.parse(inicio) && (
          <p className="error">
            La hora final debe ser posterior a la inicial.
          </p>
        )}
      </div>
      <div className="resource-grid">
        <section className="card">
          <h2>Conductores</h2>
          <form
            className="inline"
            onSubmit={async (e) => {
              e.preventDefault();
              if (await action("post", "/conductores", { nombre }))
                setNombre("");
            }}
          >
            <label>
              Nombre completo
              <input
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Nombre del conductor"
              />
            </label>
            <button className="button">Agregar</button>
          </form>
          {conductores.map((c) => (
            <div className="resource" key={c.id}>
              {edit === c.id ? (
                <form
                  className="inline"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (
                      await action("patch", `/conductores/${c.id}`, {
                        nombre: value,
                      })
                    )
                      setEdit(null);
                  }}
                >
                  <input
                    required
                    aria-label="Nombre del conductor"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                  />
                  <button className="button">Guardar</button>
                  <button
                    type="button"
                    className="textbtn"
                    onClick={() => setEdit(null)}
                  >
                    Cancelar
                  </button>
                </form>
              ) : (
                <>
                  <span>
                    {c.nombre}{" "}
                    {busy("conductorId", c.id) && (
                      <small className="unavailable">Ocupado</small>
                    )}
                  </span>
                  <button
                    className="textbtn"
                    onClick={() => {
                      setEdit(c.id);
                      setValue(c.nombre);
                    }}
                  >
                    Editar
                  </button>
                </>
              )}
            </div>
          ))}
        </section>
        <section className="card">
          <h2>Vehículos</h2>
          <form
            className="inline"
            onSubmit={async (e) => {
              e.preventDefault();
              if (await action("post", "/vehiculos", { placa })) setPlaca("");
            }}
          >
            <label>
              Placa
              <input
                required
                value={placa}
                onChange={(e) => setPlaca(e.target.value)}
                placeholder="ABC123"
              />
            </label>
            <button className="button">Agregar</button>
          </form>
          {vehiculos.map((v) => (
            <div className="resource" key={v.id}>
              {edit === v.id ? (
                <form
                  className="inline"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (
                      await action("patch", `/vehiculos/${v.id}`, {
                        placa: value,
                      })
                    )
                      setEdit(null);
                  }}
                >
                  <input
                    required
                    aria-label="Placa del vehículo"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                  />
                  <button className="button">Guardar</button>
                  <button
                    type="button"
                    className="textbtn"
                    onClick={() => setEdit(null)}
                  >
                    Cancelar
                  </button>
                </form>
              ) : (
                <>
                  <span>
                    {v.placa}{" "}
                    <small
                      className={v.disponible ? "available" : "unavailable"}
                    >
                      {!v.disponible
                        ? "No disponible"
                        : busy("vehiculoId", v.id)
                          ? "Ocupado"
                          : "Disponible"}
                    </small>
                  </span>
                  <div>
                    <button
                      className="textbtn"
                      onClick={() => {
                        setEdit(v.id);
                        setValue(v.placa);
                      }}
                    >
                      Editar
                    </button>
                    <button
                      className="textbtn"
                      onClick={() =>
                        action("patch", `/vehiculos/${v.id}`, {
                          disponible: !v.disponible,
                        })
                      }
                    >
                      {v.disponible ? "Deshabilitar" : "Habilitar"}
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
