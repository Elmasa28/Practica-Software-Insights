-- Ejecutar en MySQL Workbench o en el cliente mysql con una cuenta administradora.
-- Cambiar CAMBIA_ESTA_CLAVE_SEGURA por una contraseña segura creada por el alumno.
CREATE DATABASE IF NOT EXISTS inventario_curso
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'inventario_app'@'127.0.0.1'
  IDENTIFIED BY 'CAMBIA_ESTA_CLAVE_SEGURA';
GRANT SELECT, INSERT, UPDATE, DELETE
  ON inventario_curso.* TO 'inventario_app'@'127.0.0.1';

USE inventario_curso;
CREATE TABLE IF NOT EXISTS productos (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  precio DECIMAL(10,2) NOT NULL,
  existencia INT NOT NULL,
  CONSTRAINT chk_precio CHECK (precio >= 0),
  CONSTRAINT chk_existencia CHECK (existencia >= 0)
);
SELECT * FROM productos;
