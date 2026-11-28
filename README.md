# Dragon Ball: personajes

Aplicación web progresiva hecha con Angular para consultar y explorar personajes de Dragon Ball mediante la API REST pública.

## Funciones

- Consulta el catálogo de personajes de Dragon Ball API.
- Busca por nombre y filtra por raza en el navegador.
- Muestra imagen, nombre, raza, género, nivel de poder y descripción.
- Incluye paginación, estados de carga, error y resultados vacíos.
- Se puede instalar como PWA y conserva en caché el shell de la app, las respuestas de la API y las imágenes para uso sin conexión después de una visita en línea.

## Requisitos

- Node.js y npm.
- Navegador moderno.

## Ejecutar en desarrollo

```bash
npm install
npm start
```

Abre `http://localhost:4200/`. El servidor de desarrollo no registra el service worker; usa la compilación de producción para revisar la PWA y el modo sin conexión.

## Ejecutar la PWA instalable

```bash
npm install
npm run serve:pwa
```

El comando compila la aplicación para producción y sirve el resultado con caché desactivada mientras se prueba. Abre `http://localhost:8080/`. En Edge o Chrome, usa el menú del navegador para instalar la aplicación. Para usar el comando en Windows, también puedes ejecutar `npm run build:pwa` y luego `npx http-server dist/DragonBall/browser -p 8080 -c-1`.

Para publicarla, sube `dist/DragonBall/browser` a un hosting con HTTPS. El Service Worker se activa en la compilación de producción y puede tardar unos segundos tras la primera carga en tomar control de la página.

### Instalar en un teléfono

- **Android:** abre el sitio publicado en HTTPS con Chrome o Edge. Cuando el navegador ofrezca la instalación, toca **Instalar app** dentro de la página o selecciona **Instalar aplicación** en el menú.
- **iPhone o iPad:** abre el sitio publicado en HTTPS con Safari, toca **Compartir** y selecciona **Agregar a pantalla de inicio**. La página muestra esta indicación al tocar **Cómo instalar**.
- **Sin conexión:** primero abre la aplicación con Internet y espera a que se cargue el catálogo. Después, la aplicación puede mostrar el catálogo e imágenes consultados desde la caché.

### Publicar para instalar desde cualquier teléfono

El workflow `.github/workflows/deploy.yml` compila y publica el proyecto al hacer push a `main`. Para habilitar la primera publicación, en GitHub abre **Settings → Pages** del repositorio y elige **GitHub Actions** como fuente de publicación. Cuando termine el workflow, la dirección HTTPS del proyecto será `https://ievn1002-23002619.github.io/DragonBall/`. Esa dirección es la que debes abrir en el móvil para instalar la app. Cada push posterior actualizará el sitio.

Para revisar el uso sin conexión, carga la app y el catálogo mientras hay Internet. Espera a que carguen las tarjetas e imágenes; después desconecta Internet y recarga. Se muestran los datos e imágenes que quedaron guardados. La primera visita necesita conexión.

## API y caché

La app consulta `https://dragonball-api.com/api/characters`. La API entrega un catálogo paginado y no aplica el filtro `name` utilizado por esta práctica; por eso el proyecto obtiene los registros disponibles y realiza la búsqueda por nombre, el filtro por raza y la paginación localmente.

Angular Service Worker precarga los archivos de la aplicación y usa una estrategia `freshness` para guardar respuestas de la API por un día e imágenes de personajes, transformaciones y planetas por siete días. Si no hay conexión, puede mostrar los datos previamente consultados que estén en caché. La primera visita sin conexión no puede descargar información nueva.

## Estructura principal

```text
src/app/app.ts                         Lógica de la interfaz
src/app/app.html                       Plantilla de la aplicación
src/app/app.css                        Estilos
src/app/personajes.ts                  Modelos de datos
src/app/services/dragon-ball.service.ts Servicio HTTP de Dragon Ball API
public/manifest.webmanifest             Nombre, colores e iconos de la PWA
ngsw-config.json                       Caché del service worker
documentacion/                          Informe técnico y evidencias
```

## Entregables

- Código fuente Angular: este repositorio.
- PWA: aplicación compilada en `dist/DragonBall/browser`.
- Informe técnico Word editable: `documentacion/Manual_Tecnico_DragonBall.docx`.
- Informe técnico PDF: `documentacion/Manual_Tecnico_DragonBall.pdf`.
- Evidencias: `documentacion/evidencias/`.
