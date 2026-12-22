'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const api=require('../js/catalog-commerce.js');
const configs=require('../js/band-archives-config.js');
const products=require('../data/products.json');
const designs=api.buildCatalogDesigns(api.repairCatalogEncoding(products),configs);
const byId=new Map(products.map(product=>[product.id,product]));

assert(designs.length>0);
for(const design of designs){
    const source=byId.get(design.front.productId);
    assert(source.designId || source.variants?.[design.front.variantIndex]?.designId,
        'Persist the designId before sharing permanent links: '+design.designId);
    const url=new URL(api.getDesignUrl(design,configs));
    assert.equal(decodeURIComponent(url.hash.slice('#diseno-'.length)),design.designId);
    assert(fs.existsSync(path.join(__dirname,'..',url.pathname,'index.html')));
    assert(!api.isWithdrawnCatalogItem(design));
}
const legacyAcido=byId.get(7376);
const canonicalAcido=designs.find(design=>design.designId===legacyAcido.catalogAliasOf);
assert(!api.isPublicProduct(legacyAcido));
assert(!designs.some(design=>design.designId===legacyAcido.designId));
assert.equal(canonicalAcido.front.productId,7377);
assert(canonicalAcido.previewsByGarment.remera.some(ref=>ref.stylePreviews?.some(preview=>preview.img.endsWith('ORIGINAL SIN MANGAS.jpg'))));
assert(canonicalAcido.backOptions.some(ref=>ref.productId===7377&&ref.variantIndex===2));
assert(canonicalAcido.backOptions.some(ref=>ref.color==='blanco'));

assert.equal(new Set(designs.map(design=>api.getDesignUrl(design,configs))).size,designs.length);

// Presentation-only double mockups retain the production code of their actual front.
for (const [productId, aliases] of [[7373, [[1,0],[4,0],[6,3]]], [7377, [[1,0],[4,3]]], [7379, [[1,0]]]]) {
    const product=byId.get(productId);
    for (const [preview, front] of aliases) {
        assert.equal(product.variants[preview].orderVariantIndex,front);
        assert.equal(product.variants[preview].designId,product.variants[front].designId);
        assert.equal(product.variants[preview].color,product.variants[front].color);
        assert(product.variants[preview].autoSelectBack);
        assert.equal(product.variants[front].role,'front');
    }
}

// Titles may change; all previously shared identities must still resolve.
const renamed=structuredClone(products);
for(const product of renamed){
    product.name+=' Renombrado';
    for(const variant of product.variants || [])variant.name+=' Renombrado';
}
const renamedIds=new Set(api.buildCatalogDesigns(api.repairCatalogEncoding(renamed),configs).map(design=>design.designId));
assert(designs.every(design=>renamedIds.has(design.designId)));

assert.equal(api.getCommercialPrices({garment:'oversize',color:'blanco'}).simple,39000);
assert.equal(api.getCommercialPrices({garment:'sin_mangas',color:'negro'}).doble,47000);
assert.equal(api.getCommercialPrices({garment:'hoodie',color:'blanco'}).doble,59000);
assert.equal(api.getCommercialPrices({garment:'buzo_cuello_redondo',color:'negro'}).simple,54000);
for(const color of ['negro','blanco']) {
    const classic=api.getCommercialPrices({garment:'remera_clasica',color});
    assert.deepEqual(api.getCommercialPrices({garment:'sin_mangas',color}),classic);
    assert.deepEqual(api.getCommercialPrices({cut:'sin_mangas',color}),classic);
}
assert.equal(api.getPersonalizationExtra(true,true,2),7000);
console.log(JSON.stringify({status:'PASS',designs:designs.length,permanentIdentities:true,renamingPreservesLinks:true,uniqueUrls:true,prices:true}));
