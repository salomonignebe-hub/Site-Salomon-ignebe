// ENHEBETech Pro - Application JavaScript
const API = 'php/api.php';
let currentUser = null;
let currentModules = [];
let currentLecons = [];
let currentLeconIndex = 0;
let currentModuleId = null;

// ===== INIT =====
document.addEventListener('DOMContentLoaded', async () => {
  await checkSession();
  loadPage('home');
});

// ===== SESSION =====
async function checkSession() {
  try {
    const res = await fetch(`${API}?action=check_session`);
    const data = await res.json();
    if (data.loggedIn) {
      currentUser = data.user;
      updateNavForUser();
    }
  } catch (e) {}
}

function updateNavForUser() {
  document.getElementById('navGuest').style.display = 'none';
  document.getElementById('navUser').style.display = 'flex';
  const av = document.getElementById('userAvatar');
  if (av && currentUser) {
    av.textContent = (currentUser.prenom[0] + currentUser.nom[0]).toUpperCase();
  }
  const nm = document.getElementById('navUserName');
  if (nm && currentUser) nm.textContent = currentUser.prenom;

  // Afficher bouton admin si email admin
  const adminBtn = document.getElementById('nav-admin');
  if (adminBtn && currentUser && currentUser.email === 'salomonignebe@gmail.com') {
    adminBtn.style.display = 'inline-flex';
  }
}

function updateNavForGuest() {
  document.getElementById('navGuest').style.display = 'flex';
  document.getElementById('navUser').style.display = 'none';
  const adminBtn = document.getElementById('nav-admin');
  if (adminBtn) adminBtn.style.display = 'none';
}

// ===== NAVIGATION =====
function loadPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  const pageEl = document.getElementById(`page-${page}`);
  if (pageEl) pageEl.classList.add('active');

  const navBtn = document.getElementById(`nav-${page}`);
  if (navBtn) navBtn.classList.add('active');

  switch (page) {
    case 'modules': loadModules(); break;
    case 'dashboard': loadDashboard(); break;
    case 'certificats': loadCertificats(); break;
    case 'admin': loadAdmin(); break;
  }

  window.scrollTo(0, 0);
}

// ===== MODULES =====
async function loadModules() {
  const grid = document.getElementById('modulesGrid');
  grid.innerHTML = '<div class="empty-state"><div class="loading-spinner" style="border-color:rgba(79,142,247,0.3);border-top-color:var(--accent);width:40px;height:40px;"></div></div>';

  try {
    const res = await fetch(`${API}?action=get_modules`);
    const data = await res.json();
    currentModules = data.modules || [];
    renderModules(currentModules);
  } catch (e) {
    grid.innerHTML = '<div class="empty-state"><div class="empty-icon">⚠️</div><h3>Erreur de chargement</h3><p>Vérifiez la connexion à la base de données.</p></div>';
  }
}

const moduleContent = {
  1: `<h3>📝 Introduction</h3><p>Microsoft Word est le logiciel de traitement de texte le plus utilisé au monde. Dans ce module, vous allez apprendre à maîtriser cet outil indispensable pour créer des documents professionnels.</p>
<h3>🎯 Ce que vous allez apprendre</h3>
<ul><li>Créer et mettre en forme des documents professionnels</li><li>Utiliser les styles et thèmes pour un rendu soigné</li><li>Insérer des tableaux, images et objets</li><li>Générer automatiquement une table des matières</li><li>Maîtriser le publipostage pour les envois en masse</li><li>Travailler en collaboration avec le suivi des modifications</li></ul>
<h3>💡 Conseils pratiques</h3><p>Prenez le temps de pratiquer chaque fonctionnalité sur des documents réels. La pratique régulière est la clé pour maîtriser Word efficacement. N'hésitez pas à explorer les menus et découvrir les nombreuses options disponibles.</p>`,

  2: `<h3>📊 Introduction</h3><p>Microsoft Excel est le tableur de référence pour l'analyse de données, la gestion financière et la création de tableaux de bord. Ce module vous guidera de débutant à expert.</p>
<h3>🎯 Ce que vous allez apprendre</h3>
<ul><li>Saisir et formater des données efficacement</li><li>Maîtriser les formules et fonctions avancées (RECHERCHEV, SI, SOMME.SI...)</li><li>Créer des graphiques professionnels</li><li>Analyser des données avec les tableaux croisés dynamiques</li><li>Automatiser les tâches avec les macros VBA</li><li>Construire des tableaux de bord interactifs</li></ul>
<h3>💡 Conseils pratiques</h3><p>Excel est un outil puissant dont vous n'utiliserez que 20% des fonctionnalités dans 80% de vos tâches. Concentrez-vous d'abord sur les fonctions les plus utilisées, puis élargissez progressivement vos compétences.</p>`,

  3: `<h3>🎨 Introduction</h3><p>Microsoft PowerPoint vous permet de créer des présentations visuellement percutantes qui captivent votre audience. Ce module vous enseignera les secrets des présentateurs professionnels.</p>
<h3>🎯 Ce que vous allez apprendre</h3>
<ul><li>Concevoir des diapositives visuellement attrayantes</li><li>Appliquer des thèmes et personnaliser les mises en page</li><li>Créer des animations et transitions impactantes</li><li>Intégrer des graphiques, images et vidéos</li><li>Maîtriser les techniques de présentation orale</li><li>Exporter et partager vos présentations</li></ul>
<h3>💡 La règle d'or</h3><p>Une bonne présentation suit la règle 10-20-30 : maximum 10 diapositives, 20 minutes de présentation, police minimum de 30 points. La simplicité est la clé d'une communication efficace.</p>`,

  4: `<h3>🖨️ Introduction</h3><p>Microsoft Publisher est l'outil idéal pour créer des publications professionnelles : flyers, brochures, cartes de visite, newsletters et bien plus encore.</p>
<h3>🎯 Ce que vous allez apprendre</h3>
<ul><li>Concevoir des flyers et affiches attrayants</li><li>Créer des brochures multi-pages professionnelles</li><li>Mettre en page des newsletters et magazines</li><li>Maîtriser la typographie et les couleurs</li><li>Préparer des fichiers pour l'impression professionnelle</li><li>Exporter en PDF haute qualité</li></ul>
<h3>💡 Conseils de design</h3><p>En PAO (Publication Assistée par Ordinateur), moins c'est plus ! Utilisez maximum 2-3 polices par document, respectez une palette de couleurs cohérente et assurez-vous que votre mise en page guide naturellement le regard du lecteur.</p>`,

  5: `<h3>💻 Introduction</h3><p>La programmation web est l'une des compétences les plus demandées sur le marché du travail. Ce module complet vous apprendra à créer des sites et applications web modernes de A à Z.</p>
<h3>🎯 Ce que vous allez apprendre</h3>
<ul><li><strong>HTML5</strong> : Structure sémantique et formulaires</li><li><strong>CSS3</strong> : Mise en page Flexbox, Grid, animations</li><li><strong>JavaScript</strong> : Interactivité, DOM, ES6+, AJAX</li><li><strong>PHP</strong> : Programmation côté serveur</li><li><strong>MySQL</strong> : Bases de données relationnelles</li><li>Déploiement et hébergement web</li></ul>
<h3>💡 Conseils pour apprendre</h3><p>La programmation s'apprend en pratiquant. Après chaque leçon, recréez les exemples de mémoire. Construisez vos propres projets, même simples. La meilleure façon d'apprendre est de casser et réparer du code !</p>`,

  6: `<h3>🤖 Introduction</h3><p>L'Intelligence Artificielle transforme tous les secteurs d'activité. Ce module vous donnera une compréhension solide des concepts, outils et applications de l'IA moderne.</p>
<h3>🎯 Ce que vous allez apprendre</h3>
<ul><li>Fondamentaux du Machine Learning et Deep Learning</li><li>Python pour la data science (NumPy, Pandas, Scikit-learn)</li><li>Réseaux de neurones et TensorFlow/Keras</li><li>Traitement du langage naturel (NLP)</li><li>Vision par ordinateur</li><li>Outils IA no-code et IA générative</li><li>Éthique et IA responsable</li></ul>
<h3>💡 L'ère de l'IA</h3><p>Nous vivons une révolution technologique comparable à l'invention d'internet. Comprendre l'IA n'est plus optionnel pour les professionnels de demain. Ce module vous donnera les bases solides pour évoluer dans ce domaine fascinant.</p>`
};

function renderModules(modules) {
  const grid = document.getElementById('modulesGrid');
  if (!modules.length) {
    grid.innerHTML = '<div class="empty-state"><div class="empty-icon">📚</div><h3>Aucun module disponible</h3></div>';
    return;
  }

  grid.innerHTML = modules.map(m => {
    const prog = parseInt(m.progression) || 0;
    const inscrit = parseInt(m.inscrit) || 0;
    const termine = m.insc_statut === 'termine';

    let btnHtml = '';
    if (termine) {
      btnHtml = `<button class="btn-module btn-completed" onclick="openModule(${m.id})">✅ Terminé - Revoir</button>`;
    } else if (inscrit) {
      btnHtml = `<button class="btn-module btn-continue" onclick="openModule(${m.id})">▶ Continuer la formation</button>`;
    } else {
      btnHtml = `<button class="btn-module btn-enroll" onclick="enrollModule(${m.id})">🚀 S'inscrire maintenant</button>`;
    }

    return `
    <div class="module-card" style="--card-color:${m.couleur}">
      <div class="module-card-header" style="background: linear-gradient(135deg, ${m.couleur}dd, ${m.couleur}88);">
        <div class="module-icon-large">${m.icone}</div>
      </div>
      <div class="module-card-body">
        <h3>${m.nom}</h3>
        <p class="desc">${m.description}</p>
        <div class="module-meta">
          <div class="meta-item">⏱ ${m.duree_heures}h de contenu</div>
          <div class="meta-item">📖 ${m.nb_lecons} leçons</div>
          <div class="meta-item">📊 ${m.niveau}</div>
        </div>
        ${inscrit ? `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-size:13px;color:var(--text-light);font-weight:500;">Progression</span>
          <span style="font-size:13px;font-weight:700;color:var(--accent)">${prog}%</span>
        </div>
        <div class="module-progress-bar">
          <div class="module-progress-fill" style="width:${prog}%"></div>
        </div>` : ''}
        ${btnHtml}
      </div>
    </div>`;
  }).join('');
}

async function enrollModule(moduleId) {
  if (!currentUser) {
    showModal('login');
    return;
  }
  try {
    const res = await fetch(`${API}?action=enroll`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({module_id: moduleId})
    });
    const data = await res.json();
    if (data.success) {
      showToast('Inscription réussie! Bonne formation 🎉', 'success');
      setTimeout(() => openModule(moduleId), 800);
    } else {
      showToast(data.message, 'error');
    }
  } catch (e) { showToast('Erreur de connexion', 'error'); }
}

async function openModule(moduleId) {
  if (!currentUser) { showModal('login'); return; }
  currentModuleId = moduleId;

  try {
    const res = await fetch(`${API}?action=get_lecons&module_id=${moduleId}`);
    const data = await res.json();
    if (!data.success) { showToast(data.message, 'error'); return; }

    currentLecons = data.lecons;
    const module = data.module;

    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page-lecons').classList.add('active');
    document.getElementById('lecon-module-title').textContent = module.nom;

    // Sidebar
    const sidebar = document.getElementById('leconsList');
    sidebar.innerHTML = currentLecons.map((l, i) => `
      <div class="lecon-item ${l.completee ? 'completed' : ''}" onclick="showLecon(${i})" id="lecon-item-${i}">
        <div class="lecon-num">${l.completee ? '✓' : i + 1}</div>
        <div class="lecon-info">
          <h4>${l.titre}</h4>
          <p>${l.duree_minutes} min</p>
        </div>
      </div>
    `).join('');

    // Trouver première leçon non complétée
    const firstIncomplete = currentLecons.findIndex(l => !l.completee);
    showLecon(firstIncomplete >= 0 ? firstIncomplete : 0);
  } catch (e) { showToast('Erreur lors du chargement des leçons', 'error'); }
}

function showLecon(index) {
  currentLeconIndex = index;
  const lecon = currentLecons[index];
  if (!lecon) return;

  document.querySelectorAll('.lecon-item').forEach((el, i) => {
    el.classList.toggle('active', i === index);
  });

  document.getElementById('lecon-title').textContent = lecon.titre;
  document.getElementById('lecon-duration').textContent = `Durée estimée : ${lecon.duree_minutes} minutes`;

  const module = currentModules.find(m => m.id == currentModuleId);
  const content = moduleContent[currentModuleId] || `<p>${lecon.titre}</p><p>Contenu de cette leçon en cours de développement. Merci de pratiquer avec les exercices fournis par votre formateur.</p>`;

  document.getElementById('lecon-content').innerHTML = `
    <div style="background:linear-gradient(135deg,rgba(79,142,247,0.1),rgba(124,58,237,0.1));border-radius:12px;padding:20px;margin-bottom:24px;border-left:4px solid var(--accent);">
      <strong style="color:var(--accent);">Leçon ${index + 1} / ${currentLecons.length}</strong>
      <h2 style="color:var(--primary);margin-top:8px;font-size:24px;">${lecon.titre}</h2>
    </div>
    ${content}
    <div style="margin-top:32px;padding:20px;background:#fff8e1;border-radius:12px;border-left:4px solid var(--gold);">
      <strong>💡 À retenir :</strong> Cette leçon fait partie du module <em>${module?.nom || ''}</em>. 
      Assurez-vous de bien comprendre chaque concept avant de passer à la suite.
    </div>`;

  // Navigation buttons
  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');
  const completeBtn = document.getElementById('btn-complete');

  prevBtn.style.display = index > 0 ? 'block' : 'none';
  nextBtn.style.display = index < currentLecons.length - 1 ? 'block' : 'none';
  completeBtn.style.display = !lecon.completee ? 'block' : 'none';

  if (lecon.completee) {
    nextBtn.style.display = 'block';
  }

  document.getElementById('lecons-content-area').scrollTo(0, 0);
}

async function completeLecon() {
  const lecon = currentLecons[currentLeconIndex];
  if (!lecon) return;

  try {
    const res = await fetch(`${API}?action=complete_lecon`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({lecon_id: lecon.id, module_id: currentModuleId})
    });
    const data = await res.json();
    if (data.success) {
      currentLecons[currentLeconIndex].completee = 1;
      const item = document.getElementById(`lecon-item-${currentLeconIndex}`);
      if (item) {
        item.classList.add('completed');
        item.querySelector('.lecon-num').textContent = '✓';
      }
      document.getElementById('btn-complete').style.display = 'none';
      showToast(`Leçon complétée! Progression: ${data.progression}%`, 'success');

      if (data.statut === 'termine') {
        setTimeout(() => {
          showCertificateAlert(data.certificat);
        }, 1500);
      } else if (currentLeconIndex < currentLecons.length - 1) {
        setTimeout(() => showLecon(currentLeconIndex + 1), 800);
      }
    }
  } catch (e) { showToast('Erreur lors de la validation', 'error'); }
}

function showCertificateAlert(certNumber) {
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:5000;display:flex;align-items:center;justify-content:center;';
  overlay.innerHTML = `
    <div style="background:white;border-radius:24px;padding:50px;text-align:center;max-width:480px;width:90%;animation:toastIn 0.4s ease;">
      <div style="font-size:80px;margin-bottom:20px;">🏆</div>
      <h2 style="color:var(--primary);font-size:28px;font-weight:800;margin-bottom:12px;">Félicitations!</h2>
      <p style="color:var(--text-light);font-size:16px;margin-bottom:24px;">Vous avez terminé ce module avec succès. Votre certificat est disponible!</p>
      <p style="background:var(--light-bg);padding:12px;border-radius:10px;font-family:monospace;color:var(--accent);font-weight:700;margin-bottom:24px;">${certNumber}</p>
      <div style="display:flex;gap:12px;justify-content:center;">
        <button onclick="this.closest('div[style]').remove();loadPage('certificats')" style="background:linear-gradient(135deg,var(--gold),#d97706);color:white;border:none;padding:14px 28px;border-radius:12px;font-family:Outfit,sans-serif;font-size:15px;font-weight:700;cursor:pointer;">🎓 Voir mon certificat</button>
        <button onclick="this.closest('div[style]').remove()" style="background:var(--light-bg);color:var(--text);border:none;padding:14px 28px;border-radius:12px;font-family:Outfit,sans-serif;font-size:15px;cursor:pointer;">Fermer</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
}

// ===== DASHBOARD =====
async function loadDashboard() {
  if (!currentUser) { loadPage('modules'); showModal('login'); return; }

  try {
    const [statsRes, modulesRes] = await Promise.all([
      fetch(`${API}?action=get_stats`),
      fetch(`${API}?action=my_modules`)
    ]);
    const statsData = await statsRes.json();
    const modulesData = await modulesRes.json();

    if (statsData.success) {
      const s = statsData.stats;
      document.getElementById('stat-inscrits').textContent = s.total_inscrits;
      document.getElementById('stat-termines').textContent = s.modules_termines;
      document.getElementById('stat-progression').textContent = Math.round(s.progression_moyenne) + '%';
      document.getElementById('stat-certs').textContent = s.certificats;
    }

    document.getElementById('dashUserName').textContent = currentUser.prenom + ' ' + currentUser.nom;

    const container = document.getElementById('dashModules');
    if (modulesData.success && modulesData.modules.length > 0) {
      container.innerHTML = modulesData.modules.map(m => {
        const prog = parseInt(m.progression) || 0;
        const termine = m.insc_statut === 'termine';
        return `
        <div style="background:white;border-radius:16px;padding:20px;border:1px solid var(--border);box-shadow:var(--card-shadow);display:flex;align-items:center;gap:16px;cursor:pointer;transition:var(--transition);" onmouseover="this.style.transform='translateY(-3px)'" onmouseout="this.style.transform=''" onclick="openModule(${m.id})">
          <div style="width:52px;height:52px;background:${m.couleur};border-radius:14px;display:flex;align-items:center;justify-content:center;font-weight:800;color:white;font-size:18px;flex-shrink:0;">${m.icone}</div>
          <div style="flex:1;">
            <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:8px;">
              <h4 style="font-weight:700;font-size:16px;">${m.nom}</h4>
              <span style="font-size:13px;font-weight:700;color:${termine ? 'var(--success)' : 'var(--accent)'};">${termine ? '✅ Terminé' : prog + '%'}</span>
            </div>
            <div style="height:6px;background:var(--border);border-radius:50px;overflow:hidden;">
              <div style="height:100%;width:${prog}%;background:linear-gradient(90deg,var(--accent),var(--accent2));border-radius:50px;transition:width 0.8s;"></div>
            </div>
            ${m.numero_certificat ? `<p style="font-size:12px;color:var(--gold);margin-top:6px;font-weight:600;">🏆 Certificat: ${m.numero_certificat}</p>` : ''}
          </div>
        </div>`;
      }).join('');
    } else {
      container.innerHTML = '<div class="empty-state" style="padding:40px;"><div class="empty-icon">📚</div><h3>Aucun module en cours</h3><p>Inscrivez-vous à un module pour commencer!</p><button class="btn-hero-primary" onclick="loadPage(\'modules\')" style="margin-top:16px;font-family:Outfit,sans-serif;">Explorer les modules</button></div>';
    }
  } catch (e) {}
}

// ===== CERTIFICATS =====
async function loadCertificats() {
  if (!currentUser) { loadPage('modules'); showModal('login'); return; }

  try {
    const res = await fetch(`${API}?action=get_certificats`);
    const data = await res.json();
    const grid = document.getElementById('certGrid');

    if (data.success && data.certificats.length > 0) {
      grid.innerHTML = data.certificats.map(c => `
        <div class="cert-card">
          <div class="cert-card-header" style="background:linear-gradient(135deg,var(--primary),#1a2855);">
            <h3>${c.module_nom}</h3>
            <p class="cert-number">${c.numero_certificat}</p>
            <div class="cert-icon">🏆</div>
          </div>
          <div class="cert-card-body">
            <p class="cert-date">📅 Délivré le ${new Date(c.date_emission).toLocaleDateString('fr-FR', {day:'numeric',month:'long',year:'numeric'})}</p>
            <button class="btn-download" onclick="downloadCertificat('${c.numero_certificat}','${c.module_nom}','${c.nom}','${c.prenom}','${c.date_emission}','${c.couleur}','${c.icone}')">
              ⬇️ Télécharger le certificat
            </button>
          </div>
        </div>
      `).join('');
    } else {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <div class="empty-icon">🏆</div>
          <h3>Aucun certificat encore</h3>
          <p>Complétez un module de formation pour obtenir votre certificat ENHEBETech Pro.</p>
          <button class="btn-hero-primary" onclick="loadPage('modules')" style="margin-top:24px;font-family:Outfit,sans-serif;border:none;padding:14px 32px;cursor:pointer;">Commencer ma formation</button>
        </div>`;
    }
  } catch (e) {}
}

function downloadCertificat(numCert, moduleName, nom, prenom, dateEmission, couleur, icone) {
  const certEl = document.getElementById('certificatePrint');
  certEl.style.display = 'block';

  const date = new Date(dateEmission).toLocaleDateString('fr-FR', {day:'numeric', month:'long', year:'numeric'});

  document.getElementById('cert-recipient').textContent = prenom + ' ' + nom.toUpperCase();
  document.getElementById('cert-module').textContent = moduleName;
  document.getElementById('cert-number').textContent = numCert;
  document.getElementById('cert-date-text').textContent = date;
  document.getElementById('cert-module-icon').style.background = couleur;
  document.getElementById('cert-module-icon').textContent = icone;
}

function closeCertificate() {
  document.getElementById('certificatePrint').style.display = 'none';
}

function printCertificate() {
  window.print();
}

// ===== AUTH MODALS =====
function showModal(type) {
  document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
  const modal = document.getElementById(`modal-${type}`);
  if (modal) modal.classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

// Close modal on overlay click
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
  }
});

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const btn = document.getElementById('login-btn');
  btn.innerHTML = '<span class="loading-spinner"></span>';
  btn.disabled = true;

  try {
    const res = await fetch(`${API}?action=login`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email, password})
    });
    const data = await res.json();
    if (data.success) {
      currentUser = data.user;
      updateNavForUser();
      closeModal('modal-login');
      showToast(`Bienvenue, ${currentUser.prenom}! 👋`, 'success');
      loadPage('dashboard');
    } else {
      showToast(data.message, 'error');
    }
  } catch (e) { showToast('Erreur de connexion au serveur', 'error'); }

  btn.innerHTML = 'Se connecter';
  btn.disabled = false;
}

async function handleRegister(e) {
  e.preventDefault();
  const nom = document.getElementById('reg-nom').value;
  const prenom = document.getElementById('reg-prenom').value;
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;
  const btn = document.getElementById('reg-btn');
  btn.innerHTML = '<span class="loading-spinner"></span>';
  btn.disabled = true;

  try {
    const res = await fetch(`${API}?action=register`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({nom, prenom, email, password})
    });
    const data = await res.json();
    if (data.success) {
      currentUser = data.user;
      updateNavForUser();
      closeModal('modal-register');
      showToast(`Bienvenue sur ENHEBETech Pro, ${currentUser.prenom}! 🎉`, 'success');
      loadPage('modules');
    } else {
      showToast(data.message, 'error');
    }
  } catch (e) { showToast('Erreur de connexion au serveur', 'error'); }

  btn.innerHTML = "S'inscrire gratuitement";
  btn.disabled = false;
}

async function handleLogout() {
  await fetch(`${API}?action=logout`);
  currentUser = null;
  updateNavForGuest();
  showToast('Déconnexion réussie. À bientôt!', 'info');
  loadPage('home');
}

// ===== TOAST NOTIFICATIONS =====
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type]}</span><span class="toast-text">${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity 0.3s'; setTimeout(() => toast.remove(), 300); }, 4000);
}
