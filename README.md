# Lotti — Sistema de citas para un negocio de masajes

*[English below](#english)*

Lotti es una aplicación web para un negocio de masajes independiente. Antes las citas se pedían por WhatsApp o por llamada, así que era difícil llevar el control de los horarios y a veces se cruzaban. Con Lotti, los clientes ven el catálogo de servicios y agendan su cita, y la dueña administra servicios, horarios, clientes y citas desde un panel.

## Funcionalidades

**Clientes**
- Ver el catálogo de masajes con su duración y precio.
- Registrarse con nombre, teléfono y correo.
- Agendar una cita eligiendo servicio, fecha y una hora disponible.
- Ver sus citas, reprogramarlas o cancelarlas.

**Administradora** (con inicio de sesión)
- CRUD de **Servicios**, **Clientes**, **Horarios** y **Citas** desde un panel.
- Ver las citas filtradas por rango de fechas.

**Reglas de negocio**
- Una cita solo se puede agendar en un horario que la administradora haya creado.
- Dos citas no pueden ocupar la misma fecha y hora: la API responde `409` y además hay un índice único en MongoDB.
- Si se cancela una cita, ese horario vuelve a quedar libre.

## Tecnologías

| Capa | Tecnologías |
|------|-------------|
| Frontend | React 19, Vite |
| Backend | Node.js, Express 5, API REST |
| Base de datos | MongoDB con Mongoose |
| Autenticación | JWT y contraseñas con bcrypt |

**Arquitectura:** cliente-servidor. El frontend en React hace peticiones a la API REST de Express, que responde en JSON. En desarrollo, Vite redirige las rutas de la API al backend (`localhost:3000`).

## Estructura

```
lotti/
├── backend/
│   └── src/
│       ├── config/        # Conexión a MongoDB
│       ├── modules/       # Un módulo por recurso: model, services, controller, router
│       │   ├── servicios/
│       │   ├── clientes/
│       │   ├── horarios/
│       │   ├── citas/
│       │   └── usuarios/  # Login de la administradora y middleware JWT
│       ├── scripts/       # crearAdmin.js
│       └── utils/         # Respuestas JSON y validaciones
├── frontend/
│   └── src/
│       ├── components/    # Formularios, modal, avisos, íconos
│       └── pages/         # Catálogo, Agendar, Mis citas, Panel
└── docs/Proyecto.pdf      # Documento del proyecto
```

## API

Todas las respuestas tienen la forma `{ statusCode, success, message, data }`.

| Recurso | Rutas | Requiere login |
|---------|-------|----------------|
| Auth | `POST /auth/login` | No |
| Servicios | `GET` · `GET /:id` · `POST` · `PUT /:id` · `DELETE /:id` | Solo para crear, editar y borrar |
| Clientes | `GET` · `GET /:id` · `POST` · `PUT /:id` · `DELETE /:id` | Para listar, ver y borrar |
| Horarios | `GET` · `GET /:id` · `POST` · `PUT /:id` · `DELETE /:id` | Solo para crear, editar y borrar |
| Citas | `GET` (`?cliente_id=`, `?desde=`, `?hasta=`) · `GET /:id` · `POST` · `PUT /:id` · `DELETE /:id` | Para listar todas y ver una |

## Cómo correrlo

Necesitas Node.js 20.6 o superior y una base de datos MongoDB, local o en MongoDB Atlas.

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env        # y completa MONGO_URI y JWT_SECRET
npm run crear-admin -- "Nombre" admin@correo.com contraseña123
npm run dev                 # http://localhost:3000

# 2. Frontend (en otra terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

## Paleta de colores

| Color | Código | Uso |
|-------|--------|-----|
| Verde salvia | `#8FA998` | Encabezado y botones |
| Beige claro | `#F2E8DC` | Fondo |
| Terracota suave | `#C98B6B` | Detalles y botón "Agendar cita" |
| Café oscuro | `#4A3F35` | Textos |
| Blanco | `#FFFFFF` | Tarjetas y formularios |

Tipografías: **Fraunces** para los títulos y **DM Sans** para el texto.

---

## English

**Lotti** is a booking web app for an independent massage business. Before Lotti, appointments were booked over WhatsApp or by phone, which made schedules hard to track and caused double bookings. Customers browse the service catalog and book a time slot, and the owner manages services, schedules, clients, and appointments from an admin panel.

- **Stack:** React 19 + Vite · Node.js + Express 5 REST API · MongoDB/Mongoose · JWT auth with bcrypt-hashed passwords
- **Four CRUD modules:** services, clients, time slots, and appointments, plus admin login
- **Business rules:** appointments only go into time slots the admin created. Double bookings are blocked twice, by a `409` response and by a unique MongoDB index. Cancelling an appointment frees its slot.
- **Architecture:** modular backend, where each resource has its own model, service, controller, and router, with a consistent JSON response format.

See the Spanish section above for setup steps and the API reference.

## Autor

**Daniel Uribe** · [uribearciladaniel@gmail.com](mailto:uribearciladaniel@gmail.com)
