document.addEventListener('spaLoaded', function() {
    /* --------------------------------------------------------------------------
       ACTIVE NAVIGATION — IntersectionObserver
       -------------------------------------------------------------------------- */
    const sectionToNav = {
        'hero'      : '[data-nav="home"]',
        'tentang'   : '[data-nav="tentang"]',
        'koleksi'   : '[data-nav="koleksi"]',
        'testimoni' : '[data-nav="testimoni"]',
        'faq'       : '[data-nav="faq"]',
        'kontak'    : '[data-nav="kontak"]',
    };

    const allNavLinks       = document.querySelectorAll('.nav-link');
    const allMobileNavLinks = document.querySelectorAll('.mobile-nav-link');

    function setActiveNav(sectionKey) {
        allNavLinks.forEach(function (link) { link.classList.remove('active'); });
        allMobileNavLinks.forEach(function (link) { link.classList.remove('active'); });

        const selector = sectionToNav[sectionKey];
        if (!selector) return;

        document.querySelectorAll(selector).forEach(function (link) {
            link.classList.add('active');
        });
    }

    const sections = document.querySelectorAll('section[id], header[id]');

    const observerOptions = {
        root      : null,
        rootMargin: '-20% 0px -40% 0px',
        threshold : 0,
    };

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                setActiveNav(entry.target.id);
            }
        });
    }, observerOptions);

    sections.forEach(function (section) { observer.observe(section); });

    setActiveNav('hero');
});
