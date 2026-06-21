// ACCENIFY IAM — SUPABASE DATA LAYER
// Falls back to localStorage when Supabase is not yet configured.

const _isConfigured = SUPABASE_URL.indexOf('YOUR_PROJECT') === -1 && SUPABASE_ANON.indexOf('YOUR_ANON') === -1;

const _sb = _isConfigured ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON) : null;

function _localGet(key) {
  try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch(e) { return null; }
}
function _localSet(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

// ── PUBLIC API ─────────────────────────────────────────

async function getCaseStudies() {
  if (!_isConfigured) return _localGet('accenify_cases') || [];
  const { data, error } = await _sb.from('case_studies').select('*').eq('published', true).order('created_at', { ascending: false });
  if (error) { console.error('getCaseStudies:', error); return []; }
  return data;
}

async function getServices() {
  if (!_isConfigured) return [];
  const { data, error } = await _sb.from('services').select('*').eq('published', true).order('sort_order');
  if (error) { console.error('getServices:', error); return []; }
  return data;
}

async function getBlogPosts(limit = 10) {
  if (!_isConfigured) return [];
  const { data, error } = await _sb.from('blog_posts').select('*').eq('published', true).order('published_at', { ascending: false }).limit(limit);
  if (error) { console.error('getBlogPosts:', error); return []; }
  return data;
}

async function getTeamMembers() {
  if (!_isConfigured) return [];
  const { data, error } = await _sb.from('team_members').select('*').eq('published', true).order('sort_order');
  if (error) { console.error('getTeamMembers:', error); return []; }
  return data;
}

async function getCertifications() {
  if (!_isConfigured) return [];
  const { data, error } = await _sb.from('certifications').select('*').eq('published', true).order('sort_order');
  if (error) { console.error('getCertifications:', error); return []; }
  return data;
}

async function getSiteSettings() {
  if (!_isConfigured) {
    try { return JSON.parse(localStorage.getItem('accenify_settings') || '{}'); } catch(e) { return {}; }
  }
  const { data, error } = await _sb.from('site_settings').select('*');
  if (error) { console.error('getSiteSettings:', error); return {}; }
  return Object.fromEntries(data.map(r => [r.key, r.value]));
}

async function submitContactForm(payload) {
  if (!_isConfigured) { console.log('Form (no Supabase):', payload); return; }
  const { error } = await _sb.from('contact_submissions').insert([payload]);
  if (error) throw error;
}

// ── ADMIN API ──────────────────────────────────────────

// localStorage-based CRUD (used when Supabase not configured)
const _localTables = {
  case_studies: 'accenify_cases',
  services: 'accenify_services',
  blog_posts: 'accenify_blog',
  team_members: 'accenify_team',
  certifications: 'accenify_certs',
  contact_submissions: 'accenify_submissions',
  site_settings: 'accenify_settings_kv',
};

function _localRows(table) {
  return _localGet(_localTables[table]) || [];
}
function _localSave(table, rows) {
  _localSet(_localTables[table], rows);
}

async function adminGetAll(table, options = {}) {
  if (!_isConfigured) {
    let rows = _localRows(table);
    // For case_studies, also try the main accenify_cases key used by public pages
    if (table === 'case_studies' && !rows.length) {
      rows = _localGet('accenify_cases') || [];
    }
    if (options.order) {
      const key = options.order;
      rows = [...rows].sort((a, b) => {
        if (a[key] < b[key]) return options.asc ? -1 : 1;
        if (a[key] > b[key]) return options.asc ? 1 : -1;
        return 0;
      });
    } else {
      rows = [...rows].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    }
    return rows;
  }
  let q = _sb.from(table).select('*');
  if (options.order) q = q.order(options.order, { ascending: options.asc ?? false });
  else q = q.order('created_at', { ascending: false });
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

async function adminInsert(table, record) {
  if (!_isConfigured) {
    const rows = _localRows(table);
    const newRow = { ...record, id: 'local-' + Date.now(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    rows.unshift(newRow);
    // Mirror to main case_studies key so public pages also see it
    if (table === 'case_studies') _localSet('accenify_cases', rows);
    else _localSave(table, rows);
    return newRow;
  }
  const { data, error } = await _sb.from(table).insert(record).select();
  if (error) throw error;
  return data[0];
}

async function adminUpdate(table, id, updates) {
  if (!_isConfigured) {
    let rows = _localRows(table);
    if (table === 'case_studies') rows = _localGet('accenify_cases') || [];
    const idx = rows.findIndex(r => r.id === id);
    if (idx > -1) { rows[idx] = { ...rows[idx], ...updates, updated_at: new Date().toISOString() }; }
    if (table === 'case_studies') _localSet('accenify_cases', rows);
    else _localSave(table, rows);
    return rows[idx];
  }
  const { data, error } = await _sb.from(table).update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select();
  if (error) throw error;
  return data[0];
}

async function adminDelete(table, id) {
  if (!_isConfigured) {
    let rows = _localRows(table);
    if (table === 'case_studies') rows = _localGet('accenify_cases') || [];
    const filtered = rows.filter(r => r.id !== id);
    if (table === 'case_studies') _localSet('accenify_cases', filtered);
    else _localSave(table, filtered);
    return;
  }
  const { error } = await _sb.from(table).delete().eq('id', id);
  if (error) throw error;
}

async function adminUpdateSetting(key, value) {
  if (!_isConfigured) {
    const s = _localGet('accenify_settings') || {};
    s[key] = value;
    _localSet('accenify_settings', s);
    return;
  }
  const { error } = await _sb.from('site_settings').upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) throw error;
}

// ── AUTH ───────────────────────────────────────────────

async function adminSignIn(email, password) {
  if (!_isConfigured) {
    // Simple password fallback when Supabase not set up
    const settings = _localGet('accenify_settings') || {};
    const pass = settings.adminPassword || 'accenify2025';
    if (password === pass) {
      sessionStorage.setItem('accenify_local_admin', email);
      return { user: { email } };
    }
    throw new Error('Incorrect password. Default is: accenify2025');
  }
  const { data, error } = await _sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

async function adminSignOut() {
  if (!_isConfigured) {
    sessionStorage.removeItem('accenify_local_admin');
    window.location.reload();
    return;
  }
  await _sb.auth.signOut();
}

async function getSession() {
  if (!_isConfigured) {
    const localEmail = sessionStorage.getItem('accenify_local_admin');
    if (localEmail) return { user: { email: localEmail } };
    return null;
  }
  const { data } = await _sb.auth.getSession();
  return data.session;
}

function onAuthChange(callback) {
  if (!_isConfigured) return { data: { subscription: { unsubscribe: () => {} } } };
  return _sb.auth.onAuthStateChange((event, session) => callback(event, session));
}

// Banner shown in admin if Supabase not yet configured
window._supabaseConfigured = _isConfigured;
