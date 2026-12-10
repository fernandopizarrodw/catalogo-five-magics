'use strict';
const assert=require('node:assert/strict');
const api=require('../js/bundle-campaigns.js');
const rule=api.rules[0],time=Date.parse('2026-12-10T15:00:00-03:00');
const rates={amba:{point:7000,home:10000},centro:{point:9000,home:12000},resto:{point:10000,home:13000}};
function pack(mode='double',group='a'){
    return rule.albums.map((album,index)=>({id:album.productId,designId:album.designId,isDouble:mode==='double',
        age:'adulto',cut:'clasica',garment:'remera_clasica',color:'negro',size:['M','L','2XL'][index],
        bundleOfferId:rule.id,bundleGroupId:group,entrySource:rule.source}));
}
function price(item){return item.isDouble?47000:39000;}
function quote(items,method='retiro_andreani',zoneId='',at=time){
    const prices=items.map(price),subtotal=prices.reduce((sum,value)=>sum+value,0);
    const standard={id:'general_3_plus',subtotal,descuento:subtotal*.1,total:subtotal*.9,
        envioGratis:method==='taller'||method==='retiro_andreani',envioGratisPuntoAndreani:method==='retiro_andreani'};
    return {standard,value:api.choose({items,prices,standard,method,zoneId,rates,time:at})};
}
for(const method of ['taller','retiro_andreani','domicilio',''])for(const zone of ['','amba','centro','resto']){
    const {value}=quote(pack(),method,zone);
    assert.equal(value.total,120000);assert.equal(value.descuento,21000);
    assert.equal(value.envioGratisPuntoAndreani,method==='retiro_andreani');
    assert.equal(value.shippingCost,api.shippingCost(method,zone,rates,true,3));
}
assert.equal(quote(pack('simple'),'taller').value.total,99000);
assert.equal(quote(pack('simple'),'domicilio','centro').value.shippingCost,12000);
assert.equal(quote(pack('simple'),'domicilio','centro').value.total,99000);
for(const zone of ['','amba','centro','resto']){
    const {value}=quote(pack('simple'),'retiro_andreani',zone);
    assert.equal(value.total,105300);assert.equal(value.bundleApplied,undefined);
    assert(value.comparisonNote);
}
for(const change of [items=>{delete items[0].bundleOfferId;},items=>{items.pop();},items=>{items[1].designId=items[0].designId;},
    items=>{items[0].color='blanco';},items=>{items[0].garment='oversize';},items=>{items[0].cut='mujer';},
    items=>{items[0].isCustom=true;},items=>{items[0].isDouble=false;},items=>{items[0].entrySource='catalog';},
    items=>{items[0].id=7101;},items=>{items[0].yearEndGift=true;}]){
    const items=pack();change(items);const {standard,value}=quote(items);assert.equal(value,standard);
}
for(const at of [null,Date.parse(rule.startsAt)-1,Date.parse(rule.endsAt),Date.parse(rule.endsAt)+1]){
    const {standard,value}=quote(pack(),'retiro_andreani','centro',at);assert.equal(value,standard);
}
assert(quote(pack(),'retiro_andreani','',Date.parse(rule.endsAt)-1).value.bundleApplied);
assert.equal(api.nextBoundary(Date.parse(rule.startsAt)-1),Date.parse(rule.startsAt));
assert.equal(api.nextBoundary(time),Date.parse(rule.endsAt));
assert.equal(api.nextBoundary(Date.parse(rule.endsAt)),null);
const unrelated={id:7043,designId:'hermetica-interpretes',isDouble:false};
assert.equal(quote([...pack(),unrelated]).value.total,159000); // Extra stays full price, no stacked 10%.
const largeOrder=[...pack(),...Array.from({length:10},()=>({...unrelated}))];
assert.equal(quote(largeOrder).value.bundleApplied,undefined); // General discount is now better.
assert.equal(quote([...pack('simple','a'),...pack('double','b')]).value.total,219000);
const ordinary=pack().map(({bundleOfferId,bundleGroupId,entrySource,...item})=>item);
const {standard,value}=quote(ordinary);assert.equal(value,standard);
console.log(JSON.stringify({status:'PASS',calendar:true,shippingComparison:true,sourceRestricted:true,noStacking:true,mixedCarts:true,multiplePacks:true,expiry:true}));
