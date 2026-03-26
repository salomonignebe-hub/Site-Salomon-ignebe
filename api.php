<?php
require_once 'config.php';

$action = $_GET['action'] ?? $_POST['action'] ?? '';

switch ($action) {

    // ===== INSCRIPTION =====
    case 'register':
        $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        $nom = trim($data['nom'] ?? '');
        $prenom = trim($data['prenom'] ?? '');
        $email = trim($data['email'] ?? '');
        $password = $data['password'] ?? '';

        if (!$nom || !$prenom || !$email || !$password) {
            echo json_encode(['success' => false, 'message' => 'Tous les champs sont obligatoires.']);
            break;
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            echo json_encode(['success' => false, 'message' => 'Email invalide.']);
            break;
        }
        $db = getDB();
        $check = $db->prepare("SELECT id FROM users WHERE email = ?");
        $check->execute([$email]);
        if ($check->fetch()) {
            echo json_encode(['success' => false, 'message' => 'Cet email est déjà utilisé.']);
            break;
        }
        $stmt = $db->prepare("INSERT INTO users (nom, prenom, email, mot_de_passe) VALUES (?, ?, ?, ?)");
        $stmt->execute([$nom, $prenom, $email, $password]);
        $userId = $db->lastInsertId();
        $_SESSION['user_id'] = $userId;
        $_SESSION['user_nom'] = $nom;
        $_SESSION['user_prenom'] = $prenom;
        echo json_encode(['success' => true, 'message' => 'Inscription réussie!', 'user' => ['id' => $userId, 'nom' => $nom, 'prenom' => $prenom, 'email' => $email]]);
        break;

    // ===== CONNEXION =====
    case 'login':
        $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        $email = trim($data['email'] ?? '');
        $password = $data['password'] ?? '';

        if (!$email || !$password) {
            echo json_encode(['success' => false, 'message' => 'Email et mot de passe requis.']);
            break;
        }
        $db = getDB();
        $stmt = $db->prepare("SELECT * FROM users WHERE email = ? AND statut = 'actif'");
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        if (!$user || $user['mot_de_passe'] !== $password) {
            echo json_encode(['success' => false, 'message' => 'Email ou mot de passe incorrect.']);
            break;
        }
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['user_nom'] = $user['nom'];
        $_SESSION['user_prenom'] = $user['prenom'];
        echo json_encode(['success' => true, 'message' => 'Connexion réussie!', 'user' => ['id' => $user['id'], 'nom' => $user['nom'], 'prenom' => $user['prenom'], 'email' => $user['email']]]);
        break;

    // ===== DÉCONNEXION =====
    case 'logout':
        session_destroy();
        echo json_encode(['success' => true, 'message' => 'Déconnexion réussie.']);
        break;

    // ===== VÉRIFIER SESSION =====
    case 'check_session':
        if (isLoggedIn()) {
            $user = getCurrentUser();
            echo json_encode(['loggedIn' => true, 'user' => ['id' => $user['id'], 'nom' => $user['nom'], 'prenom' => $user['prenom'], 'email' => $user['email']]]);
        } else {
            echo json_encode(['loggedIn' => false]);
        }
        break;

    // ===== LISTE DES MODULES =====
    case 'get_modules':
        $db = getDB();
        $userId = $_SESSION['user_id'] ?? null;
        if ($userId) {
            $stmt = $db->prepare("
                SELECT m.*, i.progression, i.statut as insc_statut,
                       CASE WHEN i.id IS NOT NULL THEN 1 ELSE 0 END as inscrit
                FROM modules m
                LEFT JOIN inscriptions i ON m.id = i.module_id AND i.user_id = ?
                WHERE m.actif = 1
            ");
            $stmt->execute([$userId]);
        } else {
            $stmt = $db->query("SELECT *, 0 as inscrit, 0 as progression FROM modules WHERE actif = 1");
        }
        echo json_encode(['success' => true, 'modules' => $stmt->fetchAll()]);
        break;

    // ===== INSCRIPTION AU MODULE =====
    case 'enroll':
        if (!isLoggedIn()) { echo json_encode(['success' => false, 'message' => 'Connexion requise.']); break; }
        $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        $moduleId = intval($data['module_id'] ?? 0);
        if (!$moduleId) { echo json_encode(['success' => false, 'message' => 'Module invalide.']); break; }
        $db = getDB();
        try {
            $stmt = $db->prepare("INSERT IGNORE INTO inscriptions (user_id, module_id) VALUES (?, ?)");
            $stmt->execute([$_SESSION['user_id'], $moduleId]);
            echo json_encode(['success' => true, 'message' => 'Inscription au module réussie!']);
        } catch (Exception $e) {
            echo json_encode(['success' => false, 'message' => 'Déjà inscrit à ce module.']);
        }
        break;

    // ===== LEÇONS D'UN MODULE =====
    case 'get_lecons':
        if (!isLoggedIn()) { echo json_encode(['success' => false, 'message' => 'Connexion requise.']); break; }
        $moduleId = intval($_GET['module_id'] ?? 0);
        $db = getDB();
        $stmt = $db->prepare("
            SELECT l.*, IFNULL(pl.completee, 0) as completee
            FROM lecons l
            LEFT JOIN progression_lecons pl ON l.id = pl.lecon_id AND pl.user_id = ?
            WHERE l.module_id = ?
            ORDER BY l.ordre
        ");
        $stmt->execute([$_SESSION['user_id'], $moduleId]);
        $lecons = $stmt->fetchAll();

        $modStmt = $db->prepare("SELECT * FROM modules WHERE id = ?");
        $modStmt->execute([$moduleId]);
        $module = $modStmt->fetch();

        echo json_encode(['success' => true, 'lecons' => $lecons, 'module' => $module]);
        break;

    // ===== MARQUER LEÇON COMME COMPLÉTÉE =====
    case 'complete_lecon':
        if (!isLoggedIn()) { echo json_encode(['success' => false, 'message' => 'Connexion requise.']); break; }
        $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        $leconId = intval($data['lecon_id'] ?? 0);
        $moduleId = intval($data['module_id'] ?? 0);
        $db = getDB();
        $userId = $_SESSION['user_id'];

        $stmt = $db->prepare("INSERT INTO progression_lecons (user_id, lecon_id, completee, date_completion) VALUES (?, ?, 1, NOW()) ON DUPLICATE KEY UPDATE completee=1, date_completion=NOW()");
        $stmt->execute([$userId, $leconId]);

        // Calcul progression
        $total = $db->prepare("SELECT COUNT(*) as total FROM lecons WHERE module_id = ?");
        $total->execute([$moduleId]);
        $totalLecons = $total->fetch()['total'];

        $done = $db->prepare("SELECT COUNT(*) as done FROM progression_lecons pl JOIN lecons l ON pl.lecon_id = l.id WHERE pl.user_id = ? AND l.module_id = ? AND pl.completee = 1");
        $done->execute([$userId, $moduleId]);
        $doneLecons = $done->fetch()['done'];

        $progression = $totalLecons > 0 ? round(($doneLecons / $totalLecons) * 100) : 0;

        $statut = $progression >= 100 ? 'termine' : 'en_cours';
        $dateFin = $progression >= 100 ? date('Y-m-d H:i:s') : null;

        $update = $db->prepare("UPDATE inscriptions SET progression = ?, statut = ?, date_fin = ? WHERE user_id = ? AND module_id = ?");
        $update->execute([$progression, $statut, $dateFin, $userId, $moduleId]);

        // Générer certificat si terminé
        $certificat = null;
        if ($statut === 'termine') {
            $checkCert = $db->prepare("SELECT * FROM certificats WHERE user_id = ? AND module_id = ?");
            $checkCert->execute([$userId, $moduleId]);
            if (!$checkCert->fetch()) {
                $numCert = generateCertificateNumber();
                $certStmt = $db->prepare("INSERT INTO certificats (user_id, module_id, numero_certificat) VALUES (?, ?, ?)");
                $certStmt->execute([$userId, $moduleId, $numCert]);
                $certificat = $numCert;
            }
        }

        echo json_encode(['success' => true, 'progression' => $progression, 'statut' => $statut, 'certificat' => $certificat]);
        break;

    // ===== MES MODULES =====
    case 'my_modules':
        if (!isLoggedIn()) { echo json_encode(['success' => false, 'message' => 'Connexion requise.']); break; }
        $db = getDB();
        $stmt = $db->prepare("
            SELECT m.*, i.progression, i.statut as insc_statut, i.date_inscription as date_insc,
                   c.numero_certificat
            FROM modules m
            JOIN inscriptions i ON m.id = i.module_id
            LEFT JOIN certificats c ON m.id = c.module_id AND c.user_id = i.user_id
            WHERE i.user_id = ?
            ORDER BY i.date_inscription DESC
        ");
        $stmt->execute([$_SESSION['user_id']]);
        echo json_encode(['success' => true, 'modules' => $stmt->fetchAll()]);
        break;

    // ===== CERTIFICATS =====
    case 'get_certificats':
        if (!isLoggedIn()) { echo json_encode(['success' => false, 'message' => 'Connexion requise.']); break; }
        $db = getDB();
        $stmt = $db->prepare("
            SELECT c.*, m.nom as module_nom, m.icone, m.couleur,
                   u.nom, u.prenom, u.email
            FROM certificats c
            JOIN modules m ON c.module_id = m.id
            JOIN users u ON c.user_id = u.id
            WHERE c.user_id = ?
            ORDER BY c.date_emission DESC
        ");
        $stmt->execute([$_SESSION['user_id']]);
        echo json_encode(['success' => true, 'certificats' => $stmt->fetchAll()]);
        break;

    // ===== STATISTIQUES USER =====
    case 'get_stats':
        if (!isLoggedIn()) { echo json_encode(['success' => false, 'message' => 'Connexion requise.']); break; }
        $db = getDB();
        $userId = $_SESSION['user_id'];

        $statsStmt = $db->prepare("
            SELECT 
                COUNT(*) as total_inscrits,
                SUM(CASE WHEN statut='termine' THEN 1 ELSE 0 END) as modules_termines,
                IFNULL(AVG(progression), 0) as progression_moyenne
            FROM inscriptions WHERE user_id = ?
        ");
        $statsStmt->execute([$userId]);
        $stats = $statsStmt->fetch();

        $certCount = $db->prepare("SELECT COUNT(*) as total FROM certificats WHERE user_id = ?");
        $certCount->execute([$userId]);
        $stats['certificats'] = $certCount->fetch()['total'];

        echo json_encode(['success' => true, 'stats' => $stats]);
        break;

    // ===== ADMIN - VÉRIFIER SI ADMIN =====
    case 'is_admin':
        if (!isLoggedIn()) { echo json_encode(['isAdmin' => false]); break; }
        $db = getDB();
        $stmt = $db->prepare("SELECT email FROM users WHERE id = ?");
        $stmt->execute([$_SESSION['user_id']]);
        $u = $stmt->fetch();
        echo json_encode(['isAdmin' => ($u && $u['email'] === 'salomonignebe@gmail.com')]);
        break;

    // ===== ADMIN - STATS GLOBALES =====
    case 'admin_stats':
        if (!isLoggedIn()) { echo json_encode(['success' => false, 'message' => 'Accès refusé.']); break; }
        $db = getDB();
        $stmt = $db->prepare("SELECT email FROM users WHERE id = ?");
        $stmt->execute([$_SESSION['user_id']]);
        $u = $stmt->fetch();
        if (!$u || $u['email'] !== 'salomonignebe@gmail.com') { echo json_encode(['success' => false, 'message' => 'Accès refusé.']); break; }

        // Stats globales
        $total_users = $db->query("SELECT COUNT(*) as n FROM users")->fetch()['n'];
        $total_inscriptions = $db->query("SELECT COUNT(*) as n FROM inscriptions")->fetch()['n'];
        $total_termines = $db->query("SELECT COUNT(*) as n FROM inscriptions WHERE statut='termine'")->fetch()['n'];
        $total_certificats = $db->query("SELECT COUNT(*) as n FROM certificats")->fetch()['n'];
        $prog_moyenne = $db->query("SELECT IFNULL(ROUND(AVG(progression),1),0) as n FROM inscriptions")->fetch()['n'];

        // Stats par module
        $mod_stats = $db->query("
            SELECT m.nom, m.icone, m.couleur,
                   COUNT(i.id) as nb_inscrits,
                   SUM(CASE WHEN i.statut='termine' THEN 1 ELSE 0 END) as nb_termines,
                   IFNULL(ROUND(AVG(i.progression),1),0) as prog_moy,
                   COUNT(c.id) as nb_certificats
            FROM modules m
            LEFT JOIN inscriptions i ON m.id = i.module_id
            LEFT JOIN certificats c ON m.id = c.module_id
            GROUP BY m.id
            ORDER BY nb_inscrits DESC
        ")->fetchAll();

        echo json_encode([
            'success' => true,
            'stats' => [
                'total_users' => $total_users,
                'total_inscriptions' => $total_inscriptions,
                'total_termines' => $total_termines,
                'total_certificats' => $total_certificats,
                'prog_moyenne' => $prog_moyenne
            ],
            'modules' => $mod_stats
        ]);
        break;

    // ===== ADMIN - LISTE APPRENANTS =====
    case 'admin_apprenants':
        if (!isLoggedIn()) { echo json_encode(['success' => false, 'message' => 'Accès refusé.']); break; }
        $db = getDB();
        $stmt = $db->prepare("SELECT email FROM users WHERE id = ?");
        $stmt->execute([$_SESSION['user_id']]);
        $u = $stmt->fetch();
        if (!$u || $u['email'] !== 'salomonignebe@gmail.com') { echo json_encode(['success' => false, 'message' => 'Accès refusé.']); break; }

        $apprenants = $db->query("
            SELECT u.id, u.nom, u.prenom, u.email, u.date_inscription,
                   COUNT(DISTINCT i.module_id) as nb_modules,
                   COUNT(DISTINCT CASE WHEN i.statut='termine' THEN i.module_id END) as nb_termines,
                   IFNULL(ROUND(AVG(i.progression),1),0) as prog_moy,
                   COUNT(DISTINCT c.id) as nb_certificats
            FROM users u
            LEFT JOIN inscriptions i ON u.id = i.user_id
            LEFT JOIN certificats c ON u.id = c.user_id
            WHERE u.email != 'salomonignebe@gmail.com'
            GROUP BY u.id
            ORDER BY u.date_inscription DESC
        ")->fetchAll();

        echo json_encode(['success' => true, 'apprenants' => $apprenants]);
        break;

    // ===== ADMIN - DÉTAIL APPRENANT =====
    case 'admin_apprenant_detail':
        if (!isLoggedIn()) { echo json_encode(['success' => false, 'message' => 'Accès refusé.']); break; }
        $db = getDB();
        $chk = $db->prepare("SELECT email FROM users WHERE id = ?");
        $chk->execute([$_SESSION['user_id']]);
        $uu = $chk->fetch();
        if (!$uu || $uu['email'] !== 'salomonignebe@gmail.com') { echo json_encode(['success' => false, 'message' => 'Accès refusé.']); break; }

        $userId = intval($_GET['user_id'] ?? 0);
        $user = $db->prepare("SELECT id, nom, prenom, email, date_inscription FROM users WHERE id = ?");
        $user->execute([$userId]);
        $apprenant = $user->fetch();

        $modules = $db->prepare("
            SELECT m.nom, m.icone, m.couleur, i.progression, i.statut as insc_statut,
                   i.date_inscription as date_insc, c.numero_certificat, c.date_emission
            FROM inscriptions i
            JOIN modules m ON i.module_id = m.id
            LEFT JOIN certificats c ON i.module_id = c.module_id AND i.user_id = c.user_id
            WHERE i.user_id = ?
            ORDER BY i.date_inscription DESC
        ");
        $modules->execute([$userId]);
        $mods = $modules->fetchAll();

        echo json_encode(['success' => true, 'apprenant' => $apprenant, 'modules' => $mods]);
        break;

    // ===== ADMIN - TOUS LES CERTIFICATS =====
    case 'admin_certificats':
        if (!isLoggedIn()) { echo json_encode(['success' => false, 'message' => 'Accès refusé.']); break; }
        $db = getDB();
        $stmt = $db->prepare("SELECT email FROM users WHERE id = ?");
        $stmt->execute([$_SESSION['user_id']]);
        $u = $stmt->fetch();
        if (!$u || $u['email'] !== 'salomonignebe@gmail.com') { echo json_encode(['success' => false, 'message' => 'Accès refusé.']); break; }

        $certs = $db->query("
            SELECT c.numero_certificat, c.date_emission,
                   u.nom, u.prenom, u.email,
                   m.nom as module_nom, m.icone, m.couleur
            FROM certificats c
            JOIN users u ON c.user_id = u.id
            JOIN modules m ON c.module_id = m.id
            ORDER BY c.date_emission DESC
        ")->fetchAll();

        echo json_encode(['success' => true, 'certificats' => $certs]);
        break;

    default:
        echo json_encode(['success' => false, 'message' => 'Action inconnue: ' . $action]);
        break;
}
?>
