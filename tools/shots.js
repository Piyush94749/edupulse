/* Takes layout screenshots with headless Edge/Chrome (development only). Usage: node tools/shots.js
   Phone-sized shots load the site inside a 375 px iframe, because headless browsers on Windows
   enforce a minimum window width and would otherwise lay out the page wider than a real phone. */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const exe = ['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'].find(fs.existsSync);
const root = path.join(__dirname, '..');
const out = path.join(root, '_shots');
fs.mkdirSync(out, { recursive: true });
const fileUrl = p => 'file:///' + p.replace(/\\/g, '/');
const base = fileUrl(path.join(root, 'index.html'));
const desktop = [['home', ''], ['ioe', '#/cat/ioe']];
const phone = [['mobile-home', ''], ['mobile-ioe', '#/cat/ioe'], ['mobile-revision', '#/cat/class12/revision/math'], ['mobile-paper', '#/cat/ioe/paper/math-1']];
function shot(name, url, size) {
  cp.spawnSync(exe, ['--headless=new', '--user-data-dir=' + fs.mkdtempSync(path.join(require('os').tmpdir(), 'edupulse-shot-')), '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--window-size=' + size, '--virtual-time-budget=5000', '--screenshot=' + path.join(out, name + '.png'), url], { timeout: 60000 });
  console.log(name, fs.existsSync(path.join(out, name + '.png')) ? 'ok' : 'missing');
}
for (const [n, h] of desktop) shot(n, base + h, '1366,900');
const wrap = path.join(root, '_phone.html');
for (const [n, h] of phone) {
  fs.writeFileSync(wrap, '<!DOCTYPE html><html><body style="margin:0;background:#333"><iframe src="' + base + h + '" style="width:375px;height:1400px;border:0;display:block"></iframe></body></html>');
  shot(n, fileUrl(wrap), '600,1400');
}
try { fs.unlinkSync(wrap); } catch (e) { /* ignore */ }
