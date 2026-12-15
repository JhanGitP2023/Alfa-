/**
 * Guarda la imagen de un producto y devuelve el valor a almacenar en productos.imagen.
 *
 *  - Con BLOB_READ_WRITE_TOKEN (Vercel / producción): sube a Vercel Blob y devuelve la URL pública completa.
 *  - Sin token (desarrollo local): guarda en backend/uploads y devuelve "/uploads/<archivo>".
 *
 * Vercel tiene el disco de solo lectura, por eso no se puede usar multer con diskStorage allí.
 */
const fs = require('fs');
const path = require('path');

const uploadDir = path.join(__dirname, '..', '..', 'uploads');

function nombreSeguro(originalname) {
  // multer entrega el nombre en latin1; lo recodificamos a UTF-8 para conservar tildes y ñ
  const original = Buffer.from(originalname, 'latin1').toString('utf8');
  const ext = path.extname(original).toLowerCase();
  const base = path
    .basename(original, ext)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 40);
  return `${Date.now()}-${base || 'producto'}${ext}`;
}

async function guardarImagen(file) {
  if (!file) return null;
  const nombre = nombreSeguro(file.originalname);

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import('@vercel/blob'); // import dinámico: funciona desde CommonJS
    const blob = await put(`productos/${nombre}`, file.buffer, {
      access: 'public',
      contentType: file.mimetype,
      addRandomSuffix: true,
    });
    return blob.url;
  }

  if (process.env.VERCEL) {
    throw new Error('Falta BLOB_READ_WRITE_TOKEN: crea un Blob store en Vercel y conéctalo al proyecto del backend.');
  }

  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
  fs.writeFileSync(path.join(uploadDir, nombre), file.buffer);
  return `/uploads/${nombre}`;
}

module.exports = { guardarImagen };
