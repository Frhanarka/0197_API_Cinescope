*Tentang CineScope

CineScope adalah Aplikasi yang nantinya memungkinkan pengguna untuk mencari film, melihat informasi dan detail film, menyimpan film ke watchlist, serta menulis ulasan. 
Selain itu, terdapat fitur khusus Admin untuk mengelola data film, genre, dan pengguna.

Untuk pengembangan aplikasi ini, saya menggunakan Kotlin, Jetpack Compose, Material 3, Navigation Compose, MVVM, Retrofit, OkHttp, Coil, dan DataStore. 
Aplikasi ini tidak menggunakan Room Database. Pada bagian backend, saya menggunakan Node.js dan Express.js untuk membangun REST API. Sistem autentikasi menggunakan JWT 
dengan access token dan refresh token, sedangkan password pengguna diamankan menggunakan bcrypt.
Database yang digunakan adalah PostgreSQL dengan layanan cloud Neon. Selain itu, saya juga menggunakan TMDB API sebagai sumber data film yang hanya diakses melalui 
backend dan digunakan khusus untuk kebutuhan Admin.

*Catatan Progress (CineScope)

25 November 2026:
-Dokumen kebutuhan sistem atau SRS CineScope versi 0.1 selesai disusun. 
Dokumen ini menjadi pedoman/acuan dalam proses pengembangan aplikasi, baik dari sisi backend maupun Android.

6 Desember 2026:
-Bagian backend sudah menyelesaikan seluruh fitur utama, meliputi autentikasi pengguna, pengelolaan film, 
pengelolaan genre, integrasi TMDB, watchlist, ulasan, dan pengelolaan pengguna oleh Admin.
-Fitur autentikasi sudah mencakup proses registrasi, login, penggunaan JWT, refresh token, dan logout. 
-Pengelolaan film juga sudah mendukung pencarian, filter genre, melihat detail film, serta proses impor data dari TMDB.
-Fitur watchlist sudah mendukung penambahan, melihat daftar, mengubah, menghapus, mencari, dan mencegah film yang sama ditambahkan lebih dari satu kali. 
Begitu juga dengan fitur ulasan yang sudah mendukung proses pengelolaan ulasan oleh pengguna dan Admin.

9 Desember 2026:
-Melakukan pengisian katalog film CineScope dengan mengintegrasikan TMDB API. Sebanyak 30 film
Asia dicari melalui endpoint pencarian TMDB, kemudian diimpor ke database aplikasi menggunakan endpoint import dengan autentikasi Bearer Token.
