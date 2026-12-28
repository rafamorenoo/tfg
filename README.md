# SkillSwap

SkillSwap es una aplicación web para facilitar el intercambio de conocimientos entre personas. Cada usuario puede indicar qué habilidades ofrece y cuáles desea aprender. La plataforma permite descubrir otros perfiles, recibir sugerencias de compatibilidad y comunicarse con otros miembros.

El proyecto se desarrolla como Trabajo de Fin de Grado (TFG).

## Índice

- [Características](#características)
- [Capturas](#capturas)
- [Tecnologías](#tecnologías)
- [Arquitectura](#arquitectura)
- [Requisitos previos](#requisitos-previos)
- [Puesta en marcha](#puesta-en-marcha)
  - [1. Clonar el repositorio](#1-clonar-el-repositorio)
  - [2. Iniciar PostgreSQL](#2-iniciar-postgresql)
  - [3. Configurar y ejecutar el backend](#3-configurar-y-ejecutar-el-backend)
  - [4. Configurar y ejecutar el frontend](#4-configurar-y-ejecutar-el-frontend)
- [Variables y configuración](#variables-y-configuración)
- [API REST](#api-rest)
- [Comunicación en tiempo real](#comunicación-en-tiempo-real)
- [Pruebas y compilación](#pruebas-y-compilación)
- [Documentación adicional](#documentación-adicional)
- [Estado y consideraciones](#estado-y-consideraciones)

## Características

- **Registro e inicio de sesión:** creación de cuentas y autenticación mediante tokens JWT.
- **Perfiles de usuario:** consulta y edición de información personal, biografía y ubicación.
- **Gestión de habilidades:** cada usuario puede indicar las habilidades que ofrece y las que quiere aprender.
- **Comunidad:** consulta de los perfiles registrados.
- **Sugerencias de compatibilidad:** generación de recomendaciones ordenadas por puntuación.
- **Análisis con IA:** integración con Groq para analizar la compatibilidad entre usuarios a partir de sus habilidades e información de perfil. Si no se configura la clave de Groq o se produce un error, el servicio dispone de un mecanismo alternativo de puntuación.
- **Likes y matches:** posibilidad de indicar interés en otros perfiles y detectar intereses mutuos.
- **Mensajería:** envío y consulta de conversaciones entre usuarios.
- **Chat en tiempo real:** comunicación mediante WebSocket y STOMP.

## Capturas

Interfaz web de SkillSwap con datos de demostración. Las imágenes se han generado con el frontend del proyecto y una API simulada que reproduce la lógica del backend, con la puntuación alternativa (sin Groq).

### Página de inicio

![Página de inicio](docs/screenshots/01-inicio.png)

### Acceso

| Registro | Inicio de sesión |
|---|---|
| ![Registro](docs/screenshots/02-registro.png) | ![Inicio de sesión](docs/screenshots/03-login.png) |

### Matching

| Sugerencia de compatibilidad | Aviso de match mutuo |
|---|---|
| ![Sugerencia de compatibilidad](docs/screenshots/04-matches.png) | ![Aviso de match mutuo](docs/screenshots/05-match-mutuo.png) |

### Perfiles y comunidad

| Edición del perfil y habilidades | Comunidad |
|---|---|
| ![Edición del perfil y habilidades](docs/screenshots/06-mi-perfil.png) | ![Comunidad](docs/screenshots/07-comunidad.png) |

![Perfil de otro usuario](docs/screenshots/08-perfil-usuario.png)

### Mensajería

| Contactos con match mutuo | Chat general en tiempo real |
|---|---|
| ![Contactos con match mutuo](docs/screenshots/09-mensajes.png) | ![Chat general en tiempo real](docs/screenshots/10-chat-general.png) |

Para regenerar las capturas contra el backend real, consulta las instrucciones al inicio de [`docs/capturas.mjs`](docs/capturas.mjs). Hace falta una base de datos vacía.

## Tecnologías

| Área | Tecnologías |
|---|---|
| Frontend | React, Vite, JavaScript, React Router |
| Comunicación con API | Axios |
| Actualización de datos | TanStack React Query |
| Chat en tiempo real | STOMP.js, SockJS, WebSocket |
| Backend | Java 21, Spring Boot 3.5 |
| Persistencia | Spring Data JPA, Hibernate |
| Base de datos | PostgreSQL 16 |
| Seguridad y autenticación | Spring Security, BCrypt, JWT (JJWT) |
| IA | API de Groq |
| Contenedores | Docker Compose |
| Integración continua | GitHub Actions |
| Entorno de desarrollo | Dev Containers / GitHub Codespaces |

## Arquitectura

La aplicación está organizada en dos módulos principales:

1. **Frontend:** aplicación web desarrollada con React. Consume los servicios REST del backend y utiliza WebSocket para las funcionalidades de chat.
2. **Backend:** API desarrollada con Spring Boot. Gestiona usuarios, habilidades, likes, matches y mensajes, y se conecta con PostgreSQL. El servicio de matching puede consultar la API de Groq.

PostgreSQL se ejecuta como servicio independiente mediante Docker Compose.

## Estructura del proyecto

```text
tfg-main/
├── .devcontainer/
│   └── devcontainer.json
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   ├── .mvn/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/skillswap/backend/
│   │   │   │   ├── config/          # Configuración, CORS, seguridad y WebSocket
│   │   │   │   ├── controller/      # Controladores REST y chat
│   │   │   │   ├── dto/             # Objetos de transferencia de datos
│   │   │   │   ├── model/           # Entidades del dominio
│   │   │   │   ├── repository/      # Acceso a datos con Spring Data JPA
│   │   │   │   └── service/         # Lógica de negocio, JWT y matching con IA
│   │   │   └── resources/
│   │   │       └── application.yml  # Configuración del backend
│   │   └── test/                    # Pruebas automatizadas
│   ├── mvnw
│   ├── mvnw.cmd
│   └── pom.xml
├── docs/
│   ├── executive_summary_en.md
│   ├── plan_sostenibilidad.md
│   ├── postman_collection.json
│   ├── capturas.mjs
│   └── screenshots/
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── pages/                  # Vistas de la aplicación
│   │   ├── services/               # Cliente y llamadas a la API
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── docker-compose.yml
├── start.sh
└── README.md
```

## Requisitos previos

Antes de iniciar el proyecto, es necesario tener instalado:

- **Git**, para clonar el repositorio.
- **Java JDK 21**.
- **Node.js 20 o superior** y npm.
- **Docker** y Docker Compose.
- Acceso a internet para descargar dependencias.

La integración con Groq es opcional: sin una clave válida, el backend puede utilizar el mecanismo alternativo de compatibilidad implementado.

## Puesta en marcha

Los siguientes pasos permiten ejecutar la aplicación en un entorno local. Los comandos de backend y frontend deben ejecutarse en terminales separadas.

### 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd tfg-main
```

Sustituye `<URL_DEL_REPOSITORIO>` por la dirección real del repositorio.

### 2. Iniciar PostgreSQL

Desde la carpeta raíz del proyecto:

```bash
docker compose up -d
```

Este comando inicia PostgreSQL 16 con la configuración de desarrollo definida en `docker-compose.yml`.

La configuración incluida utiliza:

| Parámetro | Valor |
|---|---|
| Base de datos | `skillswap` |
| Usuario | `skillswap` |
| Contraseña de desarrollo | `skillswap123` |
| Puerto | `5432` |

Para comprobar que el contenedor está en ejecución:

```bash
docker compose ps
```

Para detener los servicios:

```bash
docker compose down
```

Para detenerlos y eliminar también los datos persistidos de PostgreSQL:

```bash
docker compose down -v
```

**Atención:** el último comando elimina el volumen de la base de datos y, por tanto, los datos almacenados.

### 3. Configurar y ejecutar el backend

Abre una terminal y accede al directorio del backend:

```bash
cd backend
```

En Linux o macOS, da permisos de ejecución al wrapper de Maven si fuera necesario:

```bash
chmod +x mvnw
```

Compila y ejecuta la aplicación:

```bash
./mvnw spring-boot:run
```

En Windows puedes utilizar:

```powershell
.\mvnw.cmd spring-boot:run
```

El backend queda disponible en:

```text
http://localhost:8080
```

La configuración de conexión a PostgreSQL se encuentra en:

```text
backend/src/main/resources/application.yml
```

Hibernate está configurado con `ddl-auto: update`, por lo que actualiza el esquema de la base de datos a partir de las entidades JPA al iniciar la aplicación.

### 4. Configurar y ejecutar el frontend

Abre otra terminal y accede al directorio del frontend:

```bash
cd frontend
```

Instala las dependencias:

```bash
npm install
```

Inicia el servidor de desarrollo:

```bash
npm run dev
```

Vite mostrará en la terminal la dirección local. Por defecto, suele ser:

```text
http://localhost:5173
```

El frontend utiliza por defecto `http://localhost:8080/api` como dirección base del backend. Se puede cambiar mediante la variable `VITE_API_URL`.

## Variables y configuración

### URL del backend en el frontend

El cliente HTTP está definido en `frontend/src/services/api.js`. Utiliza:

```env
VITE_API_URL=http://localhost:8080/api
```

Para personalizarla, crea un archivo `.env` dentro de `frontend/`:

```env
VITE_API_URL=http://localhost:8080/api
```

Vite carga las variables `VITE_` durante el arranque o la compilación. Reinicia el servidor de desarrollo después de modificar el archivo.

### Clave de Groq

El servicio de IA utiliza la propiedad `groq.api.key`, definida actualmente en `backend/src/main/resources/application.yml`.

**Importante:** no publiques claves API ni las guardes en el repositorio. Configura la propiedad mediante una variable de entorno y evita incluir el valor real en Git. Por ejemplo, puedes modificar la propiedad del archivo `application.yml` para que use:

```yaml
groq:
  api:
    key: ${GROQ_API_KEY:demo}
```

Después, define `GROQ_API_KEY` en el entorno desde el que arrancas el backend. Si no se proporciona una clave, el valor `demo` activa el mecanismo alternativo del servicio.

Si una clave real ha estado incluida en un repositorio o se ha compartido, revócala y genera una nueva desde el proveedor.

## API REST

El backend expone los siguientes grupos de endpoints bajo el prefijo `/api`:

| Recurso | Endpoint | Operaciones disponibles |
|---|---|---|
| Autenticación | `/api/auth` | `POST /register`, `POST /login` |
| Usuarios | `/api/users` | `GET /`, `GET /{id}`, `PUT /{id}`, `POST /register` |
| Habilidades | `/api/skills` | `GET /`, `POST /`, `POST /{skillId}/offer/{userId}`, `POST /{skillId}/want/{userId}` |
| Habilidades de usuario | `/api/skills` | `GET /user/{userId}/offered`, `GET /user/{userId}/wanted` |
| Likes | `/api/likes` | `POST /{fromId}/like/{toId}`, `POST /{fromId}/pass/{toId}`, `GET /{userId}/matches` |
| Matches | `/api/matches` | `GET /suggest/{userId}`, `GET /user/{userId}` |
| Mensajes | `/api/messages` | `POST /send`, `GET /conversation/{userId1}/{userId2}` |

La colección de Postman incluida en `docs/postman_collection.json` permite consultar y probar las peticiones de la API.

## Comunicación en tiempo real

El backend configura un endpoint WebSocket con SockJS en:

```text
http://localhost:8080/ws
```

La mensajería utiliza el protocolo STOMP. Los destinos de aplicación se publican bajo `/app` y el broker habilita los prefijos `/topic` y `/queue`.

Entre los destinos implementados se encuentran:

- `/app/chat/general`: envío de mensajes al chat general.
- `/app/chat/general/join`: notificación de incorporación al chat general.
- `/app/private`: envío de mensajes privados.

## Pruebas y compilación

### Backend

Ejecutar las pruebas:

```bash
cd backend
./mvnw test
```

Compilar el backend:

```bash
./mvnw compile
```

Generar el paquete ejecutable:

```bash
./mvnw package
```

### Frontend

Ejecutar el análisis estático con ESLint:

```bash
cd frontend
npm run lint
```

Generar la versión de producción:

```bash
npm run build
```

Previsualizar la compilación:

```bash
npm run preview
```

## Integración continua

El repositorio incluye un workflow de GitHub Actions en `.github/workflows/ci.yml`. Se ejecuta en eventos `push` y `pull_request` dirigidos a la rama `main`.

El workflow contempla:

- Configuración de Java 21.
- Compilación del backend con Maven.
- Ejecución de las pruebas del backend.
- Configuración de Node.js 20.
- Instalación de dependencias del frontend.
- Compilación de producción del frontend.

## Documentación adicional

En la carpeta `docs/` se incluye documentación complementaria:

- `executive_summary_en.md`: resumen ejecutivo del proyecto en inglés.
- `plan_sostenibilidad.md`: plan de sostenibilidad del centro de procesamiento de datos.
- `postman_collection.json`: colección de peticiones para probar la API.
- `screenshots/`: capturas de la aplicación.
- `capturas.mjs`: script que genera las capturas.

## Estado y consideraciones

Este repositorio corresponde a un proyecto académico en desarrollo. Algunas configuraciones están orientadas al entorno local y deben revisarse antes de desplegar la aplicación en producción.

En particular:

- Cambiar las credenciales de ejemplo de PostgreSQL.
- Mantener las claves y secretos fuera del control de versiones.
- Revisar la configuración de Spring Security, CORS y WebSocket antes de exponer el servicio públicamente.
- Configurar adecuadamente la validación de permisos y la autorización de los endpoints.
- Utilizar una estrategia de migraciones de base de datos y copias de seguridad para entornos persistentes.

---

Desarrollado como Trabajo de Fin de Grado.