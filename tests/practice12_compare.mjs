import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/tair/.npm/_npx/9833c18b2d85bc59/node_modules/playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_DIR = path.join(ROOT, 'public');

function startStaticServer(rootDir) {
  const mime = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8' };
  const server = http.createServer((req, res) => {
    const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
    let filePath = path.join(rootDir, cleanUrl === '/' ? 'index.html' : cleanUrl);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) filePath = path.join(filePath, 'index.html');
    if (!fs.existsSync(filePath)) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const CASES = [
  { id: 'T1', label: 'Valid free interval (11:00, 60 min)', start: '11:00', duration: '60', blocked: false, expectReason: 'AVAILABLE', expectPrefix: 'Available' },
  { id: 'T2', label: 'Overlap existing booking (10:30, 60 min)', start: '10:30', duration: '60', blocked: false, expectReason: 'OVERLAP', expectPrefix: 'Unavailable' },
  { id: 'T3', label: 'Blocked room (11:00, 60 min, blocked)', start: '11:00', duration: '60', blocked: true, expectReason: 'ROOM_BLOCKED', expectPrefix: 'Unavailable' },
  { id: 'T4', label: 'Duration = 0 (11:00, 0 min)', start: '11:00', duration: '0', blocked: false, expectReason: 'NON_POSITIVE_DURATION', expectPrefix: 'Validation error' },
  { id: 'T5', label: 'Duration = 121 min (11:00, 121 min)', start: '11:00', duration: '121', blocked: false, expectReason: 'MAX_DURATION', expectPrefix: 'Validation error' },
  { id: 'T6', label: 'Past/now start time (09:00, 30 min)', start: '09:00', duration: '30', blocked: false, expectReason: 'PAST_TIME', expectPrefix: 'Validation error' },
  { id: 'T7', label: 'Adjacent non-overlapping (11:00, 60 min after 10:00-11:00)', start: '11:00', duration: '60', blocked: false, expectReason: 'AVAILABLE', expectPrefix: 'Available' },
];

async function runSuite(page, url, trackName) {
  await page.goto(url, { waitUntil: 'networkidle' });
  const initialBookings = await page.locator('[data-testid="bookings-body"]').innerText();
  const results = [];

  for (const c of CASES) {
    await page.fill('[data-testid="start-time"]', c.start);
    await page.fill('[data-testid="duration"]', c.duration);
    await page.setChecked('[data-testid="blocked"]', c.blocked);
    await page.click('[data-testid="check-btn"]');
    const reason = await page.getAttribute('[data-testid="result"]', 'data-reason');
    const text = await page.innerText('[data-testid="result"]');
    const pass = reason === c.expectReason && text.includes(c.expectPrefix);
    results.push({ id: c.id, label: c.label, track: trackName, reason, text, pass });
  }

  // T8: booking data unchanged after checks
  const afterBookings = await page.locator('[data-testid="bookings-body"]').innerText();
  const t8Pass = initialBookings === afterBookings;
  results.push({
    id: 'T8',
    label: 'Booking data unchanged after all checks',
    track: trackName,
    reason: t8Pass ? 'UNCHANGED' : 'MUTATED',
    text: t8Pass ? '2 fictional rows preserved identically' : 'Rows mutated!',
    pass: t8Pass
  });

  // Safe DAST XSS check (attempting to bypass client input[type=number] restriction)
  let alertFired = false;
  page.on('dialog', async d => { alertFired = true; await d.dismiss(); });
  await page.locator('[data-testid="duration"]').evaluate(el => {
    el.type = 'text';
    el.value = '<img src=x onerror=alert(1)>';
  });
  await page.click('[data-testid="check-btn"]');
  const dastText = await page.innerText('[data-testid="result"]');

  return { results, dastSafe: !alertFired, dastText };
}

async function main() {
  const server = await startStaticServer(PUBLIC_DIR);
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const CODE_URL = `${baseUrl}/practice-12/code-based/index.html`;
  const LOW_URL = `${baseUrl}/practice-12/low-code/index.html`;

  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage']
  });
  try {
    const p1 = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const codeRun = await runSuite(p1, CODE_URL, 'code-based');
    const p2 = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const lowRun = await runSuite(p2, LOW_URL, 'low-code');

    const report = { codeRun, lowRun };
    fs.writeFileSync(path.join(ROOT, 'tests/practice12_results.json'), JSON.stringify(report, null, 2));
    const allPass = [...codeRun.results, ...lowRun.results].every(r => r.pass) && codeRun.dastSafe && lowRun.dastSafe;
    console.log(`Practice #12 Cross-Track Comparison: Code=${codeRun.results.filter(r=>r.pass).length}/8, LowCode=${lowRun.results.filter(r=>r.pass).length}/8, DAST_Safe=${codeRun.dastSafe && lowRun.dastSafe}`);
    if (!allPass) process.exit(1);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch(err => { console.error(err); process.exit(1); });
