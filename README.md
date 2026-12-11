# CREADO POR VALENTIN GUERRA 7MºA AVIONICA 2026
# Atlas de países

Aplicación web CRUD en tres capas para administrar la tabla `paises` de MySQL:

- **Presentación:** interfaz web en `public/`.
- **Negocio:** validaciones y reglas en `src/services/`.
- **Datos:** consultas parametrizadas en `src/repositories/`.

Express conecta la interfaz con la API REST y el repositorio MySQL.

## Requisitos

- Node.js 18 o posterior
- MySQL 8

## Puesta en marcha

1. Crea la base de datos y la tabla. En Ubuntu, si MySQL administra `root` mediante autenticación local, ejecuta:

   ```sh
   sudo mysql < sql/schema.sql
   ```

2. Crea un usuario exclusivo para la aplicación desde una sesión administrativa de MySQL. Cambia el texto de la contraseña antes de ejecutar:

   ```sql
   CREATE USER IF NOT EXISTS 'paises_app'@'localhost' IDENTIFIED BY 'CAMBIA_ESTA_CLAVE';
   GRANT SELECT, INSERT, UPDATE, DELETE ON Paises_7A.paises TO 'paises_app'@'localhost';
   FLUSH PRIVILEGES;
   ```

3. Configura `.env` con `DB_USER=paises_app` y `DB_PASSWORD` con la misma contraseña que asignaste.
4. Instala dependencias e inicia la aplicación:

   ```sh
   npm install
   npm start
   ```

5. Abre <http://localhost:3000>.

La tabla usa `id`, `pais_descripcion`, `capital`, `continente` y `poblacion`. La API expone `pais_descripcion` como `nombre` para el formulario. Si tu tabla existente tiene otras columnas, ajusta `sql/schema.sql` y `src/repositories/paisRepository.js` para que coincidan. No uses la cuenta administrativa `root` como usuario de la aplicación.

## API

| Método | Ruta | Acción |
| --- | --- | --- |
| GET | `/api/paises?q=texto` | Listar y buscar países |
| GET | `/api/paises/:id` | Consultar un país |
| POST | `/api/paises` | Crear un país |
| PUT | `/api/paises/:id` | Actualizar un país |
| DELETE | `/api/paises/:id` | Eliminar un país |

Ejecuta `npm test` para verificar las reglas de validación.
