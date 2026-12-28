# Angular: crear la aplicación web

1. Instalar Node.js LTS y Angular CLI: `npm install -g @angular/cli`.
2. Desde otra carpeta ejecutar `ng new inventario-web --standalone --routing=false --style=css --skip-tests`.
3. Entrar: `cd inventario-web`.
4. Copiar los tres archivos de `src/app/` de esta carpeta a `inventario-web/src/app/`, sobrescribiendo los generados.
5. Abrir `src/app/app.config.ts` y agregar:
   `import { provideHttpClient } from '@angular/common/http';`
   Después agregar `provideHttpClient()` en el arreglo `providers` existente, sin borrar los demás proveedores.
6. En otra terminal, iniciar la API en http://localhost:3000.
7. Ejecutar `ng serve --open`. El sitio debe mostrarse en http://localhost:4200.

IMPORTANTE: Los nombres `app.ts`, `app.html` y `app.css` corresponden al estilo de nombres de los proyectos Angular recientes. Si tu proyecto usa `app.component.ts`, adapta los nombres y rutas.

Se requiere Node.js y acceso a internet en el momento de instalar paquetes. La web obtiene los datos por HTTP; no accede a MySQL directamente.

MySQL se instala en el servidor Node y NO en Angular; revisa proyectos/backend-api/README.md.
