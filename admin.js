// ENHEBETech Pro — Admin Panel JS
let allApprenants = [];

// ===== CHARGER PAGE ADMIN =====
async function loadAdmin() {
  // Vérifier droits admin
  try {
    const chk = await fetch(`${API}?action=is_admin`);
    const data = await chk.json();
    if (!data.isAdmin) {
      loadPage('home');
      showToast('Accès réservé à l\'administrateur.', 'error');
      return;
    }
  } catch (e) { return; }

  await Promise.all([loadAdminStats(), loadAdminApprenants(), loadAdminCertificats()]);
}

// ===== STATS GLOBALES =====
async function loadAdminStats() {
  try {
    const res = await fetch(`${API}?action=admin_stats`);
    const data = await res.json();
    if (!data.success) return;

    document.getElementById('as-users').textContent = data.stats.total_users;
    document.getElementById('as-inscriptions').textContent = data.stats.total_inscriptions;
    document.getElementById('as-termines').textContent = data.stats.total_termines;
    document.getElementById('as-certs').textContent = data.stats.total_certificats;
    document.getElementById('as-prog').textContent = data.stats.prog_moyenne + '%';

    // Tableau modules
    const tbody = document.getElementById('adminModuleTbody');
    if (!data.modules.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="padding:30px;text-align:center;color:var(--text-light);">Aucune donnée</td></tr>';
      return;
    }

    tbody.innerHTML = data.modules.map(m => {
      const taux = m.nb_inscrits > 0 ? Math.round((m.nb_termines / m.nb_inscrits) * 100) : 0;
      const barColor = taux >= 80 ? 'var(--success)' : taux >= 50 ? 'var(--accent)' : 'var(--gold)';
      return `
      <tr style="border-bottom:1px solid var(--border);transition:background 0.2s;" onmouseover="this.style.background='#f8faff'" onmouseout="this.style.background=''">
        <td style="padding:16px 20px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <div style="width:40px;height:40px;background:${m.couleur};border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:800;color:white;font-size:14px;flex-shrink:0;">${m.icone}</div>
            <span style="font-weight:600;font-size:15px;">${m.nom}</span>
          </div>
        </td>
        <td style="padding:16px 20px;text-align:center;font-size:20px;font-weight:800;color:var(--primary);">${m.nb_inscrits}</td>
        <td style="padding:16px 20px;text-align:center;">
          <span style="background:rgba(16,185,129,0.12);color:var(--success);padding:4px 14px;border-radius:50px;font-weight:700;font-size:14px;">${m.nb_termines}</span>
        </td>
        <td style="padding:16px 20px;text-align:center;">
          <span style="background:rgba(245,158,11,0.12);color:var(--gold);padding:4px 14px;border-radius:50px;font-weight:700;font-size:14px;">🏆 ${m.nb_certificats}</span>
        </td>
        <td style="padding:16px 20px;text-align:center;font-weight:700;font-size:16px;color:var(--accent);">${m.prog_moy}%</td>
        <td style="padding:16px 28px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="flex:1;height:8px;background:var(--border);border-radius:50px;overflow:hidden;">
              <div style="height:100%;width:${taux}%;background:${barColor};border-radius:50px;transition:width 1s;"></div>
            </div>
            <span style="font-size:13px;font-weight:700;color:${barColor};min-width:36px;">${taux}%</span>
          </div>
        </td>
      </tr>`;
    }).join('');
  } catch (e) { console.error(e); }
}

// ===== APPRENANTS =====
async function loadAdminApprenants() {
  try {
    const res = await fetch(`${API}?action=admin_apprenants`);
    const data = await res.json();
    if (!data.success) return;
    allApprenants = data.apprenants;
    renderApprenants(allApprenants);
  } catch (e) { console.error(e); }
}

function renderApprenants(list) {
  const tbody = document.getElementById('adminApprenantTbody');
  document.getElementById('apprenantCount').textContent = `${list.length} apprenant(s)`;

  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="9" style="padding:50px;text-align:center;">
      <div style="font-size:48px;margin-bottom:12px;">👥</div>
      <p style="color:var(--text-light);font-size:15px;">Aucun apprenant inscrit pour l'instant.</p>
    </td></tr>`;
    return;
  }

  tbody.innerHTML = list.map((a, i) => {
    const prog = parseFloat(a.prog_moy) || 0;
    const progColor = prog >= 80 ? 'var(--success)' : prog >= 50 ? 'var(--accent)' : 'var(--gold)';
    const date = new Date(a.date_inscription).toLocaleDateString('fr-FR', {day:'2-digit', month:'short', year:'numeric'});
    return `
    <tr style="border-bottom:1px solid var(--border);transition:background 0.2s;" onmouseover="this.style.background='#f8faff'" onmouseout="this.style.background=''">
      <td style="padding:14px 20px;font-size:13px;color:var(--text-light);font-weight:600;">${i + 1}</td>
      <td style="padding:14px 20px;">
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:36px;height:36px;background:linear-gradient(135deg,var(--accent),var(--accent2));border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:13px;flex-shrink:0;">${(a.prenom[0]+a.nom[0]).toUpperCase()}</div>
          <div>
            <div style="font-weight:700;font-size:14px;">${a.prenom} ${a.nom}</div>
          </div>
        </div>
      </td>
      <td style="padding:14px 20px;font-size:13px;color:var(--text-light);">${a.email}</td>
      <td style="padding:14px 20px;text-align:center;font-weight:800;font-size:18px;color:var(--primary);">${a.nb_modules}</td>
      <td style="padding:14px 20px;text-align:center;">
        <span style="background:rgba(16,185,129,0.1);color:var(--success);padding:3px 12px;border-radius:50px;font-weight:700;font-size:13px;">${a.nb_termines}</span>
      </td>
      <td style="padding:14px 20px;text-align:center;">
        <div style="display:flex;align-items:center;gap:6px;justify-content:center;">
          <div style="width:60px;height:6px;background:var(--border);border-radius:50px;overflow:hidden;">
            <div style="height:100%;width:${prog}%;background:${progColor};border-radius:50px;"></div>
          </div>
          <span style="font-size:13px;font-weight:700;color:${progColor};">${prog}%</span>
        </div>
      </td>
      <td style="padding:14px 20px;text-align:center;">
        <span style="background:rgba(245,158,11,0.1);color:var(--gold);padding:3px 12px;border-radius:50px;font-weight:700;font-size:13px;">🏆 ${a.nb_certificats}</span>
      </td>
      <td style="padding:14px 20px;text-align:center;font-size:12px;color:var(--text-light);">${date}</td>
      <td style="padding:14px 20px;text-align:center;">
        <button onclick="showApprenantDetail(${a.id})" style="background:linear-gradient(135deg,var(--accent),var(--accent2));color:white;border:none;padding:7px 16px;border-radius:8px;font-family:Outfit,sans-serif;font-size:13px;font-weight:600;cursor:pointer;transition:var(--transition);" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform=''">Voir</button>
      </td>
    </tr>`;
  }).join('');
}

function filterApprenants() {
  const q = document.getElementById('searchApprenant').value.toLowerCase();
  const filtered = allApprenants.filter(a =>
    (a.nom + ' ' + a.prenom + ' ' + a.email).toLowerCase().includes(q)
  );
  renderApprenants(filtered);
}

// ===== DÉTAIL APPRENANT =====
async function showApprenantDetail(userId) {
  showModal('apprenant-detail');
  document.getElementById('apprenant-detail-content').innerHTML = '<div style="text-align:center;padding:40px;"><div class="loading-spinner" style="border-color:rgba(79,142,247,0.3);border-top-color:var(--accent);width:40px;height:40px;margin:0 auto;"></div></div>';

  try {
    const res = await fetch(`${API}?action=admin_apprenant_detail&user_id=${userId}`);
    const data = await res.json();
    if (!data.success) return;

    const a = data.apprenant;
    const mods = data.modules;
    const dateInsc = new Date(a.date_inscription).toLocaleDateString('fr-FR', {day:'numeric', month:'long', year:'numeric'});

    const modsHtml = mods.length ? mods.map(m => {
      const prog = parseInt(m.progression) || 0;
      const termine = m.insc_statut === 'termine';
      const dateM = new Date(m.date_insc).toLocaleDateString('fr-FR', {day:'2-digit', month:'short', year:'numeric'});
      return `
      <div style="display:flex;align-items:center;gap:12px;padding:14px;border:1px solid var(--border);border-radius:12px;margin-bottom:10px;background:var(--light-bg);">
        <div style="width:44px;height:44px;background:${m.couleur};border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:800;color:white;font-size:15px;flex-shrink:0;">${m.icone}</div>
        <div style="flex:1;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span style="font-weight:700;font-size:14px;">${m.nom}</span>
            <span style="font-size:12px;background:${termine ? 'rgba(16,185,129,0.12)' : 'rgba(79,142,247,0.12)'};color:${termine ? 'var(--success)' : 'var(--accent)'};padding:3px 10px;border-radius:50px;font-weight:600;">${termine ? '✅ Terminé' : '▶ En cours'}</span>
          </div>
          <div style="height:5px;background:white;border-radius:50px;overflow:hidden;margin-bottom:4px;">
            <div style="height:100%;width:${prog}%;background:${termine ? 'var(--success)' : 'var(--accent)'};border-radius:50px;"></div>
          </div>
          <div style="display:flex;justify-content:space-between;">
            <span style="font-size:11px;color:var(--text-light);">Inscrit le ${dateM}</span>
            <span style="font-size:12px;font-weight:700;color:${termine ? 'var(--success)' : 'var(--accent)'};">${prog}%</span>
          </div>
          ${m.numero_certificat ? `<div style="margin-top:6px;font-size:12px;color:var(--gold);font-weight:600;">🏆 Certificat: ${m.numero_certificat}</div>` : ''}
        </div>
      </div>`;
    }).join('') : '<p style="color:var(--text-light);text-align:center;padding:20px;">Aucun module inscrit</p>';

    document.getElementById('apprenant-detail-content').innerHTML = `
      <div style="display:flex;align-items:center;gap:16px;margin-bottom:28px;padding-bottom:20px;border-bottom:2px solid var(--border);">
        <div style="width:64px;height:64px;background:linear-gradient(135deg,var(--accent),var(--accent2));border-radius:18px;display:flex;align-items:center;justify-content:center;color:white;font-weight:800;font-size:24px;">${(a.prenom[0]+a.nom[0]).toUpperCase()}</div>
        <div>
          <h2 style="font-size:22px;font-weight:800;color:var(--primary);">${a.prenom} ${a.nom.toUpperCase()}</h2>
          <p style="color:var(--text-light);font-size:14px;margin-top:2px;">${a.email}</p>
          <p style="color:var(--text-light);font-size:13px;margin-top:2px;">Inscrit le ${dateInsc}</p>
        </div>
      </div>
      <h4 style="font-size:16px;font-weight:700;margin-bottom:14px;color:var(--primary);">Modules suivis (${mods.length})</h4>
      ${modsHtml}`;
  } catch (e) {
    document.getElementById('apprenant-detail-content').innerHTML = '<p style="color:var(--danger);text-align:center;padding:30px;">Erreur de chargement</p>';
  }
}

// ===== CERTIFICATS ADMIN =====
async function loadAdminCertificats() {
  try {
    const res = await fetch(`${API}?action=admin_certificats`);
    const data = await res.json();
    if (!data.success) return;

    const tbody = document.getElementById('adminCertTbody');
    if (!data.certificats.length) {
      tbody.innerHTML = `<tr><td colspan="5" style="padding:50px;text-align:center;">
        <div style="font-size:48px;margin-bottom:12px;">🏆</div>
        <p style="color:var(--text-light);">Aucun certificat émis pour l'instant.</p>
      </td></tr>`;
      return;
    }

    tbody.innerHTML = data.certificats.map((c, i) => {
      const date = new Date(c.date_emission).toLocaleDateString('fr-FR', {day:'2-digit', month:'short', year:'numeric'});
      const rowBg = i % 2 === 0 ? '' : 'background:#fafbff;';
      return `
      <tr style="border-bottom:1px solid var(--border);${rowBg}transition:background 0.2s;" onmouseover="this.style.background='#f0f4ff'" onmouseout="this.style.background='${i % 2 === 0 ? 'white' : '#fafbff'}'">
        <td style="padding:14px 20px;font-family:monospace;font-size:13px;font-weight:700;color:var(--accent);">${c.numero_certificat}</td>
        <td style="padding:14px 20px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:34px;height:34px;background:linear-gradient(135deg,var(--gold),#d97706);border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:12px;">🏆</div>
            <span style="font-weight:700;font-size:14px;">${c.prenom} ${c.nom}</span>
          </div>
        </td>
        <td style="padding:14px 20px;font-size:13px;color:var(--text-light);">${c.email}</td>
        <td style="padding:14px 20px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:32px;height:32px;background:${c.couleur};border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:800;color:white;font-size:12px;">${c.icone}</div>
            <span style="font-size:14px;font-weight:600;">${c.module_nom}</span>
          </div>
        </td>
        <td style="padding:14px 20px;text-align:center;">
          <span style="background:rgba(16,185,129,0.1);color:var(--success);padding:4px 14px;border-radius:50px;font-size:13px;font-weight:600;">${date}</span>
        </td>
      </tr>`;
    }).join('');
  } catch (e) { console.error(e); }
}

// ===== SWITCH TABS =====
function adminTab(tab) {
  document.getElementById('panel-apprenants').style.display = tab === 'apprenants' ? 'block' : 'none';
  document.getElementById('panel-certificats').style.display = tab === 'certificats' ? 'block' : 'none';

  const btnApp = document.getElementById('tab-apprenants');
  const btnCert = document.getElementById('tab-certificats');

  if (tab === 'apprenants') {
    btnApp.style.background = 'var(--accent)';
    btnApp.style.color = 'white';
    btnApp.style.borderColor = 'var(--accent)';
    btnCert.style.background = 'white';
    btnCert.style.color = 'var(--text)';
    btnCert.style.borderColor = 'var(--border)';
  } else {
    btnCert.style.background = 'var(--gold)';
    btnCert.style.color = 'white';
    btnCert.style.borderColor = 'var(--gold)';
    btnApp.style.background = 'white';
    btnApp.style.color = 'var(--text)';
    btnApp.style.borderColor = 'var(--border)';
  }
}
