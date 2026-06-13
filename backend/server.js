const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../frontend/assets/images/products');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Storage Configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, 'upload-' + uniqueSuffix + ext);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB per file
});

// Database Connection
const dbPath = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
    } else {
        console.log('Connected to SQLite database.');
        // Run database initialization automatically if tables do not exist
        initializeDatabaseSchema();
    }
});

function initializeDatabaseSchema() {
    db.serialize(() => {
        db.run(`
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT UNIQUE NOT NULL,
                desc TEXT NOT NULL,
                price TEXT NOT NULL,
                imageUrl TEXT NOT NULL,
                images TEXT NOT NULL,
                category TEXT NOT NULL,
                status TEXT NOT NULL,
                size TEXT NOT NULL,
                color TEXT NOT NULL
            )
        `);
        db.run(`
            CREATE TABLE IF NOT EXISTS testimonials (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                rating INTEGER NOT NULL,
                message TEXT NOT NULL,
                status TEXT DEFAULT 'pending',
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
    });
}

// Admin Password (Hardcoded for simplicity)
const ADMIN_PASSWORD = 'admin';

// API: UPLOAD IMAGES
app.post('/api/upload', upload.array('photos', 4), (req, res) => {
    const password = req.headers['x-admin-password'];
    if (password !== ADMIN_PASSWORD) {
        if (req.files) {
            req.files.forEach(file => {
                fs.unlink(file.path, () => {});
            });
        }
        return res.status(401).json({ error: 'Unauthorized: Invalid password' });
    }

    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: 'No files uploaded' });
    }

    const filePaths = req.files.map(file => `assets/images/products/${file.filename}`);
    res.json({ success: true, paths: filePaths });
});

/* =====================================================================
   API: PRODUCTS
   ===================================================================== */

// GET all products
app.get('/api/products', (req, res) => {
    db.all(`SELECT * FROM products`, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        // Parse images JSON string
        const products = rows.map(row => ({
            ...row,
            images: JSON.parse(row.images)
        }));
        res.json(products);
    });
});

// GET single product by ID
app.get('/api/products/:id', (req, res) => {
    db.get(`SELECT * FROM products WHERE id = ?`, [req.params.id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Product not found' });
        }
        row.images = JSON.parse(row.images);
        res.json(row);
    });
});

// POST new product (Admin)
app.post('/api/products', (req, res) => {
    const { title, desc, price, imageUrl, images, category, status, size, color, password } = req.body;
    
    if (password !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized: Invalid password' });
    }

    if (!title || !desc || !price || !imageUrl || !category || !status || !size || !color) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const imagesStr = JSON.stringify(images || [imageUrl]);

    const sql = `INSERT INTO products (title, desc, price, imageUrl, images, category, status, size, color)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const params = [title, desc, price, imageUrl, imagesStr, category, status, size, color];

    db.run(sql, params, function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ id: this.lastID, message: 'Product added successfully' });
    });
});

// PUT update product (Admin)
app.put('/api/products/:id', (req, res) => {
    const { title, desc, price, imageUrl, images, category, status, size, color, password } = req.body;

    if (password !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized: Invalid password' });
    }

    const imagesStr = JSON.stringify(images || [imageUrl]);

    const sql = `UPDATE products 
                 SET title = ?, desc = ?, price = ?, imageUrl = ?, images = ?, category = ?, status = ?, size = ?, color = ?
                 WHERE id = ?`;
    const params = [title, desc, price, imageUrl, imagesStr, category, status, size, color, req.params.id];

    db.run(sql, params, function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json({ message: 'Product updated successfully' });
    });
});

// DELETE product (Admin)
app.delete('/api/products/:id', (req, res) => {
    const { password } = req.body;

    if (password !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized: Invalid password' });
    }

    db.run(`DELETE FROM products WHERE id = ?`, [req.params.id], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json({ message: 'Product deleted successfully' });
    });
});

/* =====================================================================
   API: TESTIMONIALS
   ===================================================================== */

// GET approved testimonials (Public)
app.get('/api/testimonials', (req, res) => {
    db.all(`SELECT * FROM testimonials WHERE status = 'approved' ORDER BY createdAt DESC`, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// POST new testimonial (Public - defaults to 'pending')
app.post('/api/testimonials', (req, res) => {
    const { name, rating, message } = req.body;

    if (!name || !rating || !message) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const sql = `INSERT INTO testimonials (name, rating, message, status) VALUES (?, ?, ?, 'pending')`;
    db.run(sql, [name, rating, message], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ id: this.lastID, message: 'Testimonial submitted for moderation' });
    });
});

// GET all testimonials (Admin)
app.get('/api/admin/testimonials', (req, res) => {
    const password = req.headers['x-admin-password'];
    if (password !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized: Invalid password' });
    }

    db.all(`SELECT * FROM testimonials ORDER BY createdAt DESC`, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// PUT approve testimonial (Admin)
app.put('/api/admin/testimonials/:id/approve', (req, res) => {
    const { password } = req.body;

    if (password !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized: Invalid password' });
    }

    db.run(`UPDATE testimonials SET status = 'approved' WHERE id = ?`, [req.params.id], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Testimonial not found' });
        }
        res.json({ message: 'Testimonial approved successfully' });
    });
});

// DELETE testimonial (Admin)
app.delete('/api/admin/testimonials/:id', (req, res) => {
    const { password } = req.body;

    if (password !== ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Unauthorized: Invalid password' });
    }

    db.run(`DELETE FROM testimonials WHERE id = ?`, [req.params.id], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Testimonial not found' });
        }
        res.json({ message: 'Testimonial deleted successfully' });
    });
});

// Admin validation login check endpoint
app.post('/api/admin/verify', (req, res) => {
    const { password } = req.body;
    if (password === ADMIN_PASSWORD) {
        res.json({ success: true });
    } else {
        res.status(401).json({ success: false, error: 'Password salah!' });
    }
});

// Route to serve the academic report
app.get('/laporan.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../laporan.html'));
});
app.get('/laporan', (req, res) => {
    res.redirect('/laporan.html');
});

// Handle all other routes by serving index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
