'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const commerce = require('../js/catalog-commerce.js');
const source = fs.readFileSync(require.resolve('../js/app.js'), 'utf8');
const context = vm.createContext({ ...commerce, window: { FMDCatalogCommerce: commerce } });
vm.runInContext(source.slice(source.indexOf('function calculateItemBasePrice('), source.indexOf('function isHoodieItem(')), context);
const rows = [];
for (const garment of ['remera_clasica', 'sin_mangas', 'oversize', 'hoodie', 'buzo_cuello_redondo']) {
    for (const color of ['negro', 'blanco']) for (const isDouble of [false, true]) {
        const prices = commerce.getCommercialPrices({ garment, color });
        rows.push({ garment, color, isDouble, size: '2XL', frontCode: 'EXACT.V1', backCode: isDouble ? 'EXACT.V2' : '', lockedUnitPrice: 1,
            expected: prices[isDouble ? 'doble' : 'simple'] });
    }
}
rows.push({ garment: 'sin_mangas', color: 'negro', priceOverride: { simple: 38000 }, lockedUnitPrice: 38000, expected: 39000 });
rows.push({ age: 'chico', color: 'negro', lockedUnitPrice: 33000, expected: 33000 });
rows.push({ garment: 'remera_clasica', isCustom: true, isDouble: true, customPrintCount: 2, lockedUnitPrice: 50000, expected: 54000 });
rows.push({ garment: 'sin_mangas', color: 'blanco', expected: 36000 });
assert(context.refreshSavedCartPrices(rows));
for (const row of rows) {
    assert.equal(row.lockedUnitPrice, row.expected);
    assert.equal(context.calculateItemBasePrice(row), row.expected);
    assert.equal(row.priceOverride, null);
    if (row.size) { assert.equal(row.size, '2XL'); assert.equal(row.frontCode, 'EXACT.V1'); }
}
assert(!rows.find(row => row.age === 'chico').priceUpdate, 'Unchanged price must not produce a warning');
assert.equal(rows[0].priceUpdate.previous, 1);
assert.equal(rows.at(-1).priceUpdate.previous, null, 'Do not invent an unknown previous price');
const saved = JSON.stringify(rows);
assert.equal(context.refreshSavedCartPrices(rows), false, 'Migration must be idempotent');
assert.equal(JSON.stringify(rows), saved);
console.log(JSON.stringify({ status: 'PASS', currentTariffs: rows.length, staleOverridesRemoved: true, exactCodesAndVariantsPreserved: true, idempotent: true }));
