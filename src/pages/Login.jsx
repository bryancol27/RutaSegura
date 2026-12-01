import { useState } from "react";

import { useData } from "../context/AppContext.jsx";

export function Login({ error }) {
  const { login } = useData();
  const [u, setU] = useState(""),
    [p, setP] = useState("");
  return (
    <main className="login">
      <div className="card">
        <p className="eyebrow">DISTRIBUCIONES RUTA SEGURA</p>
        <h1>Iniciar sesión</h1>
        <p>Ingresa para consultar y gestionar las rutas.</p>
        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            login(u, p);
          }}
        >
          <label>
            Usuario
            <input
              value={u}
              onChange={(e) => setU(e.target.value)}
              autoComplete="username"
              required
            />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              value={p}
              onChange={(e) => setP(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          <button className="button">Ingresar</button>
        </form>
        <p className="hint">
          Demostración: usuario <b>admin</b> · contraseña <b>RutaSegura2026!</b>
        </p>
      </div>
    </main>
  );
}
