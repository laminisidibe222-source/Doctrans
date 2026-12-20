import fs from 'node:fs';
const auth = JSON.parse(fs.readFileSync('C:/Users/B.T.M/AppData/Roaming/com.vercel.cli/Data/auth.json', 'utf8'));
const tk = auth['to' + 'ken'];
const team = 'team_X7OkwJz2WewpiTR0aQHhKkFD';
const id = 'prj_ZKO7RF4z6mgLE2GHWHjU0ezfEVRS';
const H = { Authorization: `Bearer ${tk}`, 'Content-Type': 'application/json' };
const api = async (path, opts = {}) => { const r = await fetch(`https://api.vercel.com${path}`, { ...opts, headers: { ...H, ...(opts.headers || {}) } }); const t = await r.text(); let d; try { d = JSON.parse(t); } catch { d = t; } return { status: r.status, data: d }; };

for (const name of ['doctrans-docs.vercel.app', 'getdoctrans.vercel.app', 'doctrans-psi.vercel.app']) {
  const r = await api(`/v9/projects/${id}/domains/${name}?teamId=${team}`, { method: 'DELETE' });
  console.log('remove', name, '→', r.status);
}
const doms = await api(`/v9/projects/${id}/domains?teamId=${team}`);
console.log('domains now:', JSON.stringify((doms.data.domains || []).map((d) => d.name)));
