// Loader for Modular SPA
async function loadSection(id, url) {
    try {
        const response = await fetch(url);
        const html = await response.text();
        document.getElementById(id).innerHTML = html;
    } catch (err) {
        console.error('Error loading ' + url, err);
    }
}

// Load essential sections without the heavy modal first
async function initSPA() {
    await Promise.all([
        loadSection('navbar-container',    'sections/navbar.html'),
        loadSection('hero-container',      'sections/hero.html'),
        loadSection('about-container',     'sections/about.html'),
        loadSection('services-container',  'sections/services.html'),
        loadSection('gallery-container',   'sections/gallery.html'),
        loadSection('faq-container',       'sections/faq.html'),
        loadSection('testimoni-container', 'sections/testimoni.html'),
        loadSection('contact-container',   'sections/contact.html'),
        loadSection('footer-container',    'sections/footer.html')
        // modal di-load secara lazy saat pertama kali dibutuhkan
    ]);

    document.dispatchEvent(new Event('spaLoaded'));
}

// FIX Bug 3: hapus dispatch spaLoaded dari sini — gallery.js memanggil
// initModalCache() secara langsung & synchronous setelah await, jadi tidak
// perlu mengandalkan event yang tidak terjamin urutan eksekusinya
window.ensureModalLoaded = async function() {
    const modalContainer = document.getElementById('modal-container');
    if (modalContainer && !modalContainer.innerHTML.trim()) {
        await loadSection('modal-container', 'sections/modal.html');
    }
};

initSPA();