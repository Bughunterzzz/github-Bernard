document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // ANIMASI PEMBUKA
    // ==========================================
    const elemenTeks = document.getElementById('splashText');
    const bungkusGaris = document.getElementById('splashLineWrap');
    const layarBuka = document.querySelector('.splash-screen');
    const isiHalaman = document.querySelector('.page-content');

    if (elemenTeks && bungkusGaris) {
        bungkusGaris.style.width = elemenTeks.offsetWidth + "px";
    }

    setTimeout(() => {
        if (layarBuka) layarBuka.classList.add('fade-out');
        if (isiHalaman) isiHalaman.classList.add('show');
    }, 2600);

    const waktuSelesaiSplash = 2600;
    setTimeout(() => {
        document.querySelectorAll('.est-tag, .hero-text h1, .hero-text p, .hero-buttons, .hero-image')
        .forEach(el => {
            el.style.animation = 'none';
            void el.offsetWidth;
            el.style.animation = '';
        });
    }, waktuSelesaiSplash);

    setTimeout(() => {
        const gambarHero = document.querySelector('.hero-image');
        if (gambarHero) {
            gambarHero.style.animation = 'none';
            void gambarHero.offsetWidth;
            gambarHero.style.animation = '';
        }
    }, waktuSelesaiSplash);

    // ==========================================
    // PENYIMPANAN DATA RESERVASI
    // ==========================================
    let reservations = [];
    const simpanan = localStorage.getItem('dataReservasi');
    if (simpanan) reservations = JSON.parse(simpanan);

    function simpanData() {
        localStorage.setItem('dataReservasi', JSON.stringify(reservations));
    }

    // ==========================================
    // HALAMAN UTAMA - TOMBOL & ANIMASI
    // ==========================================
    const reserveBtn = document.getElementById('reserveBtn');
    if (reserveBtn) {
        reserveBtn.addEventListener('click', function(e) {
            this.style.transform = 'scale(0.96)';
            setTimeout(() => this.style.transform = 'scale(1)', 150);
        });
    }

    const card = document.querySelector('.reservation-card');
    if (card) {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.transition = 'all 0.6s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 100);
    }

    // ================================
    // PENGATURAN JUMLAH MEJA / TAMU
    // ================================
    const btnMinus = document.querySelector('.btn-minus');
    const btnPlus = document.querySelector('.btn-plus');
    const tableInput = document.getElementById('tableNo');

    if (btnPlus && btnMinus && tableInput) {
        btnPlus.addEventListener('click', () => {
            let val = parseInt(tableInput.value) || 1;
            tableInput.value = val + 1;
        });
        btnMinus.addEventListener('click', () => {
            let val = parseInt(tableInput.value) || 1;
            if (val > 1) tableInput.value = val - 1;
        });
    }

    // ===============
    // FILTER STATUS
    // ===============
    const tabButtons = document.querySelectorAll('.tab-btn');
    let currentFilter = 'all';

    if (tabButtons.length > 0) {
        tabButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                tabButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter || 'all';
                filterItems();
            });
        });
    }

    // ==========================================
    // FORMULIR & TABEL RESERVASI
    // ==========================================


    const form = document.getElementById('bookingForm');
    const registryList = document.getElementById('registryList');
    const notification = document.getElementById('notification');

    if (form && registryList && notification) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();

            const name = document.getElementById('guestName')?.value.trim() || '';
            const date = document.getElementById('bookingDate')?.value || '';
            const time = document.getElementById('bookingTime')?.value || '';
            const people = tableInput ? tableInput.value : 1;

            if (!name || !date || !time) {
                alert('Mohon isi semua kolom yang wajib!');
                return;
            }

            const newRes = {
                id: Date.now(),
                name, date, time, people,
                status: 'confirmed'
            };
            reservations.push(newRes);
            simpanData();

            const emptyMsg = registryList.querySelector('.empty-state');
            if (emptyMsg) emptyMsg.remove();

            form.reset();
            if (tableInput) tableInput.value = 1;

            notification.classList.add('show');
            setTimeout(() => notification.classList.remove('show'), 2500);

            filterItems();
            updateCount();
        });
    }

    function filterItems() {
        if (!registryList) return;
        registryList.innerHTML = '';
        let filtered = currentFilter !== 'all' 
            ? reservations.filter(r => r.status === currentFilter) 
            : [...reservations];

        if (filtered.length === 0) {
            registryList.innerHTML = `<div class="empty-state">Tidak ada data di kategori ini</div>`;
            return;
        }

        const table = document.createElement('table');
        table.className = 'reservation-table';
        table.innerHTML = `
            <thead>
                <tr>
                    <th>Time</th>
                    <th>Date</th>
                    <th>Guest Name</th>
                    <th>Number of Guest</th>
                    <th>Status</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;
        const tbody = table.querySelector('tbody');

        filtered.forEach(res => {
            const tampilTanggal = new Date(res.date).toLocaleDateString('id-ID', { 
                day:'2-digit', month:'2-digit', year:'numeric' 
            });
            const baris = document.createElement('tr');
            baris.innerHTML = `
                <td>${res.time}</td>
                <td>${tampilTanggal}</td>
                <td>${res.name}</td>
                <td>${res.people} Tamu</td>
                <td>
                    <select class="status-select">
                        <option value="confirmed" ${res.status==='confirmed'?'selected':''}>Confirmed</option>
                        <option value="waitlist" ${res.status==='waitlist'?'selected':''}>Waitlist</option>
                        <option value="cancelled" ${res.status==='cancelled'?'selected':''}>Cancelled</option>
                        <option value="completed" ${res.status==='completed'?'selected':''}>Completed</option>
                    </select>
                </td>
                <td><button class="btn-delete" data-id="${res.id}">Hapus</button></td>
            `;
            tbody.appendChild(baris);

            // Ubah status langsung di sini (lebih aman daripada pakai fungsi global)
            const select = baris.querySelector('.status-select');
            select.addEventListener('change', () => {
                const idx = reservations.findIndex(r => r.id === res.id);
                if (idx !== -1) {
                    reservations[idx].status = select.value;
                    simpanData();
                    updateCount();
                }
            });
        });

        registryList.appendChild(table);

        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                reservations = reservations.filter(r => r.id !== id);
                simpanData();
                filterItems();
                updateCount();

                if (notification) {
                    notification.classList.add('show');
                    const h3 = notification.querySelector('h3');
                    const p = notification.querySelector('p');
                    if (h3) h3.textContent = 'Reservasi Dihapus!';
                    if (p) p.textContent = 'Data reservasi sudah dihapus dari daftar.';
                    setTimeout(() => {
                        notification.classList.remove('show');
                        if (h3) h3.textContent = 'Reservasi Berhasil!';
                        if (p) p.textContent = 'Data telah ditambahkan ke daftar.';
                    }, 2500);
                }
            });
        });
    }

    function updateCount() {
        const setCount = (sel, val) => {
            const el = document.querySelector(sel);
            if (el) el.textContent = `(${val})`;
        };
        setCount('[data-filter="all"] span', reservations.length);
        setCount('[data-filter="confirmed"] span', reservations.filter(r => r.status==='confirmed').length);
        setCount('[data-filter="waitlist"] span', reservations.filter(r => r.status==='waitlist').length);
        setCount('[data-filter="cancelled"] span', reservations.filter(r => r.status==='cancelled').length);
        setCount('[data-filter="completed"] span', reservations.filter(r => r.status==='completed').length);
    }

    filterItems();
    updateCount();

    // ===============
    // KLAIM VOUCHER
    // ===============
    const claimBtn = document.getElementById('claimBtn');
    const modalNotif = document.getElementById('modalNotif');
    if (modalNotif) {
        window.tutupModal = function () { modalNotif.style.display = 'none'; };
    }

    if (claimBtn && modalNotif) {
        claimBtn.addEventListener('click', e => {
            e.preventDefault();
            modalNotif.style.display = 'block';
        });
        modalNotif.addEventListener('click', e => {
            if (e.target === modalNotif) tutupModal();
        });
    }

    // =============
    // FILTER MENU
    // =============
    const tabBtnsMenu = document.querySelectorAll('.tab-btn');
    const menuItems = document.querySelectorAll('.menu-item');
    if (tabBtnsMenu.length && menuItems.length) {
        tabBtnsMenu.forEach(btn => {
            btn.addEventListener('click', () => {
                tabBtnsMenu.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const filter = btn.dataset.filter;
                menuItems.forEach(item => {
                    item.style.display = (filter === 'all' || item.dataset.category === filter) ? 'block' : 'none';
                });
            });
        });
    }

    // ================
    // FIND US DESKTOP
    // ================
    const btnFindUs = document.querySelector('.findus-btn');
    const daftarLokasi = document.querySelector('.daftar-lokasi');
    if (btnFindUs && daftarLokasi) {
        btnFindUs.addEventListener('click', e => {
            e.preventDefault();
            daftarLokasi.style.display = daftarLokasi.style.display === 'block' ? 'none' : 'block';
        });
        document.addEventListener('click', e => {
            if (!e.target.closest('.nav-lokasi')) daftarLokasi.style.display = 'none';
        });
    }

    // ===========
    // FIND US HP 
    // ===========
    const menuFindUs = document.querySelector('.menu-findus');
    const btnFindUsHp = document.querySelector('.findus-tombol');
    if (btnFindUsHp && menuFindUs) {
        btnFindUsHp.addEventListener('click', e => {
            e.stopPropagation(); // penting agar tidak bentrok
            menuFindUs.classList.toggle('buka');
        });
        document.addEventListener('click', e => {
            if (!menuFindUs.contains(e.target)) menuFindUs.classList.remove('buka');
        });
    }

    // ===========================
    // FITUR MODE GELAP / TERANG
    // ===========================
    // Ambil SEMUA tombol mode gelap
    const semuaTombolMode = document.querySelectorAll('.tombol-mode');
    const html = document.documentElement;

    // Muat pengaturan tema tersimpan
    if (localStorage.getItem('tema') === 'gelap') {
    html.classList.add('gelap');
    semuaTombolMode.forEach(btn => btn.textContent = '☀️');
    } else {
    html.classList.remove('gelap');
    semuaTombolMode.forEach(btn => btn.textContent = '🌙');
    }

    // Pasang kejadian klik ke SEMUA tombol
    semuaTombolMode.forEach(tombol => {
    tombol.addEventListener('click', () => {
        html.classList.toggle('gelap');
        if (html.classList.contains('gelap')) {
        localStorage.setItem('tema', 'gelap');
        semuaTombolMode.forEach(btn => btn.textContent = '☀️');
        } else {
        localStorage.setItem('tema', 'terang');
        semuaTombolMode.forEach(btn => btn.textContent = '🌙');
        }
    });
    });

    // Tombol Desktop
    const btnDesktop = document.querySelector('.nav-lokasi .findus-btn');
    const menuDesktop = document.querySelector('.daftar-lokasi');

    btnDesktop.addEventListener('click', e => {
        e.preventDefault();
        menuDesktop.style.display = menuDesktop.style.display === 'block' ? 'none' : 'block';
    });

    // Tombol HP
    const btnHP = document.querySelector('.menu-findus .findus-tombol');
    const menuHP = document.querySelector('.daftar-lokasi-hp');

    btnHP.addEventListener('click', e => {
        e.preventDefault();
        menuHP.style.display = menuHP.style.display === 'block' ? 'none' : 'block';
    });

    // Tutup jika klik di luar
    document.addEventListener('click', e => {
    if (!e.target.closest('.nav-lokasi') && !e.target.closest('.menu-findus')) {
        menuDesktop.style.display = 'none';
        menuHP.style.display = 'none';
    }
    });
});