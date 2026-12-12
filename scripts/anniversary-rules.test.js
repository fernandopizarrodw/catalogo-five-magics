// Anniversary rules: counts, exclusions, boundaries and server-based time.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const api=require('../js/year-end-campaign.js');
assert.equal(api.start,Date.UTC(2026,11,12,3));
assert.equal(api.end,Date.UTC(2026,11,20,3));
assert(!api.active(api.start-1));assert(api.active(api.start));
assert(api.active(api.end-1));assert(!api.active(api.end));
const shirts=[
 {age:'adulto',garment:'remera_clasica',color:'negro',band:'Hermetica'},
 {age:'adulto',cut:'oversize',garment:'oversize',color:'blanco',band:'Slayer',isDouble:true},
 {age:'adulto',cut:'sin_mangas',garment:'sin_mangas',color:'negro',band:'Iron Maiden'},
 {age:'adulto',cut:'mujer',garment:'mujer',color:'blanco',band:'Metallica',isDouble:true}
];
const prices=[39000,46000,39000,44000];
for(let n=1;n<=4;n++)for(const method of ['retiro_andreani','domicilio','moto','taller','']){
 const items=shirts.slice(0,n),unitPrices=prices.slice(0,n),rate=n>=3?.15:n===2?.10:0;
 const q=api.quote(items,unitPrices,unitPrices.map(()=>0),method);
 const subtotal=unitPrices.reduce((a,b)=>a+b,0);
 assert.equal(q.eligiblePaid,n);assert.equal(q.descuento,Math.round(subtotal*rate));
 assert.equal(q.total,subtotal-q.descuento);assert.equal(q.envioGratisPuntoAndreani,method==='retiro_andreani');
 assert.equal(q.envioGratis,method==='retiro_andreani'||method==='taller');
 assert.equal(q.giftAllowed,false);assert.equal(q.giftSelected,false);assert.equal(q.validUntilLabel,'19/12/2026');
 assert.equal(q.discountRate,rate);
}
const excluded=[
 {age:'adulto',garment:'hoodie'}, {category:'Hoodies Otras Bandas'},
 {age:'adulto',garment:'buzo'}, {category:'Buzo Cuello Redondo'},
 {age:'chico',garment:'remera_clasica'}, {age:'adulto',garment:'infantil'},
 {age:'adulto',publicGarmentLabel:'Remera niño'}, {age:'niño'}, {yearEndGift:true,garment:'remera_clasica'}
];
assert(excluded.every(item=>!api.eligible(item)));
for(let n=0;n<=4;n++){
 const items=[...shirts.slice(0,n),...excluded],unitPrices=[...prices.slice(0,n),...excluded.map(()=>60000)];
 const q=api.quote(items,unitPrices,unitPrices.map(()=>0),'retiro_andreani');
 const base=prices.slice(0,n).reduce((a,b)=>a+b,0);
 assert.equal(q.eligiblePaid,n);assert.equal(q.eligibleSubtotal,base);
 assert.equal(q.descuento,Math.round(base*(n>=3?.15:n===2?.10:0)));
 assert.equal(q.envioGratisPuntoAndreani,true);
 assert.equal(q.subtotal,unitPrices.reduce((a,b)=>a+b,0));
}
// Existing configuration markers cannot stack discounts; the individual prices stay intact.
const marked=shirts.slice(0,3).map(item=>({...item,bundleOfferId:'old-offer',bundleGroupId:'a'}));
assert.equal(api.quote(marked,prices.slice(0,3),[0,0,0],'retiro_andreani').total,105400);
const custom=[{...shirts[0],isCustom:true},shirts[1]];
assert.equal(api.quote(custom,[44000,46000],[5000,0],'retiro_andreani').total,81000);
for(const quantity of [1,2,3,4,7])for(const [zone,home]of Object.entries({amba:5000,centro:7000,resto:7000})){
 assert.equal(api.shippingCost('retiro_andreani',quantity,zone,api.start),0);
 assert.equal(api.shippingCost('domicilio',quantity,zone,api.start),home);
 assert.equal(api.shippingCost('domicilio',quantity,zone,api.end-1),home);
 assert.equal(api.shippingCost('domicilio',quantity,zone,api.start-1),undefined);
 assert.equal(api.shippingCost('domicilio',quantity,zone,api.end),undefined);
}
assert.equal(api.shippingCost('domicilio',1,'',api.start),null);
assert.equal(api.shippingCost('domicilio',1,'constructor',api.start),null);
assert.equal(api.shippingCost('retiro_andreani',1,'',api.start),0);
assert.equal(api.shippingCost('moto',1,'amba',api.start),undefined);
async function clockTests(){
 let tick=0,serverDate='Sat, 12 Dec 2026 02:59:00 GMT',deviceNow=Date.UTC(2045,0,1),valid=true;
 const NativeDate=Date;
 class WrongDeviceDate extends NativeDate { constructor(...args){super(...(args.length?args:[deviceNow]));}static now(){return deviceNow;} }
 const context=vm.createContext({module:{exports:{}},Date:WrongDeviceDate,Intl,AbortController,setTimeout,clearTimeout,
  location:{hostname:'catalogo.fivemagicsdesigns.com',search:'?fmd_preview_at=2050-01-01'},
  performance:{now:()=>tick},fetch:async()=>({ok:true,headers:{get:name=>name==='Date'?(valid?serverDate:null):name==='Age'?'599':null}})});
 vm.runInContext(fs.readFileSync(require.resolve('../js/year-end-campaign.js'),'utf8'),context);
 const clock=context.module.exports;
 assert.equal(clock.now(),null);assert.equal(clock.setPreview,undefined);
 assert(await clock.sync());assert.equal(clock.now(),Date.UTC(2026,11,12,2,59));assert(!clock.active());
 serverDate='Sat, 12 Dec 2026 03:00:00 GMT';
 assert(await clock.sync());assert.equal(clock.now(),Date.UTC(2026,11,12,3));assert(clock.active());
 deviceNow=Date.UTC(2001,0,1);tick+=2000;assert(clock.active());assert.equal(clock.now(),Date.UTC(2026,11,12,3,0,2));
 serverDate='Sun, 20 Dec 2026 02:59:59 GMT';assert(await clock.sync());assert(clock.active());
 serverDate='Sun, 20 Dec 2026 03:00:00 GMT';assert(await clock.sync());assert(!clock.active());
 valid=false;assert.equal(await clock.sync(),false);
 const bad=vm.createContext({module:{exports:{}},Date:WrongDeviceDate,Intl,AbortController,setTimeout,clearTimeout,
  performance:{now:()=>tick},fetch:async()=>({ok:true,headers:{get:()=>null}})});
 vm.runInContext(fs.readFileSync(require.resolve('../js/year-end-campaign.js'),'utf8'),bad);
 assert.equal(await bad.module.exports.sync(),false);assert.equal(bad.module.exports.now(),null);assert(!bad.module.exports.active());
}
clockTests().then(()=>console.log(JSON.stringify({status:'PASS',quantities:[1,2,3,4],mixedOrders:true,exclusions:true,noStacking:true,boundaries:true,deviceClockIndependent:true,productionPreviewDisabled:true,missingClockFailsClosed:true}))).catch(error=>{console.error(error);process.exitCode=1;});
