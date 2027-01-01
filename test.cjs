'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = readFileSync(path.join(__dirname,'index.html'),'utf8');
const source = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const core = vm.runInNewContext(source+'\nPhotoCheck');
const labels = {sku:'SKU', view:'View', status:'Status', expected:'Expected stem', file:'File', missing:'Missing', duplicate:'Conflict', unknown:'Unlisted'};
const clean = obj => JSON.parse(JSON.stringify(obj));

test('Both scripts compile. The picker consumes filenames only and the document forbids network requests', () => {
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length,2);
  for (const [,js] of scripts) new vm.Script(js);
  assert.match(html,/connect-src 'none'/);
  assert.match(html,/file=>file\.name/);
  assert.doesNotMatch(html,/\b(fetch|FileReader|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|arrayBuffer|indexedDB)\b/);
  assert.doesNotMatch(html,/<(?:script|link|img|iframe)\s+[^>]*(?:src|href)\s*=/i);
});

test('Unicode SKUs, leading zeroes, mixed separators, BOM and CRLF are supported', () => {
  const result=core.audit('\uFEFF001,front,detail\r\n灯-01，正面，背面\n\n备用\t上方','001_front.jpg\r\n灯-01_正面.JPG\n备用_上方.HEIC');
  assert.equal(result.count,3);
  assert.equal(result.planned,5);
  assert.equal(result.received,3);
  assert.deepEqual(clean(result.summary),{ok:3,missing:2,duplicate:0,unknown:0});
  assert.equal(result.results[0].sku,'001');
  assert.equal(result.results[1].view,'detail');
});

test('Match whole stem with case preserved, reject path prefixes and do not strip arbitrary text', () => {
  const result=core.audit('A1,front\nA10,front','A10_front.png\nA1_FRONT.png\nA1_front.png.txt\npath/A1_front.jpg\n A1_front.jpg');
  assert.deepEqual(clean(result.summary),{ok:1,missing:1,duplicate:0,unknown:4});
  assert.equal(result.results[0].status,'missing');
  assert.equal(result.results[1].status,'ok');
});

test('Canonical Unicode forms match but distinct spellings and unsupported image types do not', () => {
  const result=core.audit('é,上视图\n02,detail','e\u0301_上视图.JPEG\n02_detail.svg\n02_detail');
  assert.deepEqual(clean(result.summary),{ok:1,missing:1,duplicate:0,unknown:2});
});

test('Count each conflicting view once, keep all its files, count each unlisted file separately', () => {
  const result=core.audit('001,front,back,detail\nA,front,back','001_front.jpg\n001_detail.png\n001_detail.jpg\nA_front.jpeg\nA_back.cr3\nB_front.jpg');
  assert.deepEqual(clean(result.summary),{ok:3,missing:1,duplicate:1,unknown:1});
  assert.deepEqual(clean(result.results[2].files),['001_detail.png','001_detail.jpg']);
  const conflict=core.audit('A,a','A_a.jpg\nA_a.jpg\nA_a.jpg');
  assert.equal(conflict.summary.duplicate,1);
  assert.equal(conflict.results[0].files.length,3);
});

test('Empty inputs, all missing and all complete are distinct states', () => {
  const empty=core.audit('','X_a.jpg');
  assert.equal(empty.results.length,0);
  assert.equal(empty.received,1);
  assert.throws(()=>core.csv(empty,labels));
  assert.equal(core.audit('A,a,b,c','').summary.missing,3);
  assert.equal(core.audit('A,a','A_a.webp').summary.ok,1);
});

test('Conflicting and malformed manifests block the entire report', () => {
  const invalid = [
    ['a','format'],['A,','format'],[',front','format'],['A,front,,back','format'],
    ['A,front\nA,back','repeated'],['A,front,front','repeatView'],
    ['A_B,C\nA,B_C','ambiguous'],['A/a,b','format'],['A,.jpg','format'],
    ['A,b.','format'],['<script>,front','format'],['A,'+'a'.repeat(101),'format'],
    ['A,front\nA,','format'],['=A,front','format'],['é,1\ne\u0301,2','repeated']
  ];
  for (const [sheet,kind] of invalid){
    const result=core.audit(sheet,'A_B_C.JPG');
    assert.equal(result.errors[0].kind,kind,sheet);
    assert.equal(result.results.length,0);
    assert.throws(()=>core.csv(result,labels));
  }
  assert.equal(core.audit('A_B,C','A_B_C.png').summary.ok,1);
});

test('CSV is a UTF-8 BOM report with all exceptions, quoted cells, CRLF and no completed records', () => {
  const r=core.audit('001,ok,lost,many','001_ok.jpg\n001_many.jpg\n001_many.png\nunlisted,"quote".jpg');
  const csv=core.csv(r,labels);
  assert.equal(Buffer.from(csv).subarray(0,3).toString('hex'),'efbbbf');
  assert.equal(csv.split('\r\n').length,6);
  assert.match(csv,/"001","lost","Missing","001_lost",""/);
  assert.match(csv,/"unlisted,""quote"".jpg"/);
  assert.equal((csv.match(/"Conflict"/g)||[]).length,2);
  assert.doesNotMatch(csv,/001_ok/);
});

test('Set export holds the whole SKU for one missing view or a conflict', () => {
  const sheet='001,front,back\n002,front,back\n003,front,back';
  const files='001_front.jpg\n002_front.jpg\n002_back.jpg\n002_back.png\n003_back.JPG\n003_front.webp\nextra.png';
  const r=core.audit(sheet,files);
  assert.equal(core.completeSets(r).count,1);
  assert.equal(core.setsCsv(r,labels),'\uFEFF"SKU","View","File"\r\n"003","front","003_front.webp"\r\n"003","back","003_back.JPG"\r\n');
  assert.match(core.csv(r,labels),/extra.png/);
  assert.match(core.csv(r,labels),/002_back.png/);
  const fixed=core.audit(sheet,files.replace('002_back.png','001_back.jpg'));
  assert.equal(core.completeSets(fixed).count,3);
  assert.equal(core.completeSets(fixed).rows.length,6);
  assert.doesNotMatch(core.setsCsv(fixed,labels),/extra/);
});

test('No misleading set export for empty, invalid or incomplete plans', () => {
  for(const sheet of ['', 'A,a\nA,b', 'A,a,b', 'A,a\nB,b,b']){
    const r=core.audit(sheet,'A_a.jpg');
    assert.deepEqual(clean(core.completeSets(r)),{count:0,rows:[]});
    assert.throws(()=>core.setsCsv(r,labels));
  }
});

test('An all-complete plan preserves original filenames and ignores unlisted inputs', () => {
  const r=core.audit('007,正面\né,1','e\u0301_1.JPG\n007_正面.png\n=1+2.jpg');
  assert.equal(core.completeSets(r).count,2);
  const csv=core.setsCsv(r,labels);
  assert.match(csv,/"007","正面","007_正面.png"/);
  assert.match(csv,/"é","1","e\u0301_1.JPG"/);
  assert.doesNotMatch(csv,/=1/);
});

test('The optional online link is static, contains no filenames and sends no referrer', () => {
  assert.equal(html.match(/<a\s/g).length,1);
  assert.match(html,/<a data-copy="service" href="https:\/\/qipian-studio\.janson124\.chatgpt\.site\/\?source=offline#ask" target="_blank" rel="noopener noreferrer">/);
});

test('Spreadsheet formula injection is neutralized in untrusted filenames', () => {
  for (const name of ['=2+2.jpg',' +4.jpg','-2.jpg','@example.jpg','\t0.png','＝abc.png','\u200B@sum.jpeg','＋1.png','\uFEFF-x.png']){
    assert.ok(core.csvCell(name).startsWith('"'+ "'"));
    assert.ok(core.csv(core.audit('A,B',name),labels).includes(core.csvCell(name)));
  }
  assert.equal(core.csvCell('001'),'"001"');
});

test('Large lists are bounded and limits never silently truncate results', () => {
  const sheet=Array.from({length:10000},(_,i)=>'SKU'+i+',front,back').join('\n');
  const full=core.audit(sheet,'SKU0_front.jpg\nSKU9999_back.jpg');
  assert.equal(full.planned,20000);
  assert.equal(full.summary.missing,19998);
  assert.equal(core.parse(sheet+'\nExtra,front').errors[0].kind,'limit');
  assert.equal(core.audit('A,b','x\n'.repeat(20001)).errors[0].kind,'limit');
  assert.equal(core.audit('A,b','x'.repeat(2000001)).errors[0].kind,'limit');
});
