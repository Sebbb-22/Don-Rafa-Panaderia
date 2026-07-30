# 🥐 Panadería Don Rafa — POS System

Sistema de Punto de Venta e Inventario para la Panadería Don Rafa.  
Proyecto escolar — Integrative Project II | UPA TIID | Equipo 5 | 2026-2

**Profesor:** Luis Humberto Cruz Aguilar  
**Equipo:**
- Anayeli Chavez Esparza — UP240467
- Luis Alfredo Herrera Encarnación — UP240525
- Mariana Veronica Lopez Gonzalez — UP240146
- Sebastián Trejo Herrera — UP250072

---

## ¿Qué es?

Aplicación web que permite a una panadería gestionar su punto de venta, inventario, usuarios y reportes de ventas. Cuenta con dos roles: **Administrador** y **Cajero**, cada uno con acceso diferenciado a los módulos del sistema.

### Módulos disponibles
- **Login** — autenticación con JWT
- **Dashboard** — KPIs en tiempo real (ventas del día, alertas, productos)
- **Punto de Venta** — registro de ventas con pago en efectivo o tarjeta
- **Inventario** — CRUD de productos con alertas de bajo stock
- **Reportes** — reportes diarios y semanales exportables a CSV
- **Usuarios** — gestión de cajeros y administradores *(solo admin)*

---

## Stack tecnológico

| Parte | Tecnología |
|---|---|
| Backend | Node.js + Express |
| Base de datos | MySQL |
| Autenticación | JWT + bcrypt |
| Frontend | HTML + CSS + JavaScript vanilla |

---

## Requisitos previos

- [Node.js](https://nodejs.org/) v18 o superior
- MySQL 8.0 o superior corriendo localmente

---

## Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/donrafa-pos-backend.git
cd donrafa-pos-backend
```

### 2. Crear la base de datos

```bash
mysql -u root -p < database/schema.sql
```

Esto crea la base de datos `donrafa_pos` con todas las tablas, 10 productos de ejemplo y el usuario administrador por defecto.

### 3. Configurar variables de entorno

```bash
cd backend
cp .env.example .env
```

Edita el archivo `.env` con tus datos:

```env
PORT=4000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password_aqui
DB_NAME=donrafa_pos
JWT_SECRET=cambia_este_secreto_en_produccion
```

### 4. Instalar dependencias

```bash
cd backend
npm install
```

### 5. Iniciar el servidor

```bash
npm run dev
```

El servidor quedará corriendo en `http://localhost:4000`.  
Verifica que funcione en: `http://localhost:4000/api/health`

### 6. Abrir el frontend

Abre el archivo `frontend/index.html` directamente en el navegador.

> El backend debe estar corriendo antes de usar el frontend.

---

## Credenciales por defecto

| Campo | Valor |
|---|---|
| Usuario | `admin01` |
| Contraseña | `Panad3ria!` |
| Rol | Administrador |

> Se recomienda crear cajeros adicionales desde el módulo de Usuarios una vez dentro del sistema.

---

## Estructura del proyecto

```
donrafa-pos-backend/
├── backend/
│   ├── src/
│   │   ├── controllers/   ← lógica de cada módulo
│   │   ├── routes/        ← definición de endpoints
│   │   ├── middleware/    ← autenticación JWT y roles
│   │   └── utils/         ← validadores
│   ├── config/
│   │   └── db.js          ← conexión a MySQL
│   ├── server.js          ← entrada principal
│   └── .env.example
├── database/
│   └── schema.sql         ← esquema completo + datos iniciales
├── frontend/
│   ├── index.html         ← login
│   ├── dashboard.html
│   ├── pos.html
│   ├── inventory.html
│   ├── reports.html
│   ├── users.html
│   ├── css/styles.css
│   └── js/api.js
└── deliverables/          ← documentos de cada sprint
```

---

## Endpoints principales

```
POST   /api/auth/login
GET    /api/products
POST   /api/products
PUT    /api/products/:id
DELETE /api/products/:id
GET    /api/products/alerts/low-stock
POST   /api/sales
GET    /api/sales/history
GET    /api/reports
GET    /api/users
POST   /api/users
PUT    /api/users/:id
DELETE /api/users/:id
```
