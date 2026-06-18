// 1. Impor HANYA Firebase App dan Database SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getDatabase, ref, get } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

// 2. Konfigurasi Firebase
const firebaseConfig = {
    apiKey: "AIzaSyDeO_to27Pm-22vlUPnMgs65-E7q69Ktkw",
    authDomain: "smart-water-meter-d61a7.firebaseapp.com",
    databaseURL: "https://smart-water-meter-d61a7-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "smart-water-meter-d61a7",
    storageBucket: "smart-water-meter-d61a7.firebasestorage.app",
    messagingSenderId: "915150460650",
    appId: "1:915150460650:web:c8599863a0459420d1a993",
    measurementId: "G-B6PNGPDJ9J"
};

// 3. Inisialisasi Aplikasi dan Database
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// 4. Tangkap elemen HTML
const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const btnSubmit = document.getElementById('btn-submit');
const errorMsg = document.getElementById('error-msg');

// 5. Logika Login Kustom (Cek langsung ke Realtime Database)
loginForm.addEventListener('submit', (e) => {
    e.preventDefault(); 
    
    const email = emailInput.value;
    const password = passwordInput.value;
    
    btnSubmit.innerText = "Memproses...";
    btnSubmit.disabled = true;
    errorMsg.style.display = 'none';

    // Arahkan ke node 'users' di database
    const usersRef = ref(db, 'users');
    
    // Ambil seluruh data user
    get(usersRef).then((snapshot) => {
        if (snapshot.exists()) {
            const users = snapshot.val();
            let isLoginSuccess = false;
            let loggedInUser = null;
            let loggedInUid = null;

            // Lakukan perulangan untuk mengecek email dan password satu per satu
            for (const uid in users) {
                if (users[uid].email === email && users[uid].password === password) {
                    isLoginSuccess = true;
                    loggedInUser = users[uid];
                    loggedInUid = uid;
                    break; // Hentikan pencarian jika sudah ketemu
                }
            }

            if (isLoginSuccess) {
                // Simpan sesi login di browser (agar halaman dashboard tahu siapa yang login)
                sessionStorage.setItem('isLoggedIn', 'true');
                sessionStorage.setItem('uid', loggedInUid);
                sessionStorage.setItem('role', loggedInUser.role);
                sessionStorage.setItem('nama', loggedInUser.nama);

                // Arahkan ke dashboard yang sesuai
                if (loggedInUser.role === "super_admin") {
                    window.location.href = "super_admin_dashboard.php";
                } else if (loggedInUser.role === "admin") {
                    window.location.href = "admin_dashboard.php";
                } else if (loggedInUser.role === "user") {
                    window.location.href = "user_dashboard.php";
                }
            } else {
                tampilkanError("Email atau Password salah!");
            }
        } else {
            tampilkanError("Tidak ada data pengguna di database.");
        }
    }).catch((error) => {
        console.error("Error membaca database:", error);
        tampilkanError("Terjadi kesalahan koneksi ke database.");
    });
});

// Fungsi bantuan untuk menampilkan error
function tampilkanError(pesan) {
    errorMsg.innerText = pesan;
    errorMsg.style.display = 'block';
    btnSubmit.innerText = "Masuk";
    btnSubmit.disabled = false;
}