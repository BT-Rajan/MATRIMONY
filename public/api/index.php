<?php
declare(strict_types=1);

$backend = getenv('BACKEND_PATH') ?: __DIR__ . '/../../backend';
define('PUBLIC_DIR', realpath(__DIR__ . '/..') ?: __DIR__ . '/..');
require $backend . '/src/helpers.php';
foreach (['validation', 'auth', 'applications', 'members', 'leads', 'users', 'settings', 'media'] as $f) {
    if (is_file("$backend/src/$f.php")) require "$backend/src/$f.php";
}

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
ini_set('display_errors', '0');

$routes = [
    ['GET',    '#^/session$#',                    'h_session'],
    ['POST',   '#^/auth/login$#',                 'h_login'],
    ['POST',   '#^/auth/logout$#',                'h_logout'],
    ['POST',   '#^/applications$#',               'h_apply'],
    ['POST',   '#^/member-registrations$#',       'h_member_register'],
    ['GET',    '#^/stats$#',                      'h_stats'],
    ['GET',    '#^/images/hero$#',                'h_images_hero'],
    ['GET',    '#^/images/hero/mobile$#',         'h_images_hero_mobile'],
    ['GET',    '#^/images/hero/tablet$#',         'h_images_hero_tablet'],
    ['GET',    '#^/images/hero/desktop$#',        'h_images_hero_desktop'],
    ['GET',    '#^/images/gallery$#',             'h_images_gallery'],
    ['GET',    '#^/images/events$#',              'h_images_events'],
    ['GET',    '#^/images/events/mobile$#',       'h_images_events_mobile'],
    ['GET',    '#^/images/events/tablet$#',       'h_images_events_tablet'],
    ['GET',    '#^/images/events/desktop$#',      'h_images_events_desktop'],
    ['GET',    '#^/settings$#',                   'h_settings_get'],
    ['PUT',    '#^/settings$#',                   'h_settings_update'],
    ['GET',    '#^/applications$#',               'h_app_list'],
    ['GET',    '#^/applications/print$#',         'h_app_print'],
    ['GET',    '#^/applications/(\d+)$#',         'h_app_get'],
    ['PUT',    '#^/applications/(\d+)$#',         'h_app_update'],
    ['POST',   '#^/applications/(\d+)/decision$#', 'h_app_decide'],
    ['POST',   '#^/applications/assign$#',        'h_app_assign_bulk'],
    ['POST',   '#^/applications/(\d+)/assign$#',  'h_app_assign'],
    ['GET',    '#^/assignments$#',                'h_assign_summary'],
    ['GET',    '#^/users$#',                      'h_users_list'],
    ['POST',   '#^/users$#',                      'h_user_create'],
    ['PUT',    '#^/users/(\d+)$#',                'h_user_update'],
    ['DELETE', '#^/users/(\d+)$#',                'h_user_delete'],
    ['POST',   '#^/leads/import$#',               'h_lead_import'],
    ['GET',    '#^/leads$#',                      'h_lead_list'],
    ['POST',   '#^/leads$#',                      'h_lead_create'],
    ['GET',    '#^/leads/(\d+)$#',               'h_lead_get'],
    ['PUT',    '#^/leads/(\d+)$#',               'h_lead_update'],
    ['DELETE', '#^/leads/(\d+)$#',               'h_lead_delete'],
];

try {
    $path = (string)parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
    $i = strpos($path, '/api/');
    $route = $i === false ? '/' : '/' . trim(substr($path, $i + 5), '/');
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    foreach ($routes as [$m, $re, $fn]) {
        if ($m === $method && preg_match($re, $route, $mt) && function_exists($fn)) {
            if ($method !== 'GET') csrf_check();
            $fn(...array_map('intval', array_slice($mt, 1)));
            exit;
        }
    }
    fail(404, 'not_found');
} catch (ApiError $e) {
    out(['error' => $e->getMessage(), 'errors' => $e->errors], $e->status);
} catch (Throwable $e) {
    error_log((string)$e);
    out(['error' => 'server'], 500);
}
