/**
 * 1. Validasi Form Login Admin
 * @param {string} password - Kata sandi yang dimasukkan oleh pengguna
 * @returns {object} { isValid: boolean, error: string|null }
 */
window.validateLoginForm = function(password) {
    if (!password || password.trim() === '') {
        return { isValid: false, error: 'Kata sandi tidak boleh kosong.' };
    }
    return { isValid: true, error: null };
};

/**
 * 2. Validasi Form Tambah/Edit Produk
 * @param {object} data - Data produk dari form input
 * @returns {object} { isValid: boolean, error: string|null }
 */
window.validateProductForm = function(data) {
    const { title, category, price, size, color, imageUrl, desc } = data;

    if (!title || title.trim() === '') {
        return { isValid: false, error: 'Nama produk wajib diisi.' };
    }
    if (!category || category.trim() === '') {
        return { isValid: false, error: 'Kategori produk wajib dipilih.' };
    }
    
    // Bersihkan format harga (misal hilangkan titik, Rp, spasi jika ada)
    const cleanPrice = price.toString().replace(/[^0-9]/g, '').trim();
    if (!cleanPrice || isNaN(cleanPrice) || parseInt(cleanPrice) <= 0) {
        return { isValid: false, error: 'Harga sewa harus berupa angka positif.' };
    }

    if (!size || size.trim() === '') {
        return { isValid: false, error: 'Ukuran produk wajib diisi.' };
    }
    if (!color || color.trim() === '') {
        return { isValid: false, error: 'Warna produk wajib diisi.' };
    }
    if (!imageUrl || imageUrl.trim() === '') {
        return { isValid: false, error: 'Gambar Utama wajib diisi.' };
    }
    if (!desc || desc.trim() === '') {
        return { isValid: false, error: 'Deskripsi produk wajib diisi.' };
    }

    return { isValid: true, error: null };
};

/**
 * 3. Validasi Form Testimoni Pelanggan
 * @param {object} data - Data testimoni dari form input
 * @returns {object} { isValid: boolean, error: string|null }
 */
window.validateTestimonialForm = function(data) {
    const { name, rating, message } = data;

    if (!name || name.trim() === '') {
        return { isValid: false, error: 'Nama lengkap wajib diisi.' };
    }
    if (name.trim().length < 3) {
        return { isValid: false, error: 'Nama lengkap minimal 3 karakter.' };
    }
    if (!rating || isNaN(rating) || rating < 1 || rating > 5) {
        return { isValid: false, error: 'Penilaian (bintang) harus berkisar antara 1 sampai 5.' };
    }
    if (!message || message.trim() === '') {
        return { isValid: false, error: 'Pesan ulasan wajib diisi.' };
    }
    if (message.trim().length < 5) {
        return { isValid: false, error: 'Ulasan terlalu pendek (minimal 5 karakter).' };
    }

    return { isValid: true, error: null };
};
