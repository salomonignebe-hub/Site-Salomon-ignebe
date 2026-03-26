-- ENHEBETech Pro - Base de données
CREATE DATABASE IF NOT EXISTS enhebetech CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE enhebetech;

-- Table des utilisateurs
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    mot_de_passe VARCHAR(255) NOT NULL,
    photo VARCHAR(255) DEFAULT NULL,
    date_inscription DATETIME DEFAULT CURRENT_TIMESTAMP,
    statut ENUM('actif','inactif') DEFAULT 'actif'
);

-- Table des modules
CREATE TABLE IF NOT EXISTS modules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    description TEXT,
    icone VARCHAR(50),
    couleur VARCHAR(20),
    duree_heures INT DEFAULT 10,
    niveau VARCHAR(50) DEFAULT 'Débutant',
    nb_lecons INT DEFAULT 0,
    actif TINYINT(1) DEFAULT 1
);

-- Table des leçons
CREATE TABLE IF NOT EXISTS lecons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    module_id INT NOT NULL,
    titre VARCHAR(200) NOT NULL,
    contenu LONGTEXT,
    ordre INT DEFAULT 1,
    duree_minutes INT DEFAULT 30,
    FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE
);

-- Table des inscriptions aux modules
CREATE TABLE IF NOT EXISTS inscriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    module_id INT NOT NULL,
    date_inscription DATETIME DEFAULT CURRENT_TIMESTAMP,
    progression INT DEFAULT 0,
    statut ENUM('en_cours','termine') DEFAULT 'en_cours',
    date_fin DATETIME DEFAULT NULL,
    UNIQUE KEY unique_inscription (user_id, module_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE
);

-- Table des progressions par leçon
CREATE TABLE IF NOT EXISTS progression_lecons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    lecon_id INT NOT NULL,
    completee TINYINT(1) DEFAULT 0,
    date_completion DATETIME DEFAULT NULL,
    UNIQUE KEY unique_progression (user_id, lecon_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (lecon_id) REFERENCES lecons(id) ON DELETE CASCADE
);

-- Table des certificats
CREATE TABLE IF NOT EXISTS certificats (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    module_id INT NOT NULL,
    numero_certificat VARCHAR(50) UNIQUE NOT NULL,
    date_emission DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE
);

-- Compte administrateur
INSERT INTO users (nom, prenom, email, mot_de_passe, statut) VALUES
('IGNEBE', 'Salomon', 'salomonignebe@gmail.com', 'Salomon2026', 'actif');

-- Insertion des modules
INSERT INTO modules (nom, description, icone, couleur, duree_heures, niveau, nb_lecons) VALUES
('Microsoft Word', 'Maîtrisez le traitement de texte professionnel : mise en forme, styles, tableaux, publipostage et bien plus encore.', 'W', '#185ABD', 15, 'Débutant à Avancé', 12),
('Microsoft Excel', 'Devenez expert en tableur : formules, fonctions, tableaux croisés dynamiques, graphiques et macros VBA.', 'X', '#107C41', 18, 'Débutant à Expert', 15),
('Microsoft PowerPoint', 'Créez des présentations percutantes : animations, transitions, design professionnel et techniques de présentation orale.', 'P', '#D24726', 12, 'Débutant à Avancé', 10),
('Microsoft Publisher', 'Concevez des publications professionnelles : flyers, brochures, newsletters et supports marketing de qualité.', 'Pb', '#077568', 10, 'Débutant à Intermédiaire', 8),
('Programmation Web', 'Apprenez HTML, CSS, JavaScript et PHP pour créer des sites web dynamiques et modernes de A à Z.', '</>', '#6C3CE4', 25, 'Débutant à Avancé', 20),
('Intelligence Artificielle', 'Explorez le monde de l\'IA : machine learning, deep learning, outils IA et applications pratiques.', 'AI', '#FF6B35', 20, 'Intermédiaire à Expert', 16);

-- Insertion des leçons pour Word
INSERT INTO lecons (module_id, titre, contenu, ordre, duree_minutes) VALUES
(1, 'Introduction à Microsoft Word', 'Découverte de l\'interface et des fonctionnalités de base de Word.', 1, 45),
(1, 'Mise en forme du texte', 'Polices, tailles, styles gras, italique, souligné et couleurs.', 2, 60),
(1, 'Styles et thèmes', 'Application de styles prédéfinis et création de thèmes personnalisés.', 3, 60),
(1, 'Tableaux et listes', 'Création et mise en forme de tableaux et listes à puces.', 4, 75),
(1, 'Insertion d\'images et objets', 'Intégration et gestion des images, formes et SmartArt.', 5, 60),
(1, 'En-têtes, pieds de page et numérotation', 'Configuration des en-têtes, pieds de page et numéros de page.', 6, 45),
(1, 'Table des matières automatique', 'Génération automatique de la table des matières.', 7, 60),
(1, 'Publipostage', 'Création de courriers en série avec fusion de données.', 8, 90),
(1, 'Révision et suivi des modifications', 'Utilisation des outils de révision collaborative.', 9, 45),
(1, 'Modèles et documents maîtres', 'Création et utilisation de modèles professionnels.', 10, 60),
(1, 'Macros Word', 'Introduction aux macros pour automatiser les tâches répétitives.', 11, 75),
(1, 'Projet final Word', 'Création d\'un document professionnel complet.', 12, 120);

-- Leçons Excel
INSERT INTO lecons (module_id, titre, contenu, ordre, duree_minutes) VALUES
(2, 'Interface et navigation Excel', 'Découverte de l\'interface, classeurs, feuilles et navigation.', 1, 45),
(2, 'Saisie et formatage des données', 'Types de données, formats de cellules et mise en forme.', 2, 60),
(2, 'Formules de base', 'Opérations arithmétiques et références de cellules.', 3, 75),
(2, 'Fonctions mathématiques', 'SOMME, MOYENNE, MIN, MAX, ARRONDI et autres.', 4, 60),
(2, 'Fonctions logiques', 'SI, ET, OU, SIERREUR et fonctions conditionnelles.', 5, 75),
(2, 'Fonctions de recherche', 'RECHERCHEV, RECHERCHEH, INDEX, EQUIV.', 6, 90),
(2, 'Fonctions de texte et date', 'Manipulation des chaînes de texte et des dates.', 7, 60),
(2, 'Mise en forme conditionnelle', 'Mise en valeur automatique des données selon critères.', 8, 60),
(2, 'Graphiques et visualisation', 'Création et personnalisation de graphiques professionnels.', 9, 75),
(2, 'Tableaux croisés dynamiques', 'Analyse et synthèse de grandes quantités de données.', 10, 90),
(2, 'Filtres et tris avancés', 'Filtres automatiques, avancés et segments.', 11, 60),
(2, 'Protection et partage', 'Sécurisation et partage de classeurs.', 12, 45),
(2, 'Introduction aux macros VBA', 'Enregistrement et modification de macros simples.', 13, 90),
(2, 'Tableaux de bord dynamiques', 'Création de dashboards interactifs.', 14, 120),
(2, 'Projet final Excel', 'Réalisation d\'un tableau de bord complet.', 15, 150);

-- Leçons PowerPoint
INSERT INTO lecons (module_id, titre, contenu, ordre, duree_minutes) VALUES
(3, 'Interface PowerPoint', 'Découverte de l\'interface et des modes d\'affichage.', 1, 45),
(3, 'Création de diapositives', 'Ajout, suppression et organisation des diapositives.', 2, 60),
(3, 'Mise en page et thèmes', 'Application de thèmes et personnalisation des mises en page.', 3, 60),
(3, 'Textes et typographie', 'Mise en forme avancée des textes et listes.', 4, 45),
(3, 'Images et médias', 'Insertion d\'images, vidéos, icônes et sons.', 5, 60),
(3, 'Formes et SmartArt', 'Création de schémas et diagrammes visuels.', 6, 75),
(3, 'Animations', 'Application d\'animations pour dynamiser les présentations.', 7, 90),
(3, 'Transitions entre diapositives', 'Effets de transition professionnels.', 8, 45),
(3, 'Graphiques dans PowerPoint', 'Insertion et personnalisation de graphiques.', 9, 60),
(3, 'Techniques de présentation', 'Conseils pour une présentation orale efficace.', 10, 60);

-- Leçons Publisher
INSERT INTO lecons (module_id, titre, contenu, ordre, duree_minutes) VALUES
(4, 'Introduction à Publisher', 'Découverte de l\'interface et des concepts de PAO.', 1, 45),
(4, 'Gabarits et modèles', 'Utilisation et personnalisation des gabarits.', 2, 60),
(4, 'Cadres texte et typo', 'Gestion des cadres texte et typographie avancée.', 3, 75),
(4, 'Images et graphismes', 'Intégration et gestion des éléments visuels.', 4, 60),
(4, 'Création de flyers', 'Conception de flyers professionnels attractifs.', 5, 90),
(4, 'Brochures et dépliants', 'Mise en page de brochures multi-pages.', 6, 90),
(4, 'Newsletters et magazines', 'Création de newsletters et mises en page complexes.', 7, 90),
(4, 'Impression et export', 'Paramètres d\'impression et export PDF professionnel.', 8, 60);

-- Leçons Programmation Web
INSERT INTO lecons (module_id, titre, contenu, ordre, duree_minutes) VALUES
(5, 'HTML - Les bases', 'Structure d\'une page web, balises essentielles, sémantique.', 1, 60),
(5, 'HTML - Formulaires et tableaux', 'Création de formulaires interactifs et tableaux.', 2, 75),
(5, 'CSS - Sélecteurs et propriétés', 'Ciblage des éléments et propriétés de style fondamentales.', 3, 90),
(5, 'CSS - Mise en page Flexbox', 'Disposition flexible et responsive avec Flexbox.', 4, 90),
(5, 'CSS - Grid Layout', 'Mise en page avancée avec CSS Grid.', 5, 90),
(5, 'CSS - Animations et transitions', 'Création d\'animations CSS dynamiques.', 6, 75),
(5, 'JavaScript - Bases', 'Variables, fonctions, conditions et boucles.', 7, 90),
(5, 'JavaScript - DOM', 'Manipulation du Document Object Model.', 8, 90),
(5, 'JavaScript - Événements et AJAX', 'Gestion des événements et requêtes asynchrones.', 9, 90),
(5, 'JavaScript - ES6+', 'Nouvelles fonctionnalités modernes de JavaScript.', 10, 75),
(5, 'PHP - Introduction', 'Bases du PHP côté serveur, variables et syntaxe.', 11, 90),
(5, 'PHP - Bases de données MySQL', 'Connexion et requêtes SQL avec PHP.', 12, 120),
(5, 'PHP - Sessions et sécurité', 'Authentification, sessions et sécurisation des applications.', 13, 90),
(5, 'Projet web complet - Frontend', 'Réalisation d\'une interface web responsive.', 14, 150),
(5, 'Projet web complet - Backend', 'Connexion frontend/backend avec base de données.', 15, 180),
(5, 'Déploiement et hébergement', 'Mise en ligne d\'une application web.', 16, 90),
(5, 'Introduction aux frameworks', 'Découverte de Bootstrap, Vue.js et Laravel.', 17, 90),
(5, 'APIs REST', 'Création et consommation d\'APIs RESTful.', 18, 120),
(5, 'Sécurité web', 'Protection contre XSS, CSRF, injections SQL.', 19, 90),
(5, 'Projet final Web', 'Développement d\'une application web complète.', 20, 240);

-- Leçons Intelligence Artificielle
INSERT INTO lecons (module_id, titre, contenu, ordre, duree_minutes) VALUES
(6, 'Introduction à l\'IA', 'Histoire, concepts fondamentaux et panorama de l\'IA.', 1, 60),
(6, 'Machine Learning - Concepts', 'Apprentissage supervisé, non supervisé et par renforcement.', 2, 90),
(6, 'Python pour l\'IA', 'Bases de Python, NumPy, Pandas pour la data science.', 3, 120),
(6, 'Visualisation de données', 'Matplotlib, Seaborn et visualisation des données.', 4, 90),
(6, 'Algorithmes de classification', 'Régression logistique, SVM, arbres de décision.', 5, 120),
(6, 'Réseaux de neurones', 'Perceptron, backpropagation et réseaux multi-couches.', 6, 120),
(6, 'Deep Learning avec TensorFlow', 'Création de modèles de deep learning.', 7, 150),
(6, 'Traitement du langage (NLP)', 'Analyse de texte, sentiment analysis et chatbots.', 8, 120),
(6, 'Vision par ordinateur', 'Traitement d\'images et reconnaissance visuelle.', 9, 120),
(6, 'Outils IA no-code', 'ChatGPT, Midjourney, Copilot et autres outils pratiques.', 10, 90),
(6, 'IA générative', 'Comprendre et utiliser les modèles génératifs.', 11, 90),
(6, 'IA en entreprise', 'Applications business et automatisation par l\'IA.', 12, 90),
(6, 'Éthique et IA responsable', 'Biais algorithmiques, RGPD et IA éthique.', 13, 60),
(6, 'Projet IA - Classification', 'Réalisation d\'un modèle de classification complet.', 14, 180),
(6, 'Projet IA - Application NLP', 'Développement d\'une application de traitement de texte.', 15, 180),
(6, 'Présentation finale et certification', 'Évaluation finale et obtention du certificat.', 16, 90);
