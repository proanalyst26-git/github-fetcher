const https = require('https');

const username = process.argv[2];

if (!username) {
  console.log('Usage: node github.js <username>');
  process.exit(1);
}

function get(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': 'github-fetcher' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 404) return reject(new Error('USER_NOT_FOUND'));
        if (res.statusCode === 403) return reject(new Error('RATE_LIMIT'));
        if (res.statusCode !== 200) return reject(new Error('NETWORK_ERROR'));
        try { resolve(JSON.parse(data)); } catch { reject(new Error('NETWORK_ERROR')); }
      });
    });
    req.on('error', () => reject(new Error('NETWORK_ERROR')));
    req.setTimeout(8000, () => { req.destroy(); reject(new Error('NETWORK_ERROR')); });
  });
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function stars(n) {
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return String(n);
}

async function main() {
  let user, repos;
  try {
    [user, repos] = await Promise.all([
      get(`https://api.github.com/users/${username}`),
      get(`https://api.github.com/users/${username}/repos?per_page=100&sort=pushed`),
    ]);
  } catch (err) {
    if (err.message === 'USER_NOT_FOUND') { console.error('User not found'); process.exit(1); }
    if (err.message === 'RATE_LIMIT') { console.error('API rate limit exceeded, try again later'); process.exit(1); }
    console.error('Network error, please try again'); process.exit(1);
  }

  const top = repos
    .filter(r => !r.fork)
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 5);

  console.log('\n── Profile ─────────────────────────────');
  console.log(`  Name:     ${user.name || user.login}`);
  if (user.bio)      console.log(`  Bio:      ${user.bio}`);
  if (user.location) console.log(`  Location: ${user.location}`);
  if (user.company)  console.log(`  Company:  ${user.company}`);

  console.log('\n── Stats ───────────────────────────────');
  console.log(`  Followers:    ${user.followers}`);
  console.log(`  Following:    ${user.following}`);
  console.log(`  Public repos: ${user.public_repos}`);

  console.log('\n── Top Repositories ────────────────────');
  if (top.length === 0) {
    console.log('  (no public repositories)');
  } else {
    for (const r of top) {
      console.log(`\n  ${r.name}`);
      console.log(`    Stars:    ${stars(r.stargazers_count)}  |  Language: ${r.language || 'N/A'}`);
      console.log(`    Updated:  ${formatDate(r.pushed_at)}`);
      if (r.description) console.log(`    ${r.description}`);
    }
  }
  console.log('\n────────────────────────────────────────\n');
}

main();
