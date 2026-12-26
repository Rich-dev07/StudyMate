// ================= STORAGE & STATE =================
let accounts = JSON.parse(localStorage.getItem('studymate_accounts') || '{}');
let currentUser = null;

let userProfile = {};
let tasks = [];
let schedules = [];
let notes = [];

let currentDate = new Date();
let selectedDate = null;
let editingTaskId = null;
let currentFilter = 'all';

let audioCtx = null;
let sfxEnabled = true;

const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli",
 "Agustus", "September", "Oktober", "November", "Desember"];
const HARI_INDEX = { "Minggu": 0, "Senin": 1, "Selasa": 2, "Rabu": 3, "Kamis": 4, "Jumat": 5, "Sabtu": 6 };

// ================= QUOTES HARIAN =================
const QUOTES = [
    { text: "Belajar adalah investasi terbaik untuk masa depan.", author: "Anonymous" },
    { text: "Jangan menunda pekerjaan yang bisa dikerjakan hari ini.", author: "Anonymous" },
    { text: "Kesuksesan adalah hasil dari persiapan, kerja keras, dan belajar dari kegagalan.", author: "Colin Powell" },
    { text: "Pendidikan adalah senjata paling ampuh untuk mengubah dunia.", author: "Nelson Mandela" },
    { text: "Ilmu tanpa amal seperti pohon tanpa buah.", author: "Anonymous" },
    { text: "Semakin banyak kamu belajar, semakin banyak yang kamu tahu.", author: "Anonymous" },
    { text: "Jangan pernah berhenti belajar karena hidup tidak pernah berhenti mengajarkan.", author: "Anonymous" },
    { text: "Kegagalan adalah kesempatan untuk memulai lagi dengan lebih cerdas.", author: "Henry Ford" },
    { text: "Raih mimpi, walau harus merangkak.", author: "Anonymous" },
    { text: "Waktu adalah uang, tapi ilmu adalah segalanya.", author: "Anonymous" },
    { text: "Belajar hari ini, sukses di masa depan.", author: "Anonymous" },
    { text: "Usaha tidak pernah mengkhianati hasil.", author: "Anonymous" },
    { text: "Cara terbaik untuk memprediksi masa depan adalah dengan menciptakannya.", author: "Peter Drucker" },
    { text: "Jangan takut salah, takutlah kalau tidak mencoba.", author: "Anonymous" },
    { text: "Setiap hari adalah kesempatan baru untuk belajar.", author: "Anonymous" },
    { text: "Kuncinya bukan pintar, tapi konsisten.", author: "Anonymous" },
    { text: "Disiplin adalah jembatan antara cita-cita dan pencapaian.", author: "Jim Rohn" },
    { text: "Mulailah dari mana kamu berada, gunakan apa yang kamu punya, lakukan apa yang kamu bisa.", author: "Arthur Ashe" },
    { text: "Tiada usaha yang sia-sia, ada hasil yang menunggu.", author: "Anonymous" },
    { text: "Belajarlah seolah hidupmu bergantung padanya.", author: "Anonymous" },
    { text: "Sukses dimulai dari keputusan untuk mencoba.", author: "Anonymous" },
    { text: "Otak adalah otot, semakin dilatih semakin kuat.", author: "Anonymous" },
    { text: "Raih pengetahuan, karena itu tidak akan pernah hilang.", author: "Anonymous" },
    { text: "Jangan bandingkan dirimu dengan orang lain, bandingkan dengan dirimu kemarin.", author: "Anonymous" },
    { text: "Skripsi bukanlah akhir dunia, hanya awal dari segalanya.", author: "Anonymous" },
    { text: "Kopi, catatan, dan tekad — combo untuk sukses.", author: "Anonymous" },
    { text: "Tidur cukup, belajar cukup, sukses cukup. Balance adalah kunci.", author: "Anonymous" },
    { text: "Jangan biarkan nilai jelek menentukan harga dirimu.", author: "Anonymous" },
    { text: "Belajar bukan tentang cepat, tapi tentang tidak berhenti.", author: "Anonymous" },
    { text: "Buku adalah teman terbaik di kala kesepian.", author: "Anonymous" }
];

function getDailyQuote() {
    const today = new Date();
    const startOfYear = new Date(today.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((today - startOfYear) / (1000 * 60 * 60 * 24));
    const seed = today.getFullYear() * 1000 + dayOfYear;
    return QUOTES[seed % QUOTES.length];
}

function renderQuote() {
    const q = getDailyQuote();
    const t = document.getElementById('daily-quote');
    const a = document.getElementById('daily-quote-author');
    if (t) t.innerText = `"${q.text}"`;
    if (a) a.innerText = `— ${q.author}`;
}

// ================= COUNTDOWN UJIAN =================
function getDaysUntil(dateStr) {
    if (!dateStr) return null;
    const target = new Date(dateStr + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

function formatCountdown(dateStr) {
    const days = getDaysUntil(dateStr);
    if (days === null) return 'Belum diatur';
    if (days < 0) return `Sudah lewat ${Math.abs(days)} hari`;
    if (days === 0) return 'Hari ini! 🔥';
    if (days === 1) return 'Besok! ⚡';
    return `${days} hari lagi`;
}

function renderUjianCountdown() {
    const utsVal = userProfile.uts || '';
    const uasVal = userProfile.uas || '';
    const inputUts = document.getElementById('input-uts');
    const inputUas = document.getElementById('input-uas');
    if (inputUts) inputUts.value = utsVal;
    if (inputUas) inputUas.value = uasVal;
    const cdUts = document.getElementById('countdown-uts');
    const cdUas = document.getElementById('countdown-uas');
    if (cdUts) cdUts.innerText = formatCountdown(utsVal);
    if (cdUas) cdUas.innerText = formatCountdown(uasVal);
}

function simpanUjian() {
    if (!currentUser) return;
    userProfile.uts = document.getElementById('input-uts').value;
    userProfile.uas = document.getElementById('input-uas').value;
    saveUserData();
    renderUjianCountdown();
    playNotif('success');
}

// ================= TEMA WARNA =================
function applyTheme(theme) {
    if (theme && theme !== 'purple') {
        document.body.setAttribute('data-theme', theme);
    } else {
        document.body.removeAttribute('data-theme');
    }
}

function setTheme(theme) {
    localStorage.setItem('studymate_theme', theme);
    applyTheme(theme);
    renderThemePicker();
    playNotif('success');
}

function renderThemePicker() {
    const current = localStorage.getItem('studymate_theme') || 'purple';
    document.querySelectorAll('.theme-option').forEach(el => {
        el.classList.toggle('active', el.dataset.theme === current);
    });
}

// ================= AUDIO =================
function initAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
}

function playNotif(type = 'success') {
    if (!sfxEnabled) return;
    initAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'success') {
        osc.frequency.setValueAtTime(880, audioCtx.currentTime);
        osc.frequency.setValueAtTime(1320, audioCtx.currentTime + 0.1);
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.15, audioCtx.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.35);
        osc.start(); osc.stop(audioCtx.currentTime + 0.35);
    } else if (type === 'error') {
        osc.frequency.setValueAtTime(300, audioCtx.currentTime);
        osc.frequency.setValueAtTime(200, audioCtx.currentTime + 0.15);
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.15, audioCtx.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.35);
        osc.start(); osc.stop(audioCtx.currentTime + 0.35);
    } else if (type === 'click') {
        osc.frequency.setValueAtTime(600, audioCtx.currentTime);
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.08, audioCtx.currentTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.08);
        osc.start(); osc.stop(audioCtx.currentTime + 0.08);
    }
}

function toggleAudio() {
    sfxEnabled = !sfxEnabled;
    const btn = document.getElementById('audio-btn');
    if (sfxEnabled) {
        initAudio();
        btn.innerText = '🔊';
        btn.classList.remove('muted');
        playNotif('success');
    } else {
        btn.innerText = '🔇';
        btn.classList.add('muted');
    }
    localStorage.setItem('studymate_sfx', sfxEnabled);
}

// ================= DATA HELPERS =================
function initDefaultData(username) {
    return {
        profile: {
            username: username,
            nama: username,
            email: username + '@student.ac.id',
            nim: '',
            jurusan: '',
            kelas: '',
            uts: '',
            uas: ''
        },
        tasks: [],
        schedules: [],
        notes: []
    };
}

function loadUserData(username) {
    const data = accounts[username].data;
    userProfile = data.profile;
    tasks = data.tasks || [];
    schedules = data.schedules || [];
    notes = data.notes || [];
}

function saveUserData() {
    if (!currentUser) return;
    accounts[currentUser].data = {
        profile: userProfile,
        tasks: tasks,
        schedules: schedules,
        notes: notes
    };
    localStorage.setItem('studymate_accounts', JSON.stringify(accounts));
}

// ================= NAVIGASI =================
function showPage(pageId) {
    document.querySelectorAll('.phone > div').forEach(el => el.classList.add('hidden'));
    const target = document.getElementById(pageId);
    target.classList.remove('hidden');
    if (pageId !== 'page-login') target.style.display = 'flex';

    if (pageId === 'page-kalender') renderCalendar();
    if (pageId === 'page-tugas') {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        document.querySelector('.filter-btn').classList.add('active');
        currentFilter = 'all';
        renderTasks('all');
    }
    if (pageId === 'page-jadwal') renderJadwal();
    if (pageId === 'page-dashboard') updateDashboard();
    if (pageId === 'page-profil') renderProfil();
    if (pageId === 'page-edit-profil') fillEditProfil();
    if (pageId === 'page-catatan') renderNotes();
    if (pageId === 'page-statistik') renderStatistik();
    if (pageId === 'page-tema') renderThemePicker();
    if (pageId === 'page-tentang') startDemoWhenReady();
}

// ================= LOGIN =================
function login() {
    const user = document.getElementById('login-user').value.trim();
    const pass = document.getElementById('login-pass').value.trim();

    if (!user || !pass) {
        playNotif('error');
        alert("Isi username dan password dulu bro!");
        return;
    }
    if (pass.length < 3) {
        playNotif('error');
        alert("Password minimal 3 karakter!");
        return;
    }

    let isNewAccount = false;

    if (accounts[user]) {
        if (accounts[user].password !== pass) {
            playNotif('error');
            alert("Password salah!");
            return;
        }
    } else {
        accounts[user] = { password: pass, data: initDefaultData(user) };
        localStorage.setItem('studymate_accounts', JSON.stringify(accounts));
        isNewAccount = true;
    }

    currentUser = user;
    loadUserData(user);
    document.getElementById('user-name-display').innerText = userProfile.nama;
    playNotif('success');

    if (isNewAccount) {
        setTimeout(() => alert(`Selamat datang ${user}! 🎉\nAkun baru berhasil dibuat.`), 100);
    }
    showPage('page-dashboard');
}

function logout() {
    saveUserData();
    currentUser = null;
    userProfile = {};
    tasks = [];
    schedules = [];
    notes = [];
    document.getElementById('login-user').value = '';
    document.getElementById('login-pass').value = '';
    playNotif('click');
    showPage('page-login');
}

// ================= DASHBOARD =================
function updateDashboard() {
    document.getElementById('dash-jadwal-count').innerText = schedules.length;
    document.getElementById('dash-tugas-count').innerText = tasks.filter(t => !t.done).length;
    const today = new Date();
    today.setHours(0,0,0,0);
    const soon = tasks.filter(t => {
        if (t.done) return false;
        const d = new Date(t.date);
        d.setHours(0,0,0,0);
        const diff = (d - today) / (1000 * 60 * 60 * 24);
        return diff >= 0 && diff <= 3;
    }).length;
    document.getElementById('dash-deadline-count').innerText = soon;

    renderQuote();
    renderUjianCountdown();
}

// ================= JADWAL =================
function renderJadwal() {
    const container = document.getElementById('jadwal-list-container');
    container.innerHTML = '';
    if (schedules.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:gray; font-size:12px; margin-top:20px;">Belum ada jadwal. Klik + untuk menambah.</p>';
        return;
    }
    const order = ["Senin","Selasa","Rabu","Kamis","Jumat","Sabtu","Minggu"];
    const sorted = [...schedules].sort((a,b) => order.indexOf(a.hari) - order.indexOf(b.hari));

    sorted.forEach(s => {
        const item = document.createElement('div');
        item.classList.add('list-item');
        item.innerHTML = `
            <div class="date-box">${s.hari.substring(0,3)}<span>📅</span></div>
            <div class="item-info">
                <div class="item-title">${s.nama}</div>
                <div class="item-sub">${s.jamMulai} - ${s.jamSelesai} • Ruang ${s.ruang}</div>
            </div>
            <div class="jadwal-actions">
                <button class="icon-btn delete" onclick="hapusJadwal(${s.id})" title="Hapus">🗑️</button>
            </div>
        `;
        container.appendChild(item);
    });
}

function simpanJadwal() {
    const nama = document.getElementById('input-jadwal-nama').value.trim();
    const hari = document.getElementById('input-jadwal-hari').value;
    const mulai = document.getElementById('input-jadwal-mulai').value;
    const selesai = document.getElementById('input-jadwal-selesai').value;
    const ruang = document.getElementById('input-jadwal-ruang').value.trim();
    const sampai = document.getElementById('input-jadwal-sampai').value;

    if (!nama || !mulai || !selesai || !ruang) {
        playNotif('error');
        alert("Isi semua field dulu bro!");
        return;
    }
    if (mulai >= selesai) {
        playNotif('error');
        alert("Jam selesai harus lebih dari jam mulai!");
        return;
    }

    let sampaiFix = sampai;
    if (!sampaiFix) {
        const d = new Date();
        d.setDate(d.getDate() + 7);
        sampaiFix = d.toISOString().split('T')[0];
    }

    schedules.push({ id: Date.now(), nama, hari, jamMulai: mulai, jamSelesai: selesai, ruang, sampai: sampaiFix });
    saveUserData();
    playNotif('success');

    document.getElementById('input-jadwal-nama').value = '';
    document.getElementById('input-jadwal-mulai').value = '';
    document.getElementById('input-jadwal-selesai').value = '';
    document.getElementById('input-jadwal-ruang').value = '';
    document.getElementById('input-jadwal-sampai').value = '';

    showPage('page-jadwal');
}

function hapusJadwal(id) {
    if (!confirm("Hapus jadwal ini?")) return;
    schedules = schedules.filter(s => s.id !== id);
    saveUserData();
    playNotif('click');
    renderJadwal();
    updateDashboard();
}

// ================= TUGAS =================
function renderTasks(filter) {
    currentFilter = filter;
    const container = document.getElementById('task-list-container');
    container.innerHTML = '';
    const searchTerm = (document.getElementById('search-tugas')?.value || '').toLowerCase();

    let filtered = tasks;
    if (filter === 'todo') filtered = filtered.filter(t => !t.done);
    if (filter === 'done') filtered = filtered.filter(t => t.done);
    if (searchTerm) filtered = filtered.filter(t => t.title.toLowerCase().includes(searchTerm));

    if (filtered.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:gray; font-size:12px; margin-top:20px;">Tidak ada tugas.</p>';
        return;
    }
    filtered.forEach(task => {
        const item = document.createElement('div');
        item.classList.add('task-item');
        const badgeClass = task.done ? 'badge-success' : 'badge-danger';
        const badgeText = task.done ? 'Selesai' : 'Belum';
        const dateColor = task.done ? 'done' : '';
        item.innerHTML = `
            <div class="task-left">
                <div class="task-checkbox ${task.done ? 'done' : ''}" onclick="toggleTask(${task.id})">
                    ${task.done ? '✓' : ''}
                </div>
                <div>
                    <div class="task-title">${task.title}</div>
                    <div class="task-deadline ${dateColor}">📅 ${task.date} • ${task.priority}</div>
                </div>
            </div>
            <div style="display:flex; align-items:center; gap:6px;">
                <div class="badge ${badgeClass}">${badgeText}</div>
                <button class="icon-btn" onclick="editTask(${task.id})" title="Edit">✏️</button>
            </div>
        `;
        container.appendChild(item);
    });
}

function filterTasks(type, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderTasks(type);
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) task.done = !task.done;
    saveUserData();
    playNotif(task.done ? 'success' : 'click');
    renderTasks(currentFilter);
    updateDashboard();
}

function simpanTugas() {
    const nama = document.getElementById('input-tugas-nama').value.trim();
    const tgl = document.getElementById('input-tugas-tgl').value;
    const prio = document.getElementById('input-tugas-prioritas').value;

    if (!nama || !tgl) {
        playNotif('error');
        alert("Isi nama dan tanggal dulu bro!");
        return;
    }

    tasks.push({ id: Date.now(), title: nama, date: tgl, priority: prio, done: false });
    saveUserData();
    playNotif('success');

    document.getElementById('input-tugas-nama').value = '';
    document.getElementById('input-tugas-tgl').value = '';

    showPage('page-tugas');
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    editingTaskId = id;
    document.getElementById('edit-tugas-nama').value = task.title;
    document.getElementById('edit-tugas-tgl').value = task.date;
    document.getElementById('edit-tugas-prioritas').value = task.priority;
    showPage('page-edit-tugas');
}

function updateTugas() {
    const task = tasks.find(t => t.id === editingTaskId);
    if (!task) return;
    const nama = document.getElementById('edit-tugas-nama').value.trim();
    const tgl = document.getElementById('edit-tugas-tgl').value;
    const prio = document.getElementById('edit-tugas-prioritas').value;

    if (!nama || !tgl) {
        playNotif('error');
        alert("Isi nama dan tanggal dulu bro!");
        return;
    }

    task.title = nama;
    task.date = tgl;
    task.priority = prio;
    saveUserData();
    playNotif('success');
    editingTaskId = null;
    showPage('page-tugas');
}

// ================= PROFIL =================
function renderProfil() {
    document.getElementById('profile-name').innerText = userProfile.nama || '-';
    document.getElementById('profile-email').innerText = userProfile.email || '-';

    const parts = [];
    if (userProfile.nim && userProfile.nim !== '-') parts.push(`NIM: ${userProfile.nim}`);
    if (userProfile.kelas && userProfile.kelas !== '-') parts.push(`Kelas: ${userProfile.kelas}`);
    if (userProfile.jurusan && userProfile.jurusan !== '-') parts.push(`Jurusan: ${userProfile.jurusan}`);

    const extraEl = document.getElementById('profile-extra');
    extraEl.innerText = parts.join(' • ');
    extraEl.style.display = parts.length > 0 ? 'block' : 'none';
}

function fillEditProfil() {
    document.getElementById('edit-nama').value = userProfile.nama || '';
    document.getElementById('edit-email').value = userProfile.email || '';
    document.getElementById('edit-nim').value = userProfile.nim === '-' ? '' : (userProfile.nim || '');
    document.getElementById('edit-jurusan').value = userProfile.jurusan === '-' ? '' : (userProfile.jurusan || '');
    document.getElementById('edit-kelas').value = userProfile.kelas === '-' ? '' : (userProfile.kelas || '');
}

function simpanProfil() {
    const nama = document.getElementById('edit-nama').value.trim();
    const email = document.getElementById('edit-email').value.trim();
    const nim = document.getElementById('edit-nim').value.trim();
    const jurusan = document.getElementById('edit-jurusan').value.trim();
    const kelas = document.getElementById('edit-kelas').value.trim();

    if (!nama || !email) {
        playNotif('error');
        alert("Nama dan email wajib diisi!");
        return;
    }

    userProfile.nama = nama;
    userProfile.email = email;
    userProfile.nim = nim;
    userProfile.jurusan = jurusan;
    userProfile.kelas = kelas;

    saveUserData();
    document.getElementById('user-name-display').innerText = userProfile.nama;
    playNotif('success');
    alert("Profil berhasil diperbarui!");
    showPage('page-profil');
}

// ================= KALENDER =================
function toDateStr(d) {
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function getWeekRange(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diffToMonday = (day === 0) ? -6 : 1 - day;
    const monday = new Date(d);
    monday.setDate(d.getDate() + diffToMonday);
    monday.setHours(0,0,0,0);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23,59,59,999);
    return { monday, sunday };
}

function getEventsInRange(startDate, endDate) {
    const events = [];
    const startStr = toDateStr(startDate);
    const endStr = toDateStr(endDate);

    tasks.forEach(t => {
        if (t.date >= startStr && t.date <= endStr) {
            const day = parseInt(t.date.split('-')[2]);
            events.push({
                date: t.date, day,
                title: `📝 ${t.title}`,
                type: 'task',
                done: t.done
            });
        }
    });

    schedules.forEach(s => {
        if (!HARI_INDEX.hasOwnProperty(s.hari)) return;
        const targetDay = HARI_INDEX[s.hari];
        const sampaiDate = s.sampai ? new Date(s.sampai + 'T23:59:59') : null;

        let cursor = new Date(startDate);
        while (cursor.getDay() !== targetDay) {
            cursor.setDate(cursor.getDate() + 1);
        }
        while (cursor <= endDate) {
            if (sampaiDate && cursor > sampaiDate) break;
            events.push({
                date: toDateStr(cursor),
                day: cursor.getDate(),
                title: `📅 ${s.nama} (${s.jamMulai}-${s.jamSelesai})`,
                type: 'schedule'
            });
            cursor.setDate(cursor.getDate() + 7);
        }
    });

    return events;
}

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    document.getElementById('cal-month-year').innerText = `${monthNames[month]} ${year}`;
    const grid = document.getElementById('cal-grid');
    grid.innerHTML = '';

    let firstDay = new Date(year, month, 1).getDay();
    firstDay = (firstDay === 0) ? 6 : firstDay - 1;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const monthStart = new Date(year, month, 1);
    const monthEnd = new Date(year, month + 1, 0, 23, 59, 59);
    const monthEvents = getEventsInRange(monthStart, monthEnd);
    const eventDays = new Set(monthEvents.map(e => e.day));

    const today = new Date();
    const todayStr = toDateStr(today);

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement('div');
        empty.classList.add('day-cell');
        grid.appendChild(empty);
    }

    for (let i = 1; i <= daysInMonth; i++) {
        const day = document.createElement('div');
        day.classList.add('day-cell');
        day.innerText = i;
        const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(i).padStart(2,'0')}`;

        if (eventDays.has(i)) day.classList.add('has-event');
        if (dateStr === todayStr) day.classList.add('today');
        if (dateStr === selectedDate) day.classList.add('selected');

        day.onclick = () => selectDate(dateStr);
        grid.appendChild(day);
    }

    renderWeekAgenda();
}

function selectDate(dateStr) {
    selectedDate = dateStr;
    const [y, m, d] = dateStr.split('-').map(Number);
    currentDate = new Date(y, m - 1, d);
    playNotif('click');
    renderCalendar();
}

function changeMonth(step) {
    currentDate.setMonth(currentDate.getMonth() + step);
    selectedDate = null;
    playNotif('click');
    renderCalendar();
}

function renderWeekAgenda() {
    const evList = document.getElementById('cal-events-list');
    evList.innerHTML = '';

    let refDate;
    if (selectedDate) {
        const [y, m, d] = selectedDate.split('-').map(Number);
        refDate = new Date(y, m - 1, d);
    } else {
        const today = new Date();
        if (currentDate.getFullYear() === today.getFullYear() &&
            currentDate.getMonth() === today.getMonth()) {
            refDate = today;
        } else {
            refDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        }
    }

    const { monday, sunday } = getWeekRange(refDate);
    const events = getEventsInRange(monday, sunday);

    const label = `📆 ${monday.getDate()} ${monthNames[monday.getMonth()].substring(0,3)} – ${sunday.getDate()} ${monthNames[sunday.getMonth()].substring(0,3)} ${sunday.getFullYear()}`;
    evList.innerHTML = `<div style="font-size:11px; color:var(--text-light); margin-bottom:8px;">${label}</div>`;

    if (events.length === 0) {
        evList.innerHTML += '<p style="font-size:12px; color:gray;">Tidak ada agenda minggu ini.</p>';
        return;
    }

    events.sort((a, b) => a.date.localeCompare(b.date));
    const grouped = {};
    events.forEach(ev => {
        if (!grouped[ev.date]) grouped[ev.date] = [];
        grouped[ev.date].push(ev);
    });

    Object.keys(grouped).sort().forEach(dateStr => {
        const [y, m, d] = dateStr.split('-').map(Number);
        const items = grouped[dateStr];
        items.forEach(ev => {
            const isTask = ev.type === 'task';
            const color = isTask ? (ev.done ? '#9ca3af' : 'var(--danger)') : 'var(--primary)';
            evList.innerHTML += `<div class="list-item" style="padding:10px; margin-bottom:5px;">
                <div class="date-box" style="padding: 2px 8px; font-size:10px; color:${color};">
                    ${d}<span style="font-size:12px;">${monthNames[m-1].substring(0,3)}</span></div>
                <div class="item-info">
                    <div class="item-title" style="font-size:12px; ${isTask && ev.done ? 'text-decoration:line-through; color:gray;' : ''}">
                        ${ev.title}
                    </div>
                </div>
            </div>`;
        });
    });
}

// ================= CATATAN =================
function renderNotes() {
    const container = document.getElementById('notes-list');
    container.innerHTML = '';
    if (notes.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:gray; font-size:12px; margin-top:20px;">Belum ada catatan. Tulis di atas!</p>';
        return;
    }
    [...notes].reverse().forEach(n => {
        container.innerHTML += `
            <div class="note-item">
                <div class="note-header">
                    <div class="note-judul">${n.judul}</div>
                    <button class="icon-btn delete" onclick="hapusNote(${n.id})" title="Hapus">🗑️</button>
                </div>
                <div class="note-isi">${n.isi.replace(/\n/g, '<br>')}</div>
                <div class="note-date">📅 ${n.tanggal}</div>
            </div>
        `;
    });
}

function simpanNote() {
    const judul = document.getElementById('input-note-judul').value.trim();
    const isi = document.getElementById('input-note-isi').value.trim();

    if (!isi) {
        playNotif('error');
        alert("Isi catatan dulu!");
        return;
    }

    notes.push({
        id: Date.now(),
        judul: judul || 'Tanpa Judul',
        isi: isi,
        tanggal: toDateStr(new Date())
    });
    saveUserData();
    playNotif('success');

    document.getElementById('input-note-judul').value = '';
    document.getElementById('input-note-isi').value = '';
    renderNotes();
}

function hapusNote(id) {
    if (!confirm("Hapus catatan ini?")) return;
    notes = notes.filter(n => n.id !== id);
    saveUserData();
    playNotif('click');
    renderNotes();
}

// ================= STATISTIK =================
function renderStatistik() {
    const container = document.getElementById('statistik-content');
    const totalTasks = tasks.length;
    const doneTasks = tasks.filter(t => t.done).length;
    const progress = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

    const prioTinggi = tasks.filter(t => t.priority === 'Tinggi' && !t.done).length;
    const prioSedang = tasks.filter(t => t.priority === 'Sedang' && !t.done).length;
    const prioRendah = tasks.filter(t => t.priority === 'Rendah' && !t.done).length;

    container.innerHTML = `
        <div class="summary">
            <div class="summary-card"><div class="num">${schedules.length}</div><div class="label">Jadwal</div></div>
            <div class="summary-card"><div class="num">${totalTasks}</div><div class="label">Tugas</div></div>
            <div class="summary-card"><div class="num">${doneTasks}</div><div class="label">Selesai</div></div>
        </div>
        <h4 class="section-label" style="margin-top:20px;">Progress Tugas</h4>
        <div class="progress-bar"><div class="progress-fill" style="width:${progress}%"></div></div>
        <div style="text-align:center; font-size:12px; color:var(--text-light); margin-top:6px;">${progress}% selesai (${doneTasks}/${totalTasks})</div>
        <h4 class="section-label" style="margin-top:20px;">Prioritas Belum Selesai</h4>
        <div style="background:var(--bg); padding:15px; border-radius:12px;">
            <div style="font-size:13px; line-height:2;">
                🔴 Tinggi: <b>${prioTinggi}</b><br>
                🟡 Sedang: <b>${prioSedang}</b><br>
                🟢 Rendah: <b>${prioRendah}</b>
            </div>
        </div>
        <h4 class="section-label" style="margin-top:20px;">Info Lainnya</h4>
        <div style="background:var(--bg); padding:15px; border-radius:12px;">
            <div style="font-size:13px; line-height:2;">
                📝 Total Catatan: <b>${notes.length}</b><br>
                📅 Total Jadwal: <b>${schedules.length}</b><br>
                ✅ Tugas Selesai: <b>${doneTasks}</b> / ${totalTasks}
            </div>
        </div>
    `;
}

// ================= DARK MODE =================
function toggleDarkMode() {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem('studymate_dark', isDark);
    updateDarkModeUI();
    playNotif('click');
}

function updateDarkModeUI() {
    const isDark = document.body.classList.contains('dark');
    const icon = document.getElementById('dark-mode-icon');
    const label = document.getElementById('dark-mode-label');
    if (icon) icon.innerText = isDark ? '☀️' : '🌙';
    if (label) label.innerText = isDark ? 'Mode Terang' : 'Mode Gelap';
}

// =====================================================================
// 🎬 DEMO VIDEO INTERAKTIF (CANVAS 2D — 24 DETIK, 8 SCENE)
// =====================================================================
const DEMO_DURATION = 24;
const DEMO_SCENES = [
    { start: 0,  end: 3,  title: "StudyMate v3.2",           sub: "Student Organizer Mahasiswa" },
    { start: 3,  end: 6,  title: "Dashboard Interaktif",     sub: "Ringkasan, Quote Harian & Countdown UTS/UAS" },
    { start: 6,  end: 9,  title: "Jadwal Kuliah",            sub: "Tambah & kelola jadwal mingguan berulang" },
    { start: 9,  end: 12, title: "Manajemen Tugas",          sub: "Filter, cari, centang selesai & edit" },
    { start: 12, end: 15, title: "Kalender & Agenda",        sub: "Real-time bulanan + catatan kuliah" },
    { start: 15, end: 18, title: "Statistik Belajar",        sub: "Progress bar & prioritas tugas" },
    { start: 18, end: 21, title: "Tema Warna & Dark Mode",   sub: "6 pilihan tema + mode gelap nyaman" },
    { start: 21, end: 24, title: "Semua Dalam Satu App",     sub: "© 2025 Tim StudyMate" }
];

let demoCtx = null;
let demoCanvas = null;
let demoPlaying = false;
let demoTime = 0;
let demoLastTs = 0;
let demoRaf = null;
let demoInited = false;

function startDemoWhenReady() {
    if (!demoInited) initDemo();
    // Auto-play saat halaman Tentang dibuka
    demoPlaying = true;
    updateDemoPlayBtn();
    if (!demoRaf) {
        demoLastTs = performance.now();
        demoRaf = requestAnimationFrame(demoLoop);
    }
}

function pauseDemo() {
    demoPlaying = false;
    updateDemoPlayBtn();
}

function toggleDemo() {
    if (demoTime >= DEMO_DURATION) demoTime = 0;
    demoPlaying = !demoPlaying;
    updateDemoPlayBtn();
    if (demoPlaying && !demoRaf) {
        demoLastTs = performance.now();
        demoRaf = requestAnimationFrame(demoLoop);
    }
}

function replayDemo() {
    demoTime = 0;
    demoPlaying = true;
    updateDemoPlayBtn();
    if (!demoRaf) {
        demoLastTs = performance.now();
        demoRaf = requestAnimationFrame(demoLoop);
    }
}

function seekDemo(e) {
    const wrap = e.currentTarget;
    const rect = wrap.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    demoTime = ratio * DEMO_DURATION;
    renderDemoFrame(demoTime);
    updateDemoProgress();
}

function updateDemoPlayBtn() {
    const btn = document.getElementById('demo-play-btn');
    if (btn) btn.innerText = demoPlaying ? '⏸' : '▶';
}

function updateDemoProgress() {
    const fill = document.getElementById('demo-progress-fill');
    const timeEl = document.getElementById('demo-time');
    if (fill) fill.style.width = `${(demoTime / DEMO_DURATION) * 100}%`;
    if (timeEl) {
        const cur = Math.floor(demoTime);
        const m1 = String(Math.floor(cur / 60)).padStart(2, '0');
        const s1 = String(cur % 60).padStart(2, '0');
        const s2 = String(DEMO_DURATION % 60).padStart(2, '0');
        timeEl.innerText = `${m1}:${s1} / 00:${s2}`;
    }
}

function initDemo() {
    demoInited = true;
    demoCanvas = document.getElementById('demo-canvas');
    if (!demoCanvas) return;
    demoCtx = demoCanvas.getContext('2d');
    resizeDemoCanvas();
    window.addEventListener('resize', resizeDemoCanvas);
    renderDemoFrame(0);
    updateDemoProgress();
}

function resizeDemoCanvas() {
    if (!demoCanvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = demoCanvas.getBoundingClientRect();
    const w = rect.width || 640;
    const h = rect.height || 360;
    demoCanvas.width = Math.round(w * dpr);
    demoCanvas.height = Math.round(h * dpr);
    if (demoCtx) {
        demoCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        renderDemoFrame(demoTime);
    }
}

function demoLoop(ts) {
    if (!demoPlaying) {
        demoRaf = null;
        return;
    }
    const dt = Math.min(0.05, (ts - demoLastTs) / 1000);
    demoLastTs = ts;
    demoTime += dt;

    if (demoTime >= DEMO_DURATION) {
        demoTime = DEMO_DURATION;
        demoPlaying = false;
        updateDemoPlayBtn();
        renderDemoFrame(demoTime);
        updateDemoProgress();
        demoRaf = null;
        return;
    }

    renderDemoFrame(demoTime);
    updateDemoProgress();
    demoRaf = requestAnimationFrame(demoLoop);
}

// Helper draw
function dRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

function drawCursor(ctx, x, y, clickProgress) {
    ctx.save();
    // ripple
    if (clickProgress > 0 && clickProgress < 1) {
        ctx.beginPath();
        ctx.arc(x, y, 10 + clickProgress * 26, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(124,110,230,${1 - clickProgress})`;
        ctx.lineWidth = 3;
        ctx.stroke();
    }
    // pointer arrow
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 20);
    ctx.lineTo(5.5, 14.5);
    ctx.lineTo(9.5, 22);
    ctx.lineTo(12.5, 20.5);
    ctx.lineTo(8.5, 13);
    ctx.lineTo(15.5, 12.5);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 1.6;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
}

function renderDemoFrame(t) {
    if (!demoCtx || !demoCanvas) return;
    const ctx = demoCtx;
    const rect = demoCanvas.getBoundingClientRect();
    const W = rect.width || 640;
    const H = rect.height || 360;
    const scale = W / 960;
    const s = (v) => v * scale;

    // find scene
    const sceneIdx = Math.min(DEMO_SCENES.length - 1,
        DEMO_SCENES.findIndex(sc => t >= sc.start && t < sc.end) === -1
            ? DEMO_SCENES.length - 1
            : DEMO_SCENES.findIndex(sc => t >= sc.start && t < sc.end));
    const scene = DEMO_SCENES[sceneIdx];
    const localT = t - scene.start;
    const localDur = scene.end - scene.start;
    const p = Math.min(1, localT / localDur);
    const fade = localT < 0.35 ? localT / 0.35 : 1;

    // Background gradient
    const darkScene = sceneIdx === 6 || sceneIdx === 7 || (sceneIdx === 6 && p > 0.5);
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    if (sceneIdx === 6) {
        if (p < 0.5) {
            bgGrad.addColorStop(0, '#f3f4f6');
            bgGrad.addColorStop(1, '#e5e7eb');
        } else {
            bgGrad.addColorStop(0, '#12121f');
            bgGrad.addColorStop(1, '#1e1e30');
        }
    } else if (darkScene) {
        bgGrad.addColorStop(0, '#12121f');
        bgGrad.addColorStop(1, '#1e1e30');
    } else {
        bgGrad.addColorStop(0, '#f3f4f6');
        bgGrad.addColorStop(1, '#ece9ff');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Accent theme color changes on scene 6
    let accent = '#4f3cc9';
    let accentLight = '#ece9ff';
    if (sceneIdx === 6) {
        const colors = ['#4f3cc9', '#2563eb', '#059669', '#ea580c', '#db2777', '#0d9488'];
        accent = colors[Math.min(colors.length - 1, Math.floor(p * colors.length))];
        accentLight = 'rgba(255,255,255,0.12)';
    }

    ctx.save();
    ctx.globalAlpha = fade;

    // Scene 0: Intro
    if (sceneIdx === 0) {
        // pulsing circles
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(W/2, H/2 - s(15), s(55 + i * 22 + Math.sin(t * 2 + i) * 8), 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(79,60,201,${0.16 - i * 0.04})`;
            ctx.lineWidth = s(3);
            ctx.stroke();
        }
        ctx.textAlign = 'center';
        ctx.font = `bold ${s(58)}px Segoe UI, sans-serif`;
        ctx.fillText('🎓', W/2, H/2 - s(22));
        ctx.font = `bold ${s(38)}px Segoe UI, sans-serif`;
        ctx.fillStyle = accent;
        ctx.fillText('StudyMate', W/2, H/2 + s(32));
        ctx.font = `${s(16)}px Segoe UI, sans-serif`;
        ctx.fillStyle = darkScene ? '#9ca3af' : '#6b7280';
        ctx.fillText('Student Organizer Mahasiswa', W/2, H/2 + s(60));
        ctx.fillStyle = darkScene ? '#cbd5e1' : '#4b5563';
        ctx.font = `${s(13)}px Segoe UI, sans-serif`;
        ctx.fillText('Jadwal • Tugas • Kalender • Catatan • Statistik', W/2, H/2 + s(88));
    }

    // Scene 1: Dashboard
    else if (sceneIdx === 1) {
        drawMockHeader(ctx, W, s, 'Halo, Rich! 👋', 'Dashboard StudyMate', accent);
        const cx = W * 0.5;
        // 3 summary cards
        const cardW = s(210), cardH = s(82), gap = s(18);
        const startX = cx - (cardW * 3 + gap * 2) / 2;
        const labels = [['1', 'Jadwal'], ['2', 'Tugas'], ['1', 'Deadline']];
        labels.forEach((lb, i) => {
            const x = startX + i * (cardW + gap);
            const y = s(92);
            ctx.fillStyle = darkScene ? '#1e1e30' : '#ffffff';
            dRoundRect(ctx, x, y, cardW, cardH, s(14));
            ctx.fill();
            ctx.fillStyle = accent;
            ctx.font = `bold ${s(30)}px Segoe UI, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(lb[0], x + cardW/2, y + s(42));
            ctx.fillStyle = darkScene ? '#9ca3af' : '#6b7280';
            ctx.font = `${s(13)}px Segoe UI, sans-serif`;
            ctx.fillText(lb[1], x + cardW/2, y + s(66));
        });
        // Quote box
        const qx = startX, qy = s(190), qw = cardW*3 + gap*2, qh = s(64);
        ctx.fillStyle = darkScene ? '#231f3d' : '#ece9ff';
        dRoundRect(ctx, qx, qy, qw, qh, s(12));
        ctx.fill();
        ctx.fillStyle = accent;
        ctx.fillRect(qx, qy + s(8), s(4), qh - s(16));
        ctx.fillStyle = darkScene ? '#e5e7eb' : '#1f2937';
        ctx.font = `italic ${s(14)}px Segoe UI, sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillText('💡 "Belajar hari ini, sukses di masa depan."', qx + s(18), qy + s(28));
        ctx.fillStyle = darkScene ? '#9ca3af' : '#6b7280';
        ctx.font = `${s(12)}px Segoe UI, sans-serif`;
        ctx.textAlign = 'right';
        ctx.fillText('— Anonymous', qx + qw - s(14), qy + s(50));

        // Countdown cards
        const uW = (qw - gap) / 2;
        [['📝 UTS', '12 hari lagi'], ['📝 UAS', '34 hari lagi']].forEach((u, i) => {
            const ux = qx + i * (uW + gap);
            const uy = s(270);
            ctx.fillStyle = darkScene ? '#1e1e30' : '#ffffff';
            dRoundRect(ctx, ux, uy, uW, s(54), s(12));
            ctx.fill();
            ctx.fillStyle = darkScene ? '#e5e7eb' : '#1f2937';
            ctx.font = `bold ${s(13)}px Segoe UI, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(u[0], ux + uW/2, uy + s(22));
            ctx.fillStyle = accent;
            ctx.font = `bold ${s(13)}px Segoe UI, sans-serif`;
            ctx.fillText(u[1], ux + uW/2, uy + s(42));
        });
    }

    // Scene 2: Jadwal
    else if (sceneIdx === 2) {
        drawMockHeader(ctx, W, s, '← Jadwal Kuliah', 'Tambah Jadwal +', accent);
        const cx = W/2;
        const cardW = s(640);
        const x = cx - cardW/2;
        const items = [
            { box: 'Kam', title: 'Algoritma', sub: '01:20 - 16:20 • Ruang IV.5' },
            { box: 'Jum', title: 'Basis Data', sub: '08:00 - 10:00 • Ruang B2' }
        ];
        items.forEach((it, i) => {
            const y = s(105) + i * s(78);
            ctx.fillStyle = darkScene ? '#1e1e30' : '#ffffff';
            dRoundRect(ctx, x, y, cardW, s(64), s(14));
            ctx.fill();
            // date box
            ctx.fillStyle = darkScene ? '#2a2a44' : '#f3f4f6';
            dRoundRect(ctx, x + s(12), y + s(10), s(56), s(44), s(10));
            ctx.fill();
            ctx.fillStyle = accent;
            ctx.font = `bold ${s(14)}px Segoe UI, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(it.box, x + s(40), y + s(28));
            ctx.font = `${s(15)}px Segoe UI, sans-serif`;
            ctx.fillText('📅', x + s(40), y + s(46));
            // text
            ctx.fillStyle = darkScene ? '#e5e7eb' : '#1f2937';
            ctx.font = `bold ${s(15)}px Segoe UI, sans-serif`;
            ctx.textAlign = 'left';
            ctx.fillText(it.title, x + s(82), y + s(27));
            ctx.fillStyle = darkScene ? '#9ca3af' : '#6b7280';
            ctx.font = `${s(12)}px Segoe UI, sans-serif`;
            ctx.fillText(it.sub, x + s(82), y + s(46));
        });
        // Cursor clicking + button
        const cxp = x + cardW - s(40) + Math.sin(p * Math.PI) * s(-10);
        const cyp = s(56) + Math.cos(p * Math.PI * 2) * s(4);
        drawCursor(ctx, cxp, cyp, p);
    }

    // Scene 3: Tugas
    else if (sceneIdx === 3) {
        drawMockHeader(ctx, W, s, '← Tugas', 'Semua | Belum | Selesai', accent);
        const cx = W/2;
        const cardW = s(640);
        const x = cx - cardW/2;
        const done = p > 0.55;
        const items = [
            { title: 'Laporan Jaringan', sub: '2025-12-28 • Tinggi', done: done },
            { title: 'Tugas Kalkulus', sub: '2025-12-30 • Sedang', done: false }
        ];
        items.forEach((it, i) => {
            const y = s(105) + i * s(82);
            ctx.fillStyle = darkScene ? '#1e1e30' : '#ffffff';
            dRoundRect(ctx, x, y, cardW, s(68), s(14));
            ctx.fill();
            // checkbox
            const cbX = x + s(30), cbY = y + s(34);
            ctx.beginPath();
            ctx.arc(cbX, cbY, s(12), 0, Math.PI * 2);
            if (it.done) {
                ctx.fillStyle = '#10b981';
                ctx.fill();
                ctx.fillStyle = '#fff';
                ctx.font = `bold ${s(14)}px Segoe UI, sans-serif`;
                ctx.textAlign = 'center';
                ctx.fillText('✓', cbX, cbY + s(5));
            } else {
                ctx.strokeStyle = '#9ca3af';
                ctx.lineWidth = s(2);
                ctx.stroke();
            }
            // title
            ctx.fillStyle = darkScene ? '#e5e7eb' : '#1f2937';
            ctx.font = `bold ${s(15)}px Segoe UI, sans-serif`;
            ctx.textAlign = 'left';
            ctx.fillText(it.title, x + s(56), y + s(29));
            ctx.fillStyle = it.done ? '#9ca3af' : '#ef4444';
            ctx.font = `${s(12)}px Segoe UI, sans-serif`;
            ctx.fillText(`📅 ${it.sub}`, x + s(56), y + s(48));
            // badge
            const bx = x + cardW - s(95), by = y + s(22);
            ctx.fillStyle = it.done ? '#d1fae5' : '#fee2e2';
            dRoundRect(ctx, bx, by, s(72), s(24), s(12));
            ctx.fill();
            ctx.fillStyle = it.done ? '#047857' : '#b91c1c';
            ctx.font = `bold ${s(11)}px Segoe UI, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(it.done ? 'Selesai' : 'Belum', bx + s(36), by + s(16));
        });
        // cursor to checkbox
        const cxp = x + s(30) + (1 - p) * s(120);
        const cyp = s(105) + s(34) + Math.sin(p * Math.PI) * s(-10);
        drawCursor(ctx, cxp, cyp, p > 0.55 ? (p - 0.55) / 0.45 : 0);
    }

    // Scene 4: Kalender & Catatan
    else if (sceneIdx === 4) {
        drawMockHeader(ctx, W, s, '← Kalender', 'Desember 2025', accent);
        const cx = W/2;
        const calW = s(420), calH = s(220);
        const x = cx - calW/2;
        const y = s(84);
        ctx.fillStyle = darkScene ? '#1e1e30' : '#ffffff';
        dRoundRect(ctx, x, y, calW, calH, s(14));
        ctx.fill();
        // header days
        const days = ['Sen','Sel','Rab','Kam','Jum','Sab','Min'];
        ctx.textAlign = 'center';
        ctx.font = `bold ${s(11)}px Segoe UI, sans-serif`;
        ctx.fillStyle = darkScene ? '#9ca3af' : '#6b7280';
        days.forEach((d, i) => {
            ctx.fillText(d, x + s(40) + i * s(56), y + s(26));
        });
        // grid dots
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 7; c++) {
                const num = r * 7 + c + 1;
                if (num > 28) continue;
                const dx = x + s(40) + c * s(56);
                const dy = y + s(56) + r * s(40);
                const isToday = num === 26;
                const isSelected = num === 18;
                if (isToday) {
                    ctx.beginPath();
                    ctx.arc(dx, dy - s(4), s(13), 0, Math.PI * 2);
                    ctx.fillStyle = accent;
                    ctx.fill();
                    ctx.fillStyle = '#fff';
                } else if (isSelected) {
                    ctx.beginPath();
                    ctx.arc(dx, dy - s(4), s(13), 0, Math.PI * 2);
                    ctx.fillStyle = accentLight;
                    ctx.fill();
                    ctx.fillStyle = accent;
                } else {
                    ctx.fillStyle = darkScene ? '#cbd5e1' : '#374151';
                }
                ctx.font = `bold ${s(12)}px Segoe UI, sans-serif`;
                ctx.fillText(String(num), dx, dy);
                if (num === 18 || num === 22 || num === 26) {
                    ctx.beginPath();
                    ctx.arc(dx, dy + s(8), s(3), 0, Math.PI * 2);
                    ctx.fillStyle = '#ef4444';
                    ctx.fill();
                }
            }
        }
        // Note card floating right/bottom
        const nx = cx + s(200);
        const ny = s(200);
        ctx.fillStyle = darkScene ? '#2a2a44' : '#ffffff';
        dRoundRect(ctx, nx, ny, s(170), s(86), s(12));
        ctx.fill();
        ctx.fillStyle = accent;
        ctx.font = `bold ${s(12)}px Segoe UI, sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillText('📝 Catatan Kuliah', nx + s(12), ny + s(24));
        ctx.fillStyle = darkScene ? '#cbd5e1' : '#4b5563';
        ctx.font = `${s(11)}px Segoe UI, sans-serif`;
        ctx.fillText('Review materi Algoritma', nx + s(12), ny + s(44));
        ctx.fillText('bab 4 & 5 sebelum UTS', nx + s(12), ny + s(62));
    }

    // Scene 5: Statistik
    else if (sceneIdx === 5) {
        drawMockHeader(ctx, W, s, '← Statistik', 'Progress Belajar', accent);
        const cx = W/2;
        const boxW = s(640);
        const x = cx - boxW/2;
        const y = s(100);
        ctx.fillStyle = darkScene ? '#1e1e30' : '#ffffff';
        dRoundRect(ctx, x, y, boxW, s(74), s(14));
        ctx.fill();
        const prog = 0.75 * Math.min(1, p * 1.4);
        // bar bg
        ctx.fillStyle = darkScene ? '#2a2a44' : '#e5e7eb';
        dRoundRect(ctx, x + s(24), y + s(34), boxW - s(48), s(18), s(9));
        ctx.fill();
        // bar fill
        const grad = ctx.createLinearGradient(x + s(24), 0, x + boxW - s(24), 0);
        grad.addColorStop(0, accent);
        grad.addColorStop(1, '#10b981');
        ctx.fillStyle = grad;
        dRoundRect(ctx, x + s(24), y + s(34), (boxW - s(48)) * prog, s(18), s(9));
        ctx.fill();
        ctx.fillStyle = darkScene ? '#e5e7eb' : '#1f2937';
        ctx.font = `bold ${s(14)}px Segoe UI, sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillText('Progress Tugas', x + s(24), y + s(24));
        ctx.textAlign = 'right';
        ctx.fillStyle = accent;
        ctx.fillText(`${Math.round(prog * 100)}%`, x + boxW - s(24), y + s(24));

        // Prioritas boxes
        const items = [
            ['🔴 Tinggi', '2 tugas'],
            ['🟡 Sedang', '4 tugas'],
            ['🟢 Rendah', '1 tugas']
        ];
        const iw = (boxW - s(32)) / 3;
        items.forEach((it, i) => {
            const ix = x + i * (iw + s(16));
            const iy = y + s(94);
            ctx.fillStyle = darkScene ? '#1e1e30' : '#ffffff';
            dRoundRect(ctx, ix, iy, iw, s(70), s(12));
            ctx.fill();
            ctx.fillStyle = darkScene ? '#e5e7eb' : '#1f2937';
            ctx.font = `bold ${s(13)}px Segoe UI, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(it[0], ix + iw/2, iy + s(30));
            ctx.fillStyle = darkScene ? '#9ca3af' : '#6b7280';
            ctx.font = `${s(12)}px Segoe UI, sans-serif`;
            ctx.fillText(it[1], ix + iw/2, iy + s(52));
        });
    }

    // Scene 6: Tema Warna & Dark Mode
    else if (sceneIdx === 6) {
        drawMockHeader(ctx, W, s, '🎨 Tema Warna', 'Mode Gelap / Terang', accent);
        const cx = W/2;
        const colors = [
            ['Ungu', '#4f3cc9', '#7c6ee6'],
            ['Biru', '#2563eb', '#60a5fa'],
            ['Hijau', '#059669', '#34d399'],
            ['Oranye', '#ea580c', '#fb923c'],
            ['Pink', '#db2777', '#f472b6'],
            ['Teal', '#0d9488', '#2dd4bf']
        ];
        const cw = s(110), ch = s(110), gap = s(18);
        const startX = cx - (cw*3 + gap*2)/2;
        colors.forEach((c, i) => {
            const col = i % 3;
            const row = Math.floor(i / 3);
            const x = startX + col * (cw + gap);
            const y = s(86) + row * (ch + gap);
            const active = Math.floor(p * 6) === i;
            ctx.fillStyle = darkScene ? '#1e1e30' : '#ffffff';
            dRoundRect(ctx, x, y, cw, ch, s(14));
            ctx.fill();
            if (active) {
                ctx.strokeStyle = c[1];
                ctx.lineWidth = s(3);
                dRoundRect(ctx, x, y, cw, ch, s(14));
                ctx.stroke();
            }
            const g = ctx.createLinearGradient(x + s(30), y + s(18), x + s(80), y + s(68));
            g.addColorStop(0, c[1]);
            g.addColorStop(1, c[2]);
            ctx.beginPath();
            ctx.arc(x + cw/2, y + s(44), s(24), 0, Math.PI * 2);
            ctx.fillStyle = g;
            ctx.fill();
            ctx.fillStyle = darkScene ? '#e5e7eb' : '#1f2937';
            ctx.font = `bold ${s(12)}px Segoe UI, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(c[0], x + cw/2, y + s(88));
        });
        // Mode label
        ctx.fillStyle = darkScene ? '#34d399' : '#4f3cc9';
        ctx.font = `bold ${s(13)}px Segoe UI, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(p > 0.5 ? '🌙 Mode Gelap Aktif' : '☀️ Mode Terang Aktif', W/2, s(336));
    }

    // Scene 7: Outro
    else if (sceneIdx === 7) {
        ctx.textAlign = 'center';
        ctx.font = `bold ${s(34)}px Segoe UI, sans-serif`;
        ctx.fillStyle = accent;
        ctx.fillText('StudyMate', W/2, H/2 - s(20));
        ctx.font = `${s(16)}px Segoe UI, sans-serif`;
        ctx.fillStyle = darkScene ? '#cbd5e1' : '#4b5563';
        ctx.fillText('Semua kebutuhan kuliah dalam satu aplikasi', W/2, H/2 + s(14));
        ctx.font = `${s(13)}px Segoe UI, sans-serif`;
        ctx.fillStyle = darkScene ? '#9ca3af' : '#6b7280';
        ctx.fillText('Login otomatis • Offline ready • Gratis', W/2, H/2 + s(44));
        ctx.fillText('© 2025 Tim StudyMate', W/2, H/2 + s(72));
    }

    // Bottom caption bar
    const capH = s(44);
    ctx.fillStyle = darkScene ? 'rgba(0,0,0,0.55)' : 'rgba(15,16,32,0.72)';
    ctx.fillRect(0, H - capH, W, capH);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${s(13)}px Segoe UI, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(scene.title, s(16), H - s(24));
    ctx.fillStyle = '#cbd5e1';
    ctx.font = `${s(11)}px Segoe UI, sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(scene.sub, W - s(16), H - s(24));

    ctx.restore();
}

function drawMockHeader(ctx, W, s, leftText, rightText, accent) {
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, W, s(48));
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${s(15)}px Segoe UI, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(leftText, s(18), s(30));
    ctx.textAlign = 'right';
    ctx.font = `${s(13)}px Segoe UI, sans-serif`;
    ctx.fillText(rightText, W - s(18), s(30));
}

// ================= GLOBAL CLICK SFX =================
document.addEventListener('click', (e) => {
    const el = e.target.closest('.nav-item, .menu-item, .icon-btn, .filter-btn, .day-cell, .menu-list-item, .back-btn, .action-btn, .theme-option, .demo-btn');
    if (el) playNotif('click');
});

// ================= INISIALISASI =================
(function init() {
    const savedSfx = localStorage.getItem('studymate_sfx');
    if (savedSfx !== null) sfxEnabled = savedSfx === 'true';
    const btn = document.getElementById('audio-btn');
    if (sfxEnabled) { btn.innerText = '🔊'; btn.classList.remove('muted'); }
    else { btn.innerText = '🔇'; btn.classList.add('muted'); }

    if (localStorage.getItem('studymate_dark') === 'true') {
        document.body.classList.add('dark');
    }
    updateDarkModeUI();

    const savedTheme = localStorage.getItem('studymate_theme');
    if (savedTheme) applyTheme(savedTheme);

    const tglEl = document.getElementById('input-tugas-tgl');
    if (tglEl) tglEl.valueAsDate = new Date();
})();
