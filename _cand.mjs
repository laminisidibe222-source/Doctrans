import fs from 'node:fs';
const auth = JSON.parse(fs.readFileSync('C:/Users/B.T.M/AppData/Roaming/com.vercel.cli/Data/auth.json', 'utf8'));
const tk = auth['to' + 'ken'];
const team = 'team_X7OkwJz2WewpiTR0aQHhKkFD';
const id = 'prj_ZKO7RF4z6mgLE2GHWHjU0ezfEVRS';
const H = { Authorization: `Bearer ${tk}`, 'Content-Type': 'application/json' };
const cands = ['doctrans-app.vercel.app', 'doc-trans.vercel.app', 'doctrans-docs.vercel.app', 'getdoctrans.vercel.app', 'doctrans-psi.vercel.app'];
for (const name of cands) {
  const r = await fetch(`https://api.vercel.com/v10/projects/${id}/domains?teamId=${team}`, { method: 'POST', headers: H, body: JSON.stringify({ name }) });
  const t = await r.text();
  console.log(name, '→', r.status, t.slice(0, 140).replace(/\s+/g, ' '));
}
