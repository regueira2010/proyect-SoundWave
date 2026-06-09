# SoundWave - Catálogo Musical

Aplicación web para administrar un catálogo musical de artistas y canciones.

## 🚀 Tecnologías

- **Backend:** Node.js + Express
- **Base de datos:** PostgreSQL + Sequelize
- **Frontend:** Handlebars + Bootstrap 5
- **Subida de imágenes:** Multer
- **Autenticación:** JWT (próximamente)

## 📋 Funcionalidades

- ✅ CRUD completo de artistas
- ✅ CRUD completo de canciones
- ✅ Subida de imagen para cada artista
- ✅ Contador de reproducciones (sin recargar página)
- ✅ Top 10 canciones más reproducidas
- ✅ Shuffle (canción aleatoria)
- ✅ Filtro de artistas por género
- ✅ Duración total del catálogo por artista
- ✅ Diseño responsive con Bootstrap

# Estructura del Proyecto SoundWave

## 📁 Estructura de carpetas

```bash
proyect-SoundWave/
│
├── config/
│ └── database.js # Configuración de Sequelize (conexión a PostgreSQL)
│
├── controllers/
│ ├── artistas.Controller.js # Lógica de artistas (CRUD + imagen)
│ ├── cancion.Controller.js # Lógica de canciones (CRUD)
│ └── views.Controller.js # Lógica de vistas web (renderizado)
│
├── models/
│ ├── artistas.models.js # Modelo Artista (nombre, genero, pais, imagen)
│ ├── canciones.model.js # Modelo Cancion (titulo, album, duracion, reproducciones)
│ └── index.js # Configuración de relaciones entre modelos
│
├── routes/
│ ├── api.js # Rutas de la API REST
│ └── web.js # Rutas de las vistas web
│
├── views/
│ ├── layouts/
│ │ └── main.hbs # Layout principal (navbar + footer)
│ ├── partials/
│ │ └── artistaCard.hbs # Tarjeta de artista reutilizable
│ ├── home.hbs # Página de inicio (lista artistas + top 10)
│ ├── artistaDetalle.hbs # Detalle del artista con sus canciones
│ ├── artistaForm.hbs # Formulario crear/editar artista
│ ├── cancionForm.hbs # Formulario agregar canción
│ └── shuffle.hbs # Página de canción aleatoria
│
├── public/
│ ├── uploads/ # Imágenes subidas de artistas
│ └── js/
│ └── player.js # Lógica de reproducción (AJAX)
│
├── seeders/
│ └── seed.js # Datos iniciales de prueba
│
├── scripts/
│ ├── sync.js # Sincronizar BD y cargar seed
│ └── check.js # Verificar conexión a BD
│
├── .env # Variables de entorno (local)
├── .env.example # Ejemplo de variables de entorno
├── .gitignore # Archivos ignorados por git
├── app.js # Punto de entrada de la aplicación
├── package.json # Dependencias y scripts
└── README.md # Documentación del proyecto
```

## Modelo Artista

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | INTEGER | Clave primaria, autoincremental |
| nombre | STRING | Nombre del artista o banda |
| genero | STRING | Género musical |
| pais | STRING | País de origen |
| imagen | STRING | Ruta de la imagen del artista |

## Modelo Cancion

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | INTEGER | Clave primaria, autoincremental |
| titulo | STRING | Título de la canción |
| album | STRING | Álbum al que pertenece |
| duracion | INTEGER | Duración en segundos |
| reproducciones | INTEGER | Contador de plays (inicia en 0) |
| artistaId | INTEGER | Clave foránea hacia Artista |

## 📡 API REST Endpoints

### Base URL: `/api`

| Método | Endpoint | Descripción | Códigos de respuesta |
|--------|----------|-------------|---------------------|
| **GET** | `/artistas` | Lista todos los artistas | 200 OK, 500 Error |
| **GET** | `/artistas/:id` | Obtiene un artista por ID | 200 OK, 404 Not Found |
| **POST** | `/artistas` | Crea un nuevo artista | 201 Created, 400 Bad Request |
| **PUT** | `/artistas/:id` | Actualiza un artista | 200 OK, 404 Not Found |
| **DELETE** | `/artistas/:id` | Elimina un artista | 200 OK, 404 Not Found |
| **GET** | `/artistas/:id/canciones` | Lista canciones de un artista | 200 OK, 404 Not Found |
| **POST** | `/artistas/:id/canciones` | Agrega canción a artista | 201 Created, 404 Not Found |
| **DELETE** | `/canciones/:id` | Elimina una canción | 200 OK, 404 Not Found |

### Endpoints adicionales (Features extra)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| **POST** | `/api/canciones/:id/reproducir` | Incrementa contador de reproducciones |
| **GET** | `/api/canciones/top` | Top 10 canciones más reproducidas |
| **GET** | `/api/canciones/aleatoria` | Devuelve una canción aleatoria |

## 🖥️ Ejemplos de uso de la API

### GET /api/artistas
```json
[
  {
    "id": 1,
    "nombre": "Queen",
    "genero": "Rock",
    "pais": "Reino Unido",
    "imagen": "uploads/1234567890-imagen.jpg"
  }
]
```

## 🔧 Instalación local

### Requisitos previos
- Node.js (v18+)
- PostgreSQL
- Git

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/regueira2010/proyect-SoundWave.git
cd proyect-SoundWave

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales de PostgreSQL

# 4. Crear base de datos
# En pgAdmin ejecutar: CREATE DATABASE soundwave_db;

# 5. Inicializar base de datos
npm run sync

# 6. Iniciar servidor
npm run dev