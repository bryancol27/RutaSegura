import { RutaForm } from "../components/RutaForm.jsx";
export function Nueva() {
  return (
    <>
      <div className="top">
        <p className="eyebrow">PLANIFICACIÓN</p>
        <h1>Crear una ruta</h1>
        <p>Asigna un conductor y un vehículo para el recorrido.</p>
      </div>
      <RutaForm />
    </>
  );
}
