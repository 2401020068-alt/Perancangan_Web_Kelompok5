/* ==========================================================================
   SEWA JAS TANJUNGPINANG — Admin Dashboard JavaScript
   Diekstrak dari admin.html inline <script> untuk modularitas
   ========================================================================== */

let adminPassword = '';

/* ── Clock ── */
function updateClock() {
    const now = new Date();
    document.getElementById('clockDisplay').textContent =
        now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}
setInterval(updateClock, 1000);
updateClock();

/* ── Login ── */
function handleLogin(event) {
    event.preventDefault();
    const pass = document.getElementById('adminPass').value;
    const errDiv = document.getElementById('loginError');

    // Validasi eksternal terpusat (validation.js)
    const validation = window.validateLoginForm(pass);
    if (!validation.isValid) {
        errDiv.innerText = validation.error;
        errDiv.classList.remove('hidden');
        return;
    }

    fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pass })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            adminPassword = pass;
            sessionStorage.setItem('adminPass', pass);
            document.getElementById('loginOverlay').style.display = 'none';
            const dash = document.getElementById('dashboardContent');
            dash.style.display = 'flex';
            loadAdminData();
        } else {
            errDiv.innerText = data.error || 'Login gagal. Kata sandi salah.';
            errDiv.classList.remove('hidden');
        }
    })
    .catch(() => {
        errDiv.innerText = 'Gagal menyambung ke server.';
        errDiv.classList.remove('hidden');
    });
}

window.addEventListener('DOMContentLoaded', () => {
    const savedPass = sessionStorage.getItem('adminPass');
    if (savedPass) {
        document.getElementById('adminPass').value = savedPass;
        handleLogin({ preventDefault: () => {} });
    }
});

function handleLogout() {
    sessionStorage.removeItem('adminPass');
    window.location.reload();
}

/* ── Tab Switch ── */
function switchTab(tab) {
    const sP = document.getElementById('sectionProducts');
    const sT = document.getElementById('sectionTesti');
    const bP = document.getElementById('tabProductsBtn');
    const bT = document.getElementById('tabTestiBtn');
    const title = document.getElementById('topbarTitle');

    if (tab === 'products') {
        sP.classList.remove('hidden');
        sT.classList.add('hidden');
        bP.classList.add('active');
        bT.classList.remove('active');
        title.textContent = 'Kelola Produk';
    } else {
        sP.classList.add('hidden');
        sT.classList.remove('hidden');
        bP.classList.remove('active');
        bT.classList.add('active');
        title.textContent = 'Moderasi Testimoni';
    }
}

function loadAdminData() {
    loadProducts();
    loadTestimonials();
}

/* ── Products ── */
function loadProducts() {
    fetch('/api/products')
        .then(res => res.json())
        .then(products => {
            const tbody = document.getElementById('adminProductsTable');
            tbody.innerHTML = '';

            /* stat cards */
            const isProductReady = p => (p.status.toLowerCase().includes('ready') || p.status.toLowerCase().includes('tersedia')) && !p.status.toLowerCase().includes('tidak') && !p.status.toLowerCase().includes('habis');
            const ready = products.filter(isProductReady);
            const habis = products.filter(p => !isProductReady(p));
            const cats  = new Set(products.map(p => p.category));
            document.getElementById('statTotal').textContent    = products.length;
            document.getElementById('statReady').textContent    = ready.length;
            document.getElementById('statHabis').textContent    = habis.length;
            document.getElementById('statKategori').textContent = cats.size;

            products.forEach(p => {
                const isReady = isProductReady(p);
                const badgeClass = isReady ? 'badge-green' : 'badge-red';
                const toggleText = isReady ? 'Set Habis' : 'Set Ready';

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>
                        <img src="${p.imageUrl}" alt="${p.title}"
                             style="width:2.75rem;height:2.75rem;object-fit:contain;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:0.5rem;padding:0.2rem;">
                    </td>
                    <td style="font-weight:700;color:#0F172A;">${p.title}</td>
                    <td style="color:#475569;">${p.category}</td>
                    <td style="font-weight:800;color:#991b1b;">${p.price}</td>
                    <td style="color:#374151;">
                        <div style="font-size:0.72rem;"><span style="font-weight:700;">Size:</span> ${p.size}</div>
                        <div style="font-size:0.72rem;"><span style="font-weight:700;">Warna:</span> ${p.color}</div>
                    </td>
                    <td><span class="badge ${badgeClass}">${p.status}</span></td>
                    <td style="text-align:center;">
                        <div style="display:flex;gap:0.375rem;justify-content:center;">
                            <button onclick="toggleAvailability(${p.id}, '${p.status}')" class="btn btn-secondary" style="padding:0.35rem 0.6rem;text-transform:none;letter-spacing:0;font-size:0.7rem;">${toggleText}</button>
                            <button onclick="editProduct(${JSON.stringify(p).replace(/"/g, '&quot;')})" class="btn btn-indigo" style="padding:0.35rem 0.6rem;text-transform:none;letter-spacing:0;font-size:0.7rem;"><i class="fa-solid fa-pen-to-square"></i></button>
                            <button onclick="deleteProduct(${p.id})" class="btn btn-danger" style="padding:0.35rem 0.6rem;text-transform:none;letter-spacing:0;font-size:0.7rem;"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        });
}

function toggleAvailability(id, currentStatus) {
    const isReady = (currentStatus.toLowerCase().includes('ready') || currentStatus.toLowerCase().includes('tersedia')) && !currentStatus.toLowerCase().includes('tidak') && !currentStatus.toLowerCase().includes('habis');
    const newStatus = isReady ? 'Habis (Tidak Tersedia)' : 'Tersedia (Ready)';

    fetch(`/api/products/${id}`)
        .then(res => res.json())
        .then(p => {
            const payload = { ...p, status: newStatus, password: adminPassword };
            return fetch(`/api/products/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        })
        .then(() => loadProducts());
}

function deleteProduct(id) {
    if (!confirm('Apakah Anda yakin ingin menghapus produk ini?')) return;
    fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPassword })
    }).then(() => loadProducts());
}

/* ── Image Preview ── */
window.previewImage = function(input, previewId) {
    const preview = document.getElementById(previewId);
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = e => {
            preview.innerHTML = `<img src="${e.target.result}" style="width:100%;height:100%;object-fit:contain;">`;
        };
        reader.readAsDataURL(input.files[0]);
    } else {
        preview.innerHTML = `<span style="font-size:0.55rem;color:#94A3B8;font-weight:700;">Preview</span>`;
    }
};

function updatePreviewWithUrl(url, previewId) {
    const preview = document.getElementById(previewId);
    if (url) {
        preview.innerHTML = `<img src="${url}" style="width:100%;height:100%;object-fit:contain;" onerror="this.parentElement.innerHTML='<span style=\\'font-size:0.55rem;color:#ef4444;font-weight:700;\\'>Error</span>'">`;
    } else {
        preview.innerHTML = `<span style="font-size:0.55rem;color:#94A3B8;font-weight:700;">Preview</span>`;
    }
}

window.addEventListener('DOMContentLoaded', () => {
    [['prodImageUrl','mainImagePreview'],['prodSideUrl1','side1Preview'],['prodSideUrl2','side2Preview'],['prodSideUrl3','side3Preview']]
        .forEach(([inp, prev]) => {
            const el = document.getElementById(inp);
            if (el) el.addEventListener('input', e => updatePreviewWithUrl(e.target.value, prev));
        });
});

/* ── Product Modal ── */
function openAddProductModal() {
    document.getElementById('editProductId').value = '';
    document.getElementById('productModalTitle').innerText = 'Tambah Produk Baru';
    document.getElementById('productForm').reset();
    ['fileMain','fileSide1','fileSide2','fileSide3'].forEach(id => document.getElementById(id).value = '');
    ['mainImagePreview','side1Preview','side2Preview','side3Preview'].forEach(id => updatePreviewWithUrl('', id));
    document.getElementById('productFormError').classList.add('hidden');
    document.getElementById('productFormModal').classList.remove('hidden');
}

function editProduct(p) {
    document.getElementById('editProductId').value = p.id;
    document.getElementById('prodTitle').value     = p.title;
    document.getElementById('prodCategory').value  = p.category;
    document.getElementById('prodPrice').value     = p.price.replace('Rp','').trim();
    document.getElementById('prodStatus').value    = p.status;
    document.getElementById('prodSize').value      = p.size;
    document.getElementById('prodColor').value     = p.color;
    document.getElementById('prodImageUrl').value  = p.imageUrl;
    document.getElementById('prodDesc').value      = p.desc;

    ['fileMain','fileSide1','fileSide2','fileSide3'].forEach(id => document.getElementById(id).value = '');

    let imgs = [];
    try { imgs = typeof p.images === 'string' ? JSON.parse(p.images) : (p.images || []); }
    catch(e) { imgs = [p.imageUrl]; }
    if (!Array.isArray(imgs)) imgs = [p.imageUrl];

    document.getElementById('prodSideUrl1').value = imgs[1] || '';
    document.getElementById('prodSideUrl2').value = imgs[2] || '';
    document.getElementById('prodSideUrl3').value = imgs[3] || '';

    updatePreviewWithUrl(p.imageUrl,    'mainImagePreview');
    updatePreviewWithUrl(imgs[1]||'',   'side1Preview');
    updatePreviewWithUrl(imgs[2]||'',   'side2Preview');
    updatePreviewWithUrl(imgs[3]||'',   'side3Preview');

    document.getElementById('productModalTitle').innerText = 'Edit Produk';
    document.getElementById('productFormError').classList.add('hidden');
    document.getElementById('productFormModal').classList.remove('hidden');
}

function closeProductFormModal() {
    document.getElementById('productFormModal').classList.add('hidden');
}

async function handleSaveProduct(event) {
    event.preventDefault();
    const id = document.getElementById('editProductId').value;
    const errDiv = document.getElementById('productFormError');
    errDiv.classList.add('hidden');

    let mainUrl  = document.getElementById('prodImageUrl').value.trim();
    let sideUrl1 = document.getElementById('prodSideUrl1').value.trim();
    let sideUrl2 = document.getElementById('prodSideUrl2').value.trim();
    let sideUrl3 = document.getElementById('prodSideUrl3').value.trim();

    const fileMain  = document.getElementById('fileMain').files[0];
    const fileSide1 = document.getElementById('fileSide1').files[0];
    const fileSide2 = document.getElementById('fileSide2').files[0];
    const fileSide3 = document.getElementById('fileSide3').files[0];

    const title = document.getElementById('prodTitle').value.trim();
    const category = document.getElementById('prodCategory').value;
    const price = document.getElementById('prodPrice').value.trim();
    const size = document.getElementById('prodSize').value.trim();
    const color = document.getElementById('prodColor').value.trim();
    const desc = document.getElementById('prodDesc').value.trim();

    // Validasi terpusat (validation.js)
    const validation = window.validateProductForm({
        title,
        category,
        price,
        size,
        color,
        imageUrl: mainUrl || (fileMain ? 'pending_upload' : ''),
        desc
    });

    if (!validation.isValid) {
        errDiv.innerText = validation.error;
        errDiv.classList.remove('hidden');
        return;
    }

    const uploadFormData = new FormData();
    const uploadSlots = [];
    if (fileMain)  { uploadFormData.append('photos', fileMain);  uploadSlots.push('main'); }
    if (fileSide1) { uploadFormData.append('photos', fileSide1); uploadSlots.push('side1'); }
    if (fileSide2) { uploadFormData.append('photos', fileSide2); uploadSlots.push('side2'); }
    if (fileSide3) { uploadFormData.append('photos', fileSide3); uploadSlots.push('side3'); }

    if (uploadSlots.length > 0) {
        try {
            const uploadRes  = await fetch('/api/upload', { method:'POST', headers:{'x-admin-password':adminPassword}, body:uploadFormData });
            const uploadData = await uploadRes.json();
            if (!uploadRes.ok || uploadData.error) throw new Error(uploadData.error || 'Gagal mengupload gambar.');
            let pathIdx = 0;
            uploadSlots.forEach(slot => {
                const path = uploadData.paths[pathIdx++];
                if (slot==='main')  mainUrl  = path;
                if (slot==='side1') sideUrl1 = path;
                if (slot==='side2') sideUrl2 = path;
                if (slot==='side3') sideUrl3 = path;
            });
        } catch(err) {
            errDiv.innerText = err.message;
            errDiv.classList.remove('hidden');
            return;
        }
    }

    if (!mainUrl) {
        errDiv.innerText = 'Gambar Utama wajib diisi.';
        errDiv.classList.remove('hidden');
        return;
    }

    const imagesArray = [mainUrl];
    if (sideUrl1) imagesArray.push(sideUrl1);
    if (sideUrl2) imagesArray.push(sideUrl2);
    if (sideUrl3) imagesArray.push(sideUrl3);

    const payload = {
        title:    document.getElementById('prodTitle').value.trim(),
        category: document.getElementById('prodCategory').value,
        price:    document.getElementById('prodPrice').value.trim(),
        status:   document.getElementById('prodStatus').value,
        size:     document.getElementById('prodSize').value.trim(),
        color:    document.getElementById('prodColor').value.trim(),
        imageUrl: mainUrl,
        images:   imagesArray,
        desc:     document.getElementById('prodDesc').value.trim(),
        password: adminPassword
    };

    const method = id ? 'PUT' : 'POST';
    const url    = id ? `/api/products/${id}` : '/api/products';

    fetch(url, { method, headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload) })
        .then(res => res.json())
        .then(data => {
            if (data.error) { errDiv.innerText = data.error; errDiv.classList.remove('hidden'); }
            else { closeProductFormModal(); loadProducts(); }
        })
        .catch(() => { errDiv.innerText = 'Gagal menyimpan data ke server.'; errDiv.classList.remove('hidden'); });
}

/* ── Testimonials ── */
function loadTestimonials() {
    fetch('/api/admin/testimonials', { headers:{'x-admin-password':adminPassword} })
        .then(res => res.json())
        .then(testimonials => {
            const tbody = document.getElementById('adminTestiTable');
            tbody.innerHTML = '';

            testimonials.forEach(t => {
                const isPending = t.status === 'pending';
                const badgeClass = isPending ? 'badge-amber' : 'badge-green';

                const stars = Array(t.rating).fill('<i class="fa-solid fa-star" style="color:#F59E0B;"></i>').join('')
                            + Array(5-t.rating).fill('<i class="fa-regular fa-star" style="color:#CBD5E1;"></i>').join('');

                const actionBtns = isPending
                    ? `<button onclick="approveTesti(${t.id})" class="btn btn-success" style="padding:0.3rem 0.6rem;text-transform:none;letter-spacing:0;font-size:0.7rem;"><i class="fa-solid fa-check"></i> Setujui</button>
                       <button onclick="deleteTesti(${t.id})"  class="btn btn-danger"  style="padding:0.3rem 0.6rem;text-transform:none;letter-spacing:0;font-size:0.7rem;"><i class="fa-solid fa-trash"></i></button>`
                    : `<button onclick="deleteTesti(${t.id})"  class="btn btn-danger"  style="padding:0.3rem 0.6rem;text-transform:none;letter-spacing:0;font-size:0.7rem;"><i class="fa-solid fa-trash"></i> Hapus</button>`;

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td style="color:#64748B;font-size:0.72rem;">${new Date(t.createdAt).toLocaleDateString('id-ID')}</td>
                    <td style="font-weight:700;color:#0F172A;">${t.name}</td>
                    <td>${stars}</td>
                    <td style="color:#374151;max-width:18rem;" title="${t.message}">
                        <span style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:18rem;">${t.message}</span>
                    </td>
                    <td><span class="badge ${badgeClass}">${t.status}</span></td>
                    <td style="text-align:center;">
                        <div style="display:flex;gap:0.375rem;justify-content:center;">${actionBtns}</div>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        });
}

function approveTesti(id) {
    fetch(`/api/admin/testimonials/${id}/approve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPassword })
    }).then(() => loadTestimonials());
}

function deleteTesti(id) {
    if (!confirm('Hapus/tolak testimoni ini?')) return;
    fetch(`/api/admin/testimonials/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPassword })
    }).then(() => loadTestimonials());
}
