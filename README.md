# 🧼 Tienda Alfa – El Poder de la Limpieza

Aplicación web full-stack para la gestión integral de una tienda de productos de aseo
(Hogar, Mascotas, Aseo Personal, Lavandería e Industriales): tienda virtual para clientes y
paneles administrativos con roles y permisos.

## 🏗️ Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS + React Router + Recharts → **Vercel** |
| Backend | Node.js + Express + JWT + bcrypt + PDFKit + ExcelJS (serverless) → **Vercel** |
| Base de datos | **PostgreSQL en Neon** |
| Imágenes | Vercel Blob (producción) / carpeta `backend/uploads` (local) |

## 📁 Estructura

```
Tienda_Alfa_Lesly/
├── database/
│   ├── schema_neon.sql      # ← esquema PostgreSQL (Neon): 13 tablas + datos iniciales + admin
│   └── schema_mysql.sql     # versión original MySQL (solo referencia, ya no se usa)
├── backend/
│   ├── server.js            # app Express (local: escucha puerto; Vercel: exporta handler)
│   ├── api/index.js         # entrada serverless de Vercel
│   ├── vercel.json
│   └── src/ (config, middlewares, controllers, routes, utils)
├── frontend/
│   ├── vercel.json          # rewrite SPA + caché
│   └── src/ (api, context, components, pages, routes, utils)
└── DEPLOY.md                # ← guía paso a paso Neon + Vercel
```

## 🚀 Despliegue

Sigue **[DEPLOY.md](./DEPLOY.md)**: Neon → backend en Vercel → frontend en Vercel → CORS.

## 💻 Ejecutar en local

1. Crea una base en [Neon](https://neon.com) (recomendado una rama `dev`) y ejecuta `database/schema_neon.sql` en su SQL Editor.
2. Backend:
   ```bash
   cd backend && cp .env.example .env     # pega DATABASE_URL y un JWT_SECRET
   npm install && npm run dev             # http://localhost:4000
   ```
3. Frontend:
   ```bash
   cd frontend && cp .env.example .env    # VITE_API_URL=http://localhost:4000/api
   npm install && npm run dev             # http://localhost:5173
   ```

**Admin por defecto:** `admin@alfalimpieza.co` / `Admin123!` (cámbiala al primer ingreso).

## 👥 Roles

| Rol | Acceso |
|---|---|
| **Cliente** | Se registra en `/register`; compra, ve/imprime sus facturas y descarga sus reportes PDF/Excel. |
| **Empleado** | Productos, proveedores, compras y ventas (sin eliminar ni gestionar usuarios). |
| **Admin** | Acceso total: usuarios/roles, productos, proveedores, compras, ventas y reportes. |

## 🧾 Funcionalidades

- Autenticación JWT con roles y permisos por módulo.
- CRUD de productos (por categoría), proveedores, compras y usuarios.
- Facturas PDF de compras y ventas, con actualización automática de stock.
- Reportes diarios o por rango en PDF y Excel (admin/empleado y cliente).
- Tienda pública con catálogo filtrable, carrito persistente y checkout.
- Diseño responsive con Tailwind CSS.
- Colección de Postman incluida aparte (`Tienda_Alfa_Postman_Collection.json`).
