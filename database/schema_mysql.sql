-- ============================================================================
--  BASE DE DATOS: tienda_alfa
--  Proyecto: Tienda Alfa - El Poder de la Limpieza
--  Motor: MySQL 8.x  (usar con MySQL Workbench)
-- ============================================================================

DROP DATABASE IF EXISTS tienda_alfa;
CREATE DATABASE tienda_alfa CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tienda_alfa;

-- ============================================================================
-- 1. ROLES
-- ============================================================================
CREATE TABLE roles (
  id_rol       INT AUTO_INCREMENT PRIMARY KEY,
  nombre_rol   VARCHAR(50)  NOT NULL UNIQUE,   -- admin, empleado, cliente
  descripcion  VARCHAR(150),
  estado       TINYINT(1) DEFAULT 1,
  creado_en    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================================
-- 2. PERMISOS
-- ============================================================================
CREATE TABLE permisos (
  id_permiso    INT AUTO_INCREMENT PRIMARY KEY,
  nombre_permiso VARCHAR(80) NOT NULL UNIQUE,  -- ej: productos.crear, compras.eliminar
  modulo        VARCHAR(50) NOT NULL,          -- productos, proveedores, compras, usuarios, reportes
  descripcion   VARCHAR(150)
) ENGINE=InnoDB;

-- ============================================================================
-- 3. RELACIÓN ROLES <-> PERMISOS (N:M)
-- ============================================================================
CREATE TABLE rol_permisos (
  id_rol     INT NOT NULL,
  id_permiso INT NOT NULL,
  PRIMARY KEY (id_rol, id_permiso),
  FOREIGN KEY (id_rol) REFERENCES roles(id_rol) ON DELETE CASCADE,
  FOREIGN KEY (id_permiso) REFERENCES permisos(id_permiso) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================================
-- 4. USUARIOS (tabla base para admin, empleado y cliente)
-- ============================================================================
CREATE TABLE usuarios (
  id_usuario     INT AUTO_INCREMENT PRIMARY KEY,
  nombre         VARCHAR(100) NOT NULL,
  apellido       VARCHAR(100) NOT NULL,
  correo         VARCHAR(150) NOT NULL UNIQUE,
  contrasena     VARCHAR(255) NOT NULL,      -- hash bcrypt
  telefono       VARCHAR(20),
  direccion      VARCHAR(200),
  id_rol         INT NOT NULL,
  estado         TINYINT(1) DEFAULT 1,       -- 1 activo, 0 inactivo
  foto_perfil    VARCHAR(255),
  ultimo_login   DATETIME,
  creado_en      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (id_rol) REFERENCES roles(id_rol)
) ENGINE=InnoDB;

-- ============================================================================
-- 5. CLIENTES (extiende usuarios con rol cliente)
-- ============================================================================
CREATE TABLE clientes (
  id_cliente     INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario     INT NOT NULL UNIQUE,
  tipo_documento ENUM('CC','CE','TI','NIT','PAS') DEFAULT 'CC',
  documento      VARCHAR(30) UNIQUE,
  ciudad         VARCHAR(80),
  fecha_nacimiento DATE,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================================
-- 6. EMPLEADOS (extiende usuarios con rol empleado)
-- ============================================================================
CREATE TABLE empleados (
  id_empleado    INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario     INT NOT NULL UNIQUE,
  cargo          VARCHAR(80),
  salario        DECIMAL(12,2),
  fecha_ingreso  DATE,
  id_supervisor  INT NULL,
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
  FOREIGN KEY (id_supervisor) REFERENCES empleados(id_empleado)
) ENGINE=InnoDB;

-- ============================================================================
-- 7. PROVEEDORES
-- ============================================================================
CREATE TABLE proveedores (
  id_proveedor   INT AUTO_INCREMENT PRIMARY KEY,
  nombre_empresa VARCHAR(150) NOT NULL,
  nit            VARCHAR(30) UNIQUE,
  nombre_contacto VARCHAR(100),
  telefono       VARCHAR(20),
  correo         VARCHAR(150),
  direccion      VARCHAR(200),
  ciudad         VARCHAR(80),
  categoria_suministro VARCHAR(100),   -- Hogar, Mascotas, Aseo Personal, Lavandería, Industriales
  estado         TINYINT(1) DEFAULT 1,
  creado_en      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================================
-- 8. CATEGORIAS DE PRODUCTO
-- ============================================================================
CREATE TABLE categorias (
  id_categoria INT AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(60) NOT NULL UNIQUE,   -- Hogar, Mascotas, Aseo Personal, Lavandería, Industriales
  descripcion  VARCHAR(200),
  icono        VARCHAR(50)
) ENGINE=InnoDB;

-- ============================================================================
-- 9. PRODUCTOS
-- ============================================================================
CREATE TABLE productos (
  id_producto   INT AUTO_INCREMENT PRIMARY KEY,
  codigo        VARCHAR(20) UNIQUE,
  nombre        VARCHAR(150) NOT NULL,
  descripcion   VARCHAR(300),
  id_categoria  INT NOT NULL,
  id_proveedor  INT,
  precio_compra DECIMAL(12,2) DEFAULT 0,
  precio_venta  DECIMAL(12,2) NOT NULL,
  stock         INT DEFAULT 0,
  stock_minimo  INT DEFAULT 5,
  presentacion  VARCHAR(50),         -- ej: 1000 ml, 500 g
  imagen        VARCHAR(255),
  estado        TINYINT(1) DEFAULT 1,
  creado_por    INT,                 -- id_usuario que lo creó
  creado_en     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria),
  FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor),
  FOREIGN KEY (creado_por) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

-- ============================================================================
-- 10. COMPRAS (a proveedores) - encabezado
-- ============================================================================
CREATE TABLE compras (
  id_compra     INT AUTO_INCREMENT PRIMARY KEY,
  numero_factura VARCHAR(30) UNIQUE,
  id_proveedor  INT NOT NULL,
  id_usuario    INT NOT NULL,        -- empleado/admin que registra la compra
  fecha_compra  DATETIME DEFAULT CURRENT_TIMESTAMP,
  subtotal      DECIMAL(12,2) DEFAULT 0,
  impuestos     DECIMAL(12,2) DEFAULT 0,
  total         DECIMAL(12,2) DEFAULT 0,
  estado        ENUM('pendiente','pagada','anulada') DEFAULT 'pendiente',
  observaciones VARCHAR(255),
  FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor),
  FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

-- ============================================================================
-- 11. DETALLE DE COMPRAS
-- ============================================================================
CREATE TABLE compra_detalle (
  id_detalle    INT AUTO_INCREMENT PRIMARY KEY,
  id_compra     INT NOT NULL,
  id_producto   INT NOT NULL,
  cantidad      INT NOT NULL,
  precio_unitario DECIMAL(12,2) NOT NULL,
  subtotal      DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (id_compra) REFERENCES compras(id_compra) ON DELETE CASCADE,
  FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
) ENGINE=InnoDB;

-- ============================================================================
-- 12. VENTAS (a clientes) - encabezado / factura de venta
-- ============================================================================
CREATE TABLE ventas (
  id_venta       INT AUTO_INCREMENT PRIMARY KEY,
  numero_factura VARCHAR(30) UNIQUE,
  id_cliente     INT NOT NULL,
  id_usuario_registra INT,           -- empleado que atendió (null si autoservicio web)
  fecha_venta    DATETIME DEFAULT CURRENT_TIMESTAMP,
  subtotal       DECIMAL(12,2) DEFAULT 0,
  impuestos      DECIMAL(12,2) DEFAULT 0,
  total          DECIMAL(12,2) DEFAULT 0,
  metodo_pago    ENUM('efectivo','tarjeta','transferencia','contraentrega') DEFAULT 'efectivo',
  estado         ENUM('pendiente','pagada','enviada','entregada','anulada') DEFAULT 'pendiente',
  FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente),
  FOREIGN KEY (id_usuario_registra) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

-- ============================================================================
-- 13. DETALLE DE VENTAS
-- ============================================================================
CREATE TABLE venta_detalle (
  id_detalle    INT AUTO_INCREMENT PRIMARY KEY,
  id_venta      INT NOT NULL,
  id_producto   INT NOT NULL,
  cantidad      INT NOT NULL,
  precio_unitario DECIMAL(12,2) NOT NULL,
  subtotal      DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (id_venta) REFERENCES ventas(id_venta) ON DELETE CASCADE,
  FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
) ENGINE=InnoDB;

-- ============================================================================
-- ÍNDICES ÚTILES
-- ============================================================================
CREATE INDEX idx_productos_categoria ON productos(id_categoria);
CREATE INDEX idx_productos_proveedor ON productos(id_proveedor);
CREATE INDEX idx_ventas_cliente ON ventas(id_cliente);
CREATE INDEX idx_ventas_fecha ON ventas(fecha_venta);
CREATE INDEX idx_compras_proveedor ON compras(id_proveedor);
CREATE INDEX idx_compras_fecha ON compras(fecha_compra);

-- ============================================================================
-- DATOS INICIALES: ROLES
-- ============================================================================
INSERT INTO roles (nombre_rol, descripcion) VALUES
('admin',    'Administrador con acceso total al sistema'),
('empleado', 'Empleado con permisos operativos limitados'),
('cliente',  'Cliente de la tienda virtual');

-- ============================================================================
-- DATOS INICIALES: PERMISOS
-- ============================================================================
INSERT INTO permisos (nombre_permiso, modulo, descripcion) VALUES
('productos.ver',      'productos',    'Ver productos'),
('productos.crear',    'productos',    'Crear productos'),
('productos.editar',   'productos',    'Editar productos'),
('productos.eliminar', 'productos',    'Eliminar productos'),
('proveedores.ver',      'proveedores', 'Ver proveedores'),
('proveedores.crear',    'proveedores', 'Crear proveedores'),
('proveedores.editar',   'proveedores', 'Editar proveedores'),
('proveedores.eliminar', 'proveedores', 'Eliminar proveedores'),
('compras.ver',      'compras', 'Ver compras'),
('compras.crear',    'compras', 'Registrar compras'),
('compras.editar',   'compras', 'Editar compras'),
('compras.eliminar', 'compras', 'Anular/eliminar compras'),
('compras.imprimir', 'compras', 'Imprimir factura de compra'),
('ventas.ver',       'ventas',  'Ver ventas'),
('ventas.crear',     'ventas',  'Registrar ventas'),
('ventas.imprimir',  'ventas',  'Imprimir factura de venta'),
('usuarios.ver',      'usuarios', 'Ver usuarios'),
('usuarios.crear',    'usuarios', 'Crear usuarios'),
('usuarios.editar',   'usuarios', 'Editar usuarios'),
('usuarios.eliminar', 'usuarios', 'Eliminar usuarios'),
('reportes.ver',        'reportes', 'Ver reportes'),
('reportes.descargar',  'reportes', 'Descargar reportes PDF/Excel');

-- ============================================================================
-- ASIGNACIÓN DE PERMISOS POR ROL
-- ============================================================================
-- admin: todos los permisos
INSERT INTO rol_permisos (id_rol, id_permiso)
SELECT (SELECT id_rol FROM roles WHERE nombre_rol='admin'), id_permiso FROM permisos;

-- empleado: operativos (sin gestión de usuarios ni eliminar productos/proveedores)
INSERT INTO rol_permisos (id_rol, id_permiso)
SELECT (SELECT id_rol FROM roles WHERE nombre_rol='empleado'), id_permiso
FROM permisos
WHERE nombre_permiso IN (
  'productos.ver','productos.crear','productos.editar',
  'proveedores.ver','proveedores.crear','proveedores.editar',
  'compras.ver','compras.crear','compras.imprimir',
  'ventas.ver','ventas.crear','ventas.imprimir',
  'reportes.ver','reportes.descargar'
);

-- cliente: solo su propia información de ventas/reportes
INSERT INTO rol_permisos (id_rol, id_permiso)
SELECT (SELECT id_rol FROM roles WHERE nombre_rol='cliente'), id_permiso
FROM permisos
WHERE nombre_permiso IN ('ventas.ver','ventas.imprimir','reportes.ver','reportes.descargar');

-- ============================================================================
-- DATOS INICIALES: CATEGORÍAS (según requerimiento)
-- ============================================================================
INSERT INTO categorias (nombre, descripcion, icono) VALUES
('Hogar',         'Desinfectantes, cocina y limpieza del hogar', 'home'),
('Mascotas',      'Perfumes y cuidado especializado para mascotas', 'paw'),
('Aseo Personal', 'Jabones y productos de higiene personal', 'droplet'),
('Lavandería',    'Suavizantes y detergentes para ropa', 'shirt'),
('Industriales',  'Productos de aseo para uso industrial e institucional', 'factory');

-- ============================================================================
-- USUARIO ADMINISTRADOR POR DEFECTO
-- Correo: admin@alfalimpieza.co   Contraseña: Admin123!  (bcrypt hash de ejemplo)
-- IMPORTANTE: el hash debe generarse en backend al ejecutar el seeder (ver backend/src/utils/seed.js)
-- ============================================================================
INSERT INTO usuarios (nombre, apellido, correo, contrasena, id_rol, estado)
VALUES ('Admin', 'Alfa', 'admin@alfalimpieza.co', '$2b$10$X8Q0h6C0m2p8vQeYw1e1Y.NBhz0S4Kx3wq0zqzB9r0Q4E7C3s4bYK', 1, 1);
-- (La contraseña real se debe restablecer ejecutando: node backend/src/utils/seed.js)

-- ============================================================================
-- PRODUCTOS DE EJEMPLO (según catálogo original de Alfa)
-- ============================================================================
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

-- ============================================================================
-- PROVEEDOR DE EJEMPLO
-- ============================================================================
INSERT INTO proveedores (nombre_empresa, nit, nombre_contacto, telefono, correo, direccion, ciudad, categoria_suministro)
VALUES ('Química Industrial S.A.S', '900123456-1', 'Carlos Ramírez', '3005551234', 'ventas@quimicaindustrial.com', 'Cra 45 #10-20', 'Medellín', 'Industriales');

-- ============================================================================
-- FIN DEL SCRIPT
-- ============================================================================
