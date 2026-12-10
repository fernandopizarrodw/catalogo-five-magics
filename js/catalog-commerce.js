// Shared, read-only catalog identity and garment tariffs. No cart or customer data.
(function(root, factory) {
    const api = factory(root.FMDCatalogDesign || (typeof module === 'object' && module.exports ? require('./catalog-design.js') : null));
    if (typeof module === 'object' && module.exports) module.exports = api;
    root.FMDCatalogCommerce = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function(Design) {
    'use strict';
const WITHDRAWN_PRODUCT_IDS = new Set([46, 47, 48, 323, 324, 326, 327, 328, 329, 410, 411, 412, 413, 414, 415, 417, 418, 4190, 4191, 4192, 4193, 4194, 5126, 6002, 6008, 7227, 7228, 7229, 7233, 7234, 7235, 7336, 7337, 7343, 7367, 7368]);
const PUBLIC_VISIBILITY_TIERS = new Set(['hero', 'featured', 'catalog', 'archive']);
function normalizeText(value) {
    return String(value || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

function getPublicCommerceText(text = '') {
    return String(text || '')
        .replace(/Reimagined\s+Retro/gi, 'Versión retro FMD')
        .replace(/Reimagined/gi, 'Versión FMD')
        .replace(/Re-edición\s+FMD/gi, 'Reedición FMD')
        .replace(/FMD\s+Editions?/gi, 'Versión FMD')
        .replace(/(?:Diseño|Arte)\s+Original\s+FMD/gi, 'Original FMD')
        .replace(/\s+-\s+Original\s+FMD/gi, ' · Original FMD')
        .replace(/Simple\s*\+\s*Doble/gi, 'Solo frente o frente y dorso')
        .replace(/Estampa\s+simple/gi, 'Solo frente')
        .replace(/Doble\s+estampa/gi, 'Frente y dorso')
        .replace(/Frente\s*\/\s*Dorso/gi, 'Frente y dorso');
}

function getCatalogBandLabel(product) {
    const tags = Array.isArray(product?.tags) ? product.tags.map(normalizeText) : [];
    if (normalizeText(product?.band) === 'andre matos' && tags.includes('angra')) return 'Angra';
    const rawLabel = String(product?.band || product?.category || 'Otros diseños').trim();
    const publicLabels = {
        epica: 'EPICA',
        acdc: 'AC/DC',
        hermetica: 'Hermética',
        personalizados: 'Personalizados'
    };
    return publicLabels[normalizeText(rawLabel).replace(/[^a-z0-9]/g, '')] || rawLabel;
}

function repairCatalogEncoding(value) {
    if (typeof value === 'string') {
        const c = (...codes) => String.fromCodePoint(...codes);
        const replacements = [
            [c(0xc3,0xa1), 'á'], [c(0xc3,0xa9), 'é'], [c(0xc3,0xad), 'í'], [c(0xc3,0xb3), 'ó'], [c(0xc3,0xba), 'ú'], [c(0xc3,0xb1), 'ñ'], [c(0xc3,0xbc), 'ü'],
            [c(0xc3,0x81), 'Á'], [c(0xc3,0x89), 'É'], [c(0xc3,0x8d), 'Í'], [c(0xc3,0x93), 'Ó'], [c(0xc3,0x9a), 'Ú'], [c(0xc3,0x91), 'Ñ'], [c(0xc3,0x9c), 'Ü'],
            [c(0xc2,0xa1), '¡'], [c(0xc2,0xbf), '¿'], [c(0xc2,0xb7), '·'], [c(0xc2,0xb1), '±'],
            [c(0xe2,0x80,0x94), '—'], [c(0xe2,0x80,0x93), '-'], [c(0xe2,0x80,0xa2), '•'], [c(0xe2,0x86,0x92), '→'], [c(0xe2,0x86,0x90), '←'],
            [c(0xe2,0x20ac,0x201d), '—'], [c(0xe2,0x20ac,0x201c), '-'], [c(0xe2,0x20ac,0xa2), '•'], [c(0xe2,0x2020,0x2019), '→'], [c(0xe2,0x2020,0x90), '←'],
            [c(0xe2,0x9a,0xa1), '⚡'], [c(0xe2,0x9c,0xa8), '✨'], [c(0xe2,0x9c,0x8d,0xef,0xb8,0x8f), '✍️'],
            [c(0xe2,0x161,0xa1), '⚡'], [c(0xe2,0x153,0xa8), '✨'], [c(0xe2,0x153,0x8d,0xef,0xb8,0x8f), '✍️'],
            [c(0xf0,0x9f,0x8e,0xb8), '🎸'], [c(0xf0,0x9f,0x92,0x80), '💀'], [c(0xf0,0x9f,0x93,0xa6), '📦'], [c(0xf0,0x9f,0xa4,0xaf), '🤯'],
            [c(0xf0,0x178,0x17d,0xb8), '🎸'], [c(0xf0,0x178,0x2019,0x20ac), '💀'], [c(0xf0,0x178,0x201c,0xa6), '📦'], [c(0xf0,0x178,0xa4,0xaf), '🤯'],
            [c(0xf0,0x9f,0x87,0xa6,0xf0,0x9f,0x87,0xb7), '🇦🇷'], [c(0xf0,0x9f,0x94,0xa5), '🔥']
        ];
        return replacements
            .reduce((text, [bad, good]) => text.split(bad).join(good), value)
            .replace(/\s\?\s/g, ' · ');
    }
    if (Array.isArray(value)) return value.map(repairCatalogEncoding);
    if (value && typeof value === 'object') {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, repairCatalogEncoding(item)]));
    }
    return value;
}

function isHistoricalBackProduct(product) {
    const category = normalizeText(product?.category || '');
    const name = normalizeText(product?.name || '');
    return category === 'dorsales'
        || name.startsWith('dorso ')
        || name.includes(' dorsos')
        || name.endsWith(' dorso');
}

function getCatalogDesignResolverId({ product, conceptName, transitionId, slugify }) {
    const familyId = String(product?.designFamilyId || '').trim();
    const isGenericCardFamily = /^megadeth-card-\d+$/i.test(familyId);
    if (familyId && !isGenericCardFamily) {
        return `cd-${slugify(familyId)}--${slugify(conceptName)}`;
    }
    return `cd-${transitionId}--p${product.id}`;
}

function buildConservativeCatalogDesignIds(products) {
    if (!Design) return {};
    const explicitIds = {};
    products.forEach(product => {
        const variants = Array.isArray(product?.variants) && product.variants.length
            ? product.variants
            : [{ img: product?.img, name: product?.name, role: 'front', garmentCategory: product?.category }];
        const groups = new Map();
        variants.forEach((variant, variantIndex) => {
            if (Design.isBackVariant(variant)) return;
            const conceptName = Design.getConceptName(product, variant);
            const garment = Design.getGarment(variant, product);
            const key = `${normalizeText(conceptName)}|${garment}`;
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key).push({ variant, variantIndex, conceptName });
        });
        groups.forEach(entries => {
            if (entries.length <= 1) return;
            const nonTechnicalPresentations = entries.filter(entry => !/(frente\s+y\s+dorso|combo|full\s+art|hoodies?\s+models?)/i.test(entry.variant?.name || ''));
            if (nonTechnicalPresentations.length <= 1) return;
            entries.forEach(entry => {
                explicitIds[`${product.id}:${entry.variantIndex}`] = `cd-${Design.slugify(getCatalogBandLabel(product))}-${Design.slugify(entry.conceptName)}--p${product.id}-v${entry.variantIndex + 1}`;
            });
        });
    });
    return explicitIds;
}

function isWithdrawnCatalogItem(item) {
    if (!item) return false;
    const tokens = /pantera|dimebag|darrell|cowboys[\s_-]*from[\s_-]*hell|(?:^|[^a-z0-9])cfh(?:$|[^a-z0-9])/i;
    if (typeof item === 'string') return tokens.test(item);
    if (WITHDRAWN_PRODUCT_IDS.has(Number(item.id || item.productId))) return true;
    const fields = ['name','designName','band','category','designId','productName','variantName','frontName','backName','frontImage','backImage','customizationText','backIdeas','img','variants','stylePreviews'];
    if (tokens.test(fields.map(key => JSON.stringify(item[key] || '')).join(' '))) return true;
    return ['backCode','frontCode','code'].some(key => {
        const match = String(item[key] || '').match(/-(\d+)(?:\.|$)/);
        return match && WITHDRAWN_PRODUCT_IDS.has(Number(match[1]));
    });
}

const PRECIOS = {
    simple: 39000,
    doble: 47000,
    simple_personalizado: 44000,
    doble_personalizado: 54000
};
const PRECIOS_CLASICA_BLANCA = { simple: 36000, doble: 44000 };
const PRECIOS_SIN_MANGAS_NEGRA = { simple: 38000, doble: 46000 };
const PRECIOS_SIN_MANGAS_BLANCA = { simple: 35000, doble: 42000 };
const PRECIOS_OVERSIZE = {
    simple: 42000,
    doble: 50000,
    simple_personalizado: 47000,
    doble_personalizado: 57000
};
const PRECIOS_OVERSIZE_BLANCA = { simple: 39000, doble: 46000 };
const PRECIOS_CHICOS = {
    simple: 33000,
    doble: 36000
};
const PRECIOS_HOODIES = {
    simple: 56000,
    doble: 62000
};
const PRECIOS_HOODIE_BLANCO = { simple: 53000, doble: 59000 };
const PRECIOS_BUZO_REDONDO = {
    simple: 54000,
    doble: 60000
};
const PRECIOS_BUZO_BLANCO = { simple: 51000, doble: 57000 };
const PERSONALIZADO_EXTRA = 5000;
const PERSONALIZADO_AMBAS = 7000;
const FECHA_VIGENCIA = "2 de diciembre de 2026";

function getCommercialPrices({ category = '', cut = '', age = '', color = 'negro', garment = '' } = {}) {
    const white = normalizeText(color).startsWith('blanc');
    if (/hoodie/i.test(category) || garment === 'hoodie') return white ? PRECIOS_HOODIE_BLANCO : PRECIOS_HOODIES;
    if (category === 'Buzo Cuello Redondo' || garment === 'buzo_cuello_redondo') return white ? PRECIOS_BUZO_BLANCO : PRECIOS_BUZO_REDONDO;
    if (age === 'chico') return PRECIOS_CHICOS;
    if (garment === 'sin_mangas' || cut === 'sin_mangas') return white ? PRECIOS_SIN_MANGAS_BLANCA : PRECIOS_SIN_MANGAS_NEGRA;
    if (cut === 'oversize' || garment === 'oversize') return white ? PRECIOS_OVERSIZE_BLANCA : PRECIOS_OVERSIZE;
    return white ? PRECIOS_CLASICA_BLANCA : PRECIOS;
}

function getPersonalizationExtra(isCustom, isDouble, customPrintCount = 1) {
    return isCustom ? (isDouble && customPrintCount >= 2 ? PERSONALIZADO_AMBAS : PERSONALIZADO_EXTRA) : 0;
}

function isPublicProduct(product) {
    return !isWithdrawnCatalogItem(product) && PUBLIC_VISIBILITY_TIERS.has(product?.visibilityTier);
}
function buildCatalogDesigns(products, configs = []) {
    const RETIRED_CATALOG_DESIGN_IDS = new Set(configs.flatMap(config => config.retiredDesignIds || []));
    const sourceProducts = products.filter(product => isPublicProduct(product) && !isHistoricalBackProduct(product));
    const explicitDesignIds = buildConservativeCatalogDesignIds(sourceProducts);
    return Design
        .buildCatalogDesigns(sourceProducts, {
            explicitDesignIds,
            resolveDesignId: getCatalogDesignResolverId
        })
        .filter(design => design?.front?.image && !RETIRED_CATALOG_DESIGN_IDS.has(design.designId))
        .map(design => {
            const cleanPreview = preview => preview ? {
                ...preview,
                name: getPublicCommerceText(preview.name || ''),
                alt: getPublicCommerceText(preview.alt || '')
            } : preview;
            const previewsByGarment = Object.fromEntries(
                Object.entries(design.previewsByGarment || {}).map(([garment, previews]) => [
                    garment,
                    (previews || []).map(cleanPreview)
                ])
            );
            return {
                ...design,
                publicName: getPublicCommerceText(design.publicName),
                publicSubtitle: getPublicCommerceText(design.publicSubtitle || ''),
                front: cleanPreview(design.front),
                otherFronts: (design.otherFronts || []).map(cleanPreview),
                backOptions: (design.backOptions || []).map(cleanPreview),
                previewsByGarment
            };
        });
}
function getDesignUrl(design, configs = [], origin = 'https://catalogo.fivemagicsdesigns.com') {
    const landing = configs.find(config => normalizeText(config.band) === normalizeText(design.band));
    const url = new URL(landing ? '/'+landing.slug+'/' : '/', origin);
    if (!landing) url.searchParams.set('banda', design.band);
    url.hash = 'diseno-'+design.designId;
    return url.href;
}
return {normalizeText,getPublicCommerceText,getCatalogBandLabel,repairCatalogEncoding,isHistoricalBackProduct,getCatalogDesignResolverId,buildConservativeCatalogDesignIds,isWithdrawnCatalogItem,isPublicProduct,buildCatalogDesigns,getDesignUrl,
    WITHDRAWN_PRODUCT_IDS,PUBLIC_VISIBILITY_TIERS,
    PRECIOS,PRECIOS_CLASICA_BLANCA,PRECIOS_SIN_MANGAS_NEGRA,PRECIOS_SIN_MANGAS_BLANCA,
    PRECIOS_OVERSIZE,PRECIOS_OVERSIZE_BLANCA,PRECIOS_CHICOS,PRECIOS_HOODIES,PRECIOS_HOODIE_BLANCO,
    PRECIOS_BUZO_REDONDO,PRECIOS_BUZO_BLANCO,PERSONALIZADO_EXTRA,PERSONALIZADO_AMBAS,FECHA_VIGENCIA,
    getCommercialPrices,getPersonalizationExtra};
});
