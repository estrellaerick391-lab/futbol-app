# ⚽ FútbolPlay — Instrucciones de instalación y uso

## Requisitos previos

- Node.js instalado (descargá desde https://nodejs.org — versión 18 o superior)
- Conexión a internet para instalar dependencias

---

## Instalación (una sola vez)

### 1. Instalar dependencias del Backend

Abrí una terminal en la carpeta `futbol-app/backend` y ejecutá:

```
npm install
```

### 2. Instalar dependencias del Frontend

Abrí OTRA terminal en la carpeta `futbol-app/frontend` y ejecutá:

```
npm install
```

> La primera instalación puede tardar unos minutos.

---

## Cómo ejecutar la aplicación

Necesitás tener **dos terminales abiertas al mismo tiempo**:

### Terminal 1 — Backend (servidor de datos)
```
cd futbol-app/backend
npm start
```
Deberías ver: `✅ Servidor corriendo en http://localhost:3001`

### Terminal 2 — Frontend (la página web)
```
cd futbol-app/frontend
npm start
```
Se abrirá automáticamente en el navegador: `http://localhost:3000`

---

## Credenciales de acceso

### Administrador
- Usuario: `admin`
- Contraseña: `admin123`

### Equipos (ejemplos)
| Equipo         | Usuario    | Contraseña     |
|----------------|------------|----------------|
| Los Tigres     | tigres     | tigres123      |
| Águilas FC     | aguilas    | aguilas123     |
| Los Leones     | leones     | leones123      |
| Wolves United  | wolves     | wolves123      |
| Real Dragones  | dragones   | dragones123    |
| FC Panteras    | panteras   | panteras123    |
| Los Toros      | toros      | toros123       |
| Halcones SC    | halcones   | halcones123    |
| Piratas CF     | piratas    | piratas123     |
| Vikingos FC    | vikingos   | vikingos123    |

---

## Cómo cargar videos desde Google Drive

1. Subí el video a Google Drive
2. Hacé clic derecho → **"Obtener enlace"**
3. Cambiá los permisos a **"Cualquier persona con el enlace puede ver"**
4. Copiá el enlace. Tendrá este formato:
   ```
   https://drive.google.com/file/d/ABCDEF123456/view?usp=sharing
   ```
5. **Cambiá el final** de la URL de `/view?usp=sharing` a `/preview`:
   ```
   https://drive.google.com/file/d/ABCDEF123456/preview
   ```
6. Pegá esa URL en el panel de administrador al crear/editar un partido.

---

## Panel de Administrador

Ingresando con el usuario `admin`, podés:

- **Ver todos los partidos** de todos los equipos
- **Agregar nuevos partidos** con fecha, horario, equipos y link de video
- **Editar partidos** existentes (cambiar resultado, URL del video, etc.)
- **Eliminar partidos**
- **Ver la lista de equipos** registrados

Para agregar o cambiar contraseñas de equipos, editá el archivo:
`backend/data/db.json`

---

## Personalizar equipos

Editá `backend/data/db.json` y modificá el array `"equipos"`. Cada equipo tiene:

```json
{
  "id": 1,
  "nombre": "Nombre del Equipo",
  "usuario": "nombreusuario",
  "password": "contraseña",
  "escudo": "🦅",
  "categoria": "Primera División"
}
```

Reiniciá el backend después de hacer cambios en el JSON.

---

## Estructura del proyecto

```
futbol-app/
├── backend/
│   ├── data/
│   │   └── db.json          ← Base de datos (equipos y partidos)
│   ├── server.js            ← Servidor Node.js/Express
│   └── package.json
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── pages/
    │   │   ├── Login.js     ← Pantalla de login
    │   │   ├── Dashboard.js ← Vista de partidos para equipos
    │   │   └── AdminPanel.js← Panel de administración
    │   ├── components/
    │   │   ├── PartidoCard.js  ← Tarjeta de partido
    │   │   ├── VideoPlayer.js  ← Reproductor de video
    │   │   └── Filtros.js      ← Barra de filtros
    │   ├── App.js
    │   └── index.js
    └── package.json
```
