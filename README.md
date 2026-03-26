# ENHEBETech Pro — Guide d'installation

## 📋 Prérequis
- PHP 7.4 ou supérieur
- MySQL 5.7 ou supérieur (ou MariaDB)
- Serveur web : Apache, Nginx, ou XAMPP/WAMP/MAMP
- Navigateur web moderne

---

## 🚀 Installation

### Étape 1 — Préparer la base de données
1. Ouvrez **phpMyAdmin** ou votre client MySQL
2. Importez le fichier `sql/database.sql` :
   - Dans phpMyAdmin → Importer → Choisir le fichier → `sql/database.sql`
   - Ou via terminal : `mysql -u root -p < sql/database.sql`

### Étape 2 — Configurer la connexion
Ouvrez le fichier `php/config.php` et modifiez ces lignes :

```php
define('DB_HOST', 'localhost');      // Hôte MySQL
define('DB_USER', 'root');           // Votre utilisateur MySQL
define('DB_PASS', '');               // Votre mot de passe MySQL
define('DB_NAME', 'enhebetech');     // Nom de la base (ne pas changer)
define('SITE_URL', 'http://localhost/enhebetech'); // URL de votre site
```

### Étape 3 — Déployer les fichiers
Copiez tout le dossier `enhebetech/` dans :
- **XAMPP** : `C:/xampp/htdocs/enhebetech/`
- **WAMP** : `C:/wamp64/www/enhebetech/`
- **Linux/Apache** : `/var/www/html/enhebetech/`
- **Serveur web** : Votre répertoire public (public_html, www, etc.)

### Étape 4 — Accéder à l'application
Ouvrez votre navigateur et accédez à :
```
http://localhost/enhebetech/
```

---

## 📁 Structure des fichiers

```
enhebetech/
├── index.html          ← Page principale (interface)
├── css/
│   └── style.css       ← Styles de l'application
├── js/
│   └── app.js          ← Logique JavaScript
├── php/
│   ├── config.php      ← Configuration & connexion DB
│   └── api.php         ← API backend (toutes les fonctions)
├── sql/
│   └── database.sql    ← Structure + données initiales
└── README.md           ← Ce fichier
```

---

## ✨ Fonctionnalités

### Pour les apprenants
- ✅ Inscription et connexion sécurisées
- ✅ Catalogue de 6 modules de formation
- ✅ 81 leçons structurées
- ✅ Suivi de progression en temps réel
- ✅ Tableau de bord personnel
- ✅ Certificats téléchargeables et imprimables

### Modules disponibles
| Module | Leçons | Durée |
|--------|--------|-------|
| Microsoft Word | 12 | 15h |
| Microsoft Excel | 15 | 18h |
| Microsoft PowerPoint | 10 | 12h |
| Microsoft Publisher | 8 | 10h |
| Programmation Web | 20 | 25h |
| Intelligence Artificielle | 16 | 20h |

---

## 🔧 Personnalisation

### Modifier le nom de l'organisation
Dans `php/config.php` :
```php
define('SITE_NAME', 'ENHEBETech Pro'); // ← Modifier ici
```

### Ajouter des modules
Insérez dans la table `modules` via phpMyAdmin ou MySQL.

### Ajouter des leçons
Insérez dans la table `lecons` en référençant le bon `module_id`.

---

## 🔒 Sécurité
- Mots de passe hashés avec `password_hash()` (bcrypt)
- Requêtes préparées (protection injection SQL)
- Sessions PHP sécurisées

---

## 📞 Support
**ENHEBETech Pro**
Pour toute assistance technique, contactez l'équipe ENHEBETech.

---

*© 2024 ENHEBETech Pro — Plateforme de Formation Numérique Professionnelle*
