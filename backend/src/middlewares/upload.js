const multer = require('multer');
const path = require('path');

// Memoria (no disco): el archivo se entrega luego a utils/storage.js (Vercel Blob o carpeta local).
// Las funciones serverless de Vercel aceptan cuerpos de hasta ~4.5 MB, así que limitamos a 4 MB.
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const tiposPermitidos = /jpeg|jpg|png|webp/;
  const extValida = tiposPermitidos.test(path.extname(file.originalname).toLowerCase());
  const mimeValido = tiposPermitidos.test(file.mimetype);
  if (extValida && mimeValido) return cb(null, true);
  cb(new Error('Solo se permiten imágenes (jpg, jpeg, png, webp).'));
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 4 * 1024 * 1024 } });

module.exports = upload;
