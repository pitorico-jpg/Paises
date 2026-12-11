CREATE DATABASE IF NOT EXISTS Paises_7A
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE Paises_7A;

CREATE TABLE IF NOT EXISTS paises (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  pais_descripcion VARCHAR(100) NOT NULL,
  capital VARCHAR(100) NOT NULL,
  continente VARCHAR(60) NOT NULL,
  poblacion BIGINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_paises_descripcion (pais_descripcion)
);