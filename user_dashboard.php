<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard Pelanggan - Smart Water Meter</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-50 font-sans leading-normal tracking-normal">

    <nav class="bg-blue-900 shadow-lg">
        <div class="max-w-6xl mx-auto px-4">
            <div class="flex justify-between items-center py-4">
                <div class="flex items-center space-x-2">
                    <span class="text-white font-bold text-xl">IoT Smart Water</span>
                </div>
                <div class="flex items-center space-x-4">
                    <span class="text-blue-200 text-sm" id="nav-user-name">Memuat...</span>
                    <button id="btn-logout" class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm font-semibold transition">Logout</button>
                </div>
            </div>
        </div>
    </nav>

    <div class="max-w-6xl mx-auto px-4 py-8">
        
        <div class="mb-8">
            <h1 class="text-3xl font-bold text-gray-800">Halo, <span id="welcome-name">Pelanggan</span>!</h1>
            <p class="text-gray-500 mt-1">Pantau penggunaan air dan status perangkat IoT Anda di sini.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            <div class="bg-white rounded-xl shadow-md p-6 border-t-4 border-blue-500">
                <h2 class="text-lg font-bold text-gray-700 border-b pb-2 mb-4">Profil & Perangkat</h2>
                <div class="space-y-3 text-sm">
                    <div>
                        <p class="text-gray-500 font-semibold">Nama Lengkap</p>
                        <p class="text-gray-800 font-bold text-base" id="info-nama">-</p>
                    </div>
                    <div>
                        <p class="text-gray-500 font-semibold">Email</p>
                        <p class="text-gray-800" id="info-email">-</p>
                    </div>
                    <div class="pt-2">
                        <p class="text-gray-500 font-semibold">ID Perangkat (IoT)</p>
                        <p class="text-blue-600 font-mono font-bold bg-blue-50 inline-block px-2 py-1 rounded mt-1" id="info-device">-</p>
                    </div>
                </div>
            </div>

            <div class="bg-white rounded-xl shadow-md p-6 border-t-4 border-yellow-500">
                <h2 class="text-lg font-bold text-gray-700 border-b pb-2 mb-4">Pemakaian Air</h2>
                <div class="flex items-end justify-between mb-2">
                    <div>
                        <p class="text-gray-500 font-semibold text-sm">Total Pakai Bulan Ini</p>
                        <p class="text-3xl font-bold text-gray-800"><span id="info-usage">0.000</span> <span class="text-lg text-gray-500">m³</span></p>
                    </div>
                </div>
                
                <div class="mt-4">
                    <div class="flex justify-between text-xs font-semibold mb-1">
                        <span class="text-gray-600">Batas Paket Anda</span>
                        <span class="text-gray-800" id="info-package-text">0 m³</span>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-2.5">
                        <div id="usage-progress" class="bg-yellow-500 h-2.5 rounded-full transition-all duration-500" style="width: 0%"></div>
                    </div>
                    <p class="text-xs text-gray-500 mt-2" id="usage-warning"></p>
                </div>
            </div>

            <div class="bg-white rounded-xl shadow-md p-6 border-t-4 border-green-500 flex flex-col justify-between" id="card-status">
                <div>
                    <h2 class="text-lg font-bold text-gray-700 border-b pb-2 mb-4">Status & Tagihan</h2>
                    <div class="flex justify-between items-center mb-4">
                        <p class="text-gray-500 font-semibold text-sm">Status Valve (Kran)</p>
                        <div id="info-valve" class="px-3 py-1 rounded-full text-sm font-bold bg-gray-200 text-gray-600">MEMUAT...</div>
                    </div>
                    <div class="mb-4">
                        <p class="text-gray-500 font-semibold text-sm">Tagihan Saat Ini</p>
                        <p class="text-2xl font-bold text-gray-800">Rp <span id="info-bill">0</span></p>
                    </div>
                    <div class="mt-4 pt-4 border-t">
                        <p class="text-gray-500 font-semibold text-sm mb-1">Status Pembayaran</p>
                        <p id="info-payment-status" class="font-bold text-lg text-gray-800">-</p>
                    </div>
                </div>

                <div id="renewal-section" class="hidden mt-4 pt-4 border-t-2 border-dashed border-red-300">
                    <p class="text-sm font-bold text-red-600 mb-2">Pilih Paket Baru untuk Membuka Kran:</p>
                    <select id="new-package-select" class="w-full border p-2 rounded text-sm mb-3 focus:ring-2 focus:ring-red-500 outline-none bg-red-50">
                        <option value="10">10 m³ (Rp 100.000)</option>
                        <option value="20">20 m³ (Rp 200.000)</option>
                        <option value="30">30 m³ (Rp 300.000)</option>
                        <option value="40">40 m³ (Rp 400.000)</option>
                        <option value="50">50 m³ (Rp 500.000)</option>
                        <option value="60">60 m³ (Rp 600.000)</option>
                        <option value="70">70 m³ (Rp 700.000)</option>
                        <option value="80">80 m³ (Rp 800.000)</option>
                        <option value="90">90 m³ (Rp 900.000)</option>
                        <option value="100">100 m³ (Rp 1.000.000)</option>
                    </select>
                    <button id="btn-pay" class="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded shadow transition animate-bounce">Ajukan Pembayaran</button>
                </div>
            </div>

        </div>
    </div>
    <div id="modal-payment-info" class="fixed inset-0 bg-black bg-opacity-50 hidden items-center justify-center z-50">
        <div class="bg-white w-full max-w-sm p-6 rounded-lg shadow-xl text-center">
            <div class="text-yellow-500 mb-4 flex justify-center">
                <svg class="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
            </div>
            <h3 class="text-xl font-bold text-gray-800 mb-2">Informasi Pembayaran</h3>
            <p class="text-sm text-gray-600 mb-4">Pengajuan paket Anda telah dicatat. Proses konfirmasi pembayaran dan pembukaan Valve (Kran Air) hanya diproses pada <strong>Jam Kerja Admin:</strong></p>
            
            <div class="bg-gray-100 p-3 rounded text-sm text-gray-700 text-left mb-6 border border-gray-200">
                <p class="mb-1">📅 <strong>Senin - Jumat:</strong> 08:00 - 17:00 WITA</p>
                <p>📅 <strong>Sabtu:</strong> 08:00 - 12:00 WITA</p>
                <p class="text-xs text-red-500 mt-3 italic">*Pembayaran di luar jam operasional akan diproses pada hari kerja berikutnya.</p>
            </div>
            
            <button id="btn-close-modal" class="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 font-bold transition shadow">Saya Mengerti</button>
        </div>
    </div>
    <script type="module">
        import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
        import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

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

        // Ambil UID User yang sedang login dari Session
        const myUid = sessionStorage.getItem('uid');
        
        // Proteksi Halaman (Tendang ke login jika belum ada session)
        if (!myUid) {
            alert("Sesi berakhir, silakan login kembali.");
            window.location.href = 'login.php';
        }

        // Fungsi Logout
        document.getElementById('btn-logout').addEventListener('click', () => {
            sessionStorage.clear();
            window.location.href = 'login.php';
        });

        // ================= TARIK DATA REAL-TIME =================
        const userRef = ref(db, 'users/' + myUid);

        onValue(userRef, (snapshot) => {
            if (snapshot.exists()) {
                const userData = snapshot.val();
                const deviceId = userData.device_id;
                const packageLimit = parseFloat(userData.package_limit_m3 || 10);

                // Update Profil Pelanggan
                document.getElementById('welcome-name').innerText = userData.nama;
                document.getElementById('nav-user-name').innerText = userData.nama;
                document.getElementById('info-nama').innerText = userData.nama;
                document.getElementById('info-email').innerText = userData.email;
                document.getElementById('info-device').innerText = deviceId || "Belum dikonfigurasi";
                document.getElementById('info-package-text').innerText = packageLimit + " m³";

                // Jika punya alat, tarik data alatnya
                if (deviceId) {
                    const deviceRef = ref(db, 'devices/' + deviceId);
                    onValue(deviceRef, (deviceSnap) => {
                        if (deviceSnap.exists()) {
                            const deviceData = deviceSnap.val();
                            const totalUsage = parseFloat(deviceData.total_usage_m3 || 0);
                            const bill = parseInt(deviceData.current_bill_rp || 0);
                            const valve = deviceData.valve_status;

                            // Update Info Pemakaian
                            document.getElementById('info-usage').innerText = totalUsage.toFixed(3);
                            document.getElementById('info-bill').innerText = bill.toLocaleString('id-ID');

                            // Kalkulasi Progress Bar
                            let percentage = (totalUsage / packageLimit) * 100;
                            if (percentage > 100) percentage = 100;
                            
                            const progressBar = document.getElementById('usage-progress');
                            progressBar.style.width = percentage + "%";

                            // Ubah warna progress bar jika mendekati limit
                            if (percentage > 90) {
                                progressBar.className = "bg-red-500 h-2.5 rounded-full transition-all duration-500";
                                document.getElementById('usage-warning').innerText = "⚠️ Kuota Anda habis!";
                                document.getElementById('usage-warning').classList.add("text-red-500");
                            } else {
                                progressBar.className = "bg-yellow-500 h-2.5 rounded-full transition-all duration-500";
                                document.getElementById('usage-warning').innerText = "Pemakaian dalam batas aman.";
                                document.getElementById('usage-warning').classList.remove("text-red-500");
                            }

                            // Update Status Valve & Pembayaran
                           // Update Status Valve & Pembayaran
                            const valveEl = document.getElementById('info-valve');
                            const paymentEl = document.getElementById('info-payment-status');
                            const cardStatus = document.getElementById('card-status');
                            const renewalSection = document.getElementById('renewal-section');

                            if (valve === "OPEN") {
                                valveEl.innerText = "TERBUKA (OPEN)";
                                valveEl.className = "px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-700 shadow-sm";
                                paymentEl.innerText = "✅ Lunas / Aman";
                                paymentEl.className = "font-bold text-lg text-green-600";
                                cardStatus.className = "bg-white rounded-xl shadow-md p-6 border-t-4 border-green-500 flex flex-col justify-between";
                                
                                // Sembunyikan form pembelian paket jika valve OPEN
                                renewalSection.classList.add('hidden');
                            } else {
                                valveEl.innerText = "TERKUNCI (LOCK)";
                                valveEl.className = "px-3 py-1 rounded-full text-sm font-bold bg-red-100 text-red-700 shadow-sm animate-pulse";
                                paymentEl.innerText = "❌ Menunggu Pembayaran";
                                paymentEl.className = "font-bold text-lg text-red-600";
                                cardStatus.className = "bg-white rounded-xl shadow-md p-6 border-t-4 border-red-500 flex flex-col justify-between";
                                
                                // Munculkan form pembelian paket jika valve LOCK
                                renewalSection.classList.remove('hidden');
                            }
                        }
                    });
                }
            } else {
                alert("Data akun Anda tidak ditemukan di database.");
            }
        });
        import { update } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

// ================= LOGIKA PEMBELIAN PAKET BARU =================
        const btnPay = document.getElementById('btn-pay');
        const modalPayment = document.getElementById('modal-payment-info');
        const btnCloseModal = document.getElementById('btn-close-modal');

        if (btnPay) {
            btnPay.addEventListener('click', () => {
                const selectedPackage = document.getElementById('new-package-select').value;
                const packageLimitInt = parseInt(selectedPackage);
                
                // Menghitung tagihan (Rp 10.000 per 1 kubik)
                const newBillRp = packageLimitInt * 10000; 

                // Mengambil ID Perangkat yang sedang aktif di layar
                const deviceId = document.getElementById('info-device').innerText;

                // 1. Update batas paket baru ke node 'users'
                update(ref(db, 'users/' + myUid), {
                    package_limit_m3: packageLimitInt
                }).then(() => {
                    
                    // 2. Lempar jumlah tagihan ke node 'devices' agar dibaca oleh Admin
                    if(deviceId && deviceId !== "Belum dikonfigurasi" && deviceId !== "-") {
                        update(ref(db, 'devices/' + deviceId), {
                            current_bill_rp: newBillRp
                        });
                    }
                    
                    // 3. Tampilkan Popup Modal Jam Operasional kepada User
                    modalPayment.classList.remove('hidden');
                    modalPayment.classList.add('flex');
                    
                }).catch((error) => {
                    alert("Terjadi kesalahan sistem: " + error.message);
                });
            });
        }

        // Menutup modal informasi
        if (btnCloseModal) {
            btnCloseModal.addEventListener('click', () => {
                modalPayment.classList.add('hidden');
                modalPayment.classList.remove('flex');
            });
        }

        // Menutup modal informasi
        if (btnCloseModal) {
            btnCloseModal.addEventListener('click', () => {
                modalPayment.classList.add('hidden');
                modalPayment.classList.remove('flex');
            });
        }
    </script>
</body>
</html>