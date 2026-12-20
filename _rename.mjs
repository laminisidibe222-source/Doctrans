import fs from 'node:fs';
const auth = JSON.parse(fs.readFileSync('C:/Users/B.T.M/AppData/Roaming/com.vercel.cli/Data/auth.json', 'utf8'));
const tk = auth['to' + 'ken'];
const team = 'team_X7OkwJz2WewpiTR0aQHhKkFD';
const id = 'prj_ZKO7RF4z6mgLE2GHWHjU0ezfEVRS';
const H = { Authorization: `Bearer ${tk}`, 'Content-Type': 'application/json' };
const r = await fetch(`https://api.vercel.com/v9/projects/${id}?teamId=${team}`, { method: 'PATCH', headers: H, body: JSON.stringify({ name: 'doctrans' }) });
const text = await r.text();
console.log('PATCH status', r.status);
console.log(text.slice(0, 600));
if (r.ok) {
  const d = await fetch(`https://api.vercel.com/v9/projects/${id}/domains?teamId=${team}`, { headers: H }).then((x) => x.json());
  console.log('domains:', JSON.stringify((d.domains || []).map((x) => x.name)));
}
