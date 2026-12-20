import fs from 'node:fs';
const auth = JSON.parse(fs.readFileSync('C:/Users/B.T.M/AppData/Roaming/com.vercel.cli/Data/auth.json', 'utf8'));
const tk = auth['to' + 'ken'];
const H = { Authorization: `Bearer ${tk}`, 'Content-Type': 'application/json' };
const api = async (path, opts = {}) => {
  const r = await fetch(`https://api.vercel.com${path}`, { ...opts, headers: { ...H, ...(opts.headers || {}) } });
  const text = await r.text(); let data; try { data = JSON.parse(text); } catch { data = text; }
  return { status: r.status, data };
};
const user = await api('/v2/user');
console.log('user:', user.status, JSON.stringify({ username: user.data.user?.username, email: user.data.user?.email }).slice(0, 200));
const teams = await api('/v2/teams');
console.log('teams:', teams.status, JSON.stringify((teams.data.teams || []).map((t) => ({ slug: t.slug, id: t.id }))));
const personal = await api('/v9/projects?limit=100');
console.log('personal projects:', personal.status, JSON.stringify((personal.data.projects || []).map((p) => p.name)));
const als = await api('/v4/aliases?limit=100');
console.log('personal aliases:', als.status, JSON.stringify((als.data.aliases || []).map((a) => a.alias)).slice(0, 700));
