/* Headless end-to-end smoke test (development only). Usage: node tools/e2e.js
   Builds a temporary page = index.html + test driver, runs it in headless Edge/Chrome and prints the results. */
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const ROOT = path.join(__dirname, '..');
const browsers = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
];
const exe = browsers.find(b => fs.existsSync(b));
if (!exe) { console.error('No Edge/Chrome found'); process.exit(2); }

const driver = fs.readFileSync(path.join(__dirname, 'e2e-driver.js'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace('</body>', '<pre id="e2e-out"></pre><script>' + driver + '</script></body>');
const tmp = path.join(ROOT, '_e2e.html');
fs.writeFileSync(tmp, html);
try {
  const url = 'file:///' + tmp.replace(/\\/g, '/') + (process.argv[2] ? '?only=' + process.argv[2] : '');
  const profile = fs.mkdtempSync(path.join(require('os').tmpdir(), 'edupulse-e2e-'));
  const res = cp.spawnSync(exe, ['--headless=new', '--user-data-dir=' + profile, '--disable-gpu', '--no-first-run', '--allow-file-access-from-files', '--virtual-time-budget=600000', '--window-size=1280,900', '--dump-dom', url], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 900000 });
  const dom = res.stdout || '';
  const m = dom.match(/<pre id="e2e-out">([\s\S]*?)<\/pre>/);
  if (!m) { console.log('No output captured.\n' + (res.stderr || '').slice(0, 800) + '\n' + dom.slice(0, 600)); process.exitCode = 1; }
  else {
    const text = m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    console.log(text);
    if (/FAIL|ERR |REJ /.test(text)) process.exitCode = 1;
  }
} finally { try { fs.unlinkSync(tmp); } catch (e) { /* ignore */ } }
