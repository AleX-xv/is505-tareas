import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

const DATA = [
  { id: "todo-0", name: "Ejecutar el proyecto en local", completed: true },
  { id: "todo-1", name: "Probar el contenedor", completed: false },
  { id: "todo-2", name: "Verificar la versión en producción", completed: false },
];

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App tasks={DATA} />
  </StrictMode>,
);
