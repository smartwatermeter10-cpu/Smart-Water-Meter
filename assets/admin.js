import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getDatabase, ref, set, onValue, update, get } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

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

// Jika tidak ada sesi ATAU role-nya bukan admin, tendang!
if (!myUid || myRole !== 'admin') {
    alert("Akses Ditolak! Halaman ini khusus Admin Lapangan.");
    sessionStorage.clear();
    window.location.href = 'login.php';
}
 else {
    // JIKA LOLOS PROTEKSI, TAMPILKAN LAYARNYA
    document.body.style.display = 'flex';
}

// Tampilkan nama di sidebar
const adminNameEl = document.getElementById('admin-name');
if (myNama && adminNameEl) {
    adminNameEl.innerText = myNama;
}

// ================= LOGOUT =================
// (Lanjutkan sisa kode Anda dari tombol logout ke bawah...)

// ================= LOGOUT =================
const btnLogout = document.getElementById('btn-logout');
if (btnLogout) {
    btnLogout.addEventListener('click', () => {
        sessionStorage.clear();
        window.location.href = 'login.php';
    });
}

// ================= 1. PENGATURAN PROFIL ADMIN =================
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
            if(adminNameEl) adminNameEl.innerText = newName;
            alert("Profil berhasil diperbarui!");
            document.getElementById('profile-old-password').value = "";
            document.getElementById('profile-new-password').value = "";
            document.getElementById('profile-current-password-db').value = finalPassword;
        }).catch(err => alert("Error: " + err.message));
    });
}

// ================= 2. MANAJEMEN USER & IoT =================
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
            let sisaKuota = limitPaket;
            let currentBill = "0";
            let actionButtons = "";

            if (deviceId && dataDevices[deviceId]) {
                const device = dataDevices[deviceId];
                totalUsage = parseFloat(device.total_usage_m3 || 0);
                sisaKuota = limitPaket - totalUsage;
                if (sisaKuota < 0) sisaKuota = 0;

                if (device.valve_status === "OPEN" && totalUsage >= limitPaket) {
                    update(ref(db, 'devices/' + deviceId), { 
                        valve_status: "LOCK",
                        last_updated: new Date().toISOString()
                    });
                }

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
            
            const sisaWarna = (sisaKuota / limitPaket) <= 0.25 ? 'text-red-600 font-bold' : 'text-green-600 font-bold';
            const row = document.createElement('tr');
            row.className = "border-b hover:bg-gray-50";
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

onValue(ref(db, 'users'), (snapshot) => { dataUsers = snapshot.exists() ? snapshot.val() : {}; renderUserTable(); });
onValue(ref(db, 'devices'), (snapshot) => { dataDevices = snapshot.exists() ? snapshot.val() : {}; renderUserTable(); });
onValue(ref(db, 'usage_history'), (snapshot) => { dataHistory = snapshot.exists() ? snapshot.val() : {}; });

// ================= EXSPOR FUNGSI KE GLOBAL WINDOW =================
window.switchTab = function(tabId) {
    // Fungsi switchTab hanya menangani profil dan user saja
    document.getElementById('profil').className = 'hidden-section';
    document.getElementById('user').className = 'hidden-section';
    document.getElementById(tabId).className = 'active-section';
};

window.openModal = function(modalId) {
    document.getElementById(modalId).classList.remove('hidden');
    document.getElementById(modalId).classList.add('flex');
};

window.closeModal = function(modalId) {
    document.getElementById(modalId).classList.remove('flex');
    document.getElementById(modalId).classList.add('hidden');
};

window.editUser = function(uid, pipeSize, deviceId, password) {
    document.getElementById('edit-user-uid').value = uid;
    document.getElementById('edit-user-pipe').value = pipeSize || "0.50";
    document.getElementById('edit-user-device').value = deviceId || "";
    document.getElementById('edit-user-password').value = password || "";
    window.openModal('modal-user');
};

window.bayarLunas = function(deviceId) {
    if (!deviceId) return;
    if (confirm("Konfirmasi pembayaran lunas untuk perangkat " + deviceId + "?\nStatus valve kembali OPEN, total pemakaian & tagihan kembali 0.")) {
        update(ref(db, 'devices/' + deviceId), {
            valve_status: "OPEN",
            total_usage_m3: 0,
            current_bill_rp: 0,
            last_payment_timestamp: new Date().toISOString(), 
            last_updated: new Date().toISOString()
        }).then(() => {
            alert("Pembayaran lunas sukses!");
        }).catch(err => alert("Gagal: " + err.message));
    }
};

window.viewHistory = function(deviceId) {
    if (!deviceId || deviceId === 'undefined') { return; }
    document.getElementById('riwayat-device-id').innerText = deviceId;
    const historyTbody = document.getElementById('riwayat-tbody');
    historyTbody.innerHTML = ""; 

    const chartLabels = [];
    const chartData = [];
    const deviceData = dataDevices[deviceId] || {};
    const lastPayment = deviceData.last_payment_timestamp || "1970-01-01T00:00:00Z";
    const lastPaymentMs = new Date(lastPayment).getTime(); 
    let hasNewHistory = false;

    if (dataHistory[deviceId]) {
        for (const month in dataHistory[deviceId]) {
            const logs = dataHistory[deviceId][month];
            for (const logId in logs) {
                const log = logs[logId];
                const logTimeMs = new Date(log.timestamp.replace(" ", "T")).getTime();

                if (logTimeMs >= lastPaymentMs) {
                    hasNewHistory = true;
                    const tr = document.createElement('tr');
                    tr.className = "border-b hover:bg-gray-50";
                    tr.innerHTML = `<td class="px-4 py-2">${log.timestamp}</td><td class="px-4 py-2 text-right">${log.duration_minutes}</td><td class="px-4 py-2 text-right">${log.flow_rate_lpm}</td><td class="px-4 py-2 text-right font-semibold">${log.usage_liter} L</td>`;
                    historyTbody.appendChild(tr);

                    chartLabels.push(log.timestamp.split(' ')[0]);
                    chartData.push(log.usage_liter); 
                }
            }
        }
    } 
    
    if (!hasNewHistory) {
        historyTbody.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-gray-500">Belum ada riwayat pemakaian baru di paket saat ini.</td></tr>`;
    }

    const ctx = document.getElementById('historyChart').getContext('2d');
    if (window.chartInstance) { window.chartInstance.destroy(); }
    window.chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartLabels,
            datasets: [{ label: 'Pemakaian Air (Liter)', data: chartData, borderColor: '#3B82F6', backgroundColor: 'rgba(59, 130, 246, 0.2)', borderWidth: 2, fill: true, tension: 0.3 }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });
    window.openModal('modal-riwayat');
};

// --- FORM SUBMIT TAMBAH USER ---
const addUserForm = document.getElementById('add-user-form');
if (addUserForm) {
    addUserForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const namaUser = document.getElementById('add-user-name').value;
        const emailUser = document.getElementById('add-user-email').value;
        const passwordUser = document.getElementById('add-user-password').value;
        const pipeSize = document.getElementById('add-user-pipe').value;
        const deviceId = document.getElementById('add-user-device').value.trim();
        const limitSesuaiPaket = parseInt(document.getElementById('add-user-package').value);
        const uidUser = "uid_user_" + Math.floor(Date.now() / 1000);
        
        const now = new Date();
        const timestampStr = now.toISOString().split('T')[0] + " " + now.toTimeString().split(' ')[0];
        const currentMonthKey = now.getFullYear() + "_" + String(now.getMonth() + 1).padStart(2, '0');

        const updates = {};
        updates['users/' + uidUser] = { nama: namaUser, email: emailUser, password: passwordUser, no_wa: document.getElementById('add-user-wa').value.trim(), pipe_size: pipeSize, device_id: deviceId, package_limit_m3: limitSesuaiPaket, role: "user" };
        updates['devices/' + deviceId] = { valve_status: "OPEN", total_usage_m3: 0, current_bill_rp: 0, last_payment_timestamp: now.toISOString(), last_updated: now.toISOString() };
        updates['usage_history/' + deviceId + '/' + currentMonthKey + '/log_inisialisasi'] = { timestamp: timestampStr, duration_minutes: 0, flow_rate_lpm: 0, usage_liter: 0, usage_m3: 0, status_pesan: "Sistem dan Perangkat IoT Berhasil Diaktifkan" };

        update(ref(db), updates).then(() => {
            alert("User Baru Berhasil Didaftarkan!");
            addUserForm.reset();
            window.closeModal('modal-tambah-user');
        });
    });
}

// --- FORM EDIT/SETTING USER ---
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