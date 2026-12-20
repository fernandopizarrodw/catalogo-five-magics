'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../js/app.js'),'utf8');
const start=source.indexOf('function formatWhatsappOrderSummary(');
const end=source.indexOf('function formatWhatsappCustomer(',start);
const context=vm.createContext({});vm.runInContext(source.slice(start,end),context);
for(const item of [
    {garment:'sin_mangas'}, {cut:'sin_mangas'}, {publicGarmentLabel:'Remera clásica sin mangas unisex'}
]) {
    for(const isDouble of [false,true]) {
        const price=isDouble?47000:39000;
        const message=context.formatWhatsappOrderSummary([{...item,isDouble,productName:'Justice Classic',color:'negro',size:'L',frontCode:'TEST-1062.V1',backCode:'TEST-1062.V2'}],[price],{subtotal:price,descuento:0,envio:0,total:price,promotion:{}},'retiro_andreani');
        assert(message.includes('SIN MANGAS unisex negra | L'));
        assert(!message.includes('Sin mangas'));
        assert(message.includes('TEST-1062.V1'));if(isDouble)assert(message.includes('TEST-1062.V2'));
        assert(message.includes('TOTAL: $'+price.toLocaleString('es-AR')));
    }
}
const classic=context.formatWhatsappOrderSummary([{productName:'Justice Classic',color:'negro',size:'L',cut:'clasica'}],[39000],{subtotal:39000,total:39000,descuento:0,envio:0,promotion:{}},'taller');
assert(classic.includes('Clásica hombre negra | L'));assert(!classic.includes('SIN MANGAS'));
console.log(JSON.stringify({status:'PASS',sleevelessUppercase:true,simpleAndDouble:true,legacyLabels:true,classicUnchanged:true}));
