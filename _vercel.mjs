import fs from 'node:fs';
const auth = JSON.parse(fs.readFileSync('C:/Users/B.T.M/AppData/Roaming/com.vercel.cli/Data/auth.json', 'utf8'));
const token = auth.token;
const team = 'team_X7OkwJz2WewpiTR0aQHhKkFD';
const H = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
const api = async (path, opts = {}) => {
  const r = await fetch(`https://api.vercel.com${path}`, { ...opts, headers: { ...H, ...(opts.headers || {}) } });
  const text = await r.text();
  let data; try { data = JSON.parse(text); } catch { data = text; }
  return { status: r.status, data };
};
const projects = await api(`/v9/projects?teamId=${team}&limit=100`);
console.log('projects:', (projects.data.projects || []).map((p) => `${p.name} (${p.id})`).join(' | '));

const mine = (projects.data.projects || []).find((p) => p.name === 'doc-trans-frontend');
console.log('mine:', mine && mine.id);

const dom = await api(`/v9/projects/${mine.id}/domains?teamId=${team}`);
console.log('my domains:', JSON.stringify((dom.data.domains || []).map((d) => ({ name: d.name, verified: d.verified, redirect: d.redirect }))));

const aliases = await api(`/v4/aliases?teamId=${team}&limit=100`);
console.log('team aliases:', JSON.stringify((aliases.data.aliases || []).map((a) => a.alias)));

// qui possède doctrans.vercel.app ? (l'API renvoie 404/403 si ce n'est pas la team)
const dcheck = await api(`/v4/domains/doctrans.vercel.app?teamId=${team}`);
console.log('doctrans.vercel.app lookup:', dcheck.status, JSON.stringify(dcheck.data).slice(0, 300));
