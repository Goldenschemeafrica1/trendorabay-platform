-- Create listings table for user marketplace listings (products & services)
CREATE TABLE IF NOT EXISTS listings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  listing_type ENUM('product', 'service') DEFAULT 'product',
  category VARCHAR(100),
  location VARCHAR(255),
  price DECIMAL(12, 2) DEFAULT 0.00,
  sale_price DECIMAL(12, 2) NULL,
  currency VARCHAR(10) DEFAULT 'KES',
  image_url TEXT,
  status ENUM('draft', 'published', 'promoted', 'archived') DEFAULT 'draft',
  views INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user (user_id),
  INDEX idx_status (status),
  INDEX idx_type (listing_type),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
