# 🚀 Guía de despliegue – Tienda Alfa en Neon + Vercel

Arquitectura final (3 piezas, todas con plan gratuito disponible):

```
 Navegador ──► Vercel (frontend, React/Vite) ──► Vercel (backend, Express serverless) ──► Neon (PostgreSQL)
                                                          └──► Vercel Blob (imágenes de productos)
```

> **Importante:** Neon solo ofrece **PostgreSQL**, no MySQL. Por eso el proyecto se migró:
> `database/schema_neon.sql` (nuevo) reemplaza a `schema_mysql.sql` (conservado solo como referencia) y el backend usa el
> paquete `pg` en lugar de `mysql2`. Los flujos principales (registro, login, productos, compras, ventas, facturas PDF, reportes PDF/Excel, roles y permisos) se probaron contra PostgreSQL 16 con 39 pruebas automáticas.

---

## 0. Requisitos previos

- Cuenta en **GitHub**, **Neon** (neon.com) y **Vercel** (vercel.com).
- El proyecto subido a un repositorio de GitHub con esta estructura (monorepo, tal como está):
  ```
  Tienda_Alfa_Lesly/
  ├── backend/
  ├── frontend/
  └── database/
  ```
  ```bash
  cd Tienda_Alfa_Lesly
  git init && git add . && git commit -m "Tienda Alfa lista para desplegar"
  # crea un repositorio vacío en GitHub y luego:
  git remote add origin https://github.com/TU_USUARIO/tienda-alfa.git
  git branch -M main && git push -u origin main
  ```
  (Los `.gitignore` ya excluyen `node_modules` y `.env`: **nunca subas tus claves**.)

---

## 1. Base de datos en Neon

1. Entra a **console.neon.tech** → **Create project**.
   - Nombre: `tienda-alfa`. Versión de Postgres: la que venga por defecto (16/17).
   - **Región: elige `AWS US East (N. Virginia)`**. Es la misma región por defecto de las funciones de Vercel (`iad1`);
     tener base de datos y backend en la misma región hace la API mucho más rápida.
2. Cuando se cree, pulsa **Connect** y copia la cadena de conexión:
   - Activa **Connection pooling** (el host debe contener `-pooler`).
   - Tendrá este formato:
     `postgresql://usuario:password@ep-xxxx-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require`
   - Guárdala: es tu `DATABASE_URL`.
3. Ve a **SQL Editor**, abre `database/schema_neon.sql`, pega **todo** el contenido y pulsa **Run**.
   Esto crea las 13 tablas, roles, permisos, las 5 categorías, productos de ejemplo y el usuario administrador.
4. Verifica ejecutando en el SQL Editor:
   ```sql
   SELECT (SELECT count(*) FROM productos) AS productos, (SELECT count(*) FROM usuarios) AS usuarios;
   ```
   Debe dar `9` y `1`.

**Credenciales del admin creado:** `admin@alfalimpieza.co` / `Admin123!` → cámbialas tras el primer ingreso.

---

## 2. Backend en Vercel

1. En Vercel: **Add New… → Project** → importa tu repositorio de GitHub.
2. Configura:
   | Campo | Valor |
   |---|---|
   | **Root Directory** | `backend` |
   | **Framework Preset** | `Other` |
   | Build / Output | déjalos por defecto |
3. En **Environment Variables** agrega:
   | Variable | Valor |
   |---|---|
   | `DATABASE_URL` | la cadena de Neon del paso 1 |
   | `JWT_SECRET` | una clave larga aleatoria (genera una con `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`) |
   | `JWT_EXPIRES_IN` | `8h` |
   | `FRONTEND_URL` | por ahora `http://localhost:5173` (se actualiza en el paso 4) |
4. Pulsa **Deploy**. Al terminar abre `https://TU-BACKEND.vercel.app/api/health`; debe responder:
   ```json
   {"ok":true,"msg":"API Tienda Alfa funcionando correctamente 🧼","entorno":"vercel"}
   ```
5. **Imágenes de productos (Vercel Blob):** en el proyecto del backend ve a **Storage → Create → Blob**, crea el store y
   conéctalo al proyecto (Vercel añade solo la variable `BLOB_READ_WRITE_TOKEN`). Luego **Deployments → ⋯ → Redeploy**.
   Sin esto, crear/editar productos *con imagen* devolverá un error claro (sin imagen funciona normal).
6. Prueba también `https://TU-BACKEND.vercel.app/api/productos` (debe listar los 9 productos).

---

## 3. Frontend en Vercel

1. **Add New… → Project** → importa **el mismo repositorio** otra vez.
2. Configura:
   | Campo | Valor |
   |---|---|
   | **Root Directory** | `frontend` |
   | **Framework Preset** | `Vite` (se detecta solo) |
3. En **Environment Variables** agrega:
   | Variable | Valor |
   |---|---|
   | `VITE_API_URL` | `https://TU-BACKEND.vercel.app/api`  ← con `/api` al final |
4. **Deploy**. El archivo `frontend/vercel.json` ya incluye la regla que permite recargar rutas como `/admin/productos`
   sin recibir un 404.

---

## 4. Conectar frontend ↔ backend (CORS)

1. En el proyecto **backend** → **Settings → Environment Variables** → edita `FRONTEND_URL`:
   ```
   https://TU-FRONTEND.vercel.app
   ```
   (Puedes poner varias URLs separadas por coma, p. ej. con tu dominio propio o `http://localhost:5173`.)
2. **Redeploy** del backend (las variables solo se aplican en despliegues nuevos).
3. Abre `https://TU-FRONTEND.vercel.app`, entra con el admin y comprueba: catálogo, login, crear un producto, registrar una compra e imprimir una factura.

---

## 5. Alternativa: desplegar por línea de comandos

```bash
npm i -g vercel && vercel login

cd backend
vercel                       # primer despliegue (Root = esta carpeta)
vercel env add DATABASE_URL production
vercel env add JWT_SECRET production
vercel env add FRONTEND_URL production
vercel --prod

cd ../frontend
vercel
vercel env add VITE_API_URL production      # https://TU-BACKEND.vercel.app/api
vercel --prod
```

---

## 6. Desarrollo local con Neon

El backend ahora necesita PostgreSQL también en local. Lo más simple es usar **una rama de Neon** como base de desarrollo
(Neon → Branches → *Create branch* `dev`) y copiar su cadena en `backend/.env`:

```bash
cd backend
cp .env.example .env          # pega tu DATABASE_URL, JWT_SECRET, etc.
npm install
npm run dev                   # http://localhost:4000

cd ../frontend
cp .env.example .env          # VITE_API_URL=http://localhost:4000/api
npm install
npm run dev                   # http://localhost:5173
```

> `npm run seed` ya no es obligatorio (el SQL crea el admin con su contraseña). Sirve solo para **restablecer** la clave del admin:
> `ADMIN_PASSWORD="nueva-clave" npm run seed`.

---

## 7. Solución de problemas

| Síntoma | Causa y solución |
|---|---|
| El frontend muestra "Network Error" / error de CORS en la consola | `FRONTEND_URL` del backend no coincide exactamente con la URL del frontend (sin `/` final) o falta redeploy. |
| Todas las llamadas van a `localhost:4000` | `VITE_API_URL` no estaba definida **cuando se compiló**. Defínela y haz *Redeploy* del frontend. |
| `/api/...` responde 500 con `password authentication failed` o `ENOTFOUND` | `DATABASE_URL` mal copiada. Debe incluir `?sslmode=require`. |
| 500 en `/api/...` con `relation "usuarios" does not exist` | No se ejecutó `schema_neon.sql` en la base correcta (revisa la rama/proyecto de Neon). |
| La primera petición tarda 1–3 s | Normal: Neon suspende la base tras 5 min sin uso (plan gratis) y Vercel arranca la función en frío. |
| Crear producto con imagen falla: *Falta BLOB_READ_WRITE_TOKEN* | Crea el Blob store y haz redeploy (paso 2.5). |
| Subir imagen falla con *413* / *FUNCTION_PAYLOAD_TOO_LARGE* | Vercel limita el cuerpo a ~4.5 MB. Usa imágenes de menos de 4 MB. |
| Las facturas PDF fallan con `ENOENT ... Helvetica.afm` | Ya se incluyen las fuentes en `backend/vercel.json` (`includeFiles`). Confirma que ese archivo se desplegó. |
| Recargar `/admin/productos` da 404 | Falta `frontend/vercel.json`; confirma que el *Root Directory* del frontend es `frontend`. |
| Las horas de facturas/reportes salen desfasadas | El código ya usa la zona `America/Bogota`; si cambias de país ajusta esa zona en `reporteController.js` y los controladores de compras/ventas. |

---

## 8. Checklist de seguridad antes de compartir el sitio

- [ ] Cambiar la contraseña del admin (`Admin123!`).
- [ ] `JWT_SECRET` largo y único (nunca el de ejemplo).
- [ ] No subir archivos `.env` a GitHub.
- [ ] En Neon, rotar la contraseña de la base si alguna vez la pegaste en un chat o captura.
- [ ] Actualizar la variable `base_url` de la colección de Postman a `https://TU-BACKEND.vercel.app/api`.
