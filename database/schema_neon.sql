-- ============================================================================
--  BASE DE DATOS: Tienda Alfa  (versión PostgreSQL para NEON)
--  Equivalente a database/schema.sql (MySQL), adaptada a PostgreSQL 15+/16.
--
--  Cómo ejecutarlo:
--    * Neon Console -> tu proyecto -> SQL Editor -> pegar y ejecutar, o
--    * psql "TU_DATABASE_URL" -f database/schema_neon.sql
--
--  NOTA: en Neon NO se hace CREATE DATABASE; se usa la base "neondb" que ya trae
--  el proyecto. Este script es re-ejecutable (borra y recrea las tablas).
-- ============================================================================

-- pgcrypto: permite crear el hash bcrypt de la contraseña del admin directamente en SQL
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DROP TABLE IF EXISTS venta_detalle, ventas, compra_detalle, compras, productos,
  categorias, proveedores, empleados, clientes, usuarios, rol_permisos, permisos, roles CASCADE;

-- ============================================================================
-- Función + trigger genérico para "actualizado_en" (reemplaza ON UPDATE CURRENT_TIMESTAMP)
-- ============================================================================
CREATE OR REPLACE FUNCTION set_actualizado_en() RETURNS trigger AS $$
BEGIN
  NEW.actualizado_en = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. ROLES
CREATE TABLE roles (
  id_rol       SERIAL PRIMARY KEY,
  nombre_rol   VARCHAR(50) NOT NULL UNIQUE,
  descripcion  VARCHAR(150),
  estado       SMALLINT DEFAULT 1,
  creado_en    TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PERMISOS
CREATE TABLE permisos (
  id_permiso     SERIAL PRIMARY KEY,
  nombre_permiso VARCHAR(80) NOT NULL UNIQUE,
  modulo         VARCHAR(50) NOT NULL,
  descripcion    VARCHAR(150)
);

-- 3. ROL <-> PERMISOS
CREATE TABLE rol_permisos (
  id_rol     INT NOT NULL REFERENCES roles(id_rol) ON DELETE CASCADE,
  id_permiso INT NOT NULL REFERENCES permisos(id_permiso) ON DELETE CASCADE,
  PRIMARY KEY (id_rol, id_permiso)
);

-- 4. USUARIOS
CREATE TABLE usuarios (
  id_usuario     SERIAL PRIMARY KEY,
  nombre         VARCHAR(100) NOT NULL,
  apellido       VARCHAR(100) NOT NULL,
  correo         VARCHAR(150) NOT NULL UNIQUE,
  contrasena     VARCHAR(255) NOT NULL,
  telefono       VARCHAR(20),
  direccion      VARCHAR(200),
  id_rol         INT NOT NULL REFERENCES roles(id_rol),
  estado         SMALLINT DEFAULT 1,
  foto_perfil    VARCHAR(255),
  ultimo_login   TIMESTAMPTZ,
  creado_en      TIMESTAMPTZ DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER trg_usuarios_upd BEFORE UPDATE ON usuarios
  FOR EACH ROW EXECUTE FUNCTION set_actualizado_en();

-- 5. CLIENTES
CREATE TABLE clientes (
  id_cliente       SERIAL PRIMARY KEY,
  id_usuario       INT NOT NULL UNIQUE REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
  tipo_documento   VARCHAR(5) DEFAULT 'CC' CHECK (tipo_documento IN ('CC','CE','TI','NIT','PAS')),
  documento        VARCHAR(30) UNIQUE,
  ciudad           VARCHAR(80),
  fecha_nacimiento DATE
);

-- 6. EMPLEADOS
CREATE TABLE empleados (
  id_empleado   SERIAL PRIMARY KEY,
  id_usuario    INT NOT NULL UNIQUE REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
  cargo         VARCHAR(80),
  salario       NUMERIC(12,2),
  fecha_ingreso DATE,
  id_supervisor INT REFERENCES empleados(id_empleado)
);

-- 7. PROVEEDORES
CREATE TABLE proveedores (
  id_proveedor         SERIAL PRIMARY KEY,
  nombre_empresa       VARCHAR(150) NOT NULL,
  nit                  VARCHAR(30) UNIQUE,
  nombre_contacto      VARCHAR(100),
  telefono             VARCHAR(20),
  correo               VARCHAR(150),
  direccion            VARCHAR(200),
  ciudad               VARCHAR(80),
  categoria_suministro VARCHAR(100),
  estado               SMALLINT DEFAULT 1,
  creado_en            TIMESTAMPTZ DEFAULT NOW()
);

-- 8. CATEGORIAS
CREATE TABLE categorias (
  id_categoria SERIAL PRIMARY KEY,
  nombre       VARCHAR(60) NOT NULL UNIQUE,
  descripcion  VARCHAR(200),
  icono        VARCHAR(50)
);

-- 9. PRODUCTOS
CREATE TABLE productos (
  id_producto    SERIAL PRIMARY KEY,
  codigo         VARCHAR(20) UNIQUE,
  nombre         VARCHAR(150) NOT NULL,
  descripcion    VARCHAR(300),
  id_categoria   INT NOT NULL REFERENCES categorias(id_categoria),
  id_proveedor   INT REFERENCES proveedores(id_proveedor),
  precio_compra  NUMERIC(12,2) DEFAULT 0,
  precio_venta   NUMERIC(12,2) NOT NULL,
  stock          INT DEFAULT 0,
  stock_minimo   INT DEFAULT 5,
  presentacion   VARCHAR(50),
  imagen         VARCHAR(500),            -- nombre de archivo en /img  o URL completa (Vercel Blob)
  estado         SMALLINT DEFAULT 1,
  creado_por     INT REFERENCES usuarios(id_usuario),
  creado_en      TIMESTAMPTZ DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER trg_productos_upd BEFORE UPDATE ON productos
  FOR EACH ROW EXECUTE FUNCTION set_actualizado_en();

-- 10. COMPRAS (a proveedores)
CREATE TABLE compras (
  id_compra      SERIAL PRIMARY KEY,
  numero_factura VARCHAR(30) UNIQUE,
  id_proveedor   INT NOT NULL REFERENCES proveedores(id_proveedor),
  id_usuario     INT NOT NULL REFERENCES usuarios(id_usuario),
  fecha_compra   TIMESTAMPTZ DEFAULT NOW(),
  subtotal       NUMERIC(12,2) DEFAULT 0,
  impuestos      NUMERIC(12,2) DEFAULT 0,
  total          NUMERIC(12,2) DEFAULT 0,
  estado         VARCHAR(10) DEFAULT 'pendiente' CHECK (estado IN ('pendiente','pagada','anulada')),
  observaciones  VARCHAR(255)
);

-- 11. DETALLE DE COMPRAS
CREATE TABLE compra_detalle (
  id_detalle      SERIAL PRIMARY KEY,
  id_compra       INT NOT NULL REFERENCES compras(id_compra) ON DELETE CASCADE,
  id_producto     INT NOT NULL REFERENCES productos(id_producto),
  cantidad        INT NOT NULL,
  precio_unitario NUMERIC(12,2) NOT NULL,
  subtotal        NUMERIC(12,2) NOT NULL
);

-- 12. VENTAS (a clientes)
CREATE TABLE ventas (
  id_venta            SERIAL PRIMARY KEY,
  numero_factura      VARCHAR(30) UNIQUE,
  id_cliente          INT NOT NULL REFERENCES clientes(id_cliente),
  id_usuario_registra INT REFERENCES usuarios(id_usuario),
  fecha_venta         TIMESTAMPTZ DEFAULT NOW(),
  subtotal            NUMERIC(12,2) DEFAULT 0,
  impuestos           NUMERIC(12,2) DEFAULT 0,
  total               NUMERIC(12,2) DEFAULT 0,
  metodo_pago         VARCHAR(15) DEFAULT 'efectivo' CHECK (metodo_pago IN ('efectivo','tarjeta','transferencia','contraentrega')),
  estado              VARCHAR(10) DEFAULT 'pendiente' CHECK (estado IN ('pendiente','pagada','enviada','entregada','anulada'))
);

-- 13. DETALLE DE VENTAS
CREATE TABLE venta_detalle (
  id_detalle      SERIAL PRIMARY KEY,
  id_venta        INT NOT NULL REFERENCES ventas(id_venta) ON DELETE CASCADE,
  id_producto     INT NOT NULL REFERENCES productos(id_producto),
  cantidad        INT NOT NULL,
  precio_unitario NUMERIC(12,2) NOT NULL,
  subtotal        NUMERIC(12,2) NOT NULL
);

-- ÍNDICES
CREATE INDEX idx_productos_categoria ON productos(id_categoria);
CREATE INDEX idx_productos_proveedor ON productos(id_proveedor);
CREATE INDEX idx_ventas_cliente      ON ventas(id_cliente);
CREATE INDEX idx_ventas_fecha        ON ventas(fecha_venta);
CREATE INDEX idx_compras_proveedor   ON compras(id_proveedor);
CREATE INDEX idx_compras_fecha       ON compras(fecha_compra);

-- ============================================================================
-- DATOS INICIALES
-- ============================================================================
INSERT INTO roles (nombre_rol, descripcion) VALUES
('admin',    'Administrador con acceso total al sistema'),
('empleado', 'Empleado con permisos operativos limitados'),
('cliente',  'Cliente de la tienda virtual');

INSERT INTO permisos (nombre_permiso, modulo, descripcion) VALUES
('productos.ver','productos','Ver productos'),
('productos.crear','productos','Crear productos'),
('productos.editar','productos','Editar productos'),
('productos.eliminar','productos','Eliminar productos'),
('proveedores.ver','proveedores','Ver proveedores'),
('proveedores.crear','proveedores','Crear proveedores'),
('proveedores.editar','proveedores','Editar proveedores'),
('proveedores.eliminar','proveedores','Eliminar proveedores'),
('compras.ver','compras','Ver compras'),
('compras.crear','compras','Registrar compras'),
('compras.editar','compras','Editar compras'),
('compras.eliminar','compras','Anular/eliminar compras'),
('compras.imprimir','compras','Imprimir factura de compra'),
('ventas.ver','ventas','Ver ventas'),
('ventas.crear','ventas','Registrar ventas'),
('ventas.imprimir','ventas','Imprimir factura de venta'),
('usuarios.ver','usuarios','Ver usuarios'),
('usuarios.crear','usuarios','Crear usuarios'),
('usuarios.editar','usuarios','Editar usuarios'),
('usuarios.eliminar','usuarios','Eliminar usuarios'),
('reportes.ver','reportes','Ver reportes'),
('reportes.descargar','reportes','Descargar reportes PDF/Excel');

-- admin: todos los permisos
INSERT INTO rol_permisos (id_rol, id_permiso)
SELECT (SELECT id_rol FROM roles WHERE nombre_rol='admin'), id_permiso FROM permisos;

-- empleado: operativos
INSERT INTO rol_permisos (id_rol, id_permiso)
SELECT (SELECT id_rol FROM roles WHERE nombre_rol='empleado'), id_permiso FROM permisos
WHERE nombre_permiso IN (
  'productos.ver','productos.crear','productos.editar',
  'proveedores.ver','proveedores.crear','proveedores.editar',
  'compras.ver','compras.crear','compras.imprimir',
  'ventas.ver','ventas.crear','ventas.imprimir',
  'reportes.ver','reportes.descargar');

-- cliente
INSERT INTO rol_permisos (id_rol, id_permiso)
SELECT (SELECT id_rol FROM roles WHERE nombre_rol='cliente'), id_permiso FROM permisos
WHERE nombre_permiso IN ('ventas.ver','ventas.imprimir','reportes.ver','reportes.descargar');

INSERT INTO categorias (nombre, descripcion, icono) VALUES
('Hogar',         'Desinfectantes, cocina y limpieza del hogar', 'home'),
('Mascotas',      'Perfumes y cuidado especializado para mascotas', 'paw'),
('Aseo Personal', 'Jabones y productos de higiene personal', 'droplet'),
('Lavandería',    'Suavizantes y detergentes para ropa', 'shirt'),
('Industriales',  'Productos de aseo para uso industrial e institucional', 'factory');

-- Admin por defecto:  admin@alfalimpieza.co  /  Admin123!   (¡cámbiala después del primer ingreso!)
-- El hash bcrypt ($2a$) lo genera pgcrypto y es compatible con bcryptjs del backend.
INSERT INTO usuarios (nombre, apellido, correo, contrasena, id_rol, estado)
VALUES ('Admin', 'Alfa', 'admin@alfalimpieza.co', crypt('Admin123!', gen_salt('bf', 10)), 1, 1);

INSERT INTO proveedores (nombre_empresa, nit, nombre_contacto, telefono, correo, direccion, ciudad, categoria_suministro)
VALUES ('Química Industrial S.A.S', '900123456-1', 'Carlos Ramírez', '3005551234', 'ventas@quimicaindustrial.com', 'Cra 45 #10-20', 'Medellín', 'Industriales');

-- Productos de ejemplo (imagen = nombre del archivo en frontend/public/img)
INSERT INTO productos (codigo, nombre, descripcion, id_categoria, precio_compra, precio_venta, stock, presentacion, imagen) VALUES
('ALF-01','Suavizante Lavanda Premium','Suaviza y perfuma tu ropa con esencia de lavanda',
  (SELECT id_categoria FROM categorias WHERE nombre='Lavandería'), 12000, 18900, 50, '1000 ml', 'Suavizante_textil.jpeg'),
('ALF-02','Suavizante Brisa Marina','Fragancia detergente líquido con los mejores ingredientes',
  (SELECT id_categoria FROM categorias WHERE nombre='Lavandería'), 10000, 15500, 40, '1000 ml', 'Detergente_liquido.jpeg'),
('ALF-03','Limpido Pino Concentrado','Desinfectante multiusos con fragancia a pino natural',
  (SELECT id_categoria FROM categorias WHERE nombre='Hogar'), 7000, 10900, 60, '2000 ml', 'Pastillas limpiadoras.jpeg'),
('ALF-04','Limpido Limón Fresh','Limpia y desinfecta con aroma cítrico duradero',
  (SELECT id_categoria FROM categorias WHERE nombre='Hogar'), 6000, 9500, 55, '1000 ml', 'Limpia vidrios.jpeg'),
('ALF-05','Jabón Manos Antibacterial','Fórmula antibacterial con aloe vera para manos suaves',
  (SELECT id_categoria FROM categorias WHERE nombre='Aseo Personal'), 5000, 8000, 70, '500 ml', 'Jabon corporal.jpeg'),
('ALF-06','Jabón Manos Rosas','Jabón líquido con extracto de rosas y glicerina',
  (SELECT id_categoria FROM categorias WHERE nombre='Aseo Personal'), 7500, 11500, 45, '500 ml', 'Cepillo multifuncional.jpeg'),
('ALF-07','Lava Vajillas Gel Limón','Elimina grasa difícil con fórmula gel concentrada',
  (SELECT id_categoria FROM categorias WHERE nombre='Hogar'), 5000, 7800, 65, '750 ml', 'Lava loza.jpeg'),
('ALF-09','Perfume Mascotas Talco','Fragancia suave especialmente formulada para mascotas',
  (SELECT id_categoria FROM categorias WHERE nombre='Mascotas'), 14000, 22000, 30, '250 ml', 'Perfume cat dog.jpeg'),
('ALF-13','Desinfectante Industrial Concentrado','Alto poder desinfectante para uso institucional e industrial',
  (SELECT id_categoria FROM categorias WHERE nombre='Industriales'), 18000, 27500, 25, '5000 ml', 'Desengrasante Multiusos.jpeg');
