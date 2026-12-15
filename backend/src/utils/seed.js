/**
 * Script de inicialización (seed).
 * Genera el hash bcrypt real para el usuario administrador por defecto
 * y lo guarda en la base de datos (Neon).
 *
 * Uso:  npm run seed   (desde la carpeta backend, con DATABASE_URL en el .env)
 * Opcional: ADMIN_PASSWORD="otra-clave" npm run seed
 */
const bcrypt = require('bcryptjs');
const db = require('../config/db');

const ADMIN_EMAIL = 'admin@alfalimpieza.co';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin123!';

(async () => {
  try {
    const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    const [result] = await db.query('UPDATE usuarios SET contrasena = ? WHERE correo = ?', [hash, ADMIN_EMAIL]);

    if (result.affectedRows === 0) {
      console.log('⚠️  No se encontró el usuario admin. Ejecuta primero database/schema_neon.sql en Neon.');
    } else {
      console.log('✅ Contraseña del administrador actualizada correctamente.');
      console.log(`   Correo:     ${ADMIN_EMAIL}`);
      console.log(`   Contraseña: ${ADMIN_PASSWORD}`);
    }
    await db.pool.end();
    process.exit(0);
  } catch (err) {
    console.error('❌ Error ejecutando el seed:', err.message);
    process.exit(1);
  }
})();
