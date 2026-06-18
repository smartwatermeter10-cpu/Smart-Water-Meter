<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Panel Super Admin - Smart Water Meter</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<style>
        /* Sembunyikan seluruh body sejak awal */
        body { display: none; } 
        
        .hidden-section { display: none; }
        .active-section { display: block; }
    </style>
</head>
<body class="bg-gray-100 font-sans leading-normal tracking-normal flex h-screen overflow-hidden">

    <div class="w-64 bg-blue-900 shadow-xl text-white flex flex-col">
        <div class="p-6 text-center border-b border-blue-800">
            <h1 class="text-2xl font-bold">IoT Smart Water</h1>
            <p class="text-sm text-yellow-300 font-semibold mt-2" id="super-admin-name">Memuat Profil...</p>
        </div>
        <ul class="flex-1 px-4 py-6 space-y-2">
            <li>
                <button onclick="window.switchTab('profil')" class="w-full text-left p-3 rounded hover:bg-blue-800 focus:bg-blue-800 font-semibold">Pengaturan Profil</button>
            </li>
            <li>
                <button onclick="window.switchTab('admin')" class="w-full text-left p-3 rounded hover:bg-blue-800 focus:bg-blue-800 font-semibold">Manajemen Admin</button>
            </li>
            <li>
                <button onclick="window.switchTab('user')" class="w-full text-left p-3 rounded hover:bg-blue-800 focus:bg-blue-800 font-semibold">Manajemen User</button>
            </li>
        </ul>
        <div class="p-4 border-t border-blue-800">
            <button id="btn-logout" class="w-full text-left p-2 rounded text-red-400 hover:bg-red-500 hover:text-white transition">Logout</button>
        </div>
    </div>

    <div class="flex-1 w-full p-8 overflow-y-auto">

        <div id="profil" class="hidden-section max-w-2xl">
            <h2 class="text-2xl font-bold text-gray-800 mb-6">Pengaturan Profil Saya</h2>
            <div class="bg-white p-6 rounded-lg shadow">
                <form id="profile-form" class="space-y-4">
                    <input type="hidden" id="profile-current-password-db">
                    
                    <div>
                        <label class="block text-gray-700 font-semibold mb-2">Nama Lengkap</label>
                        <input type="text" id="profile-name" class="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" required>
                    </div>
                    <div>
                        <label class="block text-gray-700 font-semibold mb-2">Email</label>
                        <input type="email" id="profile-email" class="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none" required>
                    </div>
                    
                    <hr class="my-4">
                    <p class="text-sm text-gray-500 mb-4">*Isi bagian bawah ini hanya jika ingin mengganti password</p>

                    <div>
                        <label class="block text-gray-700 font-semibold mb-2">Password Lama</label>
                        <input type="password" id="profile-old-password" class="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none">
                    </div>
                    <div>
                        <label class="block text-gray-700 font-semibold mb-2">Password Baru</label>
                        <input type="password" id="profile-new-password" class="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none">
                    </div>
                    
                    <button type="submit" class="mt-4 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 font-semibold">Simpan Profil</button>
                </form>
            </div>
        </div>

        <div id="admin" class="active-section">
            <div class="flex justify-between items-center mb-6">
                <h2 class="text-2xl font-bold text-gray-800">Manajemen Admin Lapangan</h2>
                <button onclick="window.openModal('modal-tambah-admin')" class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 font-semibold">+ Tambah Admin</button>
            </div>
            
            <div class="bg-white rounded-lg shadow overflow-hidden">
                <table class="min-w-full leading-normal">
                    <thead class="bg-gray-800 text-white">
                        <tr>
                            <th class="px-5 py-3 text-left font-semibold">Nama</th>
                            <th class="px-5 py-3 text-left font-semibold">Email</th>
                            <th class="px-5 py-3 text-center font-semibold">Aksi</th>
                        </tr>
                    </thead>
                    <tbody></tbody>
                </table>
            </div>
        </div>

        <div id="user" class="hidden-section">
            <div class="flex justify-between items-center mb-6">
                <h2 class="text-2xl font-bold text-gray-800">Manajemen Pengaturan IoT User</h2>
                <button onclick="window.openModal('modal-tambah-user')" class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 font-semibold">+ Tambah User</button>
            </div>
            <div class="bg-white rounded-lg shadow overflow-x-auto">
                <table class="min-w-full leading-normal text-sm">
                    <thead class="bg-gray-800 text-white">
                        <tr>
                            <th class="px-4 py-3 text-left font-semibold">Nama & Email</th>
                            <th class="px-4 py-3 text-left font-semibold">No. WhatsApp</th>
                            <th class="px-4 py-3 text-left font-semibold">ID Perangkat</th>
                            <th class="px-4 py-3 text-center font-semibold">Paket Air</th>
                            <th class="px-4 py-3 text-center font-semibold">Sisa Kuota</th>
                            <th class="px-4 py-3 text-center font-semibold">Status Valve</th>
                            <th class="px-4 py-3 text-right font-semibold">Total Pakai (m³)</th>
                            <th class="px-4 py-3 text-right font-semibold">Tagihan (Rp)</th>
                            <th class="px-4 py-3 text-center font-semibold">Aksi</th>
                        </tr>
                    </thead>
                    <tbody></tbody>
                </table>
            </div>
        </div>
    </div>

    <div id="modal-tambah-admin" class="fixed inset-0 bg-black bg-opacity-50 hidden items-center justify-center">
        <div class="bg-white w-full max-w-md p-6 rounded-lg shadow-lg">
            <h3 class="text-xl font-bold mb-4">Tambah Admin Lapangan</h3>
            <form id="add-admin-form" class="space-y-4">
                <div>
                    <label class="block text-gray-700 font-semibold mb-2">Nama Admin</label>
                    <input type="text" id="add-admin-name" class="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" required>
                </div>
                <div>
                    <label class="block text-gray-700 font-semibold mb-2">Email</label>
                    <input type="email" id="add-admin-email" class="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" required>
                </div>
                <div>
                    <label class="block text-gray-700 font-semibold mb-2">Password</label>
                    <div class="flex space-x-2">
                        <input type="text" id="add-admin-password" class="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ketik atau Generate" required>
                        <button type="button" onclick="window.generatePassword('add-admin-password')" class="bg-gray-200 text-gray-800 px-3 rounded hover:bg-gray-300 font-semibold text-sm">Acak</button>
                    </div>
                </div>
                <div class="flex justify-end space-x-2 mt-6">
                    <button type="button" onclick="window.closeModal('modal-tambah-admin')" class="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 font-semibold">Batal</button>
                    <button type="submit" class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-semibold">Simpan Admin</button>
                </div>
            </form>
        </div>
    </div>

    <div id="modal-edit-admin" class="fixed inset-0 bg-black bg-opacity-50 hidden items-center justify-center">
        <div class="bg-white w-full max-w-md p-6 rounded-lg shadow-lg">
            <h3 class="text-xl font-bold mb-4">Edit Data Admin</h3>
            <form id="edit-admin-form" class="space-y-4">
                <input type="hidden" id="edit-admin-uid">
                <div>
                    <label class="block text-gray-700 font-semibold mb-2">Nama Admin</label>
                    <input type="text" id="edit-admin-name" class="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" required>
                </div>
                <div>
                    <label class="block text-gray-700 font-semibold mb-2">Email</label>
                    <input type="email" id="edit-admin-email" class="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" required>
                </div>
                <div>
                    <label class="block text-gray-700 font-semibold mb-2">Ubah Password</label>
                    <div class="flex space-x-2">
                        <input type="text" id="edit-admin-password" class="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" required>
                        <button type="button" onclick="window.generatePassword('edit-admin-password')" class="bg-gray-200 text-gray-800 px-3 rounded hover:bg-gray-300 font-semibold text-sm">Acak</button>
                    </div>
                </div>
                <div class="flex justify-end space-x-2 mt-6">
                    <button type="button" onclick="window.closeModal('modal-edit-admin')" class="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 font-semibold">Batal</button>
                    <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-semibold">Simpan Perubahan</button>
                </div>
            </form>
        </div>
    </div>

    <div id="modal-user" class="fixed inset-0 bg-black bg-opacity-50 hidden items-center justify-center">
        <div class="bg-white w-full max-w-md p-6 rounded-lg shadow-lg">
            <h3 class="text-xl font-bold mb-4">Pengaturan IoT User</h3>
            <form id="edit-user-form" class="space-y-4">
                <input type="hidden" id="edit-user-uid">
                <div>
                    <label class="block text-gray-700 font-semibold mb-2">Ukuran Pipa (Inch)</label>
                    <select id="edit-user-pipe" class="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="0.25">1/4 inch | 0.25 Inch (Sensor YF-S401)</option>
                        <option value="0.375">3/8 inch | 0.375 Inch (Sensor YF-S402)</option>
                        <option value="0.50">1/2 inch | 0.5 Inch (Sensor YF-S201)</option>
                        <option value="0.75">3/4 inch | 0.75 Inch (Sensor YF-G1)</option>
                        <option value="1.00">1 inch | 1.0 Inch (Sensor YF-B10)</option>
                    </select>
                </div>
                <div>
                    <label class="block text-gray-700 font-semibold mb-2">Device ID (MAC Address ESP8266)</label>
                    <input type="text" id="edit-user-device" class="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" placeholder="Contoh: 24:6F:28:AE:9C:20">
                </div>
                <hr class="my-2">
                <div>
                    <label class="block text-gray-700 font-semibold mb-2">Reset Password User</label>
                    <input type="text" id="edit-user-password" class="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500">
                </div>
                <div class="flex justify-end space-x-2 mt-6">
                    <button type="button" onclick="window.closeModal('modal-user')" class="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 font-semibold">Batal</button>
                    <button type="submit" class="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600 font-semibold">Simpan Pengaturan</button>
                </div>
            </form>
        </div>
    </div>

   <div id="modal-riwayat" class="fixed inset-0 bg-black bg-opacity-50 hidden items-center justify-center z-50">
        <div class="bg-white w-full max-w-3xl p-6 rounded-lg shadow-lg">
            <div class="flex justify-between items-center mb-4">
                <h3 class="text-xl font-bold text-gray-800">Riwayat Pemakaian Air</h3>
                <button onclick="window.closeModal('modal-riwayat')" class="text-gray-500 hover:text-red-500 font-bold text-xl">&times;</button>
            </div>
            <p class="text-sm text-gray-600 mb-4">ID Perangkat: <span id="riwayat-device-id" class="font-mono font-bold"></span></p>
            
            <div class="mb-6 h-64 w-full">
                <canvas id="historyChart"></canvas>
            </div>

            <div class="overflow-y-auto max-h-48 border rounded">
                <table class="min-w-full leading-normal text-sm">
                    <thead class="bg-blue-100 text-gray-700">
                        <tr>
                            <th class="px-4 py-2 text-left font-semibold sticky top-0 bg-blue-100">Tanggal & Waktu</th>
                            <th class="px-4 py-2 text-right font-semibold sticky top-0 bg-blue-100">Durasi (Menit)</th>
                            <th class="px-4 py-2 text-right font-semibold sticky top-0 bg-blue-100">Laju (L/m)</th>
                            <th class="px-4 py-2 text-right font-semibold sticky top-0 bg-blue-100">Pakai (Liter)</th>
                        </tr>
                    </thead>
                    <tbody id="riwayat-tbody"></tbody>
                </table>
            </div>
            
            <div class="flex justify-end mt-4">
                <button onclick="window.closeModal('modal-riwayat')" class="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 font-semibold">Tutup</button>
            </div>
        </div>
    </div>

<div id="modal-tambah-user" class="fixed inset-0 bg-black bg-opacity-50 hidden items-center justify-center z-50">
        <div class="bg-white w-full max-w-md p-6 rounded-lg shadow-lg">
            <h3 class="text-xl font-bold mb-4 text-gray-800">Tambah User / Pelanggan Baru</h3>
            <form id="add-user-form" class="space-y-4">
                <div>
                    <label class="block text-gray-700 font-semibold mb-1">Nama Lengkap</label>
                    <input type="text" id="add-user-name" class="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" required>
                </div>
                <div>
                    <label class="block text-gray-700 font-semibold mb-1">Email</label>
                    <input type="email" id="add-user-email" class="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" required>
                </div>
                <div>
    <label class="block text-gray-700 font-semibold mb-1">No. WhatsApp Pelanggan</label>
    <input type="text" id="add-user-wa" class="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" placeholder="Contoh: 628123456789" required>
</div>
                <div>
                    <label class="block text-gray-700 font-semibold mb-1">Password Akun</label>
                    <input type="text" id="add-user-password" class="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" required>
                </div>
                <div>
                    <label class="block text-gray-700 font-semibold mb-1">Ukuran Pipa (Inch)</label>
                    <select id="add-user-pipe" class="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="0.25">1/4 inch | 0.25 Inch (Sensor YF-S401)</option>
                        <option value="0.375">3/8 inch | 0.375 Inch (Sensor YF-S402)</option>
                        <option value="0.50">1/2 inch | 0.5 Inch (Sensor YF-S201)</option>
                        <option value="0.75">3/4 inch | 0.75 Inch (Sensor YF-G1)</option>
                        <option value="1.00">1 inch | 1.0 Inch (Sensor YF-B10)</option>
                    </select>
                </div>
                <div>
                    <label class="block text-gray-700 font-semibold mb-1">Device ID (Kode Perangkat ESP8266)</label>
                    <input type="text" id="add-user-device" class="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500" placeholder="Cth: esp8266_blok_a1" required>
                </div>
                <div>
                    <label class="block text-gray-700 font-semibold mb-1">Pilih Paket Batas Air</label>
                    <select id="add-user-package" class="w-full border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="2">2 m³(Hanya untuk Uji coba)</option>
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
                </div>
                <div class="flex justify-end space-x-2 mt-6">
                    <button type="button" onclick="window.closeModal('modal-tambah-user')" class="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 font-semibold">Batal</button>
                    <button type="submit" class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-semibold">Simpan User</button>
                </div>
            </form>
        </div>
    </div>

    <script type="module" src="assets/super_admin.js"></script>

</body>
</html>