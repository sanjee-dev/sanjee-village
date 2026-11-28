# Village Portfolio Backend

## Requirements

- PHP 8.2+
- MySQL 8+
- Composer
- Filament 5

## Local setup

```powershell
cd D:\Village\backend
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate
php artisan db:seed --class=DatabaseSeeder
php artisan storage:link
php artisan serve --host=127.0.0.1 --port=8000
```

Configure `DB_*` values in `.env`.

Admin: `http://127.0.0.1:8000/admin`

API: `http://127.0.0.1:8000/api/portfolio`

Manage Facebook, Instagram, LinkedIn, GitHub, website, and email links in **Admin → Social Links**. The public page footer displays the configured social links.

## Namecheap shared hosting (same domain)

The project is configured for the frontend at `https://sanjee.co`, Laravel API
at `https://sanjee.co/api`, and Filament at `https://sanjee.co/admin`.
`AdminPanelProvider` already sets the `/admin` path. In Namecheap cPanel:

1. Point `sanjee.co` to the hosting account and enable HTTPS.
2. Select PHP 8.2 or newer and create a MySQL database and user.
3. Keep the Laravel application (including `.env`, `vendor`, and `storage`)
   outside the public web root. Copy the contents of `backend/public` into
   `public_html`, then update `public_html/index.php` to reference the private
   application's `storage`, `vendor/autoload.php`, and `bootstrap/app.php`
   paths.
4. Upload the frontend's `index.html`, `css`, `js`, and `assets` into
   `public_html`. Keep the Laravel `.htaccess`; it prioritizes `index.html` for
   `/` and forwards `/api` and `/admin` requests to Laravel.
5. Configure the private application's `.env` with `APP_ENV=production`,
   `APP_DEBUG=false`, `APP_URL=https://sanjee.co`, `DB_CONNECTION=mysql`, the
   cPanel database values, and `FILESYSTEM_DISK=public`. Generate `APP_KEY`
   once and keep `.env` private.
6. Run `php artisan migrate --force`, then
   `php artisan db:seed --class=PortfolioSeeder`. The seeder only adds missing
   records; do not run `migrate:fresh` or `migrate:refresh`.
7. Run `php artisan storage:link`, create the first admin with
   `php artisan make:filament-user`, and persist `storage/app/public` alongside
   the MySQL database.

The frontend's `api.baseUrl: "auto"` uses `/api` on the hosted domain. Verify
`https://sanjee.co`, `https://sanjee.co/api/portfolio`, and
`https://sanjee.co/admin` after upload. Back up the database and uploaded files
before deployment.

## Reference page

Manage the public reference details in **Admin → Reference**. Create or edit an entry, then enable **Publish reference page** to show it at `http://127.0.0.1:5173/#reference`. The page includes a copy-details action. Only professional contact, education, and job information is exposed by the public API.

## Profile images

Edit a profile under **Admin → Profiles**. Each surface has a separate upload:

- **Home / Intro hero image** — home collage in Basic Mode
- **Basic Mode “A Little About Me” image** — about preview and full About content
- **About page hero image** — the illustrated About page header
- **Profile Image** — fallback for any section-specific image left empty

The original profile image remains unchanged and is used wherever a separate image is not configured.

Image uploads accept full-resolution files without application-side resizing or recompression. The default maximum upload size is 40 MB per file (`PORTFOLIO_MAX_UPLOAD_KB=40960`); increase this value along with PHP's `upload_max_filesize` and `post_max_size` settings if your host allows larger files. Image dimensions are not restricted.

## Existing content preservation

`database/seeders/portfolio_seed.json` contains the existing frontend mock data. `PortfolioSeeder` inserts only missing records by stable ID or slug. Re-running it does not duplicate or overwrite existing CMS edits.

Normal deployment:

```powershell
php artisan migrate --force
php artisan db:seed --class=PortfolioSeeder
php artisan optimize
```

Do not run `migrate:fresh` or `migrate:refresh` in production.

## Backup

Install MySQL client tools, then run:

```powershell
php artisan portfolio:backup --output=backups/portfolio.sql
```

Restore:

```powershell
mysql --host=127.0.0.1 --port=3306 --user=root --password sanjeev_portfolio < backups\portfolio.sql
```

Back up `backend/storage/app/public` together with the SQL dump. Persist both the MySQL database and this storage directory on the hosting server.
