const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../js/app.js'),'utf8');
const code=source.slice(source.indexOf('function formatWhatsappOrderSummary('),source.indexOf('// === MODAL VISTA PREVIA DEL CARRITO ==='));
const ctx=vm.createContext({normalizeText:s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()});vm.runInContext(code,ctx);
const items=[{band:'Hermética',productName:'Ácido Argentino',cut:'clasica',color:'negro',size:'2XL',isDouble:true,frontCode:'CAOLB-7377.V1',backCode:'CAOLB-7377.V3'},
{band:'Hermética',productName:'1989',garment:'sin_mangas',color:'negro',size:'XL',frontCode:'H1-7373.V1'},
{band:'Hermética',productName:'Víctimas del Vaciamiento',cut:'clasica',color:'blanco',size:'2XL',isDouble:true,frontCode:'HVDV-7045.V1',backCode:'HVDV-7045.V10'}];
const totals={subtotal:130000,descuento:19500,envio:0,total:110500,shippingPending:false,promotion:{discountRate:.15}};
const before=JSON.stringify({items,totals});const text=ctx.formatWhatsappOrderSummary(items,[47000,39000,44000],totals,'retiro_andreani',true);
for(const code of items.flatMap(i=>[i.frontCode,i.backCode]).filter(Boolean))assert(text.includes(code));
for(const price of ['$47.000','$39.000','$44.000','Subtotal: $130.000','Promo aniversario 15% OFF: -$19.500','TOTAL: $110.500'])assert(text.includes(price),price);
assert(text.includes('Sin mangas unisex negra | XL | Solo frente'));assert(text.includes('\n\n2.'));assert(!/\*|No acumulable|Hasta el|RESUMEN|DATOS/.test(text));assert.equal((text.match(/envío gratis/gi)||[]).length,1);
assert.equal(JSON.stringify({items,totals}),before);
assert(ctx.formatWhatsappCustomer({nombre:'Fernando',apellido:'Pizarro',localidad:'Caseros',cp:'1678'},'retiro_andreani').includes('Punto Andreani a coordinar'));
assert(ctx.formatWhatsappCustomer({nombre:'Fernando',puntoAndreani:{nombre:'Sucursal elegida',direccion:'Calle 123'}},'retiro_andreani').includes('Sucursal elegida · Calle 123'));
assert(ctx.formatWhatsappCustomer({direccion:'Calle 123 Piso 2 Dpto B',telefono:'123',localidad:'Campana',cp:'2804'},'domicilio').includes('Calle 123 Piso 2 Dpto B'));
assert(ctx.formatWhatsappCustomer({nombre:'Fernando'},'taller').includes('Retiro por taller · Villa Martelli'));
console.log('PASS: example totals, exact codes, all delivery modes, buyer data and immutable pricing inputs');
