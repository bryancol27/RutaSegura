import { useState } from "react";

import { useData } from "../context/AppContext.jsx";
import { fmt } from "../utils/format.js";

export function Usuarios() {
  const { usuarios, conductores, auditoria, action, usuario } = useData();
  const [f, setF] = useState({
      nombre: "",
      usuario: "",
      clave: "",
      rol: "conductor",
      conductorId: "",
    }),
    [editUser, setEditUser] = useState(null);
  const change = (e) => setF({ ...f, [e.target.name]: e.target.value });
  return (
    <>
      <div className="top">
        <p className="eyebrow">ADMINISTRACIÓN</p>
        <h1>Usuarios y permisos</h1>
        <p>Los permisos dependen del rol asignado.</p>
      </div>
      <form
        className="card form"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await action("post", "/usuarios", f))
            setF({
              nombre: "",
              usuario: "",
              clave: "",
              rol: "conductor",
              conductorId: "",
            });
        }}
      >
        <h2>Crear usuario</h2>
        <div className="grid">
          <label>
            Nombre
            <input name="nombre" required value={f.nombre} onChange={change} />
          </label>
          <label>
            Usuario
            <input
              name="usuario"
              required
              minLength="3"
              value={f.usuario}
              onChange={change}
            />
          </label>
          <label>
            Contraseña
            <input
              name="clave"
              required
              minLength="10"
              type="password"
              value={f.clave}
              onChange={change}
            />
          </label>
          <label>
            Rol
            <select name="rol" value={f.rol} onChange={change}>
              <option value="conductor">Conductor</option>
              <option value="coordinador">Coordinador</option>
              <option value="administrador">Administrador</option>
            </select>
          </label>
          {f.rol === "conductor" && (
            <label>
              Conductor asociado
              <select
                required
                name="conductorId"
                value={f.conductorId}
                onChange={change}
              >
                <option value="">Selecciona un conductor</option>
                {conductores.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <button className="button">Crear usuario</button>
      </form>
      <section className="card gap">
        <h2>Cuentas</h2>
        {usuarios.map((u) => (
          <div className="resource" key={u.id}>
            {editUser?.id === u.id ? (
              <form
                className="edituser"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (await action("patch", `/usuarios/${u.id}`, editUser))
                    setEditUser(null);
                }}
              >
                <div className="grid">
                  <label>
                    Nombre
                    <input
                      required
                      value={editUser.nombre}
                      onChange={(e) =>
                        setEditUser({ ...editUser, nombre: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Rol
                    <select
                      value={editUser.rol}
                      onChange={(e) =>
                        setEditUser({ ...editUser, rol: e.target.value })
                      }
                    >
                      <option value="conductor">Conductor</option>
                      <option value="coordinador">Coordinador</option>
                      <option value="administrador">Administrador</option>
                    </select>
                  </label>
                  {editUser.rol === "conductor" && (
                    <label>
                      Conductor asociado
                      <select
                        required
                        value={editUser.conductorId || ""}
                        onChange={(e) =>
                          setEditUser({
                            ...editUser,
                            conductorId: e.target.value,
                          })
                        }
                      >
                        <option value="">Selecciona un conductor</option>
                        {conductores.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nombre}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label>
                    Nueva contraseña opcional
                    <input
                      type="password"
                      minLength="10"
                      value={editUser.clave || ""}
                      onChange={(e) =>
                        setEditUser({ ...editUser, clave: e.target.value })
                      }
                    />
                  </label>
                </div>
                <button className="button">Guardar</button>
                <button
                  type="button"
                  className="textbtn"
                  onClick={() => setEditUser(null)}
                >
                  Cancelar
                </button>
              </form>
            ) : (
              <>
                <span>
                  {u.nombre} · @{u.usuario} · {u.rol} ·{" "}
                  {u.activo ? "Activa" : "Inactiva"}
                </span>
                <div>
                  <button
                    className="textbtn"
                    onClick={() => setEditUser({ ...u, clave: "" })}
                  >
                    Editar permisos
                  </button>
                  {u.id !== usuario.id && (
                    <button
                      className="textbtn"
                      onClick={() =>
                        action("patch", `/usuarios/${u.id}`, {
                          activo: !u.activo,
                        })
                      }
                    >
                      {u.activo ? "Desactivar" : "Activar"}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        ))}
      </section>
      <section className="card gap">
        <h2>Actividad reciente</h2>
        {auditoria.map((a, i) => (
          <p key={i}>
            {fmt(a.fecha)} · {a.usuario}: {a.accion}
          </p>
        ))}
      </section>
    </>
  );
}
