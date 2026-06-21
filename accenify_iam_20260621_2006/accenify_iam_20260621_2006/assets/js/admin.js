// === ACCENIFY IAM — ADMIN JS ===

const ADMIN_PASSWORD_DEFAULT = 'accenify2025';

// ── AUTH ──────────────────────────────────────────────
function doLogin() {
  const input = document.getElementById('adminPass').value;
  const settings = getSettings();
  const correctPass = settings.adminPassword || ADMIN_PASSWORD_DEFAULT;

  if (input === correctPass) {
    sessionStorage.setItem('accenify_admin', 'true');
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminPanel').style.display = 'grid';
    initAdmin();
  } else {
    document.getElementById('loginError').style.display = 'block';
    document.getElementById('adminPass').value = '';
    document.getElementById('adminPass').focus();
  }
}

function doLogout() {
  sessionStorage.removeItem('accenify_admin');
  document.getElementById('adminPanel').style.display = 'none';
  document.getElementById('loginScreen').style.display = 'flex';
  document.getElementById('adminPass').value = '';
}

// Check session on page load
window.addEventListener('DOMContentLoaded', function () {
  if (sessionStorage.getItem('accenify_admin') === 'true') {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminPanel').style.display = 'grid';
    initAdmin();
  }
  // Allow Enter key on password field
  const passInput = document.getElementById('adminPass');
  if (passInput) {
    passInput.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') doLogin();
    });
  }
});

// ── NAVIGATION ─────────────────────────────────────────
function showSection(name) {
  document.querySelectorAll('.admin-section').forEach(s => s.style.display = 'none');
  document.querySelectorAll('.admin-nav-item').forEach(b => b.classList.remove('active'));
  document.getElementById('section-' + name).style.display = 'block';
  event.currentTarget.classList.add('active');

  if (name === 'case-studies') renderCaseStudiesList();
  if (name === 'services') renderServicesList();
  if (name === 'settings') loadSettingsForm();
}

// ── INIT ───────────────────────────────────────────────
function initAdmin() {
  renderCaseStudiesList();
}

// ── CASE STUDIES ───────────────────────────────────────
function renderCaseStudiesList() {
  const cases = getCaseStudies();
  const container = document.getElementById('caseStudiesList');

  if (!cases.length) {
    container.innerHTML = `
      <div class="admin-empty">
        <p>No case studies yet. Add your first one!</p>
        <button class="btn-primary" onclick="openCaseForm(null)">+ Add Case Study</button>
      </div>`;
    return;
  }

  container.innerHTML = cases.map((c, i) => `
    <div class="admin-case-card">
      <div class="admin-case-info">
        <h4>${escHtml(c.title)}</h4>
        <div class="admin-case-meta">
          <span>${escHtml(c.industry)}</span>
          <span>${escHtml(c.partner)}</span>
          <span>${escHtml(c.platform || '')}</span>
        </div>
      </div>
      <div class="admin-case-actions">
        <button class="btn-icon" title="Edit" onclick="openCaseForm('${c.id}')">✏️</button>
        <button class="btn-icon danger" title="Delete" onclick="deleteCase('${c.id}')">🗑️</button>
      </div>
    </div>
  `).join('');
}

function openCaseForm(id) {
  const modal = document.getElementById('caseFormModal');
  document.getElementById('editingCaseId').value = id || '';

  if (id) {
    const cases = getCaseStudies();
    const c = cases.find(x => x.id === id);
    if (!c) return;
    document.getElementById('caseFormTitle').textContent = 'Edit Case Study';
    document.getElementById('cf_title').value = c.title || '';
    document.getElementById('cf_partner').value = c.partner || '';
    document.getElementById('cf_industry').value = c.industry || 'Financial Services';
    document.getElementById('cf_platform').value = c.platform || '';
    document.getElementById('cf_summary').value = c.summary || '';
    document.getElementById('cf_challenge').value = c.challenge || '';
    document.getElementById('cf_approach').value = c.approach || '';
    document.getElementById('cf_outcome').value = c.outcome || '';
    document.getElementById('cf_outcomes').value = (c.outcomes || []).join('\n');
    document.getElementById('cf_services').value = (c.services || []).join(', ');
  } else {
    document.getElementById('caseFormTitle').textContent = 'Add Case Study';
    ['cf_title','cf_partner','cf_platform','cf_summary','cf_challenge','cf_approach','cf_outcome','cf_outcomes','cf_services'].forEach(id => {
      document.getElementById(id).value = '';
    });
    document.getElementById('cf_industry').value = 'Financial Services';
  }

  modal.classList.add('open');
}

function closeCaseForm() {
  document.getElementById('caseFormModal').classList.remove('open');
}

function saveCaseStudy() {
  const title = document.getElementById('cf_title').value.trim();
  const partner = document.getElementById('cf_partner').value.trim();
  const summary = document.getElementById('cf_summary').value.trim();
  const challenge = document.getElementById('cf_challenge').value.trim();
  const approach = document.getElementById('cf_approach').value.trim();

  if (!title || !partner || !summary || !challenge || !approach) {
    alert('Please fill in all required fields (marked with *).');
    return;
  }

  const editingId = document.getElementById('editingCaseId').value;
  const cases = getCaseStudies();

  const caseData = {
    id: editingId || generateId(),
    title,
    partner,
    industry: document.getElementById('cf_industry').value,
    platform: document.getElementById('cf_platform').value.trim(),
    summary,
    challenge,
    approach,
    outcome: document.getElementById('cf_outcome').value.trim(),
    outcomes: document.getElementById('cf_outcomes').value.trim().split('\n').filter(Boolean),
    services: document.getElementById('cf_services').value.split(',').map(s => s.trim()).filter(Boolean)
  };

  if (editingId) {
    const idx = cases.findIndex(c => c.id === editingId);
    if (idx > -1) cases[idx] = caseData;
    else cases.push(caseData);
  } else {
    cases.push(caseData);
  }

  saveCaseStudies(cases);
  closeCaseForm();
  renderCaseStudiesList();
  showToast('Case study saved successfully!');
}

function deleteCase(id) {
  if (!confirm('Delete this case study? This cannot be undone.')) return;
  const cases = getCaseStudies().filter(c => c.id !== id);
  saveCaseStudies(cases);
  renderCaseStudiesList();
  showToast('Case study deleted.');
}

// Close modal on overlay click
document.addEventListener('DOMContentLoaded', function () {
  const modal = document.getElementById('caseFormModal');
  if (modal) {
    modal.addEventListener('click', function(e) {
      if (e.target === modal) closeCaseForm();
    });
  }
});

// ── SERVICES ───────────────────────────────────────────
const SERVICE_DESCRIPTIONS = {
  iga: { label: 'Identity Governance & Administration', key: 'iga_desc' },
  pam: { label: 'Privileged Access Management', key: 'pam_desc' },
  zerotrust: { label: 'Zero Trust Architecture', key: 'zt_desc' },
  strategy: { label: 'IAM Strategy & Roadmap', key: 'strategy_desc' },
  sso: { label: 'SSO & MFA Implementation', key: 'sso_desc' },
  compliance: { label: 'Compliance & Audit Readiness', key: 'compliance_desc' }
};

function renderServicesList() {
  const container = document.getElementById('servicesList');
  const settings = getSettings();

  container.innerHTML = Object.entries(SERVICE_DESCRIPTIONS).map(([id, svc]) => `
    <div class="admin-service-card">
      <div class="admin-service-header">
        <h4>${escHtml(svc.label)}</h4>
        <button class="btn-primary" style="padding:6px 16px; font-size:0.82rem;" onclick="saveServiceDesc('${id}')">Save</button>
      </div>
      <div class="form-group">
        <label style="font-size:0.8rem; color:var(--text-muted);">Short description (shown on Services page card)</label>
        <textarea id="svc_${id}" rows="3">${escHtml(settings[svc.key] || '')}</textarea>
      </div>
    </div>
  `).join('');
}

function saveServiceDesc(id) {
  const svc = SERVICE_DESCRIPTIONS[id];
  const val = document.getElementById('svc_' + id).value.trim();
  const settings = getSettings();
  settings[svc.key] = val;
  saveSettings(settings);
  showToast('Service description saved!');
}

// ── SETTINGS ───────────────────────────────────────────
function loadSettingsForm() {
  const s = getSettings();
  document.getElementById('settingCompanyName').value = s.companyName || 'Accenify IAM';
  document.getElementById('settingEmail').value = s.email || 'hello@accenify.com';
  document.getElementById('settingHero1').value = s.hero1 || 'Secure the right access.';
  document.getElementById('settingHero2').value = s.hero2 || 'For the right people.';
  document.getElementById('settingPassword').value = '';
}

function saveSettingsForm() {
  const s = getSettings();
  s.companyName = document.getElementById('settingCompanyName').value.trim() || s.companyName;
  s.email = document.getElementById('settingEmail').value.trim() || s.email;
  s.hero1 = document.getElementById('settingHero1').value.trim() || s.hero1;
  s.hero2 = document.getElementById('settingHero2').value.trim() || s.hero2;

  const newPass = document.getElementById('settingPassword').value.trim();
  if (newPass.length >= 6) {
    s.adminPassword = newPass;
    document.getElementById('settingPassword').value = '';
  } else if (newPass.length > 0) {
    alert('Password must be at least 6 characters.');
    return;
  }

  saveSettings(s);
  const toast = document.getElementById('settingsSaved');
  toast.style.display = 'inline-block';
  setTimeout(() => toast.style.display = 'none', 3000);
}

// Override the settings save button
window.saveSettings = saveSettingsForm;

// ── UTILS ──────────────────────────────────────────────
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  const toast = document.createElement('div');
  toast.textContent = msg;
  toast.style.cssText = `
    position: fixed; bottom: 2rem; right: 2rem; z-index: 9999;
    background: #1a0533; color: white; padding: 12px 24px;
    border-radius: 10px; font-size: 0.88rem; font-weight: 500;
    box-shadow: 0 4px 16px rgba(0,0,0,0.2);
    animation: slideUp 0.3s ease;
  `;
  const style = document.createElement('style');
  style.textContent = '@keyframes slideUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }';
  document.head.appendChild(style);
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}
