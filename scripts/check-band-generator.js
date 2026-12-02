'use strict';

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const configs = require('../js/band-archives-config.js');
const reportDir = path.join(root, 'reports/audit-final-dec02');
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const normalize = text => text.replace(/\r\n/g, '\n');
const files = ['index.html', 'sitemap.xml', 'js/app.js', 'js/band-archives-config.js', 'scripts/build-band-landings.js', 'styles/main.css', 'styles/band-landing.css', ...configs.map(config => config.output)];
const before = Object.fromEntries(files.map(file => [file, hash(fs.readFileSync(path.join(root, file)))]));
const isolated = fs.mkdtempSync(path.join(os.tmpdir(), 'fmd-generator-check-'));
fs.mkdirSync(reportDir, { recursive: true });
for (const file of files) {
    const target = path.join(isolated, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(root, file), target);
}
// Optional templates are copied as inputs, never written back to the working tree.
const templates = path.join(root, 'templates');
if (fs.existsSync(templates)) fs.cpSync(templates, path.join(isolated, 'templates'), { recursive: true });
const run = spawnSync(process.execPath, ['scripts/build-band-landings.js'], { cwd: isolated, encoding: 'utf8' });
const differences = [];
let idempotent = false;
let sharedUpdatePreservesEditorial = false;
if (run.status === 0) {
    for (const config of configs) {
        const original = fs.readFileSync(path.join(root, config.output), 'utf8');
        const generated = fs.readFileSync(path.join(isolated, config.output), 'utf8');
        if (normalize(original) !== normalize(generated)) {
            differences.push(config.output);
            const diff = spawnSync('git', ['diff', '--no-index', '--', path.join(root, config.output), path.join(isolated, config.output)], { encoding: 'utf8', maxBuffer: 4000000 });
            fs.writeFileSync(path.join(reportDir, config.slug + '.diff'), diff.stdout);
        }
    }
}
if (run.status === 0 && !differences.length) {
    const generatedFiles = ['sitemap.xml', ...configs.map(config => config.output)];
    const firstHashes = Object.fromEntries(generatedFiles.map(file => [file, hash(fs.readFileSync(path.join(isolated, file)))]));
    const again = spawnSync(process.execPath, ['scripts/build-band-landings.js'], { cwd: isolated, encoding: 'utf8' });
    assert.equal(again.status, 0, again.stderr);
    for (const [file, expected] of Object.entries(firstHashes)) assert.equal(hash(fs.readFileSync(path.join(isolated, file))), expected, 'Second run changed: ' + file);
    idempotent = true;

    // A synthetic modal-only change must propagate without altering any authored page content.
    const marker = 'data-qa-generator-probe="true"';
    const index = fs.readFileSync(path.join(isolated, 'index.html'), 'utf8');
    assert(index.includes('id="zoomImg"'));
    fs.writeFileSync(path.join(isolated, 'index.html'), index.replace('id="zoomImg"', 'id="zoomImg" ' + marker));
    const probe = spawnSync(process.execPath, ['scripts/build-band-landings.js'], { cwd: isolated, encoding: 'utf8' });
    assert.equal(probe.status, 0, probe.stderr);
    for (const config of configs) {
        const original = normalize(fs.readFileSync(path.join(root, config.output), 'utf8'));
        const generated = normalize(fs.readFileSync(path.join(isolated, config.output), 'utf8'));
        assert(generated.includes(marker), 'Shared change missing: ' + config.output);
        assert.equal(generated.replace(' ' + marker, ''), original, 'Editorial content changed: ' + config.output);
    }
    sharedUpdatePreservesEditorial = true;
}
for (const [file, expected] of Object.entries(before)) assert.equal(hash(fs.readFileSync(path.join(root, file))), expected, 'Original changed: ' + file);
const report = { isolated, pages:configs.length, exitCode: run.status, stdout: run.stdout, stderr: run.stderr, differences, idempotent, sharedUpdatePreservesEditorial, originalHashes: before, originalsUnchanged: true };
fs.writeFileSync(path.join(reportDir, process.env.GENERATOR_CHECK_LABEL || 'generator.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ isolated, pages:configs.length, exitCode:run.status, stderr:run.stderr, differences, idempotent, sharedUpdatePreservesEditorial, originalsUnchanged:true }));
if (process.env.GENERATOR_CHECK_ALLOW_DIFFERENCES !== '1') {
    assert.equal(run.status, 0, 'Generator failed');
    assert.deepEqual(differences, [], 'Generated pages differ from the current pages');
}
