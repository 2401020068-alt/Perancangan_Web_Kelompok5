const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
        process.exit(1);
    }
    console.log('Connected to the SQLite database.');
});

db.serialize(() => {
    // 1. Create products table
    db.run(`
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT UNIQUE NOT NULL,
            desc TEXT NOT NULL,
            price TEXT NOT NULL,
            imageUrl TEXT NOT NULL,
            images TEXT NOT NULL, -- JSON array of image strings
            category TEXT NOT NULL,
            status TEXT NOT NULL, -- 'Tersedia (Ready)' atau 'Habis (Tidak Tersedia)'
            size TEXT NOT NULL,
            color TEXT NOT NULL
        )
    `, (err) => {
        if (err) console.error('Error creating products table:', err.message);
    });

    // 2. Create testimonials table
    db.run(`
        CREATE TABLE IF NOT EXISTS testimonials (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            rating INTEGER NOT NULL,
            message TEXT NOT NULL,
            status TEXT DEFAULT 'approved', -- 'pending' atau 'approved'
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) console.error('Error creating testimonials table:', err.message);
    });

    // 3. Seed initial products
    const initialProducts = [
        {
            title: 'Blazer Formal Slimfit',
            desc: 'Pilihan blazer atasan modern yang sangat cocok dikombinasikan untuk acara semiformal maupun kasual panggung.',
            price: 'Rp 40.000',
            imageUrl: 'assets/images/products/atasan merah.png',
            images: JSON.stringify([
                'assets/images/products/atasan merah.png',
                'assets/images/products/atasan cream.png',
                'assets/images/products/atasan merah.png'
            ]),
            category: 'Atasan',
            status: 'Tersedia (Ready)',
            size: 'S, M, L, XL',
            color: 'Merah (Lainnya sesuai stok)'
        },
        {
            title: 'One Set',
            desc: 'Paket stelan lengkap terdiri dari Jas Utama, Celana Bahan Formal, Kain Vest dalam, serta free Cover hanger pengaman.',
            price: 'Rp 100.000',
            imageUrl: 'assets/images/products/oneset abu.png',
            images: JSON.stringify([
                'assets/images/products/oneset abu.png',
                'assets/images/products/oneset abu.png',
                'assets/images/products/oneset abu.png'
            ]),
            category: 'One Set Lengkap',
            status: 'Tersedia (Ready)',
            size: 'S, M, L, XL, XXL',
            color: 'Abu-abu (Lainnya sesuai stok)'
        },
        {
            title: 'Aksesoris Dasi Mewah',
            desc: 'Pelengkap outfit formal berupa dasi kupu-kupu maupun dasi panjang lurus dengan berbagai corak warna mengkilap.',
            price: 'Rp 10.000',
            imageUrl: 'assets/images/products/dasi.png',
            images: JSON.stringify([
                'assets/images/products/dasi.png',
                'assets/images/products/dasi.png',
                'assets/images/products/dasi.png'
            ]),
            category: 'Aksesoris',
            status: 'Tersedia (Ready)',
            size: 'All Size',
            color: 'Berbagai warna tersedia'
        },
        {
            title: 'Sepatu Pantofel Kulit Asli',
            desc: 'Sepatu formal kulit mengkilap dengan busa bagian dalam empuk, tersedia dari nomor ukuran kaki 39 sampai 44.',
            price: 'Rp 45.000',
            imageUrl: 'assets/images/products/sepatu hitam.png',
            images: JSON.stringify([
                'assets/images/products/sepatu hitam.png',
                'assets/images/products/sepatu hitam.png',
                'assets/images/products/sepatu hitam.png'
            ]),
            category: 'Sepatu',
            status: 'Tersedia (Ready)',
            size: '39 - 44',
            color: 'Hitam'
        }
    ];

    const stmt = db.prepare(`
        INSERT OR IGNORE INTO products (title, desc, price, imageUrl, images, category, status, size, color)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    initialProducts.forEach(p => {
        stmt.run(p.title, p.desc, p.price, p.imageUrl, p.images, p.category, p.status, p.size, p.color);
    });
    stmt.finalize();

    // 4. Seed initial testimonials
    const initialTestimonials = [
        {
            name: 'Rian W.',
            rating: 5,
            message: 'Jasnya bagus sekali, pas di badan dan bahannya sangat premium!',
            status: 'approved'
        },
        {
            name: 'Ahmad F.',
            rating: 5,
            message: 'Sangat terbantu untuk wisuda kemarin. Respon adminnya juga cepat.',
            status: 'approved'
        },
        {
            name: 'Dwi K.',
            rating: 4,
            message: 'Sewa setelan jas lengkap di sini sangat memuaskan, harganya terjangkau.',
            status: 'approved'
        }
    ];

    const stmtTesti = db.prepare(`
        INSERT OR IGNORE INTO testimonials (name, rating, message, status)
        VALUES (?, ?, ?, ?)
    `);

    initialTestimonials.forEach(t => {
        // Simple check to prevent duplicates if we re-run
        db.get(`SELECT id FROM testimonials WHERE name = ? AND message = ?`, [t.name, t.message], (err, row) => {
            if (!row) {
                stmtTesti.run(t.name, t.rating, t.message, t.status);
            }
        });
    });
    // We can't finalize stmtTesti immediately because of async db.get, but Node exit will clean up.
    
    console.log('Database initialized and seeded successfully.');
});
