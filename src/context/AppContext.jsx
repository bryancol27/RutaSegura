import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
} from "react";
import { api } from "../services/api.js";
const Context = createContext();
const initial = {
  rutas: [],
  conductores: [],
  vehiculos: [],
  usuarios: [],
  auditoria: [],
  usuario: null,
  error: "",
  loading: true,
};
function reducer(s, a) {
  if (a.type === "datos") return { ...s, ...a.data, error: "", loading: false };
  if (a.type === "error") return { ...s, error: a.error, loading: false };
  if (a.type === "salir") return { ...initial, loading: false };
  return s;
}
function Provider({ children }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const [token, setToken] = useState(sessionStorage.getItem("token") || "");
  async function refresh(t = token) {
    if (!t) {
      dispatch({ type: "salir" });
      return;
    }
    try {
      const { data } = await api.get("/datos", {
        headers: { Authorization: `Bearer ${t}` },
      });
      dispatch({ type: "datos", data });
    } catch (e) {
      if (e.response?.status === 401) {
        sessionStorage.removeItem("token");
        setToken("");
        dispatch({ type: "salir" });
      } else
        dispatch({
          type: "error",
          error: "No se pudo conectar con el servidor.",
        });
    }
  }
  useEffect(() => {
    refresh();
  }, [token]);
  async function login(usuario, clave) {
    try {
      const { data } = await api.post("/login", { usuario, clave });
      sessionStorage.setItem("token", data.token);
      setToken(data.token);
      return true;
    } catch (e) {
      dispatch({
        type: "error",
        error: e.response?.data?.error || "No se pudo iniciar sesión.",
      });
      return false;
    }
  }
  async function action(method, url, data) {
    try {
      await api({
        method,
        url,
        data,
        headers: { Authorization: `Bearer ${token}` },
      });
      await refresh();
      return true;
    } catch (e) {
      dispatch({
        type: "error",
        error: e.response?.data?.error || "No se pudo completar la operación.",
      });
      return false;
    }
  }
  async function logout() {
    await action("post", "/logout");
    sessionStorage.removeItem("token");
    setToken("");
    dispatch({ type: "salir" });
  }
  return (
    <Context.Provider value={{ ...state, action, login, logout }}>
      {children}
    </Context.Provider>
  );
}
export const useData = () => useContext(Context);
export { Provider };
