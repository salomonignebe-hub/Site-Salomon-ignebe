<?php
// ENHEBETech Pro - Configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root');       // Modifier selon votre config
define('DB_PASS', '');           // Modifier selon votre config
define('DB_NAME', 'enhebetech');
define('SITE_NAME', 'ENHEBETech Pro');
define('SITE_URL', 'http://localhost/enhebetech');
define('CERT_DIR', __DIR__ . '/../certificats/');

// Connexion PDO
function getDB() {
    static $pdo = null;
    if ($pdo === null) {
        try {
            $pdo = new PDO(
                "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
                DB_USER, DB_PASS,
                [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                 PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
            );
        } catch (PDOException $e) {
            die(json_encode(['error' => 'Connexion DB échouée: ' . $e->getMessage()]));
        }
    }
    return $pdo;
}

session_start();

function isLoggedIn() {
    return isset($_SESSION['user_id']);
}

function getCurrentUser() {
    if (!isLoggedIn()) return null;
    $db = getDB();
    $stmt = $db->prepare("SELECT * FROM users WHERE id = ?");
    $stmt->execute([$_SESSION['user_id']]);
    return $stmt->fetch();
}

function generateCertificateNumber() {
    return 'ENH-' . strtoupper(substr(md5(uniqid(rand(), true)), 0, 8)) . '-' . date('Y');
}

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
