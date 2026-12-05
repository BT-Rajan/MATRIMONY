<?php
declare(strict_types=1);

/* ---------- public: new member registration ----------
 * Writes only to member_registrations. Does not use the throttle table
 * (its housekeeping DELETE would remove existing rows), so rate limiting
 * counts this table's own rows per IP instead.
 */

const MEMBER_TEXT = [ // field => [max length, required]
    'name' => [120, true], 'gothram' => [80, true], 'native' => [120, true],
    'present_address' => [500, true], 'area' => [120, true],
    'ref1_name' => [120, true], 'ref2_name' => [120, true],
];

/** @return array{0: array, 1: array} [clean data, field => error code] */
function validate_member(array $in): array
{
    $d = [];
    $e = [];

    foreach (MEMBER_TEXT as $k => [$max, $req]) {
        $v = clean_str($in[$k] ?? '');
        if ($v === '') {
            if ($req) $e[$k] = 'required';
            $d[$k] = '';
            continue;
        }
        if (mb_strlen($v) > $max) $e[$k] = 'too_long';
        $d[$k] = $v;
    }

    $pin = clean_str($in['pin_code'] ?? '');
    $d['pin_code'] = $pin;
    if ($pin === '') $e['pin_code'] = 'required';
    elseif (!preg_match('/^\d{6}$/', $pin)) $e['pin_code'] = 'invalid';

    $phones = [];
    foreach (['phone', 'whatsapp', 'ref1_phone', 'ref2_phone'] as $k) {
        $raw = clean_str($in[$k] ?? '');
        $num = $raw === '' ? null : normalize_mobile($raw);
        $d[$k] = $num ?? $raw;
        if ($raw === '') $e[$k] = 'required';
        elseif (!$num) $e[$k] = 'invalid';
        else $phones[$k] = $num;
    }

    // Each reference must be a different person, and not the applicant.
    if (isset($phones['ref1_phone'], $phones['ref2_phone']) && $phones['ref1_phone'] === $phones['ref2_phone']) {
        $e['ref2_phone'] = 'duplicate';
    }
    if (isset($phones['phone'])) {
        foreach (['ref1_phone', 'ref2_phone'] as $r) {
            if (isset($phones[$r]) && $phones[$r] === $phones['phone']) $e[$r] = 'invalid';
        }
    }

    return [$d, $e];
}

function h_member_register(): void
{
    $in = body();
    if (!empty($in['website'])) fail(400, 'bad_request'); // honeypot

    $ip = client_ip();
    $recent = db()->prepare('SELECT COUNT(*) FROM member_registrations WHERE ip = ? AND created_at > ?');
    $recent->execute([$ip, date('Y-m-d H:i:s', time() - 3600)]);
    if ((int)$recent->fetchColumn() >= 10) fail(429, 'throttled');

    [$d, $e] = validate_member($in);
    if ($e) fail(422, 'validation', $e);

    $dup = db()->prepare('SELECT id FROM member_registrations WHERE phone = ? LIMIT 1');
    $dup->execute([$d['phone']]);
    if ($dup->fetch()) fail(409, 'validation', ['phone' => 'duplicate']);

    $st = db()->prepare('INSERT INTO member_registrations
        (name, phone, whatsapp, gothram, native, present_address, area, pin_code, ref1_name, ref1_phone, ref2_name, ref2_phone, ip, created_at)
        VALUES (:name, :phone, :whatsapp, :gothram, :native, :present_address, :area, :pin_code, :ref1_name, :ref1_phone, :ref2_name, :ref2_phone, :ip, :created_at)');
    $st->execute([
        ':name' => $d['name'], ':phone' => $d['phone'], ':whatsapp' => $d['whatsapp'], ':gothram' => $d['gothram'],
        ':native' => $d['native'], ':present_address' => $d['present_address'], ':area' => $d['area'], ':pin_code' => $d['pin_code'],
        ':ref1_name' => $d['ref1_name'], ':ref1_phone' => $d['ref1_phone'], ':ref2_name' => $d['ref2_name'], ':ref2_phone' => $d['ref2_phone'],
        ':ip' => $ip, ':created_at' => now(),
    ]);
    $id = (int)db()->lastInsertId();

    // The registration is already saved; the mail outcome is recorded on its row.
    $mail = notify_new_member($id, $d);
    db()->prepare('UPDATE member_registrations SET mail_status = ?, mail_sent_at = ?, mail_error = ? WHERE id = ?')
        ->execute([$mail['status'], $mail['status'] === 'sent' ? now() : null, $mail['error'], $id]);
    out(['ok' => true, 'id' => $id], 201);
}

// Full registration details go to the registration recipient (MEMBER_NOTIFY_TO in .env, default below).
// One retry on failure. Returns ['status' => 'sent'|'failed', 'error' => ?string]. Never throws.
function notify_new_member(int $id, array $d): array
{
    $to = trim((string)env('MEMBER_NOTIFY_TO', 'thiyagarajan.b@hotmail.com'));
    if (trim((string)env('SMTP_PASS', '')) === '') {
        error_log('member notify: SMTP_PASS not set; mail not sent for #' . $id);
        return ['status' => 'failed', 'error' => 'SMTP_PASS not set'];
    }
    $subject = 'New member registration #' . $id . ' - ' . $d['name'];
    $body = "New member registration (#" . $id . ")\n\n"
        . "Name: " . $d['name'] . "\n"
        . "Phone: " . $d['phone'] . "\n"
        . "WhatsApp: " . $d['whatsapp'] . "\n"
        . "Gothram: " . $d['gothram'] . "\n"
        . "Native place: " . $d['native'] . "\n"
        . "Present address: " . $d['present_address'] . "\n"
        . "Area: " . $d['area'] . "\n"
        . "PIN code: " . $d['pin_code'] . "\n"
        . "Reference 1: " . $d['ref1_name'] . " - " . $d['ref1_phone'] . "\n"
        . "Reference 2: " . $d['ref2_name'] . " - " . $d['ref2_phone'] . "\n"
        . "Submitted: " . now() . "\n";

    $error = null;
    for ($try = 1; $try <= 2; $try++) {
        try {
            smtp_send($to, $subject, $body);
            return ['status' => 'sent', 'error' => null];
        } catch (Throwable $t) {
            $error = $t->getMessage();
            error_log('member notify attempt ' . $try . ' failed for #' . $id . ': ' . $error);
        }
    }
    return ['status' => 'failed', 'error' => mb_substr((string)$error, 0, 255)];
}
