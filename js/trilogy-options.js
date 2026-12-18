/* Shared controls for a prepared trilogy; catalog data remains authoritative. */
(() => {
    'use strict';
    window.FMDTrilogyOptions = { mount({ form, individual, variants, sizes, options, getSizes, saved = {}, changed }) {
        const panel = document.createElement('div');panel.className='trilogy-shared-fields';
        const controls = {};
        for (const [key,title,placeholder] of [['garment','Modelo','Elegí modelo'],['color','Color','Elegí color'],['mode','Estampa','Elegí estampa'],['size','Talle','Elegí talle']]) {
            const label=document.createElement('label');label.textContent=title;
            const select=document.createElement('select');select.required=true;select.name='trilogy-'+key;select.setAttribute('aria-label',title+' para las tres');
            select.add(new Option(placeholder,''));label.append(select);panel.append(label);controls[key]=select;
        }
        individual.hidden=true;
        individual.before(panel);
        const switcher=document.createElement('button');switcher.type='button';switcher.className='trilogy-individual-toggle';switcher.textContent='Elegir opciones diferentes para cada remera';form.querySelector('[type="submit"]').after(switcher);
        let individualMode=Boolean(saved.individual);
        const selected=()=>variants.map((select,i)=>options[i].find(option=>option.key===select.value));
        const fill=(key,values,label) => {
            const select=controls[key],previous=select.value;
            const first=select.options[0];select.replaceChildren(first);
            values.forEach(value=>select.add(new Option(label(value),value)));
            select.value=values.includes(previous)?previous:'';
        };
        const sharedValues=(key,predicate) => [...new Set(options[0].filter(predicate).map(option=>key==='color'?(option.front.color||'negro'):option[key]))]
            .filter(value=>options.every(list=>list.some(option=>predicate(option)&&(key==='color'?(option.front.color||'negro'):option[key])===value)));
        function refreshChoices() {
            fill('garment',sharedValues('garment',()=>true),value=>({remera_clasica:'Clásica hombre',oversize:'Oversize',sin_mangas:'Sin mangas'})[value]||value);
            fill('color',controls.garment.value?sharedValues('color',option=>option.garment===controls.garment.value):[],value=>value==='blanco'?'Blanca':'Negra');
            fill('mode',controls.color.value?sharedValues('mode',option=>option.garment===controls.garment.value&&(option.front.color||'negro')===controls.color.value):[],value=>value==='double'?'Frente y dorso':'Solo frente');
            fill('size',controls.garment.value?getSizes(controls.garment.value):[],value=>value);
        }
        function saveShared() {
            refreshChoices();
            variants.forEach((select,i)=>{
                const match=options[i].find(option=>option.garment===controls.garment.value&&(option.front.color||'negro')===controls.color.value&&option.mode===controls.mode.value);
                select.value=match?.key||'';select.dispatchEvent(new Event('change'));
                sizes[i].value=controls.size.value;sizes[i].dispatchEvent(new Event('change'));
            });
            changed();
        }
        function showIndividual() {
            individualMode=true;panel.hidden=true;switcher.hidden=true;individual.hidden=false;
            Object.values(controls).forEach(select=>select.required=false);
            variants.forEach(select=>select.required=true);sizes.forEach(select=>select.required=true);
        }
        for(const label of [...individual.children]) {
            const details=document.createElement('details'), summary=document.createElement('summary');
            summary.textContent=label.firstChild.textContent.trim();details.append(summary);label.replaceWith(details);details.append(label);
            details.addEventListener('toggle',()=>{if(details.open)[...individual.children].filter(other=>other!==details).forEach(other=>other.open=false);});
        }
        switcher.onclick=()=>{showIndividual();individual.querySelector('details').open=true;changed();};
        variants.forEach((select,i)=>select.addEventListener('invalid',()=>{showIndividual();select.closest('details').open=true;}));
        sizes.forEach(select=>select.addEventListener('invalid',()=>{showIndividual();select.closest('details').open=true;}));
        variants.forEach(select=>select.required=false);sizes.forEach(select=>select.required=false);
        Object.values(controls).forEach(select=>select.onchange=saveShared);
        refreshChoices();
        const entries=selected();
        const common= saved.common || (entries.every(Boolean) ? {
            garment:entries.every(e=>e.garment===entries[0].garment)?entries[0].garment:'',
            color:entries.every(e=>(e.front.color||'negro')===(entries[0].front.color||'negro'))?(entries[0].front.color||'negro'):'',
            mode:entries.every(e=>e.mode===entries[0].mode)?entries[0].mode:'',
            size:sizes.every(select=>select.value===sizes[0].value)?sizes[0].value:''
        } : {});
        for(const key of ['garment','color','mode','size']){controls[key].value=common[key]||'';refreshChoices();}
        if(individualMode || (entries.some(Boolean)&&!controls.mode.value)){showIndividual();}
        return { state:()=>({individual:individualMode,common:Object.fromEntries(Object.entries(controls).map(([key,select])=>[key,select.value]))}) };
    }};
})();
