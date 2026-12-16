# TodoMatic

Lista de tareas en React con filtros. La compilación de Vite genera la versión estática de producción.

Demostración educativa de integración continua y despliegue continuo. Se conserva la licencia [MPL-2.0](LICENSE) del [proyecto original mdn/todo-react](https://github.com/mdn/todo-react/tree/5318efde9e7c33403f067dac9c98f05d1123d7ee). 

## Verificación

Node.js 24 y npm. Las pruebas se ejecutan con `npm test` después de `npm ci --ignore-scripts`. La compilación con `npm run build` genera la carpeta `dist`. El contenedor de varias etapas sirve únicamente la salida estática.

GitHub Actions valida cada cambio de la rama `main` y las solicitudes de incorporación. La configuración de Vercel vuelve a ejecutar las pruebas en la compilación de producción. Si falla una prueba, no se publica esa versión.
