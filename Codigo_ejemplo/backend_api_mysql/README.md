# API REST de inventario — Node.js, Express y MySQL

## 1. Instala MySQL y crea la base
Descarga MySQL Community Server desde https://dev.mysql.com/downloads/mysql/
Si deseas una interfaz gráfica, instala MySQL Workbench desde https://dev.mysql.com/downloads/workbench/.

1. Inicia el servicio MySQL. Guarda la contraseña administrativa local.
2. Entra a MySQL Workbench o abre `mysql -u root -p`.
3. Ejecuta `schema.sql` con una cuenta con permisos de administración.
4. **Antes de ejecutar el script**, sustituye `CAMBIA_ESTA_CLAVE_SEGURA` por una contraseña nueva, exclusiva para este ejercicio.
5. Confirma que la base `inventario_curso` contiene la tabla `productos`.
6. Si el usuario `inventario_app` ya existía, `CREATE USER IF NOT EXISTS` no cambia su contraseña; actualízala mediante un administrador o usa las credenciales existentes.

## 2. Prepara la API Node

1. Entra en `proyectos/backend-api`.
2. Ejecuta `npm install express cors mysql2 dotenv`.
3. Copia `.env.example` a `.env` y escribe **la misma contraseña** que asignaste en `schema.sql`.
4. Ejecuta `npm run dev`.
5. Abre http://localhost:3000/api/salud y luego http://localhost:3000/api/productos.
6. Prueba GET, POST, PUT y DELETE mediante `ejemplos_api.http` (extensión REST Client).

## 3. Comprueba persistencia
Registra un producto desde POST; detén Node con Ctrl+C, vuelve a ejecutarlo y consulta GET.
También puedes consultar desde MySQL Workbench:

```sql
USE inventario_curso;
SELECT * FROM productos;
```

## Errores frecuentes
- `ECONNREFUSED`: MySQL apagado o puerto incorrecto.
- `ER_ACCESS_DENIED_ERROR`: usuario, host o contraseña diferentes.
- `ER_BAD_DB_ERROR`: falta ejecutar `schema.sql`.
- `ER_NO_SUCH_TABLE`: falta tabla `productos`.
- `Cannot find package 'mysql2'`: faltó `npm install`.
- `API ... 503`: MySQL no respondió a la comprobación de salud.

**Seguridad:** `.env` NO debe subirse a Git; se usa una cuenta específica con permisos mínimos de SELECT/INSERT/UPDATE/DELETE sobre una sola base. No expongas el servidor sin HTTPS, autenticación y controles adicionales. Para un dispositivo físico en la misma red local y de confianza, configura `API_HOST=0.0.0.0` temporalmente y limita el firewall al entorno de prácticas.
