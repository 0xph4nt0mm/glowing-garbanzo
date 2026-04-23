USE KEVLIFY;

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE accounts (
    account_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    service_name VARCHAR(100) NOT NULL,
    account_email VARCHAR(255),
    secret_key VARCHAR(255) NOT NULL,
    algorithm ENUM('SHA1','SHA256','SHA512') DEFAULT 'SHA1',
    digits INT DEFAULT 6,
    period INT DEFAULT 30,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

INSERT INTO users (email, password_hash)
VALUES ('benjamin@example.com', 'hashedpassword123');

INSERT INTO accounts (user_id, service_name, account_email, secret_key)
VALUES (1, 'Amazon Pay', 'someone@example.com', 'ABC123XYZ');

SELECT * FROM users;
SELECT * FROM accounts WHERE user_id = 1;
