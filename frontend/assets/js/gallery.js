let showAllProducts = false;

window.toggleCategories = function() {
    const btn  = document.getElementById('btnLihatSemua');
    showAllProducts = !showAllProducts;

    if (showAllProducts) {
        btn.innerText = 'Tutup Daftar Produk';
    } else {
        btn.innerText = 'Lihat Semua Produk';
    }

    // Render kembali grid produk dengan limit yang diupdate
    renderProductGrid();
};

/* --------------------------------------------------------------------------
   Cache modal elements
   -------------------------------------------------------------------------- */
let modalEl, modalTitleEl, modalDescEl, modalPriceEl, modalCategoryEl,
    modalStatusEl, modalSizeEl, modalColorEl, modalMainFrameEl, thumbButtons;

// Simpan data produk yang sedang aktif untuk keperluan WA template & arrow navigasi
let activeProducts = [];
let activeProductIndex = 0;
let currentProductImages = [];
let activePhotoIndex = 0;

// Array penampung data produk dari database
const allProducts = [];

async function fetchAndRenderProducts() {
    try {
        const response = await fetch('/api/products');
        const data = await response.json();
        allProducts.length = 0;
        allProducts.push(...data);
        renderProductGrid();
    } catch (err) {
        console.error('Gagal mengambil data produk dari database:', err);
    }
}

function renderProductGrid() {
    const grid = document.getElementById('productGrid');
    if (!grid) return;
    grid.innerHTML = '';

    // Hanya tampilkan 4 produk di awal jika showAllProducts bernilai false
    const productsToRender = showAllProducts ? allProducts : allProducts.slice(0, 4);

    productsToRender.forEach((p) => {
        const originalIndex = allProducts.indexOf(p);
        const li = document.createElement('li');
        // Gunakan lebar flexbox responsif agar produk ganjil/genap otomatis terpusat (center)
        li.className = 'w-[calc(50%-12px)] md:w-[calc(25%-24px)] max-w-[260px] min-w-[140px] sm:min-w-[220px] bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition transform hover:-translate-y-1 flex flex-col';
        
        const priceLabel = p.price.startsWith('Rp') ? p.price : 'Rp ' + p.price;
        const isReady = (p.status.toLowerCase().includes('ready') || p.status.toLowerCase().includes('tersedia')) && !p.status.toLowerCase().includes('tidak') && !p.status.toLowerCase().includes('habis');
        const badgeHtml = isReady 
            ? '' 
            : `<span class="absolute top-2 right-2 bg-red-600 text-white text-[10px] font-black px-2.5 py-1 rounded-md shadow uppercase tracking-wide">Habis</span>`;

        li.innerHTML = `
            <article class="flex flex-col flex-grow">
                <figure class="bg-gray-100 h-48 sm:h-64 flex items-center justify-center relative overflow-hidden m-0">
                    <img src="${p.imageUrl}" alt="${p.title}" class="product-img object-contain w-full h-full" onerror="this.parentElement.innerHTML='<figcaption class=\\'text-gray-400 text-xs font-bold p-4 text-center\\'>[ Foto Produk ${p.category} ]</figcaption>'">
                    ${badgeHtml}
                </figure>
                <div class="p-4 flex flex-col flex-grow text-left">
                    <h3 class="font-bold text-gray-900 text-sm sm:text-base m-0">${p.title}</h3>
                    <p class="text-xs text-red-700 font-extrabold mt-0.5 m-0">Mulai ${priceLabel}</p>
                    <button onclick="openModal(${originalIndex})"
                        class="mt-4 w-full bg-[#991b1b] hover:bg-red-800 text-white text-xs font-bold py-2.5 rounded-xl transition transform hover:-translate-y-0.5 uppercase tracking-wide cursor-pointer">
                        Detail Produk
                    </button>
                </div>
            </article>
        `;
        grid.appendChild(li);
    });
}

async function initModalCache() {
    modalEl          = document.getElementById('productModal');
    modalTitleEl     = document.getElementById('modalTitle');
    modalDescEl      = document.getElementById('modalDesc');
    modalPriceEl     = document.getElementById('modalPrice');
    modalCategoryEl  = document.getElementById('modalCategory');
    modalStatusEl    = document.getElementById('modalStatus');
    modalSizeEl      = document.getElementById('modalSize');
    modalColorEl     = document.getElementById('modalColor');
    modalMainFrameEl = document.getElementById('modalMainFrame');
    thumbButtons     = document.querySelectorAll('.modal-thumb-btn');

    if (modalEl) {
        modalEl.addEventListener('click', function(e) {
            if (e.target === modalEl) {
                closeModal();
            }
        });
    }

    // Load data dari database saat inisialisasi
    await fetchAndRenderProducts();
    await fetchAndRenderTestimonials();
}

document.addEventListener('spaLoaded', initModalCache);

/* --------------------------------------------------------------------------
   Isi konten modal dari object produk
   -------------------------------------------------------------------------- */
function fillModal(p) {
    modalTitleEl.innerText     = p.title;
    modalDescEl.innerText      = p.desc;
    modalPriceEl.innerText     = (p.price.startsWith('Rp') ? p.price : 'Rp ' + p.price) + ' / Hari';
    modalCategoryEl.innerText  = p.category;
    modalStatusEl.innerText    = p.status;
    modalSizeEl.innerText      = p.size;
    modalColorEl.innerText     = p.color;

    // Logika Ketersediaan Barang & Tombol WhatsApp
    const isReady = (p.status.toLowerCase().includes('ready') || p.status.toLowerCase().includes('tersedia')) && !p.status.toLowerCase().includes('tidak') && !p.status.toLowerCase().includes('habis');
    const waLink = document.getElementById('modalWaLink');

    if (isReady) {
        modalStatusEl.className = 'inline-flex items-center gap-1.5 text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md text-xs border border-emerald-100';
        if (waLink) {
            waLink.classList.remove('pointer-events-none', 'opacity-50', 'from-gray-500', 'to-gray-600');
            waLink.classList.add('from-red-700', 'to-red-800', 'hover:from-red-800', 'hover:to-red-900');
            waLink.innerHTML = 'Sewa Sekarang <i class="fa-brands fa-whatsapp text-lg"></i>';
            waLink.style.cursor = 'pointer';
            
            const msg = encodeURIComponent(
                'Halo Kak, saya tertarik menyewa *' + p.title + '*\n' +
                'Kategori  : ' + p.category + '\n' +
                'Harga     : ' + p.price + ' / Hari\n' +
                'Ukuran    : ' + p.size + '\n\n' +
                'Apakah stok masih tersedia? Terima kasih 🙏'
            );
            waLink.href = 'https://wa.me/6283152347759?text=' + msg;
        }
    } else {
        modalStatusEl.className = 'inline-flex items-center gap-1.5 text-red-700 font-semibold bg-red-50 px-2 py-0.5 rounded-md text-xs border border-red-100';
        if (waLink) {
            waLink.classList.add('pointer-events-none', 'opacity-50', 'from-gray-500', 'to-gray-600');
            waLink.classList.remove('from-red-700', 'to-red-800', 'hover:from-red-800', 'hover:to-red-900');
            waLink.innerHTML = 'Stok Habis <i class="fa-solid fa-ban text-lg"></i>';
            waLink.style.cursor = 'not-allowed';
            waLink.href = '#';
        }
    }

    // Parse image list
    let imgs = [];
    try {
        imgs = typeof p.images === 'string' ? JSON.parse(p.images) : p.images;
    } catch (e) {
        imgs = p.images || [p.imageUrl];
    }
    if (!Array.isArray(imgs)) imgs = [p.imageUrl];

    // Simpan gambar valid saja ke list gambar saat ini
    currentProductImages = imgs.filter(img => img && img.trim() !== '');
    if (currentProductImages.length === 0) {
        currentProductImages = [p.imageUrl];
    }
    activePhotoIndex = 0;

    // Tampilkan / sembunyikan tombol navigasi chevron jika foto hanya 1
    const prevBtn = document.getElementById('modalPrevBtn');
    const nextBtn = document.getElementById('modalNextBtn');
    if (prevBtn && nextBtn) {
        if (currentProductImages.length <= 1) {
            prevBtn.style.display = 'none';
            nextBtn.style.display = 'none';
        } else {
            prevBtn.style.display = '';
            nextBtn.style.display = '';
        }
    }

    const imgEl = document.getElementById('modalMainImage');
    if (imgEl) {
        if (p.imageUrl) {
            imgEl.src = p.imageUrl;
            imgEl.classList.remove('hidden');
            if (modalMainFrameEl) modalMainFrameEl.classList.add('hidden');
        } else {
            imgEl.classList.add('hidden');
            if (modalMainFrameEl) {
                modalMainFrameEl.classList.remove('hidden');
                modalMainFrameEl.innerText = '[ Sisi Utama Foto ' + p.title + ' ]';
            }
        }
    }

    // Render thumbnails secara dinamis dengan ukuran seragam & style modern
    const thumbsContainer = document.getElementById('modalThumbsContainer');
    if (thumbsContainer) {
        thumbsContainer.innerHTML = '';
        currentProductImages.forEach(function(imgSrc, idx) {
            const sideIndex = idx + 1;
            const thumbLi = document.createElement('li');
            thumbLi.className = 'w-20 h-24 bg-white rounded-lg p-1 shadow-sm border-2 border-transparent transition-all duration-200 hover:scale-105 cursor-pointer flex items-center justify-center overflow-hidden modal-thumb-btn';
            thumbLi.setAttribute('data-side', sideIndex);
            thumbLi.setAttribute('onclick', 'switchPhoto(' + sideIndex + ')');

            if (imgSrc) {
                const img = document.createElement('img');
                img.src = imgSrc;
                img.alt = 'Sisi ' + sideIndex;
                img.className = 'max-w-full max-h-full object-contain rounded-md';
                img.onerror = function() {
                    this.parentElement.innerHTML = '<span class="text-[10px] text-gray-400 font-bold">Sisi ' + sideIndex + '</span>';
                };
                thumbLi.appendChild(img);
            } else {
                thumbLi.innerHTML = '<span class="text-[10px] text-gray-400 font-bold">Sisi ' + sideIndex + '</span>';
            }
            thumbsContainer.appendChild(thumbLi);
        });
    }

    // Reset thumb highlight ke sisi 1
    thumbButtons = document.querySelectorAll('.modal-thumb-btn');
    thumbButtons.forEach(function(btn) {
        btn.classList.remove('border-red-600', 'ring-2', 'ring-red-100', 'scale-105');
        btn.classList.add('border-transparent');
    });
    const firstThumb = document.querySelector('.modal-thumb-btn[data-side="1"]');
    if (firstThumb) {
        firstThumb.classList.remove('border-transparent');
        firstThumb.classList.add('border-red-600', 'ring-2', 'ring-red-100', 'scale-105');
    }
}

/* --------------------------------------------------------------------------
   openModal — bisa dipanggil dengan nama produk (string) ATAU index (number)
   -------------------------------------------------------------------------- */
window.openModal = async function(titleOrIndex, desc, price, imageUrl, category, status, size, color) {
    if (!modalEl || !document.getElementById('productModal')) {
        await window.ensureModalLoaded();
        initModalCache();
    }

    if (!modalEl || !modalTitleEl) {
        console.error('Modal elements tidak ditemukan. Periksa sections/modal.html.');
        return;
    }

    // Cari produk dari allProducts berdasarkan title supaya arrow bisa navigasi
    let produk;
    if (typeof titleOrIndex === 'number') {
        activeProductIndex = titleOrIndex;
        produk = allProducts[activeProductIndex];
    } else {
        // Dipanggil dari tombol gallery — cari index berdasarkan title
        const idx = allProducts.findIndex(function(p) {
            return p.title === titleOrIndex;
        });
        activeProductIndex = idx >= 0 ? idx : 0;
        produk = idx >= 0 ? allProducts[idx] : {
            title: titleOrIndex, desc: desc, price: price,
            imageUrl: imageUrl || '', category: category || 'Produk',
            status: status || 'Tersedia (Ready)', size: size || '-', color: color || '-'
        };
    }

    fillModal(produk);
    
    // Tampilkan modal wrapper overlay
    modalEl.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    // Set backdrop opacity ke 0 awal transisi
    modalEl.classList.remove('bg-black/60');
    modalEl.classList.add('bg-black/0');
    
    const card = modalEl.querySelector('.active-modal-card');
    if (card) {
        // Set class awal animasi (scale kecil dan transparan)
        card.classList.remove('scale-100', 'opacity-100');
        card.classList.add('scale-95', 'opacity-0');
        
        // Jalankan efek transisi scale-up dan fade-in
        setTimeout(function() {
            modalEl.classList.remove('bg-black/0');
            modalEl.classList.add('bg-black/60');
            card.classList.remove('scale-95', 'opacity-0');
            card.classList.add('scale-100', 'opacity-100');
        }, 20);
    }
};

/* --------------------------------------------------------------------------
   Arrow navigasi produk di modal
   -------------------------------------------------------------------------- */
window.modalPrev = function() {
    if (currentProductImages.length <= 1) return;
    activePhotoIndex = (activePhotoIndex - 1 + currentProductImages.length) % currentProductImages.length;
    window.switchPhoto(activePhotoIndex + 1);
};

window.modalNext = function() {
    if (currentProductImages.length <= 1) return;
    activePhotoIndex = (activePhotoIndex + 1) % currentProductImages.length;
    window.switchPhoto(activePhotoIndex + 1);
};

/* --------------------------------------------------------------------------
   closeModal
   -------------------------------------------------------------------------- */
window.closeModal = function() {
    const modal = document.getElementById('productModal');
    if (!modal) return;
    
    const card = modal.querySelector('.active-modal-card');
    if (card) {
        card.classList.remove('scale-100', 'opacity-100');
        card.classList.add('scale-95', 'opacity-0');
    }
    modal.classList.remove('bg-black/60');
    modal.classList.add('bg-black/0');
    
    // Tunggu animasi transisi scale-down selesai baru sembunyikan modal
    setTimeout(function() {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }, 300);
};

/* --------------------------------------------------------------------------
   switchPhoto (thumbnail sisi)
   -------------------------------------------------------------------------- */
window.switchPhoto = function(sideIndex) {
    const imgEl = document.getElementById('modalMainImage');
    const modalMainFrameEl = document.getElementById('modalMainFrame');
    
    // Update activePhotoIndex
    activePhotoIndex = sideIndex - 1;

    let currentImgUrl = currentProductImages[activePhotoIndex] || '';

    if (imgEl && currentImgUrl) {
        imgEl.src = currentImgUrl;
        imgEl.classList.remove('hidden');
        if (modalMainFrameEl) modalMainFrameEl.classList.add('hidden');
    }

    document.querySelectorAll('.modal-thumb-btn').forEach(function(btn) {
        btn.classList.remove('border-red-600', 'ring-2', 'ring-red-100', 'scale-105');
        btn.classList.add('border-transparent');
    });
    const activeThumb = document.querySelector('.modal-thumb-btn[data-side="' + sideIndex + '"]');
    if (activeThumb) {
        activeThumb.classList.remove('border-transparent');
        activeThumb.classList.add('border-red-600', 'ring-2', 'ring-red-100', 'scale-105');
    }
};

// Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closeModal();
});

/* --------------------------------------------------------------------------
   TESTIMONI SLIDER — FIX: hitung lebar card + gap secara dinamis
   -------------------------------------------------------------------------- */
let currentSlide = 0;

window.slideTesti = function(direction) {
    const slider    = document.getElementById('testiSlider');
    if (!slider) return;

    const cards     = slider.querySelectorAll(':scope > div');
    const totalCards = cards.length;
    if (!totalCards) return;

    const isMobile   = window.innerWidth < 768;
    // Berapa card yang tampil sekaligus
    const perView    = isMobile ? 1 : 3;
    const maxSlide   = Math.max(0, totalCards - perView);

    if (maxSlide <= 0) {
        currentSlide = 0;
        slider.style.transform = 'translateX(0px)';
        return;
    }

    if (direction === 'next') {
        currentSlide = (currentSlide >= maxSlide) ? 0 : currentSlide + 1;
    } else {
        currentSlide = (currentSlide <= 0) ? maxSlide : currentSlide - 1;
    }

    // Hitung lebar 1 card + gap secara aktual dari DOM
    const cardEl    = cards[0];
    const cardWidth = cardEl.getBoundingClientRect().width;
    // gap-6 = 1.5rem = 24px
    const gap       = parseFloat(getComputedStyle(slider).gap) || 24;
    const offset    = currentSlide * (cardWidth + gap);

    slider.style.transform = 'translateX(-' + offset + 'px)';

    // Update warna tombol arrow secara dinamis
    const prevBtn = document.getElementById('btn-testi-prev');
    const nextBtn = document.getElementById('btn-testi-next');
    if (prevBtn && nextBtn) {
        if (direction === 'prev') {
            // prev button active (merah solid)
            prevBtn.className = "w-10 h-10 rounded-full bg-[#991b1b] text-white hover:bg-red-800 active:scale-95 hover:scale-105 flex items-center justify-center transition-all duration-200 shadow-md cursor-pointer";
            // next button inactive (outline putih/merah)
            nextBtn.className = "w-10 h-10 rounded-full border border-[#991b1b] text-[#991b1b] hover:bg-red-50 active:scale-95 hover:scale-105 flex items-center justify-center transition-all duration-200 shadow-sm cursor-pointer";
        } else if (direction === 'next') {
            // next button active (merah solid)
            nextBtn.className = "w-10 h-10 rounded-full bg-[#991b1b] text-white hover:bg-red-800 active:scale-95 hover:scale-105 flex items-center justify-center transition-all duration-200 shadow-md cursor-pointer";
            // prev button inactive (outline putih/merah)
            prevBtn.className = "w-10 h-10 rounded-full border border-[#991b1b] text-[#991b1b] hover:bg-red-50 active:scale-95 hover:scale-105 flex items-center justify-center transition-all duration-200 shadow-sm cursor-pointer";
        }
    }
};

// Fungsi pembantu untuk mengatur visibilitas tombol slider secara dinamis
window.updateTestiControlsVisibility = function() {
    const slider = document.getElementById('testiSlider');
    const controls = document.getElementById('testiControls');
    if (!slider || !controls) return;

    const cards = slider.querySelectorAll(':scope > div');
    const totalCards = cards.length;
    const isMobile = window.innerWidth < 768;
    const perView = isMobile ? 1 : 3;

    if (totalCards <= perView) {
        controls.style.display = 'none';
        currentSlide = 0;
        slider.style.transform = 'translateX(0px)';
    } else {
        controls.style.display = 'flex';
    }
};

// Reset slide index & visibilitas kontrol saat resize agar tidak stuck di luar batas
window.addEventListener('resize', function() {
    currentSlide = 0;
    const slider = document.getElementById('testiSlider');
    if (slider) slider.style.transform = 'translateX(0px)';
    window.updateTestiControlsVisibility();
});

/* --------------------------------------------------------------------------
   Dinamis Testimoni & Form Pengisian Ulasan
   -------------------------------------------------------------------------- */
async function fetchAndRenderTestimonials() {
    try {
        const response = await fetch('/api/testimonials');
        const testimonials = await response.json();
        
        const slider = document.getElementById('testiSlider');
        if (!slider) return;
        slider.innerHTML = '';
        
        if (testimonials.length === 0) {
            slider.innerHTML = `
                <div class="w-full text-center py-8 text-gray-500 font-medium bg-[#FDFBF7] p-6 rounded-xl border border-gray-200">
                    Belum ada ulasan yang disetujui. Jadilah yang pertama memberikan ulasan!
                </div>
            `;
            window.updateTestiControlsVisibility();
            return;
        }

        testimonials.forEach(t => {
            const card = document.createElement('div');
            card.className = 'w-full md:w-[calc(33.333%-16px)] shrink-0 bg-[#FDFBF7] p-6 rounded-xl border border-gray-200 text-left flex flex-col justify-between';
            
            let starsHtml = '';
            for (let i = 1; i <= 5; i++) {
                if (i <= t.rating) {
                    starsHtml += '<i class="fa-solid fa-star text-amber-400"></i>';
                } else {
                    starsHtml += '<i class="fa-solid fa-star text-gray-300"></i>';
                }
            }

            card.innerHTML = `
                <div>
                    <div class="mb-3 flex gap-0.5">
                        ${starsHtml}
                    </div>
                    <p class="text-xs sm:text-sm text-gray-600 italic leading-relaxed font-medium">
                        "${t.message}"
                    </p>
                </div>
                <h5 class="font-bold text-xs sm:text-sm text-[#991b1b] mt-4 pt-2 border-t border-gray-100 uppercase tracking-wider">
                    <i class="fa-solid fa-user-check mr-1.5"></i> ${t.name}
                </h5>
            `;
            slider.appendChild(card);
        });

        // Update visibilitas setelah rendering selesai
        window.updateTestiControlsVisibility();
    } catch (err) {
        console.error('Gagal mengambil testimoni:', err);
    }
}

window.setFormRating = function(rating) {
    document.getElementById('testiRating').value = rating;
    const btns = document.querySelectorAll('#starRatingContainer .star-btn');
    btns.forEach((btn, idx) => {
        if (idx < rating) {
            btn.classList.add('text-amber-400');
            btn.classList.remove('text-gray-300');
        } else {
            btn.classList.remove('text-amber-400');
            btn.classList.add('text-gray-300');
        }
    });
};

window.submitTestimonial = async function(event) {
    event.preventDefault();
    
    const name = document.getElementById('testiName').value;
    const rating = parseInt(document.getElementById('testiRating').value);
    const message = document.getElementById('testiMessage').value;
    const feedback = document.getElementById('formFeedback');
    
    // Validasi terpusat (validation.js)
    const validation = window.validateTestimonialForm({ name, rating, message });
    if (!validation.isValid) {
        feedback.innerText = validation.error;
        feedback.className = 'block text-xs font-bold py-2.5 px-4 rounded-xl border bg-red-50 border-red-200 text-red-700 mb-4';
        feedback.classList.remove('hidden');
        return;
    }
    
    try {
        const response = await fetch('/api/testimonials', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, rating, message })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            feedback.innerText = 'Terima kasih! Ulasan Anda berhasil dikirim dan menunggu persetujuan admin.';
            feedback.className = 'block text-xs font-bold py-2.5 px-4 rounded-xl border bg-emerald-50 border-emerald-200 text-emerald-700 mb-4';
            document.getElementById('testimonialForm').reset();
            setFormRating(5);
        } else {
            feedback.innerText = result.error || 'Terjadi kesalahan.';
            feedback.className = 'block text-xs font-bold py-2.5 px-4 rounded-xl border bg-red-50 border-red-200 text-red-700 mb-4';
        }
    } catch (err) {
        console.error('Error submitting testimonial:', err);
        feedback.innerText = 'Gagal menghubungkan ke server.';
        feedback.className = 'block text-xs font-bold py-2.5 px-4 rounded-xl border bg-red-50 border-red-200 text-red-700 mb-4';
    }
    
    feedback.classList.remove('hidden');
};