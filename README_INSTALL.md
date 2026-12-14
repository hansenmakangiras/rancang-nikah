# RancangNikah — Laravel Starter Bundle (Inertia React + Filament + Browsershot)

## 1. Prasyarat Paket Composer

Jalankan perintah berikut di root proyek Laravel (Starter Kit Inertia React) Anda:

```bash
composer require spatie/laravel-browsershot
composer require simplesoftwareio/simple-qrcode
npm install puppeteer
```

_(Catatan: filament 5 dan panel sudah terinstall)._

## 2. Cara Menyalin File ke Proyek Laravel Anda

Salin seluruh isi folder `app/`, `database/`, `resources/`, dan `routes/` dari bundle ini ke direktori root proyek Laravel Anda, lalu jalankan:

```bash
php artisan migrate
php artisan db:seed --class=RancangNikahSeeder
```

## 3. Konfigurasi Model User (`app/Models/User.php`)

Pastikan `App\Models\User` mengimplementasikan `Filament\Models\Contracts\FilamentUser`:

```php
use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;

class User extends Authenticatable implements FilamentUser
{
    public function canAccessPanel(Panel $panel): bool
    {
        return $this->role === 'admin';
    }
}
```
