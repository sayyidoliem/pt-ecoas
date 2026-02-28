<?php
declare(strict_types=1);

header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type, Accept');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Routing & connection DB
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'];

$storageDir = dirname(__DIR__) . '/storage';
if (!is_dir($storageDir)) {
    mkdir($storageDir, 0777, true);
}
$dbPath = $storageDir . '/employees.sqlite';

$pdo = new PDO('sqlite:' . $dbPath, null, null, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);

$pdo->exec("
CREATE TABLE IF NOT EXISTS employees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  age INTEGER NOT NULL,
  address TEXT NOT NULL,
  phone TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
");

function jsonResponse(int $status, $data): void {
    header('Content-Type: application/json; charset=utf-8');
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
function readJsonBody(): array {
    $raw = file_get_contents('php://input') ?: '';
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}
function safeTrim(?string $v): string { return $v !== null ? trim($v) : ''; }

// Validation
function validateEmployee(array $payload): array {
    $errors = [];
    $name = safeTrim($payload['name'] ?? '');
    $address = safeTrim($payload['address'] ?? '');
    $phone = safeTrim($payload['phone'] ?? '');
    $ageRaw = $payload['age'] ?? null;
    $age = filter_var($ageRaw, FILTER_VALIDATE_INT);

    if ($name === '' || mb_strlen($name) < 5 || mb_strlen($name) > 20) {
        $errors['name'] = 'Nama harus 5–20 karakter.';
    }
    if ($age === false || $age <= 20) {
        $errors['age'] = 'Umur harus bilangan bulat dan > 20.';
    }
    if ($address === '' || mb_strlen($address) < 10 || mb_strlen($address) > 40) {
        $errors['address'] = 'Alamat harus 10–40 karakter.';
    }
    if (!preg_match('/^08\d{7,10}$/', $phone)) {
        $errors['phone'] = 'Nomor telp harus 9–12 digit dan diawali 08.';
    }
    return $errors;
}

// Handler
function listEmployees(PDO $pdo): void {
    $stmt = $pdo->query("SELECT id, name, age, address, phone, created_at
                         FROM employees
                         ORDER BY datetime(created_at) DESC, id DESC");
    jsonResponse(200, ['data' => $stmt->fetchAll()]);
}
function createEmployee(PDO $pdo): void {
    $payload = readJsonBody();
    $errors = validateEmployee($payload);
    if ($errors) jsonResponse(422, ['errors' => $errors]);

    $stmt = $pdo->prepare("INSERT INTO employees (name, age, address, phone) VALUES (?, ?, ?, ?)");
    $stmt->execute([
        safeTrim($payload['name'] ?? ''),
        (int)$payload['age'],
        safeTrim($payload['address'] ?? ''),
        safeTrim($payload['phone'] ?? ''),
    ]);

    $id = (int)$pdo->lastInsertId();
    $get = $pdo->prepare("SELECT id, name, age, address, phone, created_at FROM employees WHERE id = ?");
    $get->execute([$id]);
    jsonResponse(201, ['message' => 'Karyawan berhasil ditambahkan.', 'data' => $get->fetch()]);
}
function updateEmployee(PDO $pdo, int $id): void {
    if ($id <= 0) jsonResponse(400, ['message' => 'ID tidak valid.']);
    $check = $pdo->prepare("SELECT id FROM employees WHERE id = ?");
    $check->execute([$id]);
    if (!$check->fetch()) jsonResponse(404, ['message' => 'Karyawan tidak ditemukan.']);

    $payload = readJsonBody();
    $errors = validateEmployee($payload);
    if ($errors) jsonResponse(422, ['errors' => $errors]);

    $upd = $pdo->prepare("UPDATE employees SET name = ?, age = ?, address = ?, phone = ? WHERE id = ?");
    $upd->execute([
        safeTrim($payload['name'] ?? ''), (int)$payload['age'],
        safeTrim($payload['address'] ?? ''), safeTrim($payload['phone'] ?? ''), $id
    ]);

    $get = $pdo->prepare("SELECT id, name, age, address, phone, created_at FROM employees WHERE id = ?");
    $get->execute([$id]);
    jsonResponse(200, ['message' => 'Data karyawan berhasil diperbarui.', 'data' => $get->fetch()]);
}
function deleteEmployee(PDO $pdo, int $id): void {
    if ($id <= 0) jsonResponse(400, ['message' => 'ID tidak valid.']);
    $check = $pdo->prepare("SELECT id FROM employees WHERE id = ?");
    $check->execute([$id]);
    if (!$check->fetch()) jsonResponse(404, ['message' => 'Karyawan tidak ditemukan.']);

    $del = $pdo->prepare("DELETE FROM employees WHERE id = ?");
    $del->execute([$id]);
    jsonResponse(200, ['message' => 'Karyawan berhasil dihapus.']);
}

// Routing
if ($uri === '/api/employees') {
    if ($method === 'GET') listEmployees($pdo);
    if ($method === 'POST') createEmployee($pdo);
    jsonResponse(405, ['message' => 'Metode tidak diizinkan.']);
}
if (preg_match('#^/api/employees/(\d+)$#', $uri, $m)) {
    $id = (int)$m[1];
    if ($method === 'PUT') updateEmployee($pdo, $id);
    if ($method === 'DELETE') deleteEmployee($pdo, $id);
    jsonResponse(405, ['message' => 'Metode tidak diizinkan.']);
}

jsonResponse(404, ['message' => 'Endpoint tidak ditemukan.']);