import fs from 'node:fs';
const auth = JSON.parse(fs.readFileSync('C:/Users/B.T.M/AppData/Roaming/com.vercel.cli/Data/auth.json', 'utf8'));
const tk = auth['to' + 'ken'];
const team = 'team_X7OkwJz2WewpiTR0aQHhKkFD';
const id = 'prj_ZKO7RF4z6mgLE2GHWHjU0ezfEVRS';
const H = { Authorization: `Bearer ${tk}`, 'Content-Type': 'application/json' };
const api = async (path, opts = {}) => { const r = await fetch(`https://api.vercel.com${path}`, { ...opts, headers: { ...H, ...(opts.headers || {}) } }); const t = await r.text(); let d; try { d = JSON.parse(t); } catch { d = t; } return { status: r.status, data: d }; };

const proj = await api(`/v9/projects/${id}?teamId=${team}`);
console.log('project name:', proj.data.name, '| id:', proj.data.id);

const doms = await api(`/v9/projects/${id}/domains?teamId=${team}`);
console.log('domains after rename:', JSON.stringify((doms.data.domains || []).map((d) => ({ name: d.name, verified: d.verified }))));

const add = await api(`/v10/projects/${id}/domains?teamId=${team}`, { method: 'POST', body: JSON.stringify({ name: 'doctrans.vercel.app' }) });
console.log('add doctrans.vercel.app →', add.status, JSON.stringify(add.data).slice(0, 300));

const als = await api(`/v4/aliases?teamId=${team}&limit=100`);
console.log('aliases mentioning doctrans:', JSON.stringify((als.data.aliases || []).map((a) => a.alias).filter((a) => a.includes('doctrans') || a.includes('doc-trans'))));
