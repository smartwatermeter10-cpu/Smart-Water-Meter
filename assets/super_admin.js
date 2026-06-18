import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getDatabase, ref, set, onValue, remove, update, get } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyDeO_to27Pm-22vlUPnMgs65-E7q69Ktkw",
    authDomain: "smart-water-meter-d61a7.firebaseapp.com",
    databaseURL: "https://smart-water-meter-d61a7-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "smart-water-meter-d61a7",
    storageBucket: "smart-water-meter-d61a7.firebasestorage.app",
    messagingSenderId: "915150460650",
    appId: "1:915150460650:web:c8599863a0459420d1a993"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// ================= IDENTITAS LOGIN & PROTEKSI =================
const myUid = sessionStorage.getItem('uid');
const myNama = sessionStorage.getItem('nama');
const myRole = sessionStorage.getItem('role');

// Jika tidak ada sesi ATAU role-nya bukan super_admin, tendang!
if (!myUid || myRole !== 'super_admin') {
    alert("Akses Ditolak! Anda tidak memiliki izin untuk masuk ke halaman Super Admin.");
    sessionStorage.clear(); 
    window.location.href = 'login.php';
} else {
    // JIKA LOLOS, BARU TAMPILKAN HALAMANNYA
    document.body.style.display = 'flex'; 
}

// Tampilkan nama di pojok kiri atas
const superAdminNameEl = document.getElementById('super-admin-name');
if (myNama && superAdminNameEl) {
    superAdminNameEl.innerText = myNama;
}

// ================= LOGOUT =================
const btnLogout = document.getElementById('btn-logout');
if (btnLogout) {
    btnLogout.addEventListener('click', () => {
        sessionStorage.clear();
        window.location.href = 'login.php'; // Ganti dengan halaman login Anda
    });
}

// ================= 1. PENGATURAN PROFIL SUPER ADMIN =================
const profileForm = document.getElementById('profile-form');
if (myUid && profileForm) {
    const myProfileRef = ref(db, 'users/' + myUid);
    
    get(myProfileRef).then((snapshot) => {
        if (snapshot.exists()) {
            const myData = snapshot.val();
            document.getElementById('profile-name').value = myData.nama || "";
            document.getElementById('profile-email').value = myData.email || "";
            document.getElementById('profile-current-password-db').value = myData.password || ""; 
        }
    });

    profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newName = document.getElementById('profile-name').value;
        const newEmail = document.getElementById('profile-email').value;
        const oldPassInput = document.getElementById('profile-old-password').value;
        const newPassInput = document.getElementById('profile-new-password').value;
        const currentPassDb = document.getElementById('profile-current-password-db').value;

        let finalPassword = currentPassDb;

        if (newPassInput.trim() !== "") {
            if (oldPassInput !== currentPassDb) {
                alert("Gagal: Password lama yang Anda masukkan salah!");
                return;
            }
            finalPassword = newPassInput;
        }

        update(myProfileRef, {
            nama: newName,
            email: newEmail,
            password: finalPassword
        }).then(() => {
            sessionStorage.setItem('nama', newName);
            if(superAdminNameEl) superAdminNameEl.innerText = newName;
            alert("Profil berhasil diperbarui!");
            document.getElementById('profile-old-password').value = "";
            document.getElementById('profile-new-password').value = "";
            document.getElementById('profile-current-password-db').value = finalPassword;
        }).catch(err => alert("Error: " + err.message));
    });
}

// ================= 2. MANAJEMEN ADMIN =================
// Menggunakan querySelector agar langsung mencari <tbody> di dalam id="admin"
const adminListTbody = document.querySelector('#admin tbody');

if (adminListTbody) {
    onValue(ref(db, 'users'), (snapshot) => {
        adminListTbody.innerHTML = ""; 
        if (snapshot.exists()) {
            const users = snapshot.val();
            let hasAdmin = false;

            for (const uid in users) {
                if (users[uid].role === "admin") {
                    hasAdmin = true;
                    const row = document.createElement('tr');
                    row.className = "border-b";
                    row.innerHTML = `
                        <td class="px-5 py-4">${users[uid].nama}</td>
                        <td class="px-5 py-4">${users[uid].email}</td>
                        <td class="px-5 py-4 text-center">
                            <button onclick="window.editAdmin('${uid}', '${users[uid].nama}', '${users[uid].email}', '${users[uid].password}')" class="text-blue-500 hover:text-blue-800 mr-2 font-semibold">Edit</button>
                            <button onclick="window.hapusAdmin('${uid}')" class="text-red-500 hover:text-red-800 font-semibold">Hapus</button>
                        </td>
                    `;
                    adminListTbody.appendChild(row);
                }
            }

            if (!hasAdmin) {
                adminListTbody.innerHTML = `<tr><td colspan="3" class="text-center py-4 text-gray-500">Belum ada data admin.</td></tr>`;
            }
        }
    });
}

// ================= 3. MANAJEMEN USER & IoT =================
const userListTbody = document.querySelector('#user tbody');

let dataUsers = {};
let dataDevices = {};
let dataHistory = {};

function renderUserTable() {
    if (!userListTbody) return;
    userListTbody.innerHTML = ""; 
    
    let hasUser = false;

    for (const uid in dataUsers) {
        if (dataUsers[uid].role === "user") {
            hasUser = true;
            const user = dataUsers[uid];
            const deviceId = user.device_id;
            const limitPaket = parseFloat(user.package_limit_m3 || 10);
            const noWa = user.no_wa || "-";
            
            let valveStatus = '<span class="bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs font-bold">TIDAK ADA</span>';
            let totalUsage = 0;
            let sisaKuota = limitPaket; // Default sisa kuota sama dengan limit paket
            let currentBill = "0";
            let actionButtons = "";

            if (deviceId && dataDevices[deviceId]) {
                const device = dataDevices[deviceId];
                totalUsage = parseFloat(device.total_usage_m3 || 0);
                
                // Kalkulasi Sisa Kuota
                sisaKuota = limitPaket - totalUsage;
                if (sisaKuota < 0) sisaKuota = 0; // Mencegah angka minus jika melebihi batas

                // --- LOGIKA UTAMA: AUTO LOCK JIKA MENCAPAI BATAS PAKET ---
                if (device.valve_status === "OPEN" && totalUsage >= limitPaket) {
                    update(ref(db, 'devices/' + deviceId), { 
                        valve_status: "LOCK",
                        last_updated: new Date().toISOString()
                    });
                }

                // Pewarnaan Badge Status Valve
                if (device.valve_status === "OPEN") {
                    valveStatus = '<span class="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">OPEN</span>';
                    actionButtons = `
                        <button onclick="window.viewHistory('${deviceId}')" class="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600 font-semibold text-xs">Riwayat</button>
                        <button onclick="window.editUser('${uid}', '${user.pipe_size || ''}', '${deviceId || ''}', '${user.password}')" class="bg-yellow-500 text-white px-2 py-1 rounded hover:bg-yellow-600 font-semibold text-xs">Setting</button>
                    `;
                } else if (device.valve_status === "LOCK") {
                    valveStatus = '<span class="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold">LOCK</span>';
                    actionButtons = `
                        <button onclick="window.bayarLunas('${deviceId}')" class="bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700 font-bold text-xs shadow">✔ Lunas</button>
                        <button onclick="window.viewHistory('${deviceId}')" class="bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600 font-semibold text-xs">Riwayat</button>
                    `;
                }

                currentBill = parseInt(device.current_bill_rp || 0).toLocaleString('id-ID');
            }
            
            // Logika Warna Sisa Kuota (Merah jika sisa <= 25%)
            const sisaWarna = (sisaKuota / limitPaket) <= 0.25 ? 'text-red-600 font-bold' : 'text-green-600 font-bold';

            const row = document.createElement('tr');
            row.className = "border-b hover:bg-gray-50";
            
            // Format HTML Baris Tabel (Pastikan sesuai dengan urutan Header di HTML Anda)
            row.innerHTML = `
                <td class="px-4 py-3">
                    <p class="font-semibold text-gray-800">${user.nama}</p>
                    <p class="text-xs text-gray-500">${user.email}</p>
                </td>
                <td class="px-4 py-3 text-gray-600 text-sm">${noWa}</td>
                <td class="px-4 py-3 text-gray-600 font-mono text-xs">${deviceId || '-'}</td>
                <td class="px-4 py-3 text-center font-semibold text-blue-600">${limitPaket} m³</td>
                <td class="px-4 py-3 text-center ${sisaWarna}">${sisaKuota.toFixed(3)} m³</td>
                <td class="px-4 py-3 text-center">${valveStatus}</td>
                <td class="px-4 py-3 text-right font-semibold ${totalUsage >= limitPaket ? 'text-red-600' : 'text-gray-800'}">${totalUsage.toFixed(3)}</td>
                <td class="px-4 py-3 text-right text-red-600 font-semibold">Rp ${currentBill}</td>
                <td class="px-4 py-3 text-center space-x-1">${actionButtons}</td>
            `;
            userListTbody.appendChild(row);
        }
    }

    if (!hasUser) {
        userListTbody.innerHTML = `<tr><td colspan="9" class="text-center py-4 text-gray-500">Belum ada data user.</td></tr>`;
    }
}

// Real-time Firebase Event Listeners
onValue(ref(db, 'users'), (snapshot) => {
    dataUsers = snapshot.exists() ? snapshot.val() : {};
    renderUserTable();
});

onValue(ref(db, 'devices'), (snapshot) => {
    dataDevices = snapshot.exists() ? snapshot.val() : {};
    renderUserTable();
});

onValue(ref(db, 'usage_history'), (snapshot) => {
    dataHistory = snapshot.exists() ? snapshot.val() : {};
});

// ================= EKSPOR FUNGSI KE GLOBAL WINDOW =================
window.switchTab = function(tabId) {
    document.getElementById('profil').classList.replace('active-section', 'hidden-section');
    document.getElementById('admin').classList.replace('active-section', 'hidden-section');
    document.getElementById('user').classList.replace('active-section', 'hidden-section');
    document.getElementById(tabId).classList.replace('hidden-section', 'active-section');
};

window.openModal = function(modalId) {
    document.getElementById(modalId).classList.remove('hidden');
    document.getElementById(modalId).classList.add('flex');
};

window.closeModal = function(modalId) {
    document.getElementById(modalId).classList.remove('flex');
    document.getElementById(modalId).classList.add('hidden');
};

window.generatePassword = function(inputId) {
    document.getElementById(inputId).value = Math.random().toString(36).slice(-8);
};

window.hapusAdmin = function(uid) {
    if(confirm("Yakin ingin menghapus admin ini?")) {
        remove(ref(db, 'users/' + uid)).then(() => alert('Admin berhasil dihapus!'));
    }
};

window.editAdmin = function(uid, nama, email, password) {
    document.getElementById('edit-admin-uid').value = uid;
    document.getElementById('edit-admin-name').value = nama;
    document.getElementById('edit-admin-email').value = email;
    document.getElementById('edit-admin-password').value = password;
    window.openModal('modal-edit-admin');
};

window.editUser = function(uid, pipeSize, deviceId, password) {
    document.getElementById('edit-user-uid').value = uid;
    document.getElementById('edit-user-pipe').value = pipeSize || "0.50";
    document.getElementById('edit-user-device').value = deviceId || "";
    document.getElementById('edit-user-password').value = password || "";
    window.openModal('modal-user');
};

// --- LOGIKA TOMBOL LUNAS KETIKA DIKLIK ---
window.bayarLunas = function(deviceId) {
    if (!deviceId) return;
    if (confirm("Konfirmasi pembayaran lunas untuk perangkat " + deviceId + "?\nStatus valve akan kembali OPEN, total pemakaian & tagihan di-reset ke 0.")) {
        
        // Update data di node 'devices'
        update(ref(db, 'devices/' + deviceId), {
            valve_status: "OPEN",
            total_usage_m3: 0,
            current_bill_rp: 0,
            // Tambahkan penanda waktu pembayaran terakhir
            last_payment_timestamp: new Date().toISOString(), 
            last_updated: new Date().toISOString()
        }).then(() => {
            alert("Pembayaran lunas sukses! Katup Valve Terbuka (OPEN) dan Riwayat di-reset.");
        }).catch(err => alert("Gagal memperbarui: " + err.message));
    }
};

window.viewHistory = function(deviceId) {
    if (!deviceId || deviceId === 'undefined') {
        alert("User ini belum memiliki ID Perangkat IoT!");
        return;
    }

    document.getElementById('riwayat-device-id').innerText = deviceId;
    const historyTbody = document.getElementById('riwayat-tbody');
    historyTbody.innerHTML = ""; 

    const chartLabels = [];
    const chartData = [];

    // Ambil waktu pembayaran terakhir dari data perangkat (jika tidak ada, set ke tahun 1970)
    const deviceData = dataDevices[deviceId] || {};
    const lastPayment = deviceData.last_payment_timestamp || "1970-01-01T00:00:00Z";
    const lastPaymentMs = new Date(lastPayment).getTime(); 

    let hasNewHistory = false;

    if (dataHistory[deviceId]) {
        for (const month in dataHistory[deviceId]) {
            const logs = dataHistory[deviceId][month];
            
            for (const logId in logs) {
                const log = logs[logId];
                
                // Ubah format "2026-05-01 07:15:00" menjadi ms agar bisa dibandingkan
                const logTimeStr = log.timestamp.replace(" ", "T"); 
                const logTimeMs = new Date(logTimeStr).getTime();

                // LOGIKA UTAMA: Hanya proses jika waktu log LEBIH BARU dari waktu lunas terakhir
                if (logTimeMs >= lastPaymentMs) {
                    hasNewHistory = true;

                    const tr = document.createElement('tr');
                    tr.className = "border-b hover:bg-gray-50";
                    tr.innerHTML = `
                        <td class="px-4 py-2">${log.timestamp}</td>
                        <td class="px-4 py-2 text-right">${log.duration_minutes}</td>
                        <td class="px-4 py-2 text-right">${log.flow_rate_lpm}</td>
                        <td class="px-4 py-2 text-right font-semibold">${log.usage_liter} L</td>
                    `;
                    historyTbody.appendChild(tr);

                    const dateOnly = log.timestamp.split(' ')[0]; 
                    chartLabels.push(dateOnly);
                    chartData.push(log.usage_liter); 
                }
            }
        }
    } 
    
    // Jika tidak ada history baru setelah lunas
    if (!hasNewHistory) {
        historyTbody.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-gray-500">Belum ada riwayat pemakaian baru di paket saat ini.</td></tr>`;
    }

    // Render Chart.js
    const ctx = document.getElementById('historyChart').getContext('2d');
    if (window.chartInstance) { window.chartInstance.destroy(); }
    window.chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartLabels,
            datasets: [{
                label: 'Pemakaian Air (Liter)',
                data: chartData,
                borderColor: '#3B82F6',
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                borderWidth: 2,
                fill: true,
                tension: 0.3
            }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });

    window.openModal('modal-riwayat');
};

// ================= LOGIKA SUBMIT FORM MODAL =================

// Form Tambah Admin
const addAdminForm = document.getElementById('add-admin-form');
if (addAdminForm) {
    addAdminForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const uidKustom = "uid_admin_" + Math.floor(Date.now() / 1000);
        set(ref(db, 'users/' + uidKustom), {
            nama: document.getElementById('add-admin-name').value,
            email: document.getElementById('add-admin-email').value,
            password: document.getElementById('add-admin-password').value,
            role: "admin"
        }).then(() => {
            alert("Admin berhasil ditambahkan!");
            addAdminForm.reset();
            window.closeModal('modal-tambah-admin');
        });
    });
}

// --- SUBMIT FORM TAMBAH USER BARU (OTOMATIS CREATE USER, DEVICE, & HISTORY STRUCTURE) ---
const addUserForm = document.getElementById('add-user-form');
if (addUserForm) {
    addUserForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // 1. Ambil data dari input form HTML
        const namaUser = document.getElementById('add-user-name').value;
        const emailUser = document.getElementById('add-user-email').value;
        const passwordUser = document.getElementById('add-user-password').value;
        const pipeSize = document.getElementById('add-user-pipe').value;
        const deviceId = document.getElementById('add-user-device').value.trim();
        const limitSesuaiPaket = parseInt(document.getElementById('add-user-package').value);
        
        // Buat ID unik untuk User baru berdasarkan timestamp
        const uidUser = "uid_user_" + Math.floor(Date.now() / 1000);
        
        // Format penanda waktu untuk Log Inisialisasi Riwayat
        const now = new Date();
        const timestampStr = now.toISOString().split('T')[0] + " " + now.toTimeString().split(' ')[0]; // Hasil: "YYYY-MM-DD HH:MM:SS"
        const currentMonthKey = now.getFullYear() + "_" + String(now.getMonth() + 1).padStart(2, '0'); // Hasil: "YYYY_MM"

        // 2. Siapkan Struktur Objek untuk Multi-Location Update
        const updates = {};

        // Jalur A: Masuk ke node 'users'
        updates['users/' + uidUser] = {
    nama: document.getElementById('add-user-name').value,
    email: document.getElementById('add-user-email').value,
    password: document.getElementById('add-user-password').value,
    
    // --- TAMBAHKAN BARIS INI ---
    no_wa: document.getElementById('add-user-wa').value.trim(), 
    
    pipe_size: pipeSize,
    device_id: deviceId,
    package_limit_m3: limitSesuaiPaket,
    role: "user"
};

        // Jalur B: Masuk ke node 'devices'
        updates['devices/' + deviceId] = {
            valve_status: "OPEN", // Status awal kran terbuka
            total_usage_m3: 0,    // Pemakaian awal 0
            current_bill_rp: 0,   // Tagihan awal 0
            last_payment_timestamp: now.toISOString(), 
            last_updated: now.toISOString()
        };

        // Jalur C: Masuk ke node 'usage_history' sebagai struktur awal
        // Kita beri nama 'log_inisialisasi' agar foldernya tidak dianggap kosong oleh Firebase
        updates['usage_history/' + deviceId + '/' + currentMonthKey + '/log_inisialisasi'] = {
            timestamp: timestampStr,
            duration_minutes: 0,
            flow_rate_lpm: 0,
            usage_liter: 0,
            usage_m3: 0,
            status_pesan: "Sistem dan Perangkat IoT Berhasil Diaktifkan"
        };

        // 3. Eksekusi Atomic Update ke Root Database Firebase
        update(ref(db), updates)
            .then(() => {
                alert("Sukses Sempurna!\n1. Akun User Berhasil Dibuat.\n2. Node Perangkat " + deviceId + " Berhasil Di-set.\n3. Struktur Riwayat IoT Berhasil Disiapkan.");
                addUserForm.reset();
                window.closeModal('modal-tambah-user');
            })
            .catch((err) => {
                alert("Gagal mendaftarkan sistem relasi IoT: " + err.message);
            });
    });
}

// Form Edit Admin
const editAdminForm = document.getElementById('edit-admin-form');
if (editAdminForm) {
    editAdminForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const uid = document.getElementById('edit-admin-uid').value;
        update(ref(db, 'users/' + uid), {
            nama: document.getElementById('edit-admin-name').value,
            email: document.getElementById('edit-admin-email').value,
            password: document.getElementById('edit-admin-password').value
        }).then(() => {
            alert("Data Admin berhasil diperbarui!");
            window.closeModal('modal-edit-admin');
        });
    });
}

// Form Edit/Setting User
const editUserForm = document.getElementById('edit-user-form');
if (editUserForm) {
    editUserForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const uid = document.getElementById('edit-user-uid').value;
        update(ref(db, 'users/' + uid), {
            pipe_size: document.getElementById('edit-user-pipe').value,
            device_id: document.getElementById('edit-user-device').value,
            password: document.getElementById('edit-user-password').value
        }).then(() => {
            alert("Konfigurasi IoT User berhasil diperbarui!");
            window.closeModal('modal-user');
        });
    });
}

