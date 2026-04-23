const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'kevlify.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database ' + dbPath + ': ' + err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initDb();
    }
});

function initDb() {
    db.serialize(() => {
        db.run(`CREATE TABLE IF NOT EXISTS users (
            user_id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS accounts (
            account_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            service_name TEXT NOT NULL,
            account_email TEXT,
            secret_key TEXT NOT NULL,
            algorithm TEXT DEFAULT 'SHA1',
            digits INTEGER DEFAULT 6,
            period INTEGER DEFAULT 30,
            image TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
        )`, (err) => {
            if (err) {
                console.error("Error creating accounts table:", err);
            } else {
                db.get("SELECT count(*) as count FROM users", (err, row) => {
                    if (row && row.count === 0) {
                        console.log("Seeding initial data...");
                        const stmtUser = db.prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)");
                        stmtUser.run('benjamin@example.com', 'hashedpassword123');
                        stmtUser.finalize();

                        const stmtAcc = db.prepare("INSERT INTO accounts (user_id, service_name, account_email, secret_key, image) VALUES (?, ?, ?, ?, ?)");
                        stmtAcc.run(1, 'Amazon Pay', 'someone@example.com', 'ABC123XYZ', 'images/icons/amazonpay_dark.png');
                        stmtAcc.finalize();
                    }
                });
            }
        });
    });
}

module.exports = db;
