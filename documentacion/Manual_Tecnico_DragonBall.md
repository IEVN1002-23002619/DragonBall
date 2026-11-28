# Dragon Ball: Personajes

## Informe técnico de la aplicación web progresiva

**Proyecto:** DragonBall  
**Tecnología:** Angular 22.3.0, TypeScript, HTML y CSS  
**Repositorio:** https://github.com/IEVN1002-23002619/DragonBall  
**API:** [Dragon Ball API - documentación](https://web.dragonball-api.com/documentation)

## 1. Descripción

La aplicación consulta el catálogo de personajes de Dragon Ball y presenta su imagen, nombre, raza, género, nivel de poder y descripción. La interfaz incluye búsqueda por nombre, filtro por raza y paginación. Se agregaron mensajes para carga, error y búsqueda sin coincidencias.

El servicio consulta `https://dragonball-api.com/api/characters`. Para la consulta documentada se solicitó `page=1&limit=100`; la respuesta de la API incluyó 58 personajes y metadatos de paginación. La API no devolvió coincidencias al recibir el parámetro `name`, por lo que la búsqueda por nombre y raza se aplica localmente sobre los registros recibidos. La aplicación muestra 12 tarjetas por página.

## 2. Creación del proyecto y consumo de la API

El proyecto se generó con Angular CLI como una aplicación basada en módulos, con rutas y estilos CSS. Se separó la lógica de la aplicación, el modelo de personaje y el servicio HTTP:

```bash
ng new DragonBall --routing --style=css --skip-git --standalone=false --defaults
npm install @angular/service-worker
ng add @angular/pwa --skip-confirmation --project DragonBall
```

Se habilitó `HttpClient` en el módulo principal mediante `provideHttpClient(withFetch())`. El servicio `DragonBallService` forma la solicitud con parámetros de página y límite y obtiene una respuesta tipada con `items` y `meta`.

```typescript
private apiUrl = 'https://dragonball-api.com/api/characters';

obtenerPersonajes() {
  const parametros = new HttpParams().set('page', 1).set('limit', 100);
  return this.http.get<RespuestaPersonajes>(this.apiUrl, { params: parametros });
}
```

Al recibir la respuesta, el componente filtra el arreglo por nombre y raza, calcula el total de páginas y presenta los elementos de la página seleccionada. La vista usa `*ngFor`, `[(ngModel)]` y eventos de Angular, siguiendo la organización del código de referencia.

## 3. Conversión a PWA

Se integró Angular Service Worker con el registro de `ngsw-worker.js`. El registro se habilita en producción; el servidor de desarrollo no lo registra:

```typescript
ServiceWorkerModule.register('ngsw-worker.js', {
  enabled: !isDevMode(),
  registrationStrategy: 'registerWhenStable:30000'
})
```

`ngsw-config.json` precarga los recursos principales de la aplicación y configura grupos de datos con estrategia `freshness`. Las respuestas de `https://dragonball-api.com/api/**` se conservan hasta un día y las imágenes de `https://dragonball-api.com/characters/**` hasta siete días, con un límite de 100 respuestas por grupo y un tiempo de espera de cinco segundos. Si no hay conexión, Angular Service Worker puede servir la respuesta previamente guardada. La primera visita debe realizarse en línea para llenar la caché.

El manifiesto `public/manifest.webmanifest` declara el nombre **Dragon Ball: Personajes**, el modo `standalone`, el idioma `es-MX`, los colores y los iconos PNG de 192 y 512 píxeles. Los iconos se diseñaron para esta práctica como una esfera naranja con cuatro estrellas. También se incluye el icono de inicio para dispositivos Apple.

Para instalar la app localmente, ejecuta `npm install` y después `npm run serve:pwa`. El comando compila la versión de producción y la sirve en `http://localhost:8080`. En un navegador compatible, elige Instalar aplicación en el menú. Para publicarla, sirve el contenido de `dist/DragonBall/browser` en un hosting HTTPS. El modo de desarrollo `ng serve` sirve para editar la interfaz; no registra el service worker.

En Android, el botón **Instalar app** aparece cuando Chrome o Edge ofrece el evento de instalación. En iPhone o iPad, Safari permite agregarla desde **Compartir > Agregar a pantalla de inicio**; la página incluye una guía para ese procedimiento. El diseño reorganiza la búsqueda y el catálogo para el ancho del teléfono y deja que la pantalla rote.

Para instalarla en un teléfono fuera de la computadora, el repositorio incluye el workflow `.github/workflows/deploy.yml`, que publica una compilación con base `/DragonBall/` en GitHub Pages. En la configuración **Settings > Pages** del repositorio se debe elegir **GitHub Actions** como fuente inicial; cuando termina el workflow, la versión HTTPS queda en `https://ievn1002-23002619.github.io/DragonBall/`. La dirección local `localhost:8080` solo funciona en el mismo dispositivo que ejecuta el servidor.

Para verificar el modo sin conexión, abre la versión PWA, carga el catálogo y espera a que aparezcan las imágenes. Luego desconecta Internet y recarga. En la práctica, la aplicación conservó 12 tarjetas y la imagen de Goku con `navigator.onLine` en `false` y el Service Worker en estado `NORMAL`.

## 4. Evidencias y verificación

Las capturas de `documentacion/evidencias/` se obtuvieron de la compilación de producción servida localmente:

- `01-catalogo.png`: catálogo y datos recibidos de la API.
- `02-busqueda-goku.png`: filtro por nombre y tarjeta resultante.
- `03-sin-conexion.png`: catálogo cargado después de desactivar la conexión.
- `04-service-worker.png`: página de diagnóstico de Angular Service Worker con estado `NORMAL`.
- `05-manifiesto.png`: manifiesto de la aplicación.

La verificación se realizó con Microsoft Edge en un perfil aislado. La página confirmó un manifiesto válido con dos iconos y el service worker activo. Después de cargar el catálogo en línea, se desactivó la conexión del navegador y se recargó la aplicación. Se conservaron 12 tarjetas y la imagen de Goku cargó desde caché. El resultado se limita a los datos e imágenes que se habían solicitado mientras había conexión.

La PWA se ejecuta localmente con:

```bash
npm install
npm run serve:pwa
```

El comando compila la versión de producción y la sirve en `http://localhost:8080`. La compilación también se revisó correctamente.

## 5. Conclusiones

La práctica integra el consumo de una API REST en Angular y organiza sus datos en una interfaz sencilla. La búsqueda y el filtro local permiten trabajar con las capacidades reales de la API. La configuración de Angular Service Worker permite instalar la aplicación y consultar en caché el catálogo previamente cargado cuando la red no está disponible.

La aplicación necesita conexión en la primera visita para descargar los archivos y guardar los datos. Una vez que el navegador haya almacenado el catálogo y las imágenes, puede mostrar el contenido consultado aunque se pierda la conexión.
