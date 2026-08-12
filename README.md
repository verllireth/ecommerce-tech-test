# TechStore - E-Commerce

Aplicación web de E-Commerce para productos tecnológicos, desarrollada como prueba técnica Full-Stack.

El proyecto cuenta con un frontend desacoplado desarrollado con Next.js y TypeScript, un backend REST API desarrollado con Node.js y TypeScript, autenticación mediante JWT, persistencia en MySQL, gestión de carrito, panel administrativo y ejecución completa mediante Docker.

---

## Descripción

TechStore permite a los usuarios:

- Registrarse.
- Iniciar sesión.
- Autenticarse mediante JWT.
- Consultar el catálogo de productos.
- Agregar productos al carrito.
- Modificar cantidades.
- Eliminar productos del carrito.
- Realizar checkout.

Los usuarios con rol `ADMIN` pueden además:

- Acceder al panel administrativo.
- Consultar el inventario.
- Crear productos.
- Editar productos.
- Eliminar productos.
- Consultar el estado del stock.

---

## Tecnologías

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Fetch API

### Backend

- Node.js
- Express
- TypeScript
- Sequelize
- MySQL
- JWT
- bcrypt
- Zod
- Helmet
- CORS
- Morgan

### Calidad y DevOps

- Docker
- Docker Compose
- SonarQube
- Tests automatizados

---

## Arquitectura

El proyecto utiliza una arquitectura desacoplada entre frontend y backend.


                    ┌─────────────────────┐
                    │      Frontend       │
                    │      Next.js        │
                    │      Port 3000      │
                    └──────────┬──────────┘
                               │
                               │ HTTP / REST
                               ▼
                    ┌─────────────────────┐
                    │       Backend       │
                    │       Express       │
                    │      Port 4000      │
                    └──────────┬──────────┘
                               │
                               │ Sequelize
                               ▼
                    ┌─────────────────────┐
                    │        MySQL        │
                    │      Port 3306      │
                    └─────────────────────┘


                    ┌─────────────────────┐
                    │     SonarQube       │
                    │      Port 9000      │
                    └─────────────────────┘


## Estructura del proyecto

ecommerce-tech-test/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── validations/
│   │   ├── app.ts
│   │   └── server.ts
│   │
│   ├── tests/
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── services/
│   │   └── types/
│   │
│   ├── public/
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
│
├── docker-compose.yml
├── .gitignore
└── README.md

## Requisitos

Antes de ejecutar el proyecto se requiere:

- Node.js 20.9 o superior
- npm
- Docker Desktop
- Docker Compose

---

## Ejecución con Docker

Desde la raíz del proyecto:

```bash
docker compose up --build -d


## Acceso a los servicios

Frontend
http://localhost:3000

Backend
http://localhost:4000

SonarQube
http://localhost:9000


## Administrador

Email: Laura05@gmail.com
Password: estudiante123*

Permisos:ADMIN

## Cliente
Email: cliente2@techstore.com
Password: Cliente123

Permisos:CLIENT

## Análisis de calidad - SonarQube

El proyecto fue analizado utilizando SonarQube.

Resultado del Quality Gate:

- Quality Gate: PASSED
- Bugs: 0
- Vulnerabilities: 0
- Security Hotspots: 0
- Code Smells: 0
- Coverage: 100%
- Duplications: 0.0%
- Reliability: A
- Security: A
- Maintainability: A

![SonarQube Quality Gate](docs/sonarqube-quality-gate.png)



## Decisiones de diseño y arquitectura

### Frontend desacoplado

Se utilizó Next.js con TypeScript para construir una interfaz independiente del backend.

Esto permite separar las responsabilidades de presentación y consumo de la API REST.

### Backend REST API

El backend fue desarrollado con Node.js, Express y TypeScript.

La lógica se organizó en capas para facilitar el mantenimiento:

- Routes
- Controllers
- Services
- Models
- Validations
- Middlewares
- Utils

### Autenticación

Se implementó autenticación mediante JWT.

El backend valida el token antes de permitir el acceso a endpoints protegidos.

Además, se implementó autorización basada en roles para diferenciar usuarios CLIENT y ADMIN.

### Persistencia

Se utilizó MySQL como base de datos y Sequelize como ORM.

### Validación

Se utilizó Zod para validar los datos recibidos por la API.

### Seguridad

Se incorporaron:

- bcrypt para hash de contraseñas.
- JWT para autenticación.
- Helmet para headers de seguridad.
- CORS para controlar el acceso desde el frontend.
- Validaciones mediante Zod.

### Docker

La aplicación se encuentra dockerizada utilizando Docker Compose.

Los principales servicios son:

- Frontend
- Backend
- MySQL
- SonarQube

Esto permite levantar el entorno completo mediante un único comando.

### Variables de entorno

Las credenciales y secretos no se incluyen directamente en el código fuente.

Se utilizan variables de entorno para configurar:

- Base de datos.
- JWT.
- URL del frontend.
- URL pública de la API.
- Comunicación interna entre contenedores.

