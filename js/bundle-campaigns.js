// Independent bundle rules. Dates include an explicit Argentina UTC offset;
// `endsAt` is exclusive. Add a new ID for each future campaign.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.FMDBundleCampaigns=api;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
    'use strict';
    const rules = [{
        id:'hermetica-trilogy-20261211',
        source:'hermetica_trilogy',
        eligibility:{age:'adulto',cut:'clasica',garment:'remera_clasica',color:'negro'},
        label:'Trilogía Hermética',
        startsAt:'2026-12-10T00:00:00-03:00',
        endsAt:'2026-12-12T00:00:00-03:00',
        albums:[
            {designId:'hermetica-1989',productId:7373},
            {designId:'hermetica-acido-argentino-original-logo-blanco',productId:7377},
            {designId:'hermetica-victimas-del-vaciamiento',productId:7045}
        ],
        offers:{
            simple:{price:99000,freePoint:false},
            double:{price:120000,freePoint:true}
        }
    }];
    function active(rule,time){return Number.isFinite(time)&&time>=Date.parse(rule.startsAt)&&time<Date.parse(rule.endsAt);}
    function forSource(source,time){
        const options=rules.filter(rule=>rule.source===source);
        return options.find(rule=>active(rule,time)) || options.at(-1);
    }
    function nextBoundary(time){
        if(!Number.isFinite(time))return null;
        const dates=rules.flatMap(rule=>[Date.parse(rule.startsAt),Date.parse(rule.endsAt)]).filter(date=>date>time);
        return dates.length?Math.min(...dates):null;
    }
    function shippingCost(method,zoneId,rates,freePoint,quantity){
        if(!quantity||method==='taller')return 0;
        if(!method)return null;
        if(method==='retiro_andreani'&&freePoint)return 0;
        const zone=rates[zoneId];
        return zone?(method==='retiro_andreani'?zone.point:zone.home):null;
    }
    function groups(items,time){
        const batches=new Map();
        items.forEach((item,index)=>{
            if(!item.bundleOfferId||!item.bundleGroupId)return;
            const key=item.bundleOfferId+'::'+item.bundleGroupId;
            if(!batches.has(key))batches.set(key,[]);
            batches.get(key).push({item,index});
        });
        const eligible=[];
        for(const batch of batches.values()){
            const rule=rules.find(rule=>rule.id===batch[0].item.bundleOfferId);
            if(!rule||!active(rule,time)||batch.length!==rule.albums.length)continue;
            const mode=batch[0].item.isDouble?'double':'simple';
            if(!rule.eligibility||!rule.offers[mode]||!Number.isFinite(rule.offers[mode].price)||rule.offers[mode].price<0)continue;
            const valid=batch.every(({item})=>item.entrySource===rule.source
                &&Object.entries(rule.eligibility).every(([field,expected])=>Array.isArray(expected)?expected.includes(item[field]):item[field]===expected)
                &&!item.isCustom&&!item.yearEndGift&&!item.customizationText
                &&(item.isDouble?'double':'simple')===mode)
                &&rule.albums.every(album=>batch.filter(({item})=>item.designId===album.designId&&Number(item.id)===album.productId).length===1);
            if(valid)eligible.push({rule,mode,offer:rule.offers[mode],indexes:batch.map(row=>row.index)});
        }
        return eligible;
    }
    function choose({items,prices,standard,method,zoneId,rates,time}){
        const bundles=groups(items,time);
        if(!bundles.length)return standard;
        // One alternative for the whole order: bundle prices + full-price extras.
        // Never apply the general percentage discount on top of a bundle.
        const subtotal=prices.reduce((sum,price)=>sum+price,0);
        let total=subtotal;
        for(const bundle of bundles)total+=bundle.offer.price-bundle.indexes.reduce((sum,index)=>sum+prices[index],0);
        const freePoint=bundles.some(bundle=>bundle.offer.freePoint);
        const shipping=shippingCost(method,zoneId,rates,freePoint,items.length);
        const normalShipping=shippingCost(method,zoneId,rates,standard.envioGratisPuntoAndreani,items.length);
        let better=false;
        if(shipping!==null&&normalShipping!==null)better=total+shipping<standard.total+normalShipping;
        else if(shipping===null&&normalShipping===null)better=total<standard.total;
        else if(shipping===null){
            // Unknown destination: only prefer the bundle if it wins even at
            // the highest published rate; otherwise keep the confirmed offer.
            const amounts=Object.values(rates).map(zone=>method==='retiro_andreani'?zone.point:zone.home);
            better=amounts.length>0&&total+Math.max(...amounts)<standard.total+normalShipping;
        }else{
            const amounts=Object.values(rates).map(zone=>method==='retiro_andreani'?zone.point:zone.home);
            better=amounts.length>0&&total+shipping<standard.total+Math.min(...amounts);
        }
        if(!better||total>subtotal)return {...standard,bundleEligible:true,comparisonNote:'Aplicamos la promoción habitual porque el total con envío resulta igual o más conveniente.'};
        const validUntilLabel=new Intl.DateTimeFormat('es-AR',{timeZone:'America/Argentina/Buenos_Aires',day:'2-digit',month:'2-digit',year:'numeric'}).format(Math.min(...bundles.map(bundle=>Date.parse(bundle.rule.endsAt)))-1);
        return {
            id:bundles.map(bundle=>bundle.rule.id+'-'+bundle.mode).join('+'),
            label:bundles[0].rule.label,
            discountLabel:'Promoción '+bundles[0].rule.label,
            description:'No acumulable con otros descuentos. '+(freePoint?'Envío gratis a punto Andreani; domicilio según zona.':'Envío según zona y modalidad. Retiro en Villa Martelli sin cargo.'),
            validUntilLabel,subtotal,descuento:subtotal-total,total,
            envioGratis:method==='taller'||(method==='retiro_andreani'&&freePoint),
            envioGratisPuntoAndreani:method==='retiro_andreani'&&freePoint,
            shippingCost:shipping,bundleApplied:true,bundleEligible:true,
            bundleCount:bundles.length
        };
    }
    return {rules,active,forSource,nextBoundary,groups,choose,shippingCost};
});
