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
