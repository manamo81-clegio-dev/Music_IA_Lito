<?php
/**
 * API REST leve para InfinityFree
 * Subfolder: /Music_IA_Lito/
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once 'db.php';

$route = $_GET['route'] ?? '';
$method = $_SERVER['REQUEST_METHOD'];

function generateJWT($userId) {
    $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
    $time = time();
    $payload = json_encode([
        'iss' => 'aimusic-studio',
        'iat' => $time,
        'exp' => $time + 86400 * 30,
        'sub' => $userId
    ]);
    $base64Header = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
    $base64Payload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));
    $signature = hash_hmac('sha256', "$base64Header.$base64Payload", 'your-secret-key-change-this', true);
    $base64Signature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
    return "$base64Header.$base64Payload.$base64Signature";
}

function verifyJWT($token) {
    $parts = explode('.', $token);
    if (count($parts) !== 3) return false;
    $signature = hash_hmac('sha256', "$parts[0].$parts[1]", 'your-secret-key-change-this', true);
    $base64Signature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
    return hash_equals($base64Signature, $parts[2]);
}

function getAuthUserId() {
    $headers = getallheaders();
    $auth = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $auth);
    if (!verifyJWT($token)) return null;
    $payload = json_decode(base64_decode(str_replace(['-', '_'], ['+', '/'], explode('.', $token)[1])), true);
    return $payload['sub'] ?? null;
}

try {
    switch("$method:$route") {
        case 'POST:auth/register':
            $data = json_decode(file_get_contents('php://input'), true);
            $username = $data['username'] ?? '';
            $password = password_hash($data['password'] ?? '', PASSWORD_BCRYPT);
            $stmt = $pdo->prepare("INSERT INTO users (username, password_hash) VALUES (?, ?)");
            $stmt->execute([$username, $password]);
            echo json_encode(['success' => true, 'token' => generateJWT($pdo->lastInsertId())]);
            break;

        case 'POST:auth/login':
            $data = json_decode(file_get_contents('php://input'), true);
            $username = $data['username'] ?? '';
            $stmt = $pdo->prepare("SELECT id, password_hash FROM users WHERE username = ?");
            $stmt->execute([$username]);
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($user && password_verify($data['password'] ?? '', $user['password_hash'])) {
                echo json_encode(['success' => true, 'token' => generateJWT($user['id'])]);
            } else {
                http_response_code(401);
                echo json_encode(['error' => 'Credenciais invalidas']);
            }
            break;

        case 'GET:presets':
            $userId = getAuthUserId();
            if (!$userId) { echo json_encode(['presets' => []]); break; }
            $stmt = $pdo->prepare("SELECT id, name, data, created_at FROM presets WHERE user_id = ? ORDER BY created_at DESC");
            $stmt->execute([$userId]);
            echo json_encode(['presets' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
            break;

        case 'POST:presets':
            $userId = getAuthUserId();
            if (!$userId) { http_response_code(401); echo json_encode(['error' => 'Nao autorizado']); break; }
            $data = json_decode(file_get_contents('php://input'), true);
            $stmt = $pdo->prepare("INSERT INTO presets (user_id, name, data) VALUES (?, ?, ?)");
            $stmt->execute([$userId, $data['name'] ?? 'Preset', json_encode($data['data'] ?? [])]);
            echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
            break;

        case 'GET:projects':
            $userId = getAuthUserId();
            if (!$userId) { echo json_encode(['projects' => []]); break; }
            $stmt = $pdo->prepare("SELECT id, name, metadata, created_at FROM projects WHERE user_id = ? ORDER BY updated_at DESC");
            $stmt->execute([$userId]);
            echo json_encode(['projects' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
            break;

        case 'POST:projects':
            $userId = getAuthUserId();
            if (!$userId) { http_response_code(401); echo json_encode(['error' => 'Nao autorizado']); break; }
            $data = json_decode(file_get_contents('php://input'), true);
            $stmt = $pdo->prepare("INSERT INTO projects (user_id, name, metadata) VALUES (?, ?, ?)");
            $stmt->execute([$userId, $data['name'] ?? 'Projeto', json_encode($data['metadata'] ?? [])]);
            echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
            break;

        default:
            http_response_code(404);
            echo json_encode(['error' => 'Rota nao encontrada']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>