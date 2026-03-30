-- Create the database if it doesn't exist
CREATE DATABASE IF NOT EXISTS puskita_apotek;

-- Use the database
USE puskita_apotek;

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'pharmacist',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Medicines table
CREATE TABLE IF NOT EXISTS medicines (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  stock DECIMAL(10,2) NOT NULL DEFAULT 0,
  minimum_stock DECIMAL(10,2) NOT NULL DEFAULT 0,
  unit VARCHAR(20) NOT NULL,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Prescriptions table (synced from doctor service)
CREATE TABLE IF NOT EXISTS prescriptions (
  id INT NOT NULL PRIMARY KEY,
  patient_id INT NOT NULL,
  patient_name VARCHAR(100) NOT NULL,
  doctor_id INT NOT NULL,
  doctor_name VARCHAR(100) NOT NULL,
  medical_record_id INT NOT NULL,
  diagnosis TEXT,
  notes TEXT,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Prescription items table
CREATE TABLE IF NOT EXISTS prescription_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  prescription_id INT NOT NULL,
  medicine_id INT NOT NULL,
  medicine_name VARCHAR(100) NOT NULL,
  medicine_unit VARCHAR(20) NOT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  dosage VARCHAR(100),
  instructions TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (prescription_id) REFERENCES prescriptions(id) ON DELETE CASCADE,
  FOREIGN KEY (medicine_id) REFERENCES medicines(id)
);

-- Insert sample medicines
INSERT INTO medicines (name, description, stock, minimum_stock, unit, price) VALUES
('Paracetamol', 'Pain reliever and fever reducer', 100, 20, 'tablet', 5000),
('Amoxicillin', 'Antibiotic', 50, 10, 'capsule', 12000),
('Ibuprofen', 'NSAID pain reliever', 80, 15, 'tablet', 7500),
('Ciprofloxacin', 'Antibiotic', 40, 8, 'tablet', 15000),
('Omeprazole', 'Proton pump inhibitor for acid reflux', 60, 12, 'capsule', 20000),
('Simvastatin', 'Cholesterol medication', 45, 10, 'tablet', 25000),
('Metformin', 'Diabetes medication', 70, 15, 'tablet', 18000),
('Amlodipine', 'Blood pressure medication', 55, 12, 'tablet', 22000),
('Loratadine', 'Antihistamine for allergies', 90, 18, 'tablet', 6000),
('Aspirin', 'Pain reliever and blood thinner', 120, 25, 'tablet', 4000);

-- Insert sample user (Password: admin123)
INSERT INTO users (username, password, name, role) VALUES
('apoteker', '$2b$10$3wqPkSaVXpLB3mhOYGNE5.qZIPDIQvALXz5N8Cc1otKQw5hKzQzcy', 'Apoteker Utama', 'pharmacist'); 