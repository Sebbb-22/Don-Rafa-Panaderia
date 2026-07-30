-- ============================================================
-- Panadería Don Rafa - POS & Inventory System
-- Database Schema
-- Consolidated from ER diagrams: Sprint #4, Sprint #5, Sprint #6
-- ============================================================

CREATE DATABASE IF NOT EXISTS donrafa_pos CHARACTER SET utf8mb4;
USE donrafa_pos;

-- ----------------------------------------------------------
-- USERS  (Sprint #6 version: adds full_name and is_active)
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    user_id       INT AUTO_INCREMENT PRIMARY KEY,
    full_name     VARCHAR(100) NOT NULL,
    username      VARCHAR(20)  NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          ENUM('admin', 'cashier') NOT NULL,
    email         VARCHAR(100) NOT NULL UNIQUE,
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------
-- PRODUCTS  (Sprint #4 version: category, min_stock_alert)
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
    product_id      INT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    price           DECIMAL(10,2) NOT NULL,
    stock           INT NOT NULL DEFAULT 0,
    category        VARCHAR(50)  NOT NULL,
    description     VARCHAR(255),
    min_stock_alert INT NOT NULL DEFAULT 5,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------
-- SALES  (Sprint #4 version: payment fields)
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS sales (
    sale_id      INT AUTO_INCREMENT PRIMARY KEY,
    user_id      INT NOT NULL,
    sale_date    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_type ENUM('cash', 'card') NOT NULL,
    amount_paid  DECIMAL(10,2),
    change_given DECIMAL(10,2),
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- ----------------------------------------------------------
-- SALE_DETAILS
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS sale_details (
    detail_id  INT AUTO_INCREMENT PRIMARY KEY,
    sale_id    INT NOT NULL,
    product_id INT NOT NULL,
    quantity   INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (sale_id) REFERENCES sales(sale_id),
    FOREIGN KEY (product_id) REFERENCES products(product_id)
);

-- ----------------------------------------------------------
-- ALERTS  (low stock notifications)
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS alerts (
    alert_id   INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    alert_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    stock_level INT NOT NULL,
    resolved   BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (product_id) REFERENCES products(product_id)
);

-- ----------------------------------------------------------
-- REPORTS  (persisted generated reports)
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS reports (
    report_id     INT AUTO_INCREMENT PRIMARY KEY,
    report_type   ENUM('daily', 'weekly') NOT NULL,
    date_from     DATE NOT NULL,
    date_to       DATE NOT NULL,
    total_sales   INT NOT NULL,
    total_revenue DECIMAL(10,2) NOT NULL,
    generated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------
-- Seed data: one admin user (password: Panad3ria!)
-- Hash generated with bcrypt cost factor 10
-- ----------------------------------------------------------
INSERT INTO users (full_name, username, password_hash, role, email, is_active)
VALUES ('Administrador Principal', 'admin01', '$2b$10$28xdubchZM6ma0OLEbyLNuAYzT2NY/4Ngk5y8WK.R3b.mt1Y10egC', 'admin', 'admin@panaderia.mx', TRUE)
ON DUPLICATE KEY UPDATE username = username;

-- ----------------------------------------------------------
-- Seed data: 10 products (3 with low stock)
-- ----------------------------------------------------------
INSERT INTO products (name, price, stock, category, description, min_stock_alert) VALUES
('Concha',            8.50,  120, 'Pan Dulce',    'Pan dulce con costra de azúcar',          10),
('Cuerno de mantequilla', 7.00, 80, 'Pan Dulce', 'Cuerno hojaldrado con mantequilla',       10),
('Bolillo',           3.50,  200, 'Pan Salado',   'Pan blanco de mesa',                      15),
('Telera',            4.00,  150, 'Pan Salado',   'Pan para tortas y sandwiches',            15),
('Croissant',        12.00,   3,  'Pan Dulce',    'Croissant de mantequilla importado',      10),
('Pay de queso',     35.00,   2,  'Pasteles',     'Pay individual de queso con base de galleta', 5),
('Dona glaseada',     9.00,  60,  'Pan Dulce',    'Dona con glaseado de azúcar',             10),
('Baguette',         18.00,  40,  'Pan Salado',   'Baguette artesanal de masa madre',        8),
('Muffin de arándano',14.00,  4,  'Pasteles',     'Muffin individual con arándanos frescos', 5),
('Rebanada de pastel',22.00, 30,  'Pasteles',     'Rebanada de pastel del día',              5)
ON DUPLICATE KEY UPDATE name = name;

-- ----------------------------------------------------------
-- Seed data: alerts for low-stock products (IDs 5, 6, 9)
-- ----------------------------------------------------------
INSERT INTO alerts (product_id, stock_level, resolved) VALUES
(5, 3,  FALSE),
(6, 2,  FALSE),
(9, 4,  FALSE);
