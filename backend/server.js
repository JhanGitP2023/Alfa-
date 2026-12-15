const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./src/routes/authRoutes');
const categoriaRoutes = require('./src/routes/categoriaRoutes');
const productoRoutes = require('./src/routes/productoRoutes');
const proveedorRoutes = require('./src/routes/proveedorRoutes');
const compraRoutes = require('./src/routes/compraRoutes');
const ventaRoutes = require('./src/routes/ventaRoutes');
const usuarioRoutes = require('./src/routes/usuarioRoutes');
const reporteRoutes = require('./src/routes/reporteRoutes');

const app = express();

// Orígenes permitidos (CORS). En FRONTEND_URL se pueden poner varios separados por coma:
//   FRONTEND_URL=https://tienda-alfa.vercel.app,http://localhost:5173
const origenesPermitidos = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(
  cors({
    origin: (origin, cb) => {
      // Sin "origin" = Postman, curl o llamadas servidor a servidor
      if (!origin || origenesPermitidos.includes(origin)) return cb(null, true);
      return cb(null, false); // sin cabeceras CORS: el navegador bloquea la respuesta
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan(process.env.VERCEL ? 'tiny' : 'dev'));

// Imágenes subidas en desarrollo local (en Vercel se guardan en Vercel Blob)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rutas API
app.use('/api/auth', authRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/productos', productoRoutes);
app.use('/api/proveedores', proveedorRoutes);
app.use('/api/compras', compraRoutes);
app.use('/api/ventas', ventaRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/reportes', reporteRoutes);

const estado = (req, res) =>
  res.json({ ok: true, msg: 'API Tienda Alfa funcionando correctamente 🧼', entorno: process.env.VERCEL ? 'vercel' : 'local' });
app.get('/', estado);
app.get('/api', estado);
app.get('/api/health', estado);

// Rutas no encontradas
app.use((req, res) => res.status(404).json({ ok: false, msg: 'Ruta no encontrada.' }));

// Manejo global de errores
app.use((err, req, res, next) => {
  console.error(err.stack || err.message);
  res.status(err.status || 500).json({ ok: false, msg: 'Error interno del servidor.', error: err.message });
});

// En local: "npm run dev" / "npm start" levantan el servidor.
// En Vercel: se importa este archivo (api/index.js) y la plataforma maneja las peticiones.
if (require.main === module) {
  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => {
    console.log(`🚀 Servidor Tienda Alfa corriendo en http://localhost:${PORT}`);
  });
}

module.exports = app;
