import { Link, NavLink, Route, Routes, Navigate } from "react-router-dom";
import { useData } from "./context/AppContext.jsx";
import { manager } from "./utils/format.js";
import { Login } from "./pages/Login.jsx";
import { Inicio } from "./pages/Inicio.jsx";
import { Rutas } from "./pages/Rutas.jsx";
import { Nueva } from "./pages/Nueva.jsx";
import { Recursos } from "./pages/Recursos.jsx";
import { Usuarios } from "./pages/Usuarios.jsx";
export function App() {
  const { error, loading, usuario, logout } = useData();
  if (loading)
    return (
      <main className="wrap">
        <p>Cargando…</p>
      </main>
    );
  if (!usuario) return <Login error={error} />;
  return (
    <>
      <header>
        <div className="wrap head">
          <Link className="brand" to="/">
            ◈{" "}
            <span>
              Ruta Segura<small>GESTIÓN LOGÍSTICA</small>
            </span>
          </Link>
          <nav>
            <NavLink to="/" end>
              Resumen
            </NavLink>
            <NavLink to="/rutas">Rutas</NavLink>
            {manager(usuario) && (
              <>
                <NavLink to="/nueva">Nueva ruta</NavLink>
                <NavLink to="/recursos">Conductores y vehículos</NavLink>
              </>
            )}
            {usuario.rol === "administrador" && (
              <NavLink to="/usuarios">Usuarios</NavLink>
            )}
          </nav>
          <div className="session">
            {usuario.nombre} · {usuario.rol}
            <button className="textbtn" onClick={logout}>
              Salir
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/rutas" element={<Rutas />} />
          <Route
            path="/nueva"
            element={manager(usuario) ? <Nueva /> : <Navigate to="/rutas" />}
          />
          <Route
            path="/recursos"
            element={manager(usuario) ? <Recursos /> : <Navigate to="/" />}
          />
          <Route
            path="/usuarios"
            element={
              usuario.rol === "administrador" ? (
                <Usuarios />
              ) : (
                <Navigate to="/" />
              )
            }
          />
        </Routes>
      </main>
      <footer>Ruta Segura · Prototipo académico</footer>
    </>
  );
}
