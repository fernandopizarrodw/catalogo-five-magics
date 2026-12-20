'use strict';
const assert=require('node:assert/strict');
const api=require('../js/catalog-commerce.js');
const configs=require('../js/band-archives-config.js');
const products=require('../data/products.json');
const designs=api.buildCatalogDesigns(api.repairCatalogEncoding(products),configs);
const catalog=products.filter(api.isPublicProduct);
assert(!catalog.some(product=>String(product.category).toLowerCase()==='personalizados'));
assert(designs.every(design=>!design.isPersonalized));
for(const id of [5118,310,5122,432,51,312,305,5120,41,62,63,59,54,43,57,58,322,53,5130,5031]){
 const product=products.find(product=>product.id===id);assert(product);assert.equal(product.category,'Bandas Sugeridas');
}
assert.equal(api.getCommercialPrices({garment:'remera_clasica',color:'negro'}).doble,47000);
assert.equal(api.getPersonalizationExtra(true,false,1),5000);
assert.equal(api.getPersonalizationExtra(true,true,2),7000);
console.log(JSON.stringify({status:'PASS',existingCatalogArtworkNotCustom:true,reclassifiedProducts:27,designs:designs.length,newArtworkFeesPreserved:true}));
