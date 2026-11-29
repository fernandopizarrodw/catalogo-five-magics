'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const configs = require('../js/band-archives-config.js');
const root = path.resolve(__dirname, '..');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
    const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
    const server = http.createServer((req, res) => {
        try {
            let file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
            if (!file.startsWith(root + path.sep) && file !== root) { res.writeHead(403).end(); return; }
            if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
            res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
            fs.createReadStream(file).pipe(res);
        } catch { res.writeHead(404).end(); }
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const origin = `http://127.0.0.1:${server.address().port}`;
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'fmd-band-sleeveless-'));
    const chrome = spawn(process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
    let socket, send, launchError;
    chrome.on('error', error => { launchError = error; });
    const errors = [], failedAssets = [], results = [];
    const reportDir = path.join(root, 'reports/band-sleeveless');
    fs.mkdirSync(reportDir, { recursive: true });
    try {
        const portFile = path.join(profile, 'DevToolsActivePort');
        for (let i = 0; i < 100 && !fs.existsSync(portFile); i++) { if (launchError) throw launchError; await pause(100); }
        const port = fs.readFileSync(portFile, 'utf8').split('\n')[0];
        const targets = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json());
        socket = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
        await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
        let sequence = 0;
        const pending = new Map();
        socket.addEventListener('message', event => {
            const data = JSON.parse(event.data);
            if (data.method === 'Runtime.exceptionThrown') errors.push(data.params.exceptionDetails.exception?.description || data.params.exceptionDetails.text);
            if (data.method === 'Network.responseReceived' && data.params.response.url.startsWith(origin) && data.params.response.status >= 400) failedAssets.push(data.params.response.url);
            const request = pending.get(data.id);
            if (!request) return;
            pending.delete(data.id); clearTimeout(request.timeout);
            data.error ? request.reject(new Error(data.error.message)) : request.resolve(data.result);
        });
        send = (method, params = {}) => new Promise((resolve, reject) => {
            const id = ++sequence;
            const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`Timeout: ${method}`)); }, 15000);
            pending.set(id, { resolve, reject, timeout }); socket.send(JSON.stringify({ id, method, params }));
        });
        const evaluate = async expression => {
            const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
            if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
            return result.result.value;
        };
        const waitFor = async expression => {
            for (let i = 0; i < 150; i++) { if (await evaluate(expression).catch(() => false)) return; await pause(100); }
            throw new Error(`Not ready: ${expression}`);
        };
        const navigate = async pathname => {
            await send('Page.navigate', { url: origin + pathname });
            await waitFor('document.readyState === "complete" && catalogDesigns.length > 0 && document.querySelector("#productsGrid [data-design-id]")');
        };
        await send('Runtime.enable'); await send('Network.enable');
        await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
        if (process.argv.includes('--pantera-maiden')) {
            for (const width of [360, 1440]) {
                await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width < 500 });
                await navigate('/pantera/');
                for (const [id, front, back] of [
                    ['cd-pantera-cowboys-from-hell--p4192', 'remera_pantera_cowboys_from_hell_frente.jpg', 'Cowboys From Hell · Logo Pantera'],
                    ['cd-pantera-far-beyond-driven--p4193', 'remera_pantera_far_beyond_driven_frente.jpg', 'Far Beyond Driven · Logo Pantera'],
                    ['cd-pantera-vulgar-display-of-power--p4191', 'remera_pantera_vulgar_display_of_power_frente.jpg', 'Vulgar Display of Power · Logo Pantera'],
                    ['pantera-vulgar-display-of-power-alternativo', 'remera_pantera_vulgar_display_of_power_frente_v2.jpg', ''],
                    ['pantera-cfh-rojo-pecho', 'logo_rojo_cfh.jpg', '']
                ]) {
                    await evaluate(`openCatalogDesign('${id}', 'remera_clasica'); selectColor('negro'); selectPrintMode('simple'); selectSize('M')`);
                    const simple = await evaluate('({image:selectedCatalogFrontRef?.image, added:addToCartFromModal(), order:cart.generateSummary()})');
                    assert(simple.image?.endsWith(front) && simple.added && simple.order.includes('$38.000'), JSON.stringify(simple));
                    assert(await evaluate(`fetch(${JSON.stringify(simple.image)}).then(response => response.ok)`));
                    await evaluate('cart.clearCart()');
                    if (back) {
                        const double = await evaluate('selectPrintMode("double"); ({added:addToCartFromModal(), order:cart.generateSummary()})');
                        assert(double.added && double.order.includes(back) && double.order.includes('$45.000'), JSON.stringify(double));
                        await evaluate('cart.clearCart()');
                    }
                    await evaluate('closeModal(false,false)');
                }
                assert.equal(await evaluate('catalogDesigns.filter(design => design.designId === "cd-pantera-dimebag-darrell-bn--p46").length'), 1);
                await evaluate('openCatalogDesignForGarment("cd-pantera-dimebag-darrell-bn--p46", "sin_mangas")');
                for (const [color, file, price] of [
                    ['negro', 'dimebag_darrell_BN sin mangas.jpg', '$38.000'],
                    ['blanco', 'dimebag_darrell_BN sin mangas blanca.jpg', '$35.000']
                ]) {
                    const state = await evaluate(`selectColor('${color}'); selectPrintMode('simple'); selectSize('M'); ({
                        image:selectedCatalogFrontRef?.image, added:addToCartFromModal(), order:cart.generateSummary()
                    })`);
                    assert(state.image?.endsWith(file) && state.added && state.order.includes(price) && state.order.includes('DDB-046'), JSON.stringify(state));
                    assert(await evaluate(`fetch(${JSON.stringify(state.image)}).then(response => response.ok)`));
                    await evaluate('cart.clearCart()');
                }
                for (const [garment, color, price] of [
                    ['remera_clasica', 'negro', '$45.000'],
                    ['sin_mangas', 'negro', '$45.000'],
                    ['sin_mangas', 'blanco', '$42.000']
                ]) {
                    const state = await evaluate(`selectModalGarment('${garment}'); selectColor('${color}'); selectPrintMode('double'); selectSize('M'); ({
                        back:selectedCatalogBackRef?.image, added:addToCartFromModal(), order:cart.generateSummary()
                    })`);
                    assert(state.back?.endsWith('DORSO 4-5 FOR IG MOCK REMERA.jpg') && state.added && state.order.includes('Firma y Pantera') && state.order.includes(price), JSON.stringify(state));
                    assert(await evaluate(`fetch(${JSON.stringify(state.back)}).then(response => response.ok)`));
                    await evaluate('cart.clearCart()');
                }
                assert(await evaluate('document.documentElement.scrollWidth <= innerWidth + 1'));
                await navigate('/metallica/');
                await evaluate('openCatalogDesign("metallica-cliff-burton-kill-em-all"); selectColor("negro"); selectPrintMode("simple"); selectSize("M")');
                const cliff = await evaluate('({image:selectedCatalogFrontRef?.image, added:addToCartFromModal(), order:cart.generateSummary()})');
                assert(cliff.image?.endsWith('cliff_burton_kill_em_all.jpg') && cliff.added && cliff.order.includes('$38.000'), JSON.stringify(cliff));
                assert(await evaluate(`fetch(${JSON.stringify(cliff.image)}).then(response => response.ok)`));
                await evaluate('cart.clearCart(); closeModal(false,false)');
                await navigate('/iron-maiden/');
                await evaluate('openCatalogDesign("iron-maiden-run-for-your-lives-japan-edition", "remera_clasica"); selectColor("blanco"); selectPrintMode("double"); selectSize("M")');
                const japan = await evaluate('({image:selectedCatalogFrontRef?.image, added:addToCartFromModal(), order:cart.generateSummary()})');
                assert(japan.image?.endsWith('RFYL-BLANCA - 4-5 IG DOBLE copia.jpg') && japan.added && japan.order.includes('$45.000') && japan.order.includes('Japan Edition'), JSON.stringify(japan));
                assert(await evaluate(`fetch(${JSON.stringify(japan.image)}).then(response => response.ok)`));
                assert(await evaluate('document.documentElement.scrollWidth <= innerWidth + 1'));
            }
            assert.deepEqual(errors, []); assert.deepEqual(failedAssets, []);
            console.log(JSON.stringify({status:'PASS', scope:'Pantera and Maiden mock updates', widths:[360,1440], prices:true, back:true, cart:true, errors, failedAssets}));
            return;
        }
        await navigate('/?banda=Kreator#catalogoPrincipal');
        for (const designId of ['kreator-coma-of-souls', 'kreator-enemy-of-god', 'kreator-extreme-aggression', 'kreator-violent-revolution']) {
            assert(await evaluate(`catalogDesignById.has(${JSON.stringify(designId)})`), designId);
        }
        const bands = await evaluate(`[...new Set(catalogDesigns.filter(design => getCatalogDesignFrontRefs(design).some(ref => ref.role === 'front' && ref.garmentStyle === 'sin_mangas')).map(design => design.band))]`);
        assert(bands.includes('Kreator') && bands.includes('Slayer') && bands.includes('Iron Maiden'));

        const checkBand = async (band, width, landing) => {
            const scope = landing ? 'isCatalogDesignInScope(design)' : `normalizeText(design.band) === normalizeText(${JSON.stringify(band)})`;
            const expected = await evaluate(`catalogDesigns.filter(design => ${scope} && getCatalogDesignFrontRefs(design).some(ref => ref.role === 'front' && ref.garmentStyle === 'sin_mangas')).length`);
            const initialCount = await evaluate('getCatalogDesignResults().length');
            try {
                await waitFor('document.querySelector("#catalogBandSleeveless [data-sleeveless-design-id]")');
            } catch (error) {
                throw new Error(`${band}/${width}/landing=${landing}: ${error.message}; ${JSON.stringify(await evaluate('({garment:bandLandingGarment,collection:bandLandingCollection,section:document.getElementById("catalogBandSleeveless")?.textContent})'))}`);
            }
            assert.equal(await evaluate('document.querySelectorAll("#catalogBandSleeveless [data-sleeveless-design-id]").length'), Math.min(expected, 4), band);
            assert(await evaluate('document.getElementById("catalogBandSleeveless").compareDocumentPosition(productsGrid) & Node.DOCUMENT_POSITION_FOLLOWING'), band);
            await evaluate('document.getElementById("catalogBandSleeveless").scrollIntoView({behavior:"instant"})');
            await waitFor('[...document.querySelectorAll("#catalogBandSleeveless img")].every(img => img.complete && img.naturalWidth > 0)');
            await evaluate('Promise.all([...document.querySelectorAll("#catalogBandSleeveless img")].map(img => img.decode())).then(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))');
            assert(await evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), `Overflow ${band}/${width}`);
            if (band === 'Kreator' || (band === 'Slayer' && landing)) {
                const shot = await send('Page.captureScreenshot', { format: 'png' });
                fs.writeFileSync(path.join(reportDir, `${landing ? 'landing-' : ''}${band.toLowerCase()}-${width}.png`), Buffer.from(shot.data, 'base64'));
            }
            const image = await evaluate('document.querySelector("#catalogBandSleeveless img").getAttribute("src")');
            await evaluate('document.querySelector("#catalogBandSleeveless .catalog-design-card-main").click()');
            assert.equal(await evaluate('selectedModalGarment'), 'sin_mangas', band);
            assert.equal(await evaluate('selectedCatalogFrontRef?.image'), image, band);
            await waitFor('document.querySelectorAll(".carousel-slide img")[currentSlide]?.complete && document.querySelectorAll(".carousel-slide img")[currentSlide]?.naturalWidth > 0');
            if (band === 'Kreator') {
                const order = await evaluate('cart.clearCart();selectPrintMode("simple");selectColor("negro");selectSize("M");({added:addToCartFromModal(),summary:cart.generateSummary(),age:selectedAge,cut:selectedCut,color:selectedColor,size:selectedSize,problem:getModalPurchaseProblem(3)})');
                assert(order.added, JSON.stringify(order)); assert(order.summary.includes('sin mangas')); assert(order.summary.includes('$38.000'));
                await evaluate('cart.clearCart()');
            }
            await evaluate('closeModal(false,false);document.querySelector("[data-band-sleeveless-browse]").click()');
            assert.equal(await evaluate('getCatalogDesignResults().length'), expected, band);
            assert(await evaluate(`getCatalogDesignResults().every(design => ${scope})`), `Mixed bands: ${band}`);
            await evaluate('while (!document.getElementById("catalogLoadMore").hidden) loadMoreCatalogDesigns()');
            assert.equal(await evaluate('document.querySelectorAll("#productsGrid [data-design-id]").length'), expected, band);
            const cardImage = await evaluate('document.querySelector("#productsGrid img").getAttribute("src")');
            await evaluate('document.querySelector("#productsGrid .catalog-design-card-main").click()');
            assert.equal(await evaluate('selectedModalGarment'), 'sin_mangas', band);
            assert.equal(await evaluate('selectedCatalogFrontRef?.image'), cardImage, band);
            await evaluate('closeModal(false,false);document.querySelector("[data-band-sleeveless-browse]").click()');
            assert(await evaluate('document.querySelector("#catalogBandSleeveless [data-sleeveless-design-id]") !== null'), band);
            if (!landing) assert.equal(await evaluate('getCatalogDesignResults().length'), initialCount, band);
            results.push({ band, width, landing, sleevelessDesigns: expected });
        };

        for (const width of [360, 1440]) {
            await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width < 500 });
            await navigate('/?banda=Testament#catalogoPrincipal');
            await evaluate('searchInput.value = "TA2-7346.V3"; searchInput.dispatchEvent(new Event("input", {bubbles:true}))');
            await waitFor('document.querySelector("[data-design-id=testament-argentina-2026] img")?.getAttribute("src").endsWith("testament_flayer_argentina_dorso.jpg")');
            await evaluate('document.querySelector("[data-design-id=testament-argentina-2026] .catalog-design-card-main").click()');
            assert(await evaluate('currentModalSourceRefs[currentSlide]?.image.endsWith("testament_flayer_argentina_dorso.jpg")'));
            await evaluate('closeModal(false,false)');
            await evaluate('openCatalogDesign("cd-testament-souls-of-black--p5123")');
            for (const [garment, color, price] of [
                ['remera_clasica', 'negro', '$45.000'],
                ['remera_clasica', 'blanco', '$45.000'],
                ['sin_mangas', 'negro', '$45.000'],
                ['sin_mangas', 'blanco', '$42.000']
            ]) {
                const suffix = (color === 'blanco' ? 'blanca' : 'negra') + (garment === 'sin_mangas' ? '_sin_mangas' : '');
                const result = await evaluate(`cart.clearCart(); selectModalGarment('${garment}'); selectColor('${color}'); selectPrintMode('double'); selectSize('M'); ({
                    image: selectedCatalogFrontRef?.image, added: addToCartFromModal(), order: cart.generateSummary()
                })`);
                assert(result.image?.endsWith('testament_souls_of_black_' + suffix + '.jpg'), JSON.stringify(result));
                assert(result.added && result.order.includes('Souls of Black - Tracklist') && result.order.includes(price), JSON.stringify(result));
            }
            await evaluate('cart.clearCart(); selectModalGarment("remera_clasica"); selectColor("negro"); selectPrintMode("simple")');
            assert(await evaluate('selectedCatalogFrontRef?.image.endsWith("testament_souls_black.jpg")'));
            await evaluate('closeModal(false,false)');
            await evaluate('openCatalogDesign("testament-live-at-the-fillmore"); selectColor("negro"); selectPrintMode("double"); selectSize("M")');
            const fillmore = await evaluate('({image:selectedCatalogFrontRef?.image, added:addToCartFromModal(), order:cart.generateSummary()})');
            assert(fillmore.image?.endsWith('/LIVE 4-5 IG DOBLE.jpg') && fillmore.added && fillmore.order.includes('Live at the Fillmore · Tracklist'), JSON.stringify(fillmore));
            await evaluate('cart.clearCart(); closeModal(false,false)');
            for (const [page, id, back, mocks] of [
                ['/iron-maiden/', 'cd-iron-maiden-eddie-gaucho-argentino--p7040', 'Dorso Buenos Aires 2026', ['EDDIE GAUCHO 4-5 IG DOBLE.jpg', 'eddie gacu hoBLANCA - 4-5 IG DOBLE copia.jpg', 'EDDIE GAUCHOSIN MANGAS NEGRA DOBLE.jpg', 'EDDIE GAUCHOSIN MANGAS BLANCA DOBLE.jpg']],
                ['/slayer/', 'cd-slayer-seasons-in-the-abyss--p7104', 'Dorso Seasons in the Abyss · Tracklist', ['4-5 IG DOBLE.jpg', 'BLANCA - 4-5 IG DOBLE copia.jpg', 'SIN MANGAS NEGRA DOBLE.jpg', 'SIN MANGAS BLANCA DOBLE.jpg']]
            ]) {
                await navigate(page);
                if (page === '/iron-maiden/') {
                    assert(await evaluate('document.querySelector("#japan-edition").nextElementSibling.id === "bandFearFeature"'));
                    await evaluate('document.querySelector("#japan-edition .band-featured-collection-card").click()');
                    for (const [garment, color, simple, double, price] of [
                        ['remera_clasica', 'negro', 'japan maiden frente con mangas.jpg', 'RFYL-4-5 IG DOBLE.jpg', '$45.000'],
                        ['remera_clasica', 'blanco', 'japan maiden frente con mangas blanca.jpg', 'RFYL-BLANCA - 4-5 IG DOBLE copia.jpg', '$45.000'],
                        ['sin_mangas', 'negro', 'japan maiden frente sin mangas.jpg', 'RFYL-SIN MANGAS NEGRA DOBLE.jpg', '$45.000'],
                        ['sin_mangas', 'blanco', 'japan maiden frente sin mangas blanca.jpg', 'RFYL-SIN MANGAS BLANCA DOBLE.jpg', '$42.000']
                    ]) {
                        const result = await evaluate(`(async () => {
                            selectModalGarment('${garment}'); selectColor('${color}'); selectPrintMode('simple'); selectSize('M');
                            const simpleImage = selectedCatalogFrontRef?.image;
                            selectPrintMode('double');
                            const doubleImage = selectedCatalogFrontRef?.image;
                            const added = addToCartFromModal();
                            const order = cart.generateSummary();
                            cart.clearCart();
                            const loads = await Promise.all([simpleImage, doubleImage].map(img => fetch(img).then(res => res.ok)));
                            return {simpleImage, doubleImage, added, order, loads};
                        })()`);
                        assert(result.loads.every(Boolean) && result.simpleImage?.endsWith(simple) && result.doubleImage?.endsWith(double) && result.added && result.order.includes('Dorso: Run For Your Lives · Japan Edition') && result.order.includes(price), JSON.stringify(result));
                    }
                    await evaluate('closeModal(false,false)');
                }
                if (page === '/slayer/') {
                    const order = await evaluate('getCatalogDesignResults().map(design => design.designId)');
                    for (const [family, classic] of [
                        ['reign-in-blood', 'cd-slayer-reign-in-blood--p7101'],
                        ['hell-awaits', 'slayer-hell-awaits'],
                        ['seasons', 'cd-slayer-seasons-in-the-abyss--p7104'],
                        ['aguila', 'slayer-aguila'],
                        ['angel-of-death', 'cd-slayer-angel-of-death--p7102']
                    ]) {
                        const indexes = order.flatMap((id, i) => id.includes(family) ? [i] : []);
                        assert(indexes.length > 1 && order[indexes[0]] === classic, family);
                        assert(indexes.every((index, offset) => index === indexes[0] + offset), family);
                    }
                    await evaluate('selectBandLandingCollection("3d-fmd")');
                    assert(await evaluate('getCatalogDesignResults().some(design => design.designId === "slayer-3d-fmd-seasons-in-the-abyss")'));
                    assert(await evaluate('["slayer-3d-fmd-hell-awaits-roja", "slayer-3d-fmd-hell-awaits-dorada"].every(id => getCatalogDesignResults().some(design => design.designId === id))'));
                    await evaluate('openCatalogDesign("slayer-3d-fmd-hell-awaits-roja"); selectColor("blanco")');
                    assert(await evaluate('selectedCatalogFrontRef?.image.endsWith("slayer_hell_awaits_white_frente_3d.jpg") && selectedPrintMode === "simple"'));
                    await evaluate('closeModal(false,false); openCatalogDesign("cd-slayer-fmd-originals--hell-awaits")');
                    for (const [garment, color, file, price] of [
                        ['remera_clasica', 'negro', 'remera_hell_awaits_doble_fmd_edition.jpg', '$45.000'],
                        ['sin_mangas', 'blanco', 'slayer_hell_awaits_sin_mangas_fmd_blanca.jpg', '$42.000']
                    ]) {
                        const hell = await evaluate(`selectModalGarment('${garment}'); selectColor('${color}'); selectPrintMode('double'); selectSize('M'); ({
                            image:selectedCatalogFrontRef?.image, added:addToCartFromModal(), order:cart.generateSummary()
                        })`);
                        assert(hell.image?.endsWith(file) && hell.added && hell.order.includes('Hell Awaits · Emblema FMD') && hell.order.includes(price), JSON.stringify(hell));
                        await evaluate('cart.clearCart()');
                    }
                    await evaluate('closeModal(false,false); openCatalogDesignForGarment("slayer-hell-awaits-arte-alternativo", "sin_mangas")');
                    assert(await evaluate('selectedCatalogFrontRef?.image.endsWith("slayer_hell_awaits_frente_V2_sin_mangas.jpg")'));
                    await evaluate('closeModal(false,false)');
                }
                await evaluate(`openCatalogDesign('${id}')`);
                for (const [i, file] of mocks.entries()) {
                    const result = await evaluate(`(async () => {
                        selectModalGarment('${i < 2 ? 'remera_clasica' : 'sin_mangas'}');
                        selectColor('${i % 2 ? 'blanco' : 'negro'}');
                        selectPrintMode('double');
                        const index = currentModalSourceRefs.findIndex(ref => ref.image.endsWith('/' + ${JSON.stringify(file)}));
                        if (index < 0) return {index};
                        goToSlide(index, false);
                        selectSize('M');
                        const image = selectedCatalogFrontRef?.image;
                        const back = selectedCatalogBackRef?.label;
                        const result = {back, image, added:addToCartFromModal(), order:cart.generateSummary()};
                        cart.clearCart();
                        return {...result, loaded:(await fetch(image)).ok};
                    })()`);
                    assert(result.loaded && result.image.endsWith('/' + file) && result.added && result.order.includes(back.replace(/^Dorso /, '')) && result.order.includes(i === 3 ? '$42.000' : '$45.000'), JSON.stringify(result));
                }
                await evaluate('closeModal(false,false)');
            }
            for (const [band, id, back] of [
                ['Exodus', 'exodus-hammer-and-life', 'Dorso Exodus - Logo rojo'],
                ['System of a Down', 'system-of-a-down-hypnotize', 'Dorso Hypnotize - Logo y título']
            ]) {
                await navigate('/?banda=' + encodeURIComponent(band) + '#catalogoPrincipal');
                assert(await evaluate(`getCatalogDesignResults().some(design => design.designId === '${id}')`), band);
                await evaluate(`document.querySelector('[data-design-id="${id}"] .catalog-design-card-main').click(); selectColor('negro'); selectPrintMode('double'); selectSize('M')`);
                const order = await evaluate('({back:selectedCatalogBackRef?.label, added:addToCartFromModal(), summary:cart.generateSummary()})');
                assert.equal(order.back, back);
                assert(order.added && order.summary.includes('$45.000'), JSON.stringify(order));
                await evaluate('cart.clearCart(); closeModal(false,false)');
            }
            await navigate('/helloween/');
            await evaluate('openCatalogDesign("helloween-keeper-of-the-seven-keys-part-i", "remera_clasica"); selectColor("blanco")');
            assert(await evaluate('selectedCatalogFrontRef?.image.endsWith("keeper_I_blanca.jpg")'));
            await evaluate('selectColor("negro"); selectModalGarment("sin_mangas"); selectPrintMode("double")');
            assert(await evaluate('currentModalSourceRefs.some(ref => ref.image.endsWith("keeper_I_sin_mangas.jpg"))'));
            await evaluate('closeModal(false,false)');
            for (const [slug, band] of [['acdc', 'AC/DC'], ['metallica', 'Metallica']]) {
                await navigate('/' + slug + '/');
                assert.equal(await evaluate('BAND_LANDING_BAND'), band);
                assert(await evaluate('getCatalogDesignResults().length > 15 && getCatalogDesignResults().every(isCatalogDesignInScope)'));
                assert(await evaluate('document.documentElement.scrollWidth <= innerWidth + 1'));
                if (slug === 'metallica') {
                    assert(await evaluate('["metallica-hardwired-clasica", "metallica-hardwired-alternativa", "metallica-skull-heart"].every(id => getCatalogDesignResults().some(design => design.designId === id))'));
                }
                await evaluate('document.querySelector("#productsGrid .catalog-design-card-main").click()');
                assert.equal(await evaluate('currentCatalogDesign.band'), band);
                await evaluate('closeModal(false,false)');
            }
            await navigate('/megadeth/');
            await evaluate('selectBandLandingCollection("rust"); selectBandLandingGarment("sin_mangas")');
            const rustMocks = await evaluate(`getCatalogDesignResults().flatMap(design =>
                getCatalogDesignFrontRefs(design)
                    .filter(ref => ref.image.includes('/megadeth_sin_mangas/'))
                    .map(ref => ({
                        file: ref.image.split('/').pop(),
                        id: design.designId,
                        back: design.backOptions.some(back => normalizeText(back.selectionLabel || back.label) === normalizeText(ref.autoSelectBack))
                    }))
            )`);
            assert.equal(rustMocks.length, 10, JSON.stringify(rustMocks));
            assert(rustMocks.every(mock => mock.back), JSON.stringify(rustMocks));
            for (const mock of rustMocks.filter(mock => mock.file !== '-RIP H18.jpg')) {
                const result = await evaluate(`(async () => {
                    openCatalogDesign(${JSON.stringify(mock.id)}, 'sin_mangas');
                    const index = currentModalSourceRefs.findIndex(ref => ref.image.endsWith(${JSON.stringify('/' + mock.file)}));
                    if (index < 0) return {index};
                    goToSlide(index);
                    const ref = currentModalSourceRefs[index];
                    const asset = await fetch(ref.image);
                    const result = {loaded:asset.ok, image:selectedCatalogFrontRef?.image, back:selectedCatalogBackRef?.label, expected:ref.autoSelectBack, price:resolveModalPriceConfig().doble};
                    closeModal(false,false);
                    return result;
                })()`);
                assert(result.loaded && result.image?.endsWith('/' + mock.file) && result.back === result.expected && result.price === 45000, JSON.stringify({mock, result}));
            }
            await evaluate('selectBandLandingGarment("hoodie"); selectBandLandingCollection("originals"); document.querySelector(".band-landing-all-designs button").click()');
            assert(await evaluate('getCatalogDesignResults().length === catalogDesigns.filter(isCatalogDesignInScope).length'));
            await evaluate('selectBandLandingCollection("so-far")');
            assert(await evaluate('getCatalogDesignResults().some(design => design.designId === "megadeth-so-far-1988-live")'));
            await evaluate('openCatalogDesign("cd-megadeth-so-far-so-good--alternative", "sin_mangas"); selectColor("blanco"); selectPrintMode("double"); selectSize("M")');
            const soFar = await evaluate('({image:selectedCatalogFrontRef?.image, back:selectedCatalogBackRef?.label, price:resolveModalPriceConfig().doble, added:addToCartFromModal()})');
            assert(soFar.image?.endsWith('sin mangas blanca so far.jpg'), JSON.stringify(soFar));
            assert(soFar.back?.includes('So What!') && soFar.price === 42000 && soFar.added, JSON.stringify(soFar));
            await evaluate('closeModal(false,false); cart.clearCart(); selectBandLandingCollection("featured")');
            await evaluate('document.querySelector(".band-landing-hero a[href=\'#diseno-megadeth-hangar-18-outbreak-vaccination\']").click()');
            await waitFor('currentCatalogDesign?.designId === "megadeth-hangar-18-outbreak-vaccination"');
            await evaluate('closeModal(false,false)');
            assert.equal(await evaluate('document.querySelector("#productsGrid [data-design-id]")?.dataset.designId'), 'megadeth-hangar-18-outbreak-vaccination');
            await evaluate('document.querySelector("#productsGrid .catalog-design-card-main").click()');
            const megadeth = await evaluate('({images:currentModalSourceRefs.map(ref=>ref.image),back:currentCatalogDesign.backOptions.map(ref=>ref.image),selected:selectedCatalogFrontRef?.image})');
            assert.equal(megadeth.images.length, 5, JSON.stringify(megadeth));
            await evaluate('selectModalGarment("sin_mangas")');
            const sleevelessHangar = await evaluate('currentModalSourceRefs.map(ref => ref.image)');
            assert(sleevelessHangar.some(image => image.endsWith('Hangar 18 frente sin mangas.jpg')));
            assert(sleevelessHangar.some(image => image.endsWith('Hangar 18 frente y dorso sin mangas.jpg')));
            await evaluate(`(() => {
                selectColor('negro');
                selectSize('M');
                const back = getCatalogDesignBackChoices().find(ref => ref.label.includes('1990'));
                selectCatalogDesignBack(back.productId, back.variantIndex);
            })()`);
            const lineup = await evaluate('({image:selectedCatalogFrontRef?.image, added:addToCartFromModal(), summary:cart.generateSummary()})');
            assert(lineup.image?.endsWith('/-RIP H18.jpg'), JSON.stringify(lineup));
            assert(lineup.added && lineup.summary.includes('1990') && lineup.summary.includes('$45.000'), JSON.stringify(lineup));
            await evaluate('cart.clearCart(); selectPrintMode("simple")');
            for (const [garment, color, simple, double] of [
                ['remera_clasica', 'negro', 38000, 45000],
                ['remera_clasica', 'blanco', 38000, 45000],
                ['sin_mangas', 'negro', 38000, 45000],
                ['sin_mangas', 'blanco', 35000, 42000]
            ]) {
                await evaluate(`selectModalGarment('${garment}'); selectColor('${color}'); selectSize('M')`);
                for (const [mode, expected] of [['simple', simple], ['double', double]]) {
                    const price = '$' + expected.toLocaleString('es-AR');
                    const result = await evaluate(`cart.clearCart(); selectPrintMode('${mode}'); ({
                        price: document.getElementById('modalPrice').textContent,
                        image: selectedCatalogFrontRef?.image,
                        consultation: buildModalConsultationWhatsappMessage(),
                        added: addToCartFromModal(), order: cart.generateSummary()
                    })`);
                    assert(result.price.endsWith(price), JSON.stringify(result));
                    assert(result.added && result.order.includes(price), JSON.stringify(result));
                    if (color === 'blanco') {
                        const expectedImage = garment === 'sin_mangas'
                            ? (mode === 'simple' ? 'Hangar 18 frente sin mangas_blanca.jpg' : 'H18BLANCAS DOBLES.jpg')
                            : (mode === 'simple' ? 'HANGAR FRENTE 4_5 MOCK OFICIAL_BLANCA.jpg' : 'h18BLANCA-REMERA DOBLE ESTAMPA copia.jpg');
                        assert(result.image.endsWith(expectedImage), JSON.stringify(result));
                    }
                    if (garment === 'sin_mangas' && color === 'blanco') assert(result.consultation.includes(price));
                }
            }
            await evaluate('cart.clearCart()');
            await evaluate('selectModalGarment("remera_clasica")');
            assert(megadeth.back.some(image => image.includes('HANGARDORSO')));
            assert(megadeth.selected.includes('HANGAR FRENTE'));
            await evaluate('selectColor("negro");selectSize("M");selectPrintMode("double")');
            const megadethOrder = await evaluate('({added:addToCartFromModal(),summary:cart.generateSummary(),back:selectedCatalogBackRef?.image,price:resolveModalPriceConfig().doble})');
            assert(megadethOrder.added, JSON.stringify(megadethOrder));
            assert(megadethOrder.back.includes('HANGARDORSO'));
            assert.equal(megadethOrder.price, 45000);
            assert(megadethOrder.summary.includes('$45.000'));
            await evaluate('cart.clearCart()');
            await evaluate('closeModal(false,false)');
            await navigate('/?banda=Kreator#catalogoPrincipal');
            await evaluate('openCatalogDesign("kreator-extreme-aggression","sin_mangas")');
            assert.equal(await evaluate('selectedModalGarment'), 'sin_mangas');
            assert(await evaluate('getCatalogDesignSleevelessPreview(currentCatalogDesign)?.image.includes("extreme sin mangas.jpg")'));
            await evaluate('closeModal(false,false)');
            await evaluate('openCatalogDesignForGarment("kreator-violent-revolution","sin_mangas")');
            assert(await evaluate('selectedCatalogFrontRef?.image.includes("violent sin mangas.jpg")'));
            await evaluate('closeModal(false,false)');
            for (const band of bands) {
                await evaluate(`openBandAccess(${JSON.stringify(band)})`);
                await checkBand(band, width, false);
            }
            await evaluate('openBandAccess("AC/DC")');
            assert.equal(await evaluate('document.getElementById("catalogBandSleeveless")'), null, 'Do not advertise missing mocks');
            await evaluate('showFullCatalog()');
            assert.equal(await evaluate('document.getElementById("catalogBandSleeveless")'), null, 'Clear previous band');
            await evaluate('filterByGarment("sin_mangas")');
            assert(await evaluate('getCatalogDesignResults().every(design => Boolean(getCatalogDesignSleevelessPreview(design)))'));
            assert(await evaluate('new Set(getCatalogDesignResults().map(design => design.band)).size') >= bands.length);
            for (const config of configs) {
                await navigate(`/${config.slug}/`);
                assert(await evaluate('!bandLandingCollection && !bandLandingGarment && getCatalogDesignResults().length === catalogDesigns.filter(isCatalogDesignInScope).length'), config.slug);
                if (config.slug === 'kreator') {
                    assert.equal(await evaluate('document.querySelector("#bandLandingTitle").textContent'), 'KREATOR · BUENOS AIRES 2026');
                    assert.equal(await evaluate('document.querySelector(".band-landing-hero .band-landing-primary-cta").textContent'), 'ELEGIR MI REMERA');
                    assert(await evaluate('document.querySelector(".band-landing-catalog").compareDocumentPosition(document.querySelector(".purchase-volume-promo")) & Node.DOCUMENT_POSITION_FOLLOWING'));
                    assert.deepEqual(await evaluate('[...document.querySelectorAll("#productsGrid [data-design-id]")].slice(0,6).map(card => card.dataset.designId)'), [
                        'kreator-extreme-aggression', 'cd-kreator-pleasure--p5091', 'kreator-coma-of-souls',
                        'kreator-enemy-of-god', 'kreator-violent-revolution', 'cd-kreator-krushers--p5091'
                    ]);
                    assert(await evaluate('["Gods of Violence","Phantom Antichrist","Pleasure to Kill"].every(name => getCatalogDesignResults().some(design => design.publicName === name))'));
                }
                if (bands.some(band => band.toLowerCase() === config.band.toLowerCase())) await checkBand(config.band, width, true);
            }
        }
        assert.deepEqual(errors, []); assert.deepEqual(failedAssets, []);
        fs.writeFileSync(path.join(reportDir, 'results.json'), JSON.stringify({ status: 'PASS', results, errors, failedAssets }, null, 2));
        console.log(JSON.stringify({ status: 'PASS', bands: bands.length, widths: [360, 1440], routesChecked: results.length, visibleMocks: true, bandScopedFilters: true, correctModal: true, cart: true, errors, failedAssets, reportDir }));
    } finally {
        if (send) await send('Browser.close').catch(() => {});
        socket?.close();
        for (let i = 0; i < 20 && chrome.exitCode === null; i++) await pause(100);
        if (chrome.exitCode === null) chrome.kill();
        server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
    }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
