# Luizen 📱

App móvil para explorar anime, guardar series y seguir tus capítulos. Está hecha
con **Expo SDK 57**, **Expo Router** y **TypeScript**, y consume el catálogo de
[AnimeFLV-API](../README.md) que vive en la raíz de este repositorio.

## Requisitos

- Node.js 20 o superior.
- La app **Expo Go** en el móvil, en su versión para **SDK 57**.
- (Opcional pero recomendado) La API encendida en el mismo Wi-Fi que el móvil.

## 1. Arrancar la API

En la raíz del repositorio:

```bash
cd ..
npm install --ignore-scripts --legacy-peer-deps
npm run api
```

La API queda en `http://localhost:8080` y expone `GET /series` con el catálogo.
El flag `--ignore-scripts` evita compilar `deasync`, una dependencia antigua de
`node-etcd` que no se usa al arrancar la API con `npm run api`.

> También puedes usar `npm install` normal si tu versión de Node compila
> `deasync` sin problemas.

## 2. Arrancar la app

```bash
cd movil
npm install
npx expo start
```

Escanea el QR con Expo Go (Android) o con la cámara (iPhone). Asegúrate de que
el móvil y el ordenador estén en la misma red.

Comandos útiles:

```bash
npx expo start -c        # limpia la caché de Metro
npx expo start --tunnel  # si la red local bloquea la conexión
npx tsc --noEmit         # comprueba los tipos
```

## Conexión con la API

La app detecta la IP del ordenador a través de Expo y apunta a
`http://<tu-ip>:8080`. Si la API no responde, Luizen arranca en **modo local**
con el catálogo incluido y lo indica en la pantalla de inicio.

Puedes cambiar la dirección manualmente en **Ajustes → Conexión con la API**.
También puedes fijarla al arrancar:

```bash
EXPO_PUBLIC_API_URL=http://192.168.1.10:8080 npx expo start
```

En Windows PowerShell:

```powershell
$env:EXPO_PUBLIC_API_URL="http://192.168.1.10:8080"; npx expo start
```

## Pantallas

- **Inicio**: serie del día, continuar viendo y colecciones destacadas.
- **Explorar**: búsqueda, filtros por género, orden y anime aleatorio.
- **Mi lista**: favoritos, estadísticas y progreso guardado en el dispositivo.
- **Detalle**: sinopsis, capítulos vistos y acceso a la ficha original.
- **Reproductor**: capítulo dentro de la app, navegación entre episodios y
  marcado de vistos.
- **Ajustes**: URL de la API, estado de la conexión y borrado de datos locales.

## Estructura

```
movil/
├─ app/                 # Rutas de Expo Router
│  ├─ (tabs)/           # Inicio, Explorar, Mi lista y Ajustes
│  ├─ serie/[id].tsx    # Detalle de la serie
│  └─ ver/[id]/[cap]    # Reproductor
├─ components/          # UI reutilizable
├─ src/
│  ├─ api/client.ts     # Cliente de AnimeFLV-API y fallback local
│  ├─ data/catalog.json # Catálogo incluido en la app
│  ├─ store/            # Estado global + AsyncStorage
│  └─ theme.ts          # Colores, tipografía y radios
└─ assets/images/       # Icono y splash de Luizen
```

## Aviso

Luizen no aloja vídeos. Los capítulos se cargan desde su fuente original
(AnimeFLV), por lo que necesitan conexión a internet y pueden mostrar la
publicidad de dicha web.
