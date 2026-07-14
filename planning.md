Planning Integrasi API Session Management
Berikut alur yang dirapikan agar mudah diimplementasikan (misalnya oleh AI coding assistant / developer frontend):
1. Overview Fitur
Fitur ini menangani manajemen sesi login admin, mencakup 3 kebutuhan utama:

Menampilkan data sesi (untuk dashboard: Total, Aktif, Tidak Aktif)
Menjaga status "aktif" sesi tetap update (heartbeat)
Menghentikan sesi tertentu secara paksa (revoke/force logout)


2. Daftar Endpoint & Fungsinya
MethodEndpointFungsiTrigger dari FrontendGET/api/v1/settings/sessionsAmbil semua sesi milik admin tertentuSaat halaman Dashboard/Session Management dibukaPATCH/api/v1/settings/sessions/{session_id}/heartbeatUpdate last_active_atDipanggil berkala (interval) selama admin aktifPOST/api/v1/settings/sessions/{session_id}/revokeSet is_active = false pada sesi tertentuSaat klik tombol "Revoke" atau saat Logout

3. Alur Integrasi (Step-by-Step)
A. Saat Admin Login / Membuka Dashboard

Setelah login berhasil, ambil user_id admin yang sedang login (dari token/context).
Panggil GET /api/v1/settings/sessions?user_id={user_id}.
Gunakan response untuk menghitung dan menampilkan:

Total sesi = jumlah seluruh data
Aktif = jumlah sesi dengan is_active = true
Tidak Aktif = jumlah sesi dengan is_active = false


Render list sesi (device, waktu login, last active, dsb — sesuaikan dengan field aktual dari response backend).


⚠️ Catatan: Schema response GET /sessions di dokumentasi masih "string" (belum detail). Perlu konfirmasi ke backend field apa saja yang dikembalikan per sesi (misal: session_id, device, ip_address, last_active_at, is_active, created_at).


B. Selama Admin Aktif di Aplikasi (Heartbeat)

Simpan session_id milik sesi yang sedang berjalan (biasanya didapat saat login, atau dari response session list yang match dengan sesi saat ini).
Buat interval timer di frontend (contoh: setiap 2–5 menit).
Panggil PATCH /api/v1/settings/sessions/{session_id}/heartbeat setiap interval tersebut, selama:

Tab/aplikasi masih terbuka, dan
User dianggap aktif (opsional: bisa ditambah deteksi idle/inactivity).


Hentikan interval saat:

User logout
Tab ditutup (opsional: gunakan beforeunload atau visibilitychange)




C. Saat Revoke Sesi Lain / Logout

Revoke sesi lain (dari list dashboard):

User klik tombol "Revoke" pada salah satu sesi di list.
Panggil POST /api/v1/settings/sessions/{session_id}/revoke dengan session_id sesi yang dipilih.
Setelah sukses, refresh list (panggil ulang GET /sessions) atau update state lokal (ubah is_active jadi false untuk sesi tsb).


Logout (sesi sendiri):

User klik tombol "Logout".
Panggil POST /api/v1/settings/sessions/{session_id}/revoke dengan session_id = sesi milik user sendiri saat ini.
Hentikan interval heartbeat (poin B).
Hapus token/local storage, redirect ke halaman login.




4. Error Handling
Semua endpoint punya response 422 Validation Error dengan struktur:
json{
  "detail": [
    { "loc": ["string", 0], "msg": "string", "type": "string" }
  ]
}
Frontend perlu:

Cek jika response status 422 → tampilkan pesan error dari detail[].msg.
Tangani juga kemungkinan 401/403 (token expired/invalid) meski belum tercantum di dokumentasi — sebaiknya dikonfirmasi ke backend.


5. Hal yang Perlu Dikonfirmasi ke Backend (Gap di Dokumentasi)
Agar AI/developer tidak salah asumsi saat integrasi, sebaiknya klarifikasi dulu:

Struktur detail response GET /sessions — field apa saja per item sesi (schema masih generic "string").
Bagaimana frontend tahu session_id milik sesi yang sedang aktif (apakah dikirim balik saat login, disimpan di token, atau harus dicocokkan manual dari list).
Interval heartbeat yang direkomendasikan — apakah ada batas waktu tertentu sebelum sesi dianggap "tidak aktif" otomatis di backend (auto-expire)?
Autentikasi endpoint — apakah user_id di query param GET /sessions cukup, atau perlu header Authorization juga (mengingat ini data sensitif per-admin)?


6. Ringkasan Alur (Diagram Teks)
[Login Sukses]
      │
      ▼
[GET /sessions?user_id=xxx] → tampilkan Total/Aktif/Tidak Aktif + list
      │
      ▼
[Mulai interval heartbeat] → PATCH /sessions/{id}/heartbeat (tiap X menit)
      │
      ├──► [User klik Revoke sesi lain] → POST /sessions/{id}/revoke → refresh list
      │
      └──► [User Logout] → POST /sessions/{id}/revoke (sesi sendiri) → stop heartbeat → clear token → redirect login