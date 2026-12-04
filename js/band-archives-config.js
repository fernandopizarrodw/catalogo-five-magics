(function initBandArchivesConfig(root, factory) {
    const configs = factory();
    if (typeof module === 'object' && module.exports) module.exports = configs;
    if (root) root.FMD_BAND_ARCHIVES = configs;
})(typeof globalThis !== 'undefined' ? globalThis : this, function bandArchivesFactory() {
    'use strict';

    return Object.freeze([
        {
            output: 'acdc/index.html',
            slug: 'acdc',
            band: 'AC/DC',
            displayName: 'AC/DC',
            title: 'AC/DC: remeras | Five Magics Designs',
            description: 'Explorá la colección de AC/DC en Five Magics Designs. Remeras hechas a pedido, solo frente o frente y dorso según el diseño.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/acdc/',
            image: '/images/acdc/acdc_pwrup_doble.jpg',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/acdc/acdc_pwrup_doble.jpg',
            heroTitle: 'REMERAS DE LA COLECCIÓN',
            heroCopy: 'De High Voltage a PWR UP. Elegí tu diseño, talle y estampa.',
            heroCtaLabel: 'ELEGIR MI REMERA',
            catalogNoteCopy: 'Elegí el diseño, el corte y la estampa para armar tu pedido.',
            defaultGarment: 'remera',
            showGarmentSelector: false,
            catalogBeforeProduction: true,
            shippingAfterCatalog: true,
            collections: [
                {
                    "id": "albums",
                    "label": "POR DISCO",
                    "match": {
                        "designIds": [
                            "cd-ac-dc-high-voltage--p5049",
                            "cd-ac-dc-let-there-be-rock-black--p5044",
                            "cd-ac-dc-let-there-be-rock-white--p5045",
                            "cd-ac-dc-highway-circular--p5052",
                            "cd-ac-dc-highway-to-hell--p5046",
                            "cd-ac-dc-highway-to-hell-v1--p5046",
                            "ac-dc-back-in-black-logo",
                            "cd-ac-dc-for-those-about-to-rock--p5043",
                            "cd-ac-dc-for-those-remastered--p5043",
                            "cd-ac-dc-fly-on-the-wall--p5042",
                            "cd-ac-dc-are-you-ready--p5102",
                            "cd-ac-dc-are-you-ready--p6021",
                            "cd-ac-dc-money-talks--p302",
                            "cd-ac-dc-black-ice--p5041",
                            "cd-ac-dc-power-up--p5127",
                            "cd-ac-dc-pwr-up--p5103",
                            "cd-ac-dc-y-dorso--p5103"
                        ]
                    }
                },
                {
                    "id": "members",
                    "label": "INTEGRANTES",
                    "match": {
                        "designIds": [
                            "cd-ac-dc-angus-black-white--p5128",
                            "cd-ac-dc-angus-electric--p6011",
                            "cd-ac-dc-angus-pwrd-up--p303",
                            "cd-ac-dc-angus-young-v1--p5040",
                            "cd-ac-dc-brian-camiseta-argentina--p6010",
                            "cd-ac-dc-for-those-angus--p5048"
                        ]
                    }
                },
                {
                    "id": "bonus",
                    "label": "BONUS TRACKS",
                    "match": {
                        "designIds": [
                            "cd-ac-dc-argentina--p5047",
                            "cd-ac-dc-europe-84-original--p60",
                            "cd-ac-dc-europe-84-remaster--p60",
                            "cd-ac-dc-holy-shit--p5101",
                            "cd-ac-dc-holy-shit-fmd--p5101",
                            "ac-dc-pwr-up-tour-buenos-aires"
                        ]
                    }
                },
                {
                    "id": "high-voltage",
                    "label": "High Voltage · 1976",
                    "match": {
                        "designIds": [
                            "cd-ac-dc-high-voltage--p5049"
                        ]
                    }
                },
                {
                    "id": "let-there-be-rock",
                    "label": "Let There Be Rock · 1977",
                    "match": {
                        "designIds": [
                            "cd-ac-dc-let-there-be-rock-black--p5044",
                            "cd-ac-dc-let-there-be-rock-white--p5045"
                        ]
                    }
                },
                {
                    "id": "highway-to-hell",
                    "label": "Highway to Hell · 1979",
                    "match": {
                        "designIds": [
                            "cd-ac-dc-highway-circular--p5052",
                            "cd-ac-dc-highway-to-hell--p5046",
                            "cd-ac-dc-highway-to-hell-v1--p5046"
                        ]
                    }
                },
                {
                    "id": "back-in-black",
                    "label": "Back in Black · 1980",
                    "match": {
                        "designIds": [
                            "ac-dc-back-in-black-logo"
                        ]
                    }
                },
                {
                    "id": "for-those",
                    "label": "For Those About to Rock · 1981",
                    "match": {
                        "designIds": [
                            "cd-ac-dc-for-those-about-to-rock--p5043",
                            "cd-ac-dc-for-those-remastered--p5043"
                        ]
                    }
                },
                {
                    "id": "fly-on-the-wall",
                    "label": "Fly on the Wall · 1985",
                    "match": {
                        "designIds": [
                            "cd-ac-dc-fly-on-the-wall--p5042"
                        ]
                    }
                },
                {
                    "id": "razors-edge",
                    "label": "The Razors Edge · 1990",
                    "match": {
                        "designIds": [
                            "cd-ac-dc-are-you-ready--p5102",
                            "cd-ac-dc-are-you-ready--p6021",
                            "cd-ac-dc-money-talks--p302"
                        ]
                    }
                },
                {
                    "id": "black-ice",
                    "label": "Black Ice · 2008",
                    "match": {
                        "designIds": [
                            "cd-ac-dc-black-ice--p5041"
                        ]
                    }
                },
                {
                    "id": "power-up",
                    "label": "Power Up · 2020",
                    "match": {
                        "designIds": [
                            "cd-ac-dc-power-up--p5127",
                            "cd-ac-dc-pwr-up--p5103",
                            "cd-ac-dc-y-dorso--p5103"
                        ]
                    }
                },
                {
                    "id": "angus",
                    "label": "ANGUS YOUNG",
                    "match": {
                        "designIds": [
                            "cd-ac-dc-angus-black-white--p5128",
                            "cd-ac-dc-angus-electric--p6011",
                            "cd-ac-dc-angus-pwrd-up--p303",
                            "cd-ac-dc-angus-young-v1--p5040",
                            "cd-ac-dc-for-those-angus--p5048"
                        ]
                    }
                },
                {
                    "id": "brian",
                    "label": "BRIAN JOHNSON",
                    "match": {
                        "designIds": [
                            "cd-ac-dc-brian-camiseta-argentina--p6010"
                        ]
                    }
                }
            ],
            designOrder: [
                "cd-ac-dc-high-voltage--p5049",
                "cd-ac-dc-let-there-be-rock-black--p5044",
                "cd-ac-dc-let-there-be-rock-white--p5045",
                "cd-ac-dc-highway-circular--p5052",
                "cd-ac-dc-highway-to-hell--p5046",
                "cd-ac-dc-highway-to-hell-v1--p5046",
                "ac-dc-back-in-black-logo",
                "cd-ac-dc-for-those-about-to-rock--p5043",
                "cd-ac-dc-for-those-remastered--p5043",
                "cd-ac-dc-fly-on-the-wall--p5042",
                "cd-ac-dc-are-you-ready--p5102",
                "cd-ac-dc-are-you-ready--p6021",
                "cd-ac-dc-money-talks--p302",
                "cd-ac-dc-black-ice--p5041",
                "cd-ac-dc-power-up--p5127",
                "cd-ac-dc-pwr-up--p5103",
                "cd-ac-dc-y-dorso--p5103",
                "cd-ac-dc-angus-black-white--p5128",
                "cd-ac-dc-angus-electric--p6011",
                "cd-ac-dc-angus-pwrd-up--p303",
                "cd-ac-dc-angus-young-v1--p5040",
                "cd-ac-dc-brian-camiseta-argentina--p6010",
                "cd-ac-dc-for-those-angus--p5048",
                "cd-ac-dc-argentina--p5047",
                "cd-ac-dc-europe-84-original--p60",
                "cd-ac-dc-europe-84-remaster--p60",
                "cd-ac-dc-holy-shit--p5101",
                "cd-ac-dc-holy-shit-fmd--p5101",
                "ac-dc-pwr-up-tour-buenos-aires"
            ],
            finalTitle: '¿BUSCABAS OTRO DISEÑO DE AC/DC?',
            finalCopy: 'También hacemos diseños personalizados a partir de una tapa, imagen o idea.',
            whatsappMessage: 'Hola Five Magics! Quiero consultar por los diseños de AC/DC.'
        },
        {
            output: 'metallica/index.html',
            slug: 'metallica',
            band: 'Metallica',
            displayName: 'METALLICA',
            title: 'Metallica: remeras | Five Magics Designs',
            description: 'Explorá la colección de Metallica en Five Magics Designs. Remeras hechas a pedido, solo frente o frente y dorso según el diseño.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/metallica/',
            image: '/images/metallica/metallica_hardwired_versión_clásica.jpg',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/metallica/metallica_hardwired_versi%C3%B3n_cl%C3%A1sica.jpg',
            heroTitle: 'REMERAS DE LA COLECCIÓN',
            heroCopy: 'De los clásicos a Hardwired... to Self-Destruct. Elegí tu diseño, talle y estampa.',
            heroCtaLabel: 'ELEGIR MI REMERA',
            catalogNoteCopy: 'Elegí el diseño, el corte y la estampa para armar tu pedido.',
            defaultGarment: 'remera',
            showGarmentSelector: false,
            catalogBeforeProduction: true,
            shippingAfterCatalog: true,
            collections: [
                {
                    "id": "albums",
                    "label": "POR DISCO",
                    "match": {
                        "designIds": [
                            "cd-metallica-kill--p1059",
                            "cd-metallica-kill-em-all--p1059",
                            "cd-metallica-band-1984--p1060",
                            "cd-metallica-ride-clasico--p1060",
                            "cd-metallica-ride-mas-oscuro--p1060",
                            "cd-metallica-ride-the-lightning--p1060",
                            "cd-metallica-ride-the-lightning-v2--p1060",
                            "cd-metallica-ride-the-lightning-v3--p1060",
                            "cd-metallica-master-classic--p1061",
                            "cd-metallica-master-of-puppets--p1061",
                            "cd-metallica-master-realista--p1061",
                            "cd-metallica-and-justice-for-all--p1062",
                            "cd-metallica-and-justice-for-all-red--p1062",
                            "cd-metallica-efecto-cinematico--p1062",
                            "cd-metallica-justice-classic--p1062",
                            "cd-metallica-sombras-oscuras--p1062",
                            "cd-metallica-black-album--p1067",
                            "metallica-black-album-serpiente",
                            "cd-metallica-black-album-1992--p1067",
                            "cd-metallica-black-album-art--p1067",
                            "metallica-black-album-original",
                            "metallica-hardwired-alternativa",
                            "metallica-hardwired-clasica"
                        ]
                    }
                },
                {
                    "id": "members",
                    "label": "INTEGRANTES",
                    "match": {
                        "designIds": [
                            "metallica-cliff-burton-kill-em-all",
                            "cd-metallica-james-hetfield--p1063"
                        ]
                    }
                },
                {
                    "id": "bonus",
                    "label": "BONUS TRACKS",
                    "match": {
                        "designIds": [
                            "metallica-skull-heart"
                        ]
                    }
                },
                {
                    "id": "kill-em-all",
                    "label": "Kill 'Em All · 1983",
                    "match": {
                        "designIds": [
                            "cd-metallica-kill--p1059",
                            "cd-metallica-kill-em-all--p1059"
                        ]
                    }
                },
                {
                    "id": "ride-the-lightning",
                    "label": "Ride the Lightning · 1984",
                    "match": {
                        "designIds": [
                            "cd-metallica-band-1984--p1060",
                            "cd-metallica-ride-clasico--p1060",
                            "cd-metallica-ride-mas-oscuro--p1060",
                            "cd-metallica-ride-the-lightning--p1060",
                            "cd-metallica-ride-the-lightning-v2--p1060",
                            "cd-metallica-ride-the-lightning-v3--p1060"
                        ]
                    }
                },
                {
                    "id": "master-of-puppets",
                    "label": "Master of Puppets · 1986",
                    "match": {
                        "designIds": [
                            "cd-metallica-master-classic--p1061",
                            "cd-metallica-master-of-puppets--p1061",
                            "cd-metallica-master-realista--p1061"
                        ]
                    }
                },
                {
                    "id": "justice",
                    "label": "...And Justice for All · 1988",
                    "match": {
                        "designIds": [
                            "cd-metallica-and-justice-for-all--p1062",
                            "cd-metallica-and-justice-for-all-red--p1062",
                            "cd-metallica-efecto-cinematico--p1062",
                            "cd-metallica-justice-classic--p1062",
                            "cd-metallica-sombras-oscuras--p1062"
                        ]
                    }
                },
                {
                    "id": "black-album",
                    "label": "Black Album · 1991",
                    "match": {
                        "designIds": [
                            "cd-metallica-black-album--p1067",
                            "metallica-black-album-serpiente",
                            "cd-metallica-black-album-1992--p1067",
                            "cd-metallica-black-album-art--p1067",
                            "metallica-black-album-original"
                        ]
                    }
                },
                {
                    "id": "hardwired",
                    "label": "Hardwired... to Self-Destruct · 2016",
                    "match": {
                        "designIds": [
                            "metallica-hardwired-alternativa",
                            "metallica-hardwired-clasica"
                        ]
                    }
                },
                {
                    "id": "james",
                    "label": "JAMES HETFIELD",
                    "match": {
                        "designIds": [
                            "cd-metallica-james-hetfield--p1063"
                        ]
                    }
                },
                {
                    "id": "cliff",
                    "label": "CLIFF BURTON",
                    "match": {
                        "designIds": [
                            "metallica-cliff-burton-kill-em-all"
                        ]
                    }
                }
            ],
            designOrder: [
                "cd-metallica-kill--p1059",
                "cd-metallica-kill-em-all--p1059",
                "cd-metallica-band-1984--p1060",
                "cd-metallica-ride-clasico--p1060",
                "cd-metallica-ride-mas-oscuro--p1060",
                "cd-metallica-ride-the-lightning--p1060",
                "cd-metallica-ride-the-lightning-v2--p1060",
                "cd-metallica-ride-the-lightning-v3--p1060",
                "cd-metallica-master-classic--p1061",
                "cd-metallica-master-of-puppets--p1061",
                "cd-metallica-master-realista--p1061",
                "cd-metallica-and-justice-for-all--p1062",
                "cd-metallica-and-justice-for-all-red--p1062",
                "cd-metallica-efecto-cinematico--p1062",
                "cd-metallica-justice-classic--p1062",
                "cd-metallica-sombras-oscuras--p1062",
                "cd-metallica-black-album--p1067",
                "metallica-black-album-serpiente",
                "cd-metallica-black-album-1992--p1067",
                "cd-metallica-black-album-art--p1067",
                "metallica-black-album-original",
                "metallica-hardwired-alternativa",
                "metallica-hardwired-clasica",
                "metallica-cliff-burton-kill-em-all",
                "cd-metallica-james-hetfield--p1063",
                "metallica-skull-heart"
            ],
            finalTitle: '¿BUSCABAS OTRO DISEÑO DE METALLICA?',
            finalCopy: 'También hacemos diseños personalizados a partir de una tapa, imagen o idea.',
            whatsappMessage: 'Hola Five Magics! Quiero consultar por los diseños de Metallica.'
        },
        {
            output: 'kreator/index.html',
            slug: 'kreator',
            band: 'Kreator',
            displayName: 'KREATOR',
            title: 'Kreator: remeras y sin mangas | Five Magics Designs',
            description: 'Explorá los diseños de Kreator de Five Magics Designs en remeras clásicas, oversize y sin mangas, hechos a pedido.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/kreator/',
            image: '/images/banda_sugeridas/kreator/kreator_extreme_aggression.jpg',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/banda_sugeridas/kreator/kreator_extreme_aggression.jpg',
            heroDisplayName: 'KREATOR · BUENOS AIRES 2026',
            heroTitle: '14 DE DICIEMBRE · MOVISTAR ARENA<br>JUNTO A SLAYER',
            heroCopy: 'Elegí tu remera para esa noche. Clásicas y sin mangas, con diseños de toda su historia y nuevas opciones de frente y dorso.',
            heroCtaLabel: 'ELEGIR MI REMERA',
            catalogTitle: 'ELEGÍ TU DISEÑO DE KREATOR',
            catalogNoteTitle: 'De Pleasure to Kill a Krushers of the World.',
            catalogNoteCopy: 'Elegí el diseño, la prenda y las estampas para armar tu pedido.',
            catalogBeforeProduction: true,
            shippingAfterCatalog: true,
            productionCopy: 'Trabajamos a pedido. Al plazo de producción se suma el envío según destino. También podés coordinar retiro sin cargo en Villa Martelli.',
            designOrder: [
                'kreator-extreme-aggression',
                'cd-kreator-pleasure--p5091',
                'kreator-coma-of-souls',
                'kreator-enemy-of-god',
                'kreator-violent-revolution',
                'cd-kreator-krushers--p5091'
            ],
            cardImageOverrides: {
                'cd-kreator-pleasure--p5091': '/images/doble más vendidos/KREATOR 4-5 IG DOBLE.jpg'
            },
            finalTitle: '¿BUSCABAS OTRO DISEÑO DE KREATOR?',
            finalCopy: 'También hacemos diseños personalizados a partir de una tapa, imagen o idea.',
            whatsappMessage: 'Hola Five Magics! Quiero consultar por los diseños de Kreator.',
            defaultGarment: 'remera',
            showSizeGuide: true,
            garments: [
                { key: 'remera', title: 'REMERAS', price: 'Desde $36.000', image: '/images/banda_sugeridas/kreator/kreator_extreme_aggression.jpg', alt: 'Remera Kreator Extreme Aggression frente y dorso' },
                { key: 'sin_mangas', title: 'SIN MANGAS', price: 'Desde $35.000', image: '/images/banda_sugeridas/kreator/kreator sin mangas/violent sin mangas.jpg', alt: 'Remera sin mangas Kreator Violent Revolution' }
            ]
        },
        {
            output: 'nightwish/index.html',
            slug: 'nightwish',
            band: 'Nightwish',
            displayName: 'NIGHTWISH',
            title: 'Nightwish: remeras, hoodies y buzos | Five Magics Designs',
            description: 'Diseños de Nightwish en remeras, hoodies y buzos hechos a pedido. Elegí solo frente o frente y dorso, talle, color y forma de entrega.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/nightwish/',
            image: '/images/banda_sugeridas/nightwish/remera_nightwish_once.jpg',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/banda_sugeridas/nightwish/remera_nightwish_once.jpg',
            heroTitle: 'REMERAS, HOODIES Y BUZOS',
            heroCopy: 'Diseños disponibles solo al frente o con frente y dorso. Elegí tu favorito y armá tu pedido.',
            finalTitle: '¿BUSCABAS OTRO DISEÑO DE NIGHTWISH?',
            finalCopy: 'También hacemos diseños personalizados a partir de una tapa, imagen o idea.',
            whatsappMessage: 'Hola FMD! Quiero consultar por un diseño de Nightwish a partir de una tapa, imagen o idea.',
            defaultGarment: 'hoodie',
            usesShownComposition: true,
            designOrder: [
                'nightwish-angels-fall-first',
                'nightwish-oceanborn-v1',
                'nightwish-oceanborn-v2',
                'nightwish-wishmaster',
                'nightwish-century-child',
                'nightwish-century-child-band',
                'nightwish-century-child-album-band',
                'nightwish-band-2003',
                'nightwish-once',
                'nightwish-band-2005',
                'nightwish-highest-hopes',
                'nightwish-end-of-an-era',
                'nightwish-dark-passion-play',
                'nightwish-imaginaerum',
                'nightwish-the-crow-the-owl-and-the-dove',
                'nightwish-band-2012',
                'nightwish-endless-forms-most-beautiful',
                'nightwish-decades',
                'nightwish-human-nature',
                'nightwish-yesterwynde',
                'nightwish-logo-owl',
                'nightwish-tuomas'
            ],
            garments: [
                { key: 'hoodie', title: 'HOODIES', price: 'Desde $53.000', image: '/images/banda_sugeridas/nightwish/hoodie_nightwish_once.jpg', alt: 'Hoodie Nightwish Once' },
                { key: 'buzo_cuello_redondo', title: 'BUZOS', price: 'Negro: frontal $54.000 · doble $60.000. Blanco: $51.000 / $57.000', image: '/images/banda_sugeridas/nightwish/buzo_nightwish_once.jpg', alt: 'Buzo cuello redondo Nightwish Once' },
                { key: 'remera', title: 'REMERAS', price: 'Desde $36.000', image: '/images/banda_sugeridas/nightwish/remera_nightwish_once.jpg', alt: 'Remera Nightwish Once' }
            ]
        },
        {
            "output": "slayer/index.html",
            "slug": "slayer",
            "band": "Slayer",
            "displayName": "SLAYER",
            "title": "Slayer Argentina 2026 · Remeras y sin mangas | Five Magics Designs",
            "description": "Colección Slayer Argentina 2026. Reign in Blood y clásicos en remeras y sin mangas, solo frente o frente y dorso. Producción a pedido y envíos a todo el país.",
            "canonical": "https://catalogo.fivemagicsdesigns.com/slayer/",
            "image": "/images/slayer/dobles/remera_reign_in_blood_doble.jpg",
            "imageUrl": "https://catalogo.fivemagicsdesigns.com/images/slayer/dobles/remera_reign_in_blood_doble.jpg",
            "heroTitle": "ARGENTINA 2026 · 40 AÑOS DE REIGN IN BLOOD",
            "heroCopy": "Reign in Blood y los clásicos de Slayer en remeras y sin mangas. Elegí tu diseño, color y estampa.",
            "finalTitle": "¿BUSCABAS OTRO DISEÑO DE SLAYER?",
            "finalCopy": "También hacemos diseños personalizados a partir de una tapa, imagen o idea.",
            "whatsappMessage": "Hola FMD! Quiero consultar por un diseño de Slayer a partir de una tapa, imagen o idea.",
            "defaultGarment": "remera",
            "initialCatalogVisibleLimit": 9007199254740991,
            "usesShownComposition": true,
            "collections": [
                {
                    "id": "reign-in-blood",
                    "label": "REIGN IN BLOOD · 1986",
                    "match": {
                        "designIds": [
                            "cd-slayer-reign-in-blood--p7101",
                            "cd-slayer-reign-in-blood-40th-anniversary--p7113",
                            "slayer-reign-in-blood-tres-cruces",
                            "cd-slayer-fmd-originals--reign-in-blood-graphic",
                            "slayer-3d-fmd-reign-in-blood",
                            "slayer-3d-fmd-reign-in-blood-v2",
                            "cd-slayer-fmd-originals--reign-in-blood-3d"
                        ]
                    }
                },
                {
                    "id": "south-of-heaven",
                    "label": "SOUTH OF HEAVEN · 1988",
                    "match": {
                        "designIds": [
                            "cd-slayer-south-of-heaven--p7103",
                            "cd-slayer-south-of-heaven-1988--p7103",
                            "cd-slayer-fmd-originals--south-of-heaven",
                            "cd-slayer-fmd-originals--south-of-heaven-graphic",
                            "slayer-3d-fmd-south-of-heaven",
                            "slayer-3d-fmd-south-of-heaven-original-1988"
                        ]
                    }
                },
                {
                    "id": "seasons",
                    "label": "SEASONS IN THE ABYSS · 1990",
                    "match": {
                        "designIds": [
                            "cd-slayer-seasons-in-the-abyss--p7104",
                            "cd-slayer-seasons-v1--p7114",
                            "cd-slayer-fmd-originals--seasons-in-the-abyss",
                            "cd-slayer-fmd-originals--seasons-in-the-abyss-v2",
                            "slayer-3d-fmd-seasons-in-the-abyss"
                        ]
                    }
                },
                {
                    "id": "hell-awaits",
                    "label": "HELL AWAITS · 1985",
                    "match": {
                        "designIds": [
                            "slayer-hell-awaits",
                            "slayer-hell-awaits-arte-alternativo",
                            "cd-slayer-fmd-originals--hell-awaits",
                            "slayer-3d-fmd-hell-awaits-roja",
                            "slayer-3d-fmd-hell-awaits-dorada"
                        ]
                    }
                },
                {
                    "id": "angel-of-death",
                    "label": "ANGEL OF DEATH · 1986",
                    "match": {
                        "designIds": [
                            "cd-slayer-angel-of-death--p7102",
                            "cd-slayer-fmd-originals--angel-of-death",
                            "slayer-3d-fmd-angel-of-death"
                        ]
                    }
                },
                {
                    "id": "aguila",
                    "label": "ÁGUILA SLAYER · EDICIONES 2026",
                    "match": {
                        "designIds": [
                            "slayer-aguila",
                            "slayer-3d-fmd-aguila"
                        ]
                    }
                },
                {
                    "id": "argentina-2026",
                    "label": "SLAYER EN ARGENTINA · EDICIONES 2026",
                    "match": {
                        "designIds": [
                            "cd-slayer-reign-in-blood-argentina-2026--p7101",
                            "cd-slayer-goat-tour--p7122",
                            "slayer-aguila",
                            "slayer-3d-fmd-reign-in-blood"
                        ]
                    }
                },
                {
                    "id": "classics",
                    "label": "CLÁSICOS",
                    "match": {
                        "albums": [
                            "Show No Mercy",
                            "Hell Awaits",
                            "South of Heaven",
                            "Seasons in the Abyss"
                        ]
                    }
                },
                {
                    "id": "3d-fmd",
                    "label": "3D FMD",
                    "match": {
                        "designIds": [
                            "slayer-3d-fmd-reign-in-blood",
                            "slayer-3d-fmd-reign-in-blood-v2",
                            "slayer-3d-fmd-aguila",
                            "slayer-3d-fmd-angel-of-death",
                            "slayer-3d-fmd-south-of-heaven",
                            "slayer-3d-fmd-south-of-heaven-original-1988",
                            "slayer-3d-fmd-seasons-in-the-abyss",
                            "slayer-3d-fmd-hell-awaits-roja",
                            "slayer-3d-fmd-hell-awaits-dorada",
                            "slayer-3d-fmd-god-hates-us-all",
                            "slayer-3d-fmd-skull",
                            "slayer-3d-fmd-goat",
                            "slayer-3d-fmd-throne",
                            "slayer-3d-fmd-goat-flame",
                            "cd-slayer-fmd-originals--reign-in-blood-3d"
                        ]
                    }
                },
                {
                    "id": "fmd-originals",
                    "label": "EDICIONES FMD",
                    "match": {
                        "designIds": [
                            "cd-slayer-fmd-originals--angel-of-death",
                            "cd-slayer-fmd-originals--hell-awaits",
                            "cd-slayer-fmd-originals--live-undead",
                            "cd-slayer-fmd-originals--logo",
                            "cd-slayer-fmd-originals--reign-in-blood-3d",
                            "cd-slayer-fmd-originals--reign-in-blood-graphic",
                            "cd-slayer-fmd-originals--seasons-in-the-abyss",
                            "cd-slayer-fmd-originals--seasons-in-the-abyss-v2",
                            "cd-slayer-fmd-originals--show-no-mercy",
                            "cd-slayer-fmd-originals--skull",
                            "cd-slayer-fmd-originals--soldiers",
                            "cd-slayer-fmd-originals--soldier-v2-graphic",
                            "cd-slayer-fmd-originals--south-of-heaven",
                            "cd-slayer-fmd-originals--south-of-heaven-graphic",
                            "cd-slayer-fmd-originals--throne",
                            "cd-slayer-fmd-originals--throne-remera-blanca",
                            "cd-slayer-remaster-fmd--p7121",
                            "cd-slayer-show-no-mercy-fmd--p7109",
                            "slayer-3d-fmd-reign-in-blood",
                            "slayer-3d-fmd-reign-in-blood-v2",
                            "slayer-3d-fmd-aguila",
                            "slayer-3d-fmd-angel-of-death",
                            "slayer-3d-fmd-south-of-heaven",
                            "slayer-3d-fmd-south-of-heaven-original-1988",
                            "slayer-3d-fmd-seasons-in-the-abyss",
                            "slayer-3d-fmd-hell-awaits-roja",
                            "slayer-3d-fmd-hell-awaits-dorada",
                            "slayer-3d-fmd-god-hates-us-all",
                            "slayer-3d-fmd-skull",
                            "slayer-3d-fmd-goat",
                            "slayer-3d-fmd-throne",
                            "slayer-3d-fmd-goat-flame"
                        ]
                    }
                },
                {
                    "id": "originals-only",
                    "label": "FMD ORIGINALS",
                    "match": {
                        "designIds": [
                            "cd-slayer-fmd-originals--angel-of-death",
                            "cd-slayer-fmd-originals--hell-awaits",
                            "cd-slayer-fmd-originals--live-undead",
                            "cd-slayer-fmd-originals--logo",
                            "cd-slayer-fmd-originals--reign-in-blood-3d",
                            "cd-slayer-fmd-originals--reign-in-blood-graphic",
                            "cd-slayer-fmd-originals--seasons-in-the-abyss",
                            "cd-slayer-fmd-originals--seasons-in-the-abyss-v2",
                            "cd-slayer-fmd-originals--show-no-mercy",
                            "cd-slayer-fmd-originals--skull",
                            "cd-slayer-fmd-originals--soldiers",
                            "cd-slayer-fmd-originals--soldier-v2-graphic",
                            "cd-slayer-fmd-originals--south-of-heaven",
                            "cd-slayer-fmd-originals--south-of-heaven-graphic",
                            "cd-slayer-fmd-originals--throne",
                            "cd-slayer-fmd-originals--throne-remera-blanca"
                        ]
                    }
                }
            ],
            "designOrder": [
                "cd-slayer-reign-in-blood-argentina-2026--p7101",
                "slayer-3d-fmd-aguila",
                "cd-slayer-goat-tour--p7122",
                "cd-slayer-reign-in-blood-40th-anniversary--p7113",
                "cd-slayer-south-of-heaven--p7103",
                "slayer-hell-awaits",
                "cd-slayer-seasons-in-the-abyss--p7104",
                "cd-slayer-angel-of-death--p7102",
                "cd-slayer-fmd-originals--reign-in-blood-3d",
                "cd-slayer-fmd-originals--south-of-heaven-graphic",
                "slayer-3d-fmd-goat-flame",
                "cd-slayer-fmd-originals--throne",
                "cd-slayer-reign-in-blood--p7101",
                "slayer-reign-in-blood-tres-cruces",
                "cd-slayer-fmd-originals--reign-in-blood-graphic",
                "slayer-3d-fmd-reign-in-blood",
                "slayer-3d-fmd-reign-in-blood-v2",
                "cd-slayer-fmd-originals--angel-of-death",
                "slayer-3d-fmd-angel-of-death",
                "cd-slayer-south-of-heaven-1988--p7103",
                "cd-slayer-fmd-originals--south-of-heaven",
                "slayer-3d-fmd-south-of-heaven",
                "slayer-3d-fmd-south-of-heaven-original-1988",
                "cd-slayer-seasons-v1--p7114",
                "cd-slayer-fmd-originals--seasons-in-the-abyss",
                "cd-slayer-fmd-originals--seasons-in-the-abyss-v2",
                "slayer-3d-fmd-seasons-in-the-abyss",
                "slayer-hell-awaits-arte-alternativo",
                "cd-slayer-fmd-originals--hell-awaits",
                "slayer-3d-fmd-hell-awaits-roja",
                "slayer-3d-fmd-hell-awaits-dorada",
                "slayer-aguila",
                "slayer-show-no-mercy",
                "cd-slayer-show-no-mercy-v2--p7108",
                "cd-slayer-show-no-mercy-fmd--p7109",
                "cd-slayer-fmd-originals--show-no-mercy",
                "slayer-live-undead",
                "cd-slayer-fmd-originals--live-undead",
                "cd-slayer-divine-intervention--p7118",
                "cd-slayer-diabolus-in-musica--p7121",
                "cd-slayer-remaster-fmd--p7121",
                "slayer-3d-fmd-god-hates-us-all",
                "cd-slayer-god-hates-us-all--p7112",
                "cd-slayer-god-hates-us-all-v2--p7115",
                "slayer-god-hates-us-all-corona-de-espinas",
                "slayer-christ-illusion",
                "cd-slayer-repentless--p7128",
                "slayer-3d-fmd-goat",
                "slayer-3d-fmd-throne",
                "slayer-3d-fmd-skull",
                "slayer-kerry-king",
                "cd-slayer-band--p7119",
                "cd-slayer-demonic-admat--p7111",
                "cd-slayer-logo--p7106",
                "cd-slayer-fmd-originals--logo",
                "cd-slayer-nation--p7110",
                "cd-slayer-skull--p7116",
                "cd-slayer-fmd-originals--skull",
                "cd-slayer-slayer-v1--p7124",
                "cd-slayer-slayer-v2--p7125",
                "cd-slayer-slayer-v3--p7126",
                "cd-slayer-slayer-v4--p7127",
                "cd-slayer-skull-war--p7126",
                "cd-slayer-fmd-originals--soldier-v2-graphic",
                "cd-slayer-fmd-originals--soldiers",
                "cd-slayer-fmd-originals--throne-remera-blanca",
                "slayer-logo-verde-calaveras-doradas",
                "slayer-skull-rojo-logo-azul",
                "slayer-soldier-en-llamas",
                "slayer-orange-skull-devil",
                "slayer-haunting-the-chapel"
            ],
            "garments": [
                {
                    "key": "remera",
                    "title": "REMERAS",
                    "price": "Desde $36.000",
                    "image": "/images/slayer/frente/slayer_reign_in_blood_frente.jpg",
                    "alt": "Remera Slayer Reign in Blood"
                },
                {
                    "key": "hoodie",
                    "title": "HOODIES",
                    "price": "Desde $53.000",
                    "image": "/images/slayer/fmd_originals/hoodies/hoodie_slayer_fmd_angel_of_death.jpg",
                    "alt": "Hoodie Slayer FMD Angel of Death"
                },
                {
                    "key": "buzo_cuello_redondo",
                    "title": "BUZOS",
                    "price": "Negro: frontal $54.000 · doble $60.000. Blanco: $51.000 / $57.000",
                    "image": "/images/slayer/fmd_originals/buzos/buzo_slayer_fmd_angel_of_death.jpg",
                    "alt": "Buzo cuello redondo Slayer FMD Angel of Death"
                }
            ],
            "editorialSelections": {
                "specials": ["cd-slayer-fmd-originals--skull", "cd-slayer-fmd-originals--soldiers", "slayer-3d-fmd-goat-flame", "slayer-3d-fmd-throne"]
            }
        },

        {
            output: 'megadeth/index.html',
            slug: 'megadeth',
            band: 'Megadeth',
            displayName: 'MEGADETH',
            title: 'Megadeth: remeras, hoodies y buzos | Five Magics Designs',
            description: 'Diseños de Megadeth en remeras, hoodies y buzos hechos a pedido. Explorá álbumes, Vic Rattlehead, Dave Mustaine, tours y ediciones FMD.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/megadeth/',
            image: '/images/albums/Rust_in_peace/alternate-rip.jpg',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/albums/Rust_in_peace/alternate-rip.jpg',
            heroTitle: 'RUST IN PEACE · EDICIÓN CIRCULAR',
            heroCopy: 'Elegí clásica o sin mangas, en negra o blanca. Pedila solo frente o combinada con el dorso Tracklist LP.',
            finalTitle: '¿BUSCABAS OTRO DISEÑO DE MEGADETH?',
            finalCopy: 'También hacemos diseños personalizados a partir de una tapa, imagen o idea.',
            whatsappMessage: 'Hola FMD! Quiero consultar por un diseño de Megadeth a partir de una tapa, imagen o idea.',
            defaultGarment: 'remera',
            designOrder: ['cd-megadeth-rust-in-peace--alternate', 'megadeth-hangar-18-outbreak-vaccination'],
            allCollectionLabel: 'VER TODOS',
            prominentAllDesigns: {
                kicker: 'ARCHIVO COMPLETO',
                label: 'VER TODOS LOS DISEÑOS',
                copy: 'Explorá todo el archivo Megadeth o elegí un álbum y una colección.'
            },
            retiredDesignIds: [
                'cd-megadeth-anatomy-of-vic-v2--p1064',
                'cd-megadeth-anatomy-of-vic-v3--p1064',
                'cd-megadeth-rusted-pieces--atlas-v1',
                'cd-megadeth-rusted-pieces--atlas-v2',
                'cd-megadeth-blanco--p304',
                'cd-megadeth-dave-and-vic-live--p5050',
                'cd-megadeth-i-don-t-care-v1--p246',
                'cd-megadeth-i-don-t-care-v3--p246',
                'cd-megadeth-killing-is-my-bussines--killing-is-my-business-art-2012',
                'cd-megadeth-kimb-40-edition-v2--p314',
                'cd-megadeth-kimb-40-edition-v3--p314',
                'cd-megadeth-kimb-40-edition-v4--p314',
                'cd-megadeth-killing-is-my-bussines--kimb-fmd-edition',
                'cd-megadeth-let-there-v2--p246',
                'cd-megadeth-rust-in-peace--lineup',
                'cd-megadeth-logo-negro--p304',
                'cd-megadeth-logo-rojo--p304',
                'cd-megadeth-negra-v2--p6022',
                'cd-megadeth-negra-v3--p6022',
                'cd-megadeth-peace-sells--peace-3d',
                'cd-megadeth-peace-sells--peace-3d-v2',
                'cd-megadeth-peace-sells--peace-sells-v2',
                'cd-megadeth-poster--p40',
                'cd-megadeth-rip-reimagined--p6032',
                'cd-megadeth-rusted-pieces--rusted-pieces',
                'cd-megadeth-united-abominations--p12',
                'cd-megadeth-dystopia--v1-3d',
                'cd-megadeth-megadeth--vic-digital',
                'cd-megadeth-vic-llamas-fmd-edition--p6025',
                'cd-megadeth-vic-sells-v2--p5029',
                'cd-megadeth-vic-symphony--p5030',
                'cd-megadeth-countdown-to-extinction--vic-time',
                'cd-megadeth-vic-tour--vic-tour-2026-v1',
                'cd-megadeth-vic-tour--vic-tour-2026-v2',
                'cd-megadeth-vic-tour--vic-tour-2026-v4'
            ],
            curatedDesignCategories: {
                'cd-megadeth-aguante-megadeth--p6020': 'Dave Mustaine / miembros',
                'cd-megadeth-argentina-v1--p6014': 'Dave Mustaine / miembros',
                'cd-megadeth-blanca-v1--p6022': 'Tours / clásicos',
                'cd-megadeth-countdown-to-extinction--countdown-to-extinction-fmd': 'Countdown to Extinction',
                'cd-megadeth-edition--p6023': 'Vic Rattlehead',
                'cd-megadeth-killing-is-my-bussines--killing-original': 'Killing Is My Business... and Business Is Good!',
                'cd-megadeth-rust-in-peace--lineup-v2': 'Rust in Peace',
                'cd-megadeth-megadeth--mary-jane-fmd-edition': 'So Far, So Good... So What!',
                'cd-megadeth-rust-in-peace--rust-in-peace': 'Rust in Peace',
                'cd-megadeth-rust-in-peace--rust-in-peace-fmd': 'Rust in Peace',
                'cd-megadeth-tour-merch-2026-v2--p40': 'Megadeth (2026)',
                'cd-megadeth-vic-father--p5063': 'Youthanasia',
                'cd-megadeth-vic-gaucho-argentino--p39-v6': 'Reimaginados FMD',
                'cd-megadeth-megadeth--vic-llamas-fmd-edition': 'Megadeth (2026)',
                'cd-megadeth-megadeth--vic-llamas-v3': 'Megadeth (2026)',
                'cd-megadeth-vic-terminator--p5023': 'Reimaginados FMD',
                'cd-megadeth-the-sick-the-dying-and-the-dead--vic-the-sick-3d': 'The Sick, the Dying... and the Dead!',
                'cd-megadeth-vic-tour--vic-tour-2026-v3': 'Vic Rattlehead',
                'cd-megadeth-youth-era--p30': 'Dave Mustaine / miembros',
                'cd-megadeth-youthanasia--youthanasia': 'Youthanasia'
            },
            usesShownComposition: false,
            usesShownCompositionGarments: ['hoodie', 'buzo_cuello_redondo'],
            cardImageOverrides: {
                'cd-megadeth-rust-in-peace--rust-in-peace-3d': '/images/fmd-edition-3d/rust/rust_in_peace_3d_edition_doble_estampa.jpg'
            },
            albumOrder: [
                'Killing Is My Business... and Business Is Good!',
                "Peace Sells... but Who's Buying?",
                'So Far, So Good... So What!',
                'Rust in Peace',
                'Countdown to Extinction',
                'Youthanasia',
                'Hidden Treasures',
                'Cryptic Writings',
                'Risk',
                'The World Needs a Hero',
                'The System Has Failed',
                'United Abominations',
                'Endgame',
                'TH1RT3EN',
                'Super Collider',
                'Dystopia',
                'The Sick, the Dying... and the Dead!',
                'Megadeth (2026)'
            ],
            garments: [
                { key: 'hoodie', title: 'HOODIES', price: 'Desde $53.000', image: '/images/hoddies_fmd/rust_in_peace.jpg', alt: 'Hoodie Megadeth Rust in Peace' },
                { key: 'buzo_cuello_redondo', title: 'BUZOS', price: 'Negro: frontal $54.000 · doble $60.000. Blanco: $51.000 / $57.000', image: '/images/buzos cuello redondo/megadeth_rust_in_peace_original_fmd.jpg', alt: 'Buzo cuello redondo Megadeth Rust in Peace FMD' },
                { key: 'remera', title: 'REMERAS', price: 'Desde $36.000', image: '/images/albums/Rust_in_peace/rust_in_peace.jpg', alt: 'Remera Megadeth Rust in Peace' }
            ],
            collections: [
                { id: 'featured', label: 'DESTACADOS MEGADETH FMD', match: { designIds: [
                    'cd-megadeth-rust-in-peace--alternate',
                    'megadeth-hangar-18-outbreak-vaccination',
                    'cd-megadeth-aguante-megadeth--p6020',
                    'cd-megadeth-argentina-v1--p6014',
                    'cd-megadeth-blanca-v1--p6022',
                    'cd-megadeth-countdown-to-extinction--countdown-to-extinction-fmd',
                    'cd-megadeth-edition--p6023',
                    'cd-megadeth-killing-is-my-bussines--killing-original',
                    'cd-megadeth-rust-in-peace--lineup-v2',
                    'cd-megadeth-megadeth--mary-jane-fmd-edition',
                    'cd-megadeth-rust-in-peace--rust-in-peace',
                    'cd-megadeth-rust-in-peace--rust-in-peace-fmd',
                    'cd-megadeth-tour-merch-2026-v2--p40',
                    'cd-megadeth-vic-father--p5063',
                    'cd-megadeth-vic-gaucho-argentino--p39-v6',
                    'cd-megadeth-megadeth--vic-llamas-fmd-edition',
                    'cd-megadeth-megadeth--vic-llamas-v3',
                    'cd-megadeth-vic-terminator--p5023',
                    'cd-megadeth-the-sick-the-dying-and-the-dead--vic-the-sick-3d',
                    'cd-megadeth-vic-tour--vic-tour-2026-v3',
                    'cd-megadeth-youth-era--p30',
                    'cd-megadeth-youthanasia--youthanasia'
                ] } },
                { id: 'killing', label: 'KILLING IS MY BUSINESS', curatedCategory: 'Killing Is My Business... and Business Is Good!', match: { albums: ['Killing Is My Business... and Business Is Good!'] } },
                { id: 'peace-sells', label: 'PEACE SELLS', curatedCategory: "Peace Sells... but Who's Buying?", match: { albums: ["Peace Sells... but Who's Buying?"] } },
                { id: 'so-far', label: 'SO FAR, SO GOOD... SO WHAT!', curatedCategory: 'So Far, So Good... So What!', match: { albums: ['So Far, So Good... So What!'] } },
                { id: 'rust', label: 'RUST IN PEACE', curatedCategory: 'Rust in Peace', match: { albums: ['Rust in Peace'] } },
                { id: 'countdown', label: 'COUNTDOWN', curatedCategory: 'Countdown to Extinction', match: { albums: ['Countdown to Extinction'] } },
                { id: 'youthanasia', label: 'YOUTHANASIA', match: { albums: ['Youthanasia'] } },
                { id: 'hidden-treasures', label: 'HIDDEN TREASURES', match: { albums: ['Hidden Treasures'] } },
                { id: 'cryptic-writings', label: 'CRYPTIC WRITINGS', match: { albums: ['Cryptic Writings'] } },
                { id: 'risk', label: 'RISK', match: { albums: ['Risk'] } },
                { id: 'world-needs-a-hero', label: 'THE WORLD NEEDS A HERO', match: { albums: ['The World Needs a Hero'] } },
                { id: 'system-has-failed', label: 'THE SYSTEM HAS FAILED', match: { albums: ['The System Has Failed'] } },
                { id: 'united-abominations', label: 'UNITED ABOMINATIONS', match: { albums: ['United Abominations'] } },
                { id: 'endgame', label: 'ENDGAME', match: { albums: ['Endgame'] } },
                { id: 'thirteen', label: 'TH1RT3EN', match: { albums: ['TH1RT3EN'] } },
                { id: 'super-collider', label: 'SUPER COLLIDER', match: { albums: ['Super Collider'] } },
                { id: 'dystopia', label: 'DYSTOPIA', match: { albums: ['Dystopia'] } },
                { id: 'the-sick', label: 'THE SICK, THE DYING... AND THE DEAD!', curatedCategory: 'The Sick, the Dying... and the Dead!', match: { albums: ['The Sick, the Dying... and the Dead!'] } },
                { id: 'megadeth-2026', label: 'MEGADETH 2026', curatedCategory: 'Megadeth (2026)', match: { albums: ['Megadeth (2026)'] } },
                { id: 'vic', label: 'VIC RATTLEHEAD', match: { categories: ['VicRattlehead'] } },
                { id: 'members', label: 'DAVE / BANDA', curatedCategory: 'Dave Mustaine / miembros', match: { categories: ['Dave Mustaine', 'Musician'] } },
                { id: 'tours', label: 'TOURS / CLÁSICOS', match: { categories: ['Tour', 'Orígenes'] } },
                { id: 'originals', label: 'REIMAGINADOS FMD', match: { badges: ['ORIGINAL FMD'] } }
            ]
        },
        {
            output: 'iron-maiden/index.html',
            slug: 'iron-maiden',
            band: 'Iron Maiden',
            displayName: 'IRON MAIDEN',
            title: 'Iron Maiden Run For Your Lives Argentina 2026 | Five Magics Designs',
            description: 'Colección Iron Maiden con +90 diseños en remeras, hoodies y buzos. Producción a pedido y envíos a todo el país.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/iron-maiden/',
            image: '/images/iron_maiden/iron_maiden_eddie_argentina_doble_estampa.jpg',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/iron_maiden/iron_maiden_eddie_argentina_doble_estampa.jpg',
            heroFirst: true,
            campaignFeatureFirst: true,
            campaignFeatureBeforeCurated: true,
            hideCampaignTourCollection: false,
            campaignTourBeforeFeature: true,
            commemorativeBacksBeforeFeature: true,
            hideCampaignFeature: false,
            hideShowcase: true,
            hideEditorialCollection: true,
            hideHeroArt: true,
            catalogBeforeProduction: true,
            catalogAnchorOnCatalog: true,
            garmentSelectorAfterCatalog: false,
            featuredCollectionAfterCatalog: true,
            hideFeaturedCollection: true,
            realProductProofAfterCatalog: true,
            realProductProofCarousel: true,
            realProductProofLimit: 11,
            realProductProofInitialLimit: 1,
            realProductProofFeaturedOrder: [
                '/images/iron_maiden/prendas_reales/eddie_gaucho_frente.jpg',
                '/images/iron_maiden/prendas_reales/detalle_dtg.jpg',
                '/images/iron_maiden/prendas_reales/eddie_gaucho_dorso.jpg',
                '/images/iron_maiden/prendas_reales/eddie-tanguero-frente-real.jpg',
                '/images/iron_maiden/prendas_reales/eddie-tanguero-dorso-real.jpg',
                '/images/iron_maiden/prendas_reales/powerslave-frente-real.jpg',
                '/images/iron_maiden/prendas_reales/somewhere-in-time-frente-real.jpg',
                '/images/iron_maiden/prendas_reales/run-for-your-lives-2026-frente-real.jpg',
                '/images/iron_maiden/prendas_reales/eddie vs huracan.jpg',
                '/images/iron_maiden/prendas_reales/killers real.jpg',
                '/images/iron_maiden/prendas_reales/trooper.jpg'
            ],
            shippingAfterCatalog: true,
            heroTitle: 'RUN FOR YOUR LIVES<br><span>ARGENTINA 2026</span>',
            heroCopy: '<strong>20 + 21 OCTUBRE · ESTADIO HURACÁN</strong><br><br>La gira que celebra 50 años de historia llega a Buenos Aires.<br><span data-band-design-count-number>0</span> diseños recorriendo discos, singles, tours y ediciones originales FMD.<br><br><b><span data-band-design-count-number>0</span> DISEÑOS ÚNICOS</b><br>Remeras · Hoodies · Buzos<br>Estampa frontal o frente + dorso',
            heroCtaLabel: 'VER COLECCIÓN COMPLETA',
            heroSecondaryCta: {
                label: 'VER EDDIES ARGENTINOS',
                href: '#catalogoPrincipal',
                collectionId: 'eddies-argentinos'
            },
            postShow: {
                activateAt: '2026-10-20T23:00:00-03:00',
                position: 'after-hero',
                className: 'maiden-post-show-hero',
                title: 'IRON MAIDEN · BUENOS AIRES 2026',
                subtitle: 'DOS NOCHES HISTÓRICAS EN BUENOS AIRES.',
                highlight: 'RUN FOR YOUR LIVES · ESTADIO HURACÁN',
                copy: 'Una colección para quienes vivieron Run For Your Lives en el Estadio Huracán y para seguir conectados a esas noches únicas.',
                ctaLabel: 'VER EDDIES ARGENTINOS',
                ctaCollectionId: 'eddies-argentinos',
                secondaryCtaLabel: 'VER COLECCIÓN COMPLETA',
                secondaryCtaCollectionId: ''
            },
            showSizeGuide: true,
            productionTitle: '<span>PRODUCCIÓN</span> 48 A 72 HORAS HÁBILES',
            productionCopy: 'Prendas producidas exclusivamente a pedido con algodón peinado 24/1 e impresión DTG directa sobre la tela. Una vez despachado, te enviamos el enlace de seguimiento.',
            productionNotice: 'Retiro coordinado en Villa Martelli o envíos a todo el país. El tiempo de envío se suma al plazo de producción.',
            catalogKicker: 'COLECCIÓN COMPLETA',
            catalogTitle: '<span data-band-design-count-number>0</span> DISEÑOS DE IRON MAIDEN',
            catalogNoteTitle: 'FILTRÁ Y ELEGÍ MÁS RÁPIDO',
            catalogNoteCopy: 'Filtrá por tour, álbum, canción o colección y encontrá el tuyo más rápido.',
            finalTitle: '¿BUSCABAS OTRO DISEÑO DE IRON MAIDEN?',
            finalCopy: 'También hacemos diseños personalizados a partir de una tapa, imagen o idea.',
            whatsappMessage: 'Hola FMD! Quiero consultar por un diseño de Iron Maiden a partir de una tapa, imagen o idea.',
            defaultGarment: 'remera',
            usesShownComposition: false,
            hideProminentAllDesigns: true,
            allCollectionLabel: 'COLECCIÓN COMPLETA',
            whiteShirts: [
                { designId: 'cd-iron-maiden-eddie-gaucho-argentino--p7040', image: 'images/iron_maiden/remeras blancas maiden/eddie gaucho BLANCA-REMERA DOBLE ESTAMPA copia.jpg' },
                { designId: 'iron-maiden-eddie-gaucho-tempestad-original-fmd', image: 'images/iron_maiden/remeras blancas maiden/EDDIE BOLEADORAS BLANCA-REMERA DOBLE ESTAMPA copia.jpg' },
                { designId: 'iron-maiden-eddie-tanguero-original-fmd', image: 'images/iron_maiden/remeras blancas maiden/EDDIE TANGUERO BLANCA-REMERA DOBLE ESTAMPA copia.jpg' },
                { designId: 'iron-maiden-eddie-huracan-original-fmd', image: 'images/iron_maiden/remeras blancas maiden/EDDIE VS HURACAN BLANCA-REMERA DOBLE ESTAMPA copia.jpg' },
                { designId: 'iron-maiden-eddie-libertador-cruce-de-los-andes-original-fmd', image: 'images/iron_maiden/remeras blancas maiden/LIBERTADOR BLANCA-REMERA DOBLE ESTAMPA copia.jpg' },
                { designId: 'iron-maiden-eddie-cuatro-jinetes-del-apocalipsis-original-fmd', image: 'images/iron_maiden/remeras blancas maiden/4-jinetes-BLANCA-REMERA DOBLE ESTAMPA copia.jpg' },
                { designId: 'iron-maiden-eddie-argentina-estadio-huracan-fmd', image: 'images/iron_maiden/remeras blancas maiden/iron_maiden_eddie_argentina_blanca_doble.jpg' },
                { designId: 'iron-maiden-buenos-aires-2026-aniversario-fmd', image: 'images/iron_maiden/remeras blancas maiden/DOBLE ESTAMPA.jpg' },
                { designId: 'iron-maiden-run-for-your-lives-2026-oficial', image: 'images/iron_maiden/remeras blancas maiden/tour RFYL BLANCA-REMERA DOBLE ESTAMPA copia.jpg' },
                { designId: 'iron-maiden-powerslave-1984-run-for-your-lives', image: 'images/iron_maiden/remeras blancas maiden/POWERSLAVE BLANCA-REMERA DOBLE ESTAMPA copia.jpg' },
                { designId: 'iron-maiden-a-matter-of-life-and-death', image: 'images/iron_maiden/remeras blancas maiden/A MATTER BLANCA-REMERA DOBLE ESTAMPA copia.jpg' },
                { designId: 'iron-maiden-number-of-the-beast-666', image: 'images/iron_maiden/remeras blancas maiden/remera_iron_maiden_blanca_666.jpg' }
            ],
            discoveryLinks: [
                { collectionId: 'tour-argentina', label: 'TOUR ARGENTINA 2026', copy: 'Huracán · Buenos Aires' },
                { collectionId: 'eddies-argentinos', label: 'EDDIES ARGENTINOS', copy: 'Originales FMD inspirados en Argentina' },
                { collectionId: 'nine-classics', label: 'LOS 9 DISCOS CLÁSICOS', copy: '1980–1992' },
                { collectionId: 'singles', label: 'SINGLES + CANCIONES', copy: 'Clásicos y reinterpretaciones' },
                { sectionId: 'bandCommemorativeBacks', label: 'DORSOS DISPONIBLES', copy: 'Elegí uno y combinalo con tu frente' },
                { sectionId: 'bandWhiteShirts', label: 'REMERAS BLANCAS', copy: 'Mismos diseños y precios' },
                { collectionId: '', label: 'COLECCIÓN COMPLETA', copy: '<span data-band-design-count-number>0</span> diseños únicos' }
            ],
            curatedSelection: {
                kicker: 'SELECCIÓN FMD',
                title: '16 DISEÑOS PARA EMPEZAR',
                copy: 'Eddies Argentinos, edición FMD y los nueve discos del tour en orden cronológico.',
                priceLabel: 'Remeras desde $36.000',
                ctaLabel: 'VER COLECCIÓN COMPLETA ·',
                cards: [
                    { designId: 'cd-iron-maiden-eddie-gaucho-argentino--p7040', label: 'Eddie Gaucho Argentino', image: '/images/iron_maiden/remera_iron_maiden_eddie_gaucho_argentino_frente.jpg' },
                    { designId: 'iron-maiden-eddie-gaucho-tempestad-original-fmd', label: 'Eddie Gaucho Tempestad', image: '/images/iron_maiden/iron_maiden_eddie_gaucho_tempestad.jpg' },
                    { designId: 'iron-maiden-eddie-tanguero-original-fmd', label: 'Eddie Tanguero', image: '/images/iron_maiden/iron_maiden_eddie_tanguero.jpg' },
                    { designId: 'iron-maiden-eddie-huracan-original-fmd', label: 'Eddie en Huracán', image: '/images/iron_maiden/remera_iron_maiden_eddie_huracan_frente.jpg' },
                    { designId: 'iron-maiden-eddie-libertador-cruce-de-los-andes-original-fmd', label: 'Eddie Libertador', image: '/images/iron_maiden/iron_maiden_eddie_soldado.jpg' },
                    { designId: 'iron-maiden-eddie-cuatro-jinetes-del-apocalipsis-original-fmd', label: 'Los 4 Jinetes del Apocalipsis', image: '/images/iron_maiden/eddie_jinetes_del_apocalipsis_fmd_frente.jpg' },
                    { designId: 'iron-maiden-eddie-argentina-estadio-huracan-fmd', label: 'Eddie Argentina · Estadio Huracán', image: '/images/iron_maiden/iron_maiden_eddie_argentina_frente.jpg' },
                    { designId: 'iron-maiden-1980-run-for-your-lives', label: 'Iron Maiden · 1980', image: '/images/iron_maiden/9 discos 1 tour/iron_maiden.jpg' },
                    { designId: 'iron-maiden-killers-1981-run-for-your-lives', label: 'Killers · 1981', image: '/images/iron_maiden/9 discos 1 tour/iron_maiden_killers.jpg' },
                    { designId: 'iron-maiden-number-of-the-beast-1982-run-for-your-lives', label: 'The Number of the Beast · 1982', image: '/images/iron_maiden/9 discos 1 tour/iron_maiden_number.jpg' },
                    { designId: 'iron-maiden-piece-of-mind-1983-run-for-your-lives', label: 'Piece of Mind · 1983', image: '/images/iron_maiden/9 discos 1 tour/Piece of Mind (1983).jpg' },
                    { designId: 'iron-maiden-powerslave-1984-run-for-your-lives', label: 'Powerslave · 1984', image: '/images/iron_maiden/9 discos 1 tour/Powerslave (1984).jpg' },
                    { designId: 'iron-maiden-somewhere-in-time-1986-run-for-your-lives', label: 'Somewhere in Time · 1986', image: '/images/iron_maiden/9 discos 1 tour/Somewhere in Time (1986).jpg' },
                    { designId: 'iron-maiden-seventh-son-1988-run-for-your-lives', label: 'Seventh Son · 1988', image: '/images/iron_maiden/9 discos 1 tour/Seventh Son of a Seventh Son (1988).jpg' },
                    { designId: 'iron-maiden-no-prayer-1990-run-for-your-lives', label: 'No Prayer for the Dying · 1990', image: '/images/iron_maiden/9 discos 1 tour/No Prayer for the Dying (1990).jpg' },
                    { designId: 'iron-maiden-fear-of-the-dark-1992-run-for-your-lives', label: 'Fear of the Dark · 1992', image: '/images/iron_maiden/9 discos 1 tour/iron_maiden_fear.jpg' }
                ]
            },
            collections: [
                { id: 'tour-argentina', label: 'TOUR ARGENTINA 2026', match: { designIds: [
                    'cd-iron-maiden-eddie-gaucho-argentino--p7040', 'iron-maiden-eddie-gaucho-argentino-con-fechas',
                    'iron-maiden-eddie-tanguero-original-fmd', 'iron-maiden-eddie-huracan-original-fmd', 'iron-maiden-eddie-gaucho-tempestad-original-fmd', 'iron-maiden-eddie-libertador-cruce-de-los-andes-original-fmd', 'iron-maiden-eddie-libertador-cordillera-original-fmd', 'iron-maiden-eddie-cuatro-jinetes-del-apocalipsis-original-fmd',
                    'iron-maiden-run-for-your-lives-2026-oficial', 'iron-maiden-run-for-your-lives-fmd-2026', 'iron-maiden-run-for-your-lives-buenos-aires',
                    'iron-maiden-eddie-reaper-original-fmd', 'iron-maiden-fear-of-the-dark-halloween-edition-fmd', 'iron-maiden-fear-of-the-dark-halloween-2026-original-fmd',
                    'iron-maiden-run-for-your-lives-logo-fear-set-list-argentina-2026',
                    'iron-maiden-eddie-argentina-seleccion-fmd', 'iron-maiden-eddie-argentina-estadio-huracan-fmd',
                    'iron-maiden-eddies-run-for-your-lives', 'cd-iron-maiden-eddie-argentina-v1-fmd--p7015',
                    'cd-iron-maiden-eddie-argentina-v2-fmd--p7016', 'cd-iron-maiden-eddie-circular-fmd--p7019',
                    'cd-iron-maiden-eddie-run-for-fmd--p7021', 'cd-iron-maiden-eddie-bass-fmd--p7018',
                    'iron-maiden-tour-merch-v1-fmd', 'iron-maiden-tour-merch-v2-fmd',
                    'iron-maiden-tour-merch-v3-fmd', 'cd-iron-maiden-tour-3d-2026-fmd--p7029',
                    'iron-maiden-the-final-tour-fmd'
                ] } },
                { id: 'eddies-argentinos', label: 'EDDIES ARGENTINOS ·', countPrefix: '6 PIEZAS / ', match: { designIds: [
                    'cd-iron-maiden-eddie-gaucho-argentino--p7040', 'iron-maiden-eddie-gaucho-argentino-con-fechas',
                    'iron-maiden-eddie-tanguero-original-fmd', 'iron-maiden-eddie-huracan-original-fmd', 'iron-maiden-eddie-gaucho-tempestad-original-fmd', 'iron-maiden-eddie-libertador-cruce-de-los-andes-original-fmd', 'iron-maiden-eddie-libertador-cordillera-original-fmd', 'iron-maiden-eddie-cuatro-jinetes-del-apocalipsis-original-fmd',
                    'iron-maiden-eddie-argentina-seleccion-fmd',
                    'cd-iron-maiden-eddie-argentina-v1-fmd--p7015', 'cd-iron-maiden-eddie-argentina-v2-fmd--p7016'
                ] } },
                { id: 'nine-classics', label: 'LOS 9 DISCOS CLÁSICOS', match: { albums: [
                    'Iron Maiden', 'Killers', 'The Number of the Beast', 'Piece of Mind', 'Powerslave',
                    'Somewhere in Time', 'Seventh Son of a Seventh Son', 'No Prayer for the Dying', 'Fear of the Dark'
                ] } },
                { id: 'singles', label: 'SINGLES + CANCIONES', match: { designIds: [
                    'iron-maiden-sanctuary-single', 'iron-maiden-purgatory-single', 'iron-maiden-number-of-the-beast-singles',
                    'iron-maiden-run-to-the-hills', 'iron-maiden-flight-of-icarus-singles',
                    'iron-maiden-2-minutes-to-midnight-singles', 'iron-maiden-aces-high-singles',
                    'iron-maiden-wasted-years-singles', 'cd-iron-maiden-can-i-play-with-madness--p5033',
                    'iron-maiden-the-evil-that-men-do-single', 'iron-maiden-the-clairvoyant', 'iron-maiden-the-clairvoyant-edicion-fmd',
                    'iron-maiden-stranger-in-a-strange-land-sepia', 'iron-maiden-the-reincarnation-of-benjamin-breeg',
                    'iron-maiden-bring-your-daughter-single',
                    'iron-maiden-the-trooper-classic', 'iron-maiden-hallowed-be-thy-name'
                ] } },
                { id: 'backs', sectionId: 'bandCommemorativeBacks', label: 'DORSOS DISPONIBLES', match: { hasBackOptions: true } },
                { id: 'somewhere-40', label: 'SOMEWHERE IN TIME · 40 AÑOS', match: { designIds: [
                    'iron-maiden-somewhere-in-time', 'iron-maiden-somewhere-in-time-40th-fmd',
                    'iron-maiden-somewhere-in-time-40th-eddie', 'iron-maiden-somewhere-in-time-40th-black',
                    'cd-iron-maiden-somewhere-in-time-fmd--p7027'
                ] } },
                { id: 'fmd-originals', label: 'ORIGINALES FMD', match: { designIds: [
                    'cd-iron-maiden-eddie-gaucho-argentino--p7040', 'iron-maiden-eddie-tanguero-original-fmd',
                    'iron-maiden-eddie-huracan-original-fmd', 'iron-maiden-eddie-gaucho-tempestad-original-fmd', 'iron-maiden-eddie-libertador-cruce-de-los-andes-original-fmd', 'iron-maiden-eddie-libertador-cordillera-original-fmd', 'iron-maiden-eddie-cuatro-jinetes-del-apocalipsis-original-fmd', 'iron-maiden-burning-ambition-edicion-fmd',
                    'iron-maiden-the-number-of-the-beast-edicion-fmd', 'iron-maiden-powerslave-fmd',
                    'iron-maiden-live-after-death-fmd', 'iron-maiden-somewhere-in-time-40th-fmd',
                    'iron-maiden-eddie-reaper-original-fmd', 'iron-maiden-eddie-en-llamas-original-fmd',
                    'cd-iron-maiden-fear-of-the-dark-edicion-fmd--p7022', 'iron-maiden-fear-of-the-dark-halloween-edition-fmd', 'iron-maiden-fear-of-the-dark-halloween-2026-original-fmd', 'cd-iron-maiden-killers-edicion-fmd--p7023',
                    'cd-iron-maiden-killers-v2-edicion-fmd--p7024', 'cd-iron-maiden-the-book-fmd--p7028',
                    'iron-maiden-run-to-the-hills', 'iron-maiden-2-minutes-to-midnight-singles',
                    'iron-maiden-aces-high-singles', 'iron-maiden-flight-of-icarus-singles',
                    'iron-maiden-number-of-the-beast-singles', 'iron-maiden-wasted-years-singles',
                    'iron-maiden-run-for-your-lives-fmd-2026', 'iron-maiden-piece-of-mind-1983-run-for-your-lives',
                    'iron-maiden-eddie-argentina-seleccion-fmd', 'iron-maiden-eddie-argentina-estadio-huracan-fmd', 'iron-maiden-the-clairvoyant-edicion-fmd', 'iron-maiden-the-trooper-classic'
                ] } },
                { id: 'album-iron-maiden', group: 'album', label: 'IRON MAIDEN · 1980', match: { albums: ['Iron Maiden'] } },
                { id: 'album-killers', group: 'album', label: 'KILLERS · 1981', match: { albums: ['Killers'] } },
                { id: 'album-number', group: 'album', label: 'THE NUMBER OF THE BEAST · 1982', match: { albums: ['The Number of the Beast'] } },
                { id: 'album-piece', group: 'album', label: 'PIECE OF MIND · 1983', match: { albums: ['Piece of Mind'] } },
                { id: 'album-powerslave', group: 'album', label: 'POWERSLAVE · 1984', match: { albums: ['Powerslave'] } },
                { id: 'album-somewhere', group: 'album', label: 'SOMEWHERE IN TIME · 1986', match: { albums: ['Somewhere in Time'] } },
                { id: 'album-seventh', group: 'album', label: 'SEVENTH SON · 1988', match: { albums: ['Seventh Son of a Seventh Son'] } },
                { id: 'album-no-prayer', group: 'album', label: 'NO PRAYER · 1990', match: { albums: ['No Prayer for the Dying'] } },
                { id: 'album-fear', group: 'album', label: 'FEAR OF THE DARK · 1992', match: { albums: ['Fear of the Dark'] } }
            ],
            campaignFeature: {
                theme: 'argentina',
                kicker: 'SAGA EDDIES ARGENTINOS · ORIGINALES FMD',
                title: 'EDDIES ARGENTINOS · SEIS PIEZAS',
                copy: 'Gaucho, Tanguero, Huracán, Gaucho Tempestad, Libertador y Los 4 Jinetes del Apocalipsis: seis originales FMD para Argentina 2026.',
                eventLine: '20 + 21 OCTUBRE · ESTADIO HURACÁN',
                note: 'Elegí tu Eddie. Disponibles con estampa frontal o frente + dorso.',
                priceOptions: [
                    { label: 'FRENTE + DORSO', price: '$45.000', recommended: true }
                ],
                designId: 'cd-iron-maiden-eddie-gaucho-argentino--p7040',
                ctaDesignId: 'cd-iron-maiden-eddie-gaucho-argentino--p7040',
                ctaCollectionId: 'eddies-argentinos',
                ctaLabel: 'VER EDDIES ARGENTINOS',
                images: [
                    {
                        designId: 'cd-iron-maiden-eddie-gaucho-argentino--p7040',
                        src: '/images/iron_maiden/remera_iron_maiden_eddie_gaucho_argentino.jpg',
                        alt: 'Edición completa Eddie Gaucho Argentino con frente clásico y dorso Buenos Aires 2026',
                        label: 'EDDIE GAUCHO · FRENTE + DORSO',
                        printMode: 'double',
                        preview: '/images/iron_maiden/remera_iron_maiden_eddie_gaucho_argentino_frente.jpg',
                        width: 1080,
                        height: 1350,
                        primary: true
                    },
                    {
                        designId: 'iron-maiden-eddie-gaucho-tempestad-original-fmd',
                        src: '/images/iron_maiden/mock frente y dorso eddie gaucho tempestad.jpg',
                        alt: 'Edición completa Eddie Gaucho Tempestad con frente y dorso',
                        label: 'EDDIE GAUCHO TEMPESTAD · FRENTE + DORSO',
                        printMode: 'double',
                        preview: '/images/iron_maiden/iron_maiden_eddie_gaucho_tempestad.jpg',
                        width: 1080,
                        height: 1350
                    },
                    {
                        designId: 'iron-maiden-eddie-tanguero-original-fmd',
                        src: '/images/iron_maiden/iron_maiden_eddie_tanguero_doble.jpg',
                        alt: 'Edición completa Eddie Tanguero con frente y dorso Buenos Aires 2026',
                        label: 'EDDIE TANGUERO · FRENTE + DORSO',
                        printMode: 'double',
                        preview: '/images/iron_maiden/iron_maiden_eddie_tanguero.jpg',
                        width: 1080,
                        height: 1350
                    },
                    {
                        designId: 'iron-maiden-eddie-huracan-original-fmd',
                        src: '/images/iron_maiden/remera_iron_maiden_eddie_huracan_doble.jpg',
                        alt: 'Edición completa Eddie en Huracán con frente y dorso Buenos Aires 2026',
                        label: 'EDDIE HURACÁN · FRENTE + DORSO',
                        printMode: 'double',
                        preview: '/images/iron_maiden/remera_iron_maiden_eddie_huracan_frente.jpg',
                        width: 1080,
                        height: 1350
                    },
                    {
                        designId: 'iron-maiden-eddie-libertador-cruce-de-los-andes-original-fmd',
                        src: '/images/iron_maiden/iron_maiden_eddie_soldado_doble.jpg',
                        alt: 'Eddie Libertador Cruce de los Andes con sombrero y bandera argentina',
                        label: 'EDDIE LIBERTADOR · CRUCE DE LOS ANDES',
                        printMode: 'double',
                        preview: '/images/iron_maiden/iron_maiden_eddie_soldado.jpg',
                        width: 1080,
                        height: 1350
                    },
                    {
                        designId: 'iron-maiden-eddie-cuatro-jinetes-del-apocalipsis-original-fmd',
                        src: '/images/iron_maiden/eddie_jinetes_del_apocalipsis_fmd.jpg',
                        alt: 'Eddie Los 4 Jinetes del Apocalipsis con frente y dorso Buenos Aires 2026',
                        label: 'LOS 4 JINETES DEL APOCALIPSIS · FRENTE + DORSO',
                        printMode: 'double',
                        preview: '/images/iron_maiden/eddie_jinetes_del_apocalipsis_fmd_frente.jpg',
                        width: 1080,
                        height: 1350
                    },
                ],
                defaultPrintMode: 'double',
                defaultPreview: '/images/iron_maiden/remera_iron_maiden_eddie_gaucho_argentino_frente.jpg'
            },
            campaignTourCollection: {
                kicker: 'DISEÑO CONMEMORATIVO · BUENOS AIRES 2026',
                title: 'EDDIE ARGENTINA · DOS NOCHES EN HURACÁN',
                copy: 'Una edición cargada de detalles argentinos para recordar Run For Your Lives en Buenos Aires.',
                cards: [
                    {
                        designId: 'iron-maiden-eddie-argentina-estadio-huracan-fmd',
                        label: 'Frente + dorso conmemorativo',
                        image: '/images/iron_maiden/iron_maiden_eddie_argentina_doble_estampa.jpg',
                        preview: '/images/iron_maiden/iron_maiden_eddie_argentina_frente.jpg',
                        printMode: 'double'
                    }
                ],
                note: '',
                ctaLabel: ''
            },
            anniversaryCollection: {
                kicker: 'CREACIÓN ORIGINAL FIVE MAGICS DESIGNS · EDICIÓN ANIVERSARIO',
                title: 'IRON MAIDEN - RUN FOR ARGENTINA • 50 YEARS',
                copy: 'Una ilustración conmemorativa de las dos noches de Iron Maiden en el Estadio Huracán, reuniendo a los Eddies, la banda, el escenario y el público argentino. Un diseño especialmente creado por FMD para recordar los shows del 20 y 21 de octubre de 2026.',
                note: 'Podés pedir este diseño solo en el frente o combinarlo con cualquiera de nuestros dorsos de Iron Maiden disponibles en el catálogo.',
                ctaLabel: 'ELEGIR RUN FOR ARGENTINA',
                designId: 'iron-maiden-buenos-aires-2026-aniversario-fmd',
                defaultPreview: '/images/iron_maiden/iron maiden fmd edition/IRON FMD.jpg',
                cards: [
                    { designId: 'iron-maiden-buenos-aires-2026-aniversario-fmd', label: 'SOLO FRENTE', image: '/images/iron_maiden/iron maiden fmd edition/IRON FMD.jpg', printMode: 'simple' },
                    { designId: 'iron-maiden-buenos-aires-2026-aniversario-fmd', label: 'FRENTE + DORSO SET LIST ARGENTINA', image: '/images/iron_maiden/iron maiden fmd edition/IRON DOBLE 3.jpg', printMode: 'double' },
                    { designId: 'iron-maiden-buenos-aires-2026-aniversario-fmd', label: 'FRENTE + DORSO AFICHE CONMEMORATIVO', image: '/images/iron_maiden/iron maiden fmd edition/IRON DOBLE 2.jpg', printMode: 'double' },
                    { designId: 'iron-maiden-buenos-aires-2026-aniversario-fmd', label: 'FRENTE + DORSO EDDIE SET LIST', image: '/images/iron_maiden/iron maiden fmd edition/IRON DOBLE 1.jpg', printMode: 'double' }
                ]
            },
            commemorativeBacks: {
                kicker: 'DORSOS CONMEMORATIVOS · ARGENTINA 2026',
                title: 'SET LIST · DOS NOCHES EN HURACÁN',
                copy: 'Ocho dorsos para recordar el repertorio de Buenos Aires. Tocá uno y después elegí el frente para combinarlo.',
                note: 'Podés elegir el dorso ahora: queda cargado al abrir el frente que quieras combinar.',
                ctaLabel: 'ELEGÍ TU FRENTE',
                cards: [
                    { label: 'AFICHE · SET LIST', image: '/images/iron_maiden/dorsos_conmemorativos_set_list_argentina/dorso_afiche_set_list_argentina.jpg', productId: 7308, variantIndex: 0 },
                    { label: 'EDDIE HACHA · SET LIST', image: '/images/iron_maiden/dorsos_conmemorativos_set_list_argentina/dorso_eddie_flayer_set_list_argentina.jpg', productId: 7308, variantIndex: 1 },
                    { label: 'EDDIE HURACÁN · SET LIST', image: '/images/iron_maiden/dorsos_conmemorativos_set_list_argentina/dorso_eddie_huracan_set_list_argentina.jpg', productId: 7308, variantIndex: 2 },
                    { label: 'EDDIE TOUR · SET LIST', image: '/images/iron_maiden/dorsos_conmemorativos_set_list_argentina/dorso_eddie_tour_set_list_argentina.jpg', productId: 7308, variantIndex: 3 },
                    { label: 'EDDIE HACHA NEGRO · SET LIST', image: '/images/iron_maiden/dorsos_conmemorativos_set_list_argentina/dorso_eddie_black_set_list_argentina.jpg', productId: 7308, variantIndex: 4 },
                    { label: 'EDDIE HURACÁN · TORMENTA · SET LIST', image: '/images/iron_maiden/dorsos_conmemorativos_set_list_argentina/dorso_eddie_huracan_destruction_set_list_argentina.jpg', productId: 7308, variantIndex: 5 },
                    { label: 'EDDIE RUN FOR YOUR LIVES · SET LIST', image: '/images/iron_maiden/dorsos_conmemorativos_set_list_argentina/dorso_eddie_run_for__set_list_argentina.jpg', productId: 7308, variantIndex: 6 },
                    { label: 'SET LIST · ARGENTINA 2026', image: '/images/iron_maiden/dorsos_conmemorativos_set_list_argentina/dorso_iron_maiden_set_list_argentina.jpg.jpg', productId: 7308, variantIndex: 7 },
                    { label: 'BRUCE · FEAR OF THE DARK · SET LIST', image: '/images/iron_maiden/dorsos_conmemorativos_set_list_argentina/dorso_bruce_fear_set_list_argentina.jpg.jpg', productId: 7308, variantIndex: 8 }
                ]
            },
            retiredDesignIds: [
                'iron-maiden-iron-maiden-classic',
                'iron-maiden-fear-of-the-dark-classic',
                'cd-iron-maiden-the-number-of-the-beast-v1--p5038',
                'cd-iron-maiden-666--p6005',
                'cd-iron-maiden-killers-v1--p6006',
                'cd-iron-maiden-killers-v2--p6007',
                'cd-iron-maiden-tour-fmd--p7013'
            ],
            legacyDesignOrder: [
                'iron-maiden-1980-run-for-your-lives',
                'iron-maiden-burning-ambition-edicion-fmd',
                'iron-maiden-killers-1981-run-for-your-lives',
                'iron-maiden-killers-1981-eddie',
                'cd-iron-maiden-killers--p5036',
                'cd-iron-maiden-killers-edicion-fmd--p7023',
                'cd-iron-maiden-killers-v2-edicion-fmd--p7024',
                'iron-maiden-number-of-the-beast-1982-run-for-your-lives',
                'iron-maiden-hallowed-be-thy-name',
                'iron-maiden-run-to-the-hills',
                'iron-maiden-number-of-the-beast-666',
                'iron-maiden-the-number-of-the-beast-edicion-fmd',
                'iron-maiden-piece-of-mind-1983-run-for-your-lives',
                'iron-maiden-est-1975-piece-of-mind',
                'iron-maiden-the-trooper-classic',
                'iron-maiden-the-trooper-france',
                'iron-maiden-powerslave-1984-run-for-your-lives',
                'iron-maiden-world-slavery-tour-1984',
                'iron-maiden-powerslave-fmd',
                'cd-iron-maiden-tour-merch-powerslave-fmd--p7030',
                'cd-iron-maiden-live-after-death--p307',
                'iron-maiden-live-after-death-fmd',
                'iron-maiden-somewhere-in-time-1986-run-for-your-lives',
                'cd-iron-maiden-somewhere-in-time--p5037',
                'iron-maiden-somewhere-in-time-40th-fmd',
                'iron-maiden-somewhere-in-time-40th-eddie',
                'iron-maiden-somewhere-in-time-40th-black',
                'cd-iron-maiden-somewhere-in-time-fmd--p7027',
                'iron-maiden-seventh-son-1988-run-for-your-lives',
                'cd-iron-maiden-can-i-play-with-madness--p5033',
                'iron-maiden-no-prayer-1990-run-for-your-lives',
                'iron-maiden-fear-of-the-dark-1992-run-for-your-lives',
                'cd-iron-maiden-fear-of-the-dark-edicion-fmd--p7022',
                'cd-iron-maiden-brave-new-world--p5035',
                'iron-maiden-a-matter-of-life-and-death',
                'iron-maiden-somewhere-back-in-time-world-tour',
                'iron-maiden-the-final-frontier',
                'cd-iron-maiden-the-book-of-souls-v2--p5034',
                'cd-iron-maiden-the-book-fmd--p7028',
                'iron-maiden-run-for-your-lives-2026-oficial',
                'iron-maiden-est-1975',
                'iron-maiden-eddies-collection',
                'cd-iron-maiden-eddie-gaucho-argentino--p7040',
                'iron-maiden-eddie-gaucho-argentino-con-fechas',
                'iron-maiden-eddie-gaucho-argentino-hoodie',
                'iron-maiden-eddie-gaucho-argentino-buzo',
                'iron-maiden-eddie-tanguero-original-fmd',
                'iron-maiden-eddie-huracan-original-fmd',
                'iron-maiden-eddie-gaucho-tempestad-original-fmd',
                'iron-maiden-eddie-libertador-cruce-de-los-andes-original-fmd',
                'iron-maiden-eddie-libertador-cordillera-original-fmd',
                'cd-iron-maiden-empire--p308',
                'iron-maiden-the-final-tour-fmd',
                'cd-iron-maiden-tour-3d-2026-fmd--p7029',
                'cd-iron-maiden-tour-merch-v1-fmd--p7031',
                'cd-iron-maiden-tour-merch-v2-fmd--p7032',
                'cd-iron-maiden-tour-merch-v3-fmd--p7033',
                'cd-iron-maiden-eddie-argentina-v1-fmd--p7015',
                'cd-iron-maiden-eddie-argentina-v2-fmd--p7016',
                'cd-iron-maiden-eddie-fmd--p7017',
                'cd-iron-maiden-eddie-bass-fmd--p7018',
                'cd-iron-maiden-eddie-circular-fmd--p7019',
                'cd-iron-maiden-eddie-la-momia-fmd--p7020',
                'cd-iron-maiden-eddie-run-for-fmd--p7021',
                'cd-iron-maiden-eddie-v1--p7034',
                'cd-iron-maiden-eddie-v2--p408',
                'cd-iron-maiden-eddie-v3--p409',
                'cd-iron-maiden-eddie-v4--p5125',
                'iron-maiden-sanctuary-single',
                'iron-maiden-purgatory-single',
                'iron-maiden-number-of-the-beast-singles',
                'iron-maiden-flight-of-icarus-singles',
                'iron-maiden-2-minutes-to-midnight-singles',
                'iron-maiden-aces-high-singles',
                'iron-maiden-wasted-years-singles',
                'iron-maiden-the-evil-that-men-do-single',
                'iron-maiden-bring-your-daughter-single',
                'iron-maiden-seventh-son-eddie',
                'iron-maiden-a-real-dead-one',
                'iron-maiden-the-future-past-world-tour-2024',
                'iron-maiden-eddie-electrico',
                'iron-maiden-eddies-run-for-your-lives',
                'iron-maiden-eddies-collection-color',
                'iron-maiden-maiden-mania-80-87',
                'iron-maiden-run-for-your-lives-buenos-aires',
                'iron-maiden-eddie-classic',
                'iron-maiden-legacy-of-the-beast-grid'
            ],
            designOrder: [
                'iron-maiden-fear-of-the-dark-halloween-2026-original-fmd',
                'iron-maiden-run-for-your-lives-logo-fear-set-list-argentina-2026',
                'cd-iron-maiden-eddie-gaucho-argentino--p7040',
                'iron-maiden-eddie-gaucho-tempestad-original-fmd',
                'iron-maiden-eddie-tanguero-original-fmd',
                'iron-maiden-eddie-huracan-original-fmd',
                'iron-maiden-eddie-libertador-cruce-de-los-andes-original-fmd',
                'iron-maiden-eddie-libertador-cordillera-original-fmd',
                'iron-maiden-eddie-cuatro-jinetes-del-apocalipsis-original-fmd',
                'iron-maiden-eddie-argentina-seleccion-fmd',
                'iron-maiden-eddie-argentina-estadio-huracan-fmd',
                'iron-maiden-run-for-your-lives-2026-oficial',
                'iron-maiden-run-for-your-lives-buenos-aires',
                'iron-maiden-run-for-your-lives-fmd-2026',
                'iron-maiden-eddies-run-for-your-lives',
                'cd-iron-maiden-tour-3d-2026-fmd--p7029',
                'iron-maiden-tour-merch-v1-fmd',
                'iron-maiden-tour-merch-v2-fmd',
                'iron-maiden-tour-merch-v3-fmd',
                'iron-maiden-the-final-tour-fmd',
                'cd-iron-maiden-eddie-argentina-v1-fmd--p7015',
                'cd-iron-maiden-eddie-argentina-v2-fmd--p7016',
                'cd-iron-maiden-eddie-circular-fmd--p7019',
                'cd-iron-maiden-eddie-run-for-fmd--p7021',
                'cd-iron-maiden-eddie-bass-fmd--p7018',
                'iron-maiden-eddie-gaucho-argentino-con-fechas',
                'iron-maiden-eddie-reaper-original-fmd',
                'iron-maiden-fear-of-the-dark-halloween-edition-fmd',
                'iron-maiden-eddie-en-llamas-original-fmd',
                'cd-iron-maiden-empire--p308',
                'iron-maiden-est-1975',
                'iron-maiden-eddies-collection',
                'iron-maiden-live-1983',
                'iron-maiden-eddies-collection-color',
                'iron-maiden-eddies-logo-collection',
                'iron-maiden-1980-run-for-your-lives',
                'iron-maiden-burning-ambition-edicion-fmd',
                'iron-maiden-sanctuary-single',
                'iron-maiden-killers-1981-run-for-your-lives',
                'iron-maiden-killers-1981-eddie',
                'cd-iron-maiden-killers--p5036',
                'cd-iron-maiden-killers-edicion-fmd--p7023',
                'cd-iron-maiden-killers-v2-edicion-fmd--p7024',
                'iron-maiden-purgatory-single',
                'iron-maiden-number-of-the-beast-1982-run-for-your-lives',
                'iron-maiden-hallowed-be-thy-name',
                'iron-maiden-run-to-the-hills',
                'iron-maiden-number-of-the-beast-666',
                'iron-maiden-the-number-of-the-beast-edicion-fmd',
                'iron-maiden-number-of-the-beast-singles',
                'iron-maiden-piece-of-mind-1983-run-for-your-lives',
                'iron-maiden-est-1975-piece-of-mind',
                'iron-maiden-the-trooper-classic',
                'iron-maiden-the-trooper-france',
                'iron-maiden-flight-of-icarus-singles',
                'iron-maiden-powerslave-1984-run-for-your-lives',
                'iron-maiden-powerslave-piramide',
                'iron-maiden-world-slavery-tour-1984',
                'iron-maiden-powerslave-fmd',
                'cd-iron-maiden-tour-merch-powerslave-fmd--p7030',
                'cd-iron-maiden-live-after-death--p307',
                'iron-maiden-live-after-death-fmd',
                'iron-maiden-2-minutes-to-midnight-singles',
                'iron-maiden-aces-high-singles',
                'iron-maiden-eddie-piloto-ed-force-one',
                'iron-maiden-somewhere-in-time-1986-run-for-your-lives',
                'iron-maiden-somewhere-in-time',
                'cd-iron-maiden-somewhere-in-time-fmd--p7027',
                'iron-maiden-somewhere-in-time-40th-fmd',
                'iron-maiden-somewhere-in-time-40th-eddie',
                'iron-maiden-somewhere-in-time-40th-black',
                'iron-maiden-somewhere-back-in-time-world-tour',
                'iron-maiden-wasted-years-singles',
                'iron-maiden-stranger-in-a-strange-land-sepia',
                'iron-maiden-seventh-son-1988-run-for-your-lives',
                'cd-iron-maiden-can-i-play-with-madness--p5033',
                'iron-maiden-the-evil-that-men-do-single',
                'iron-maiden-the-clairvoyant', 'iron-maiden-the-clairvoyant-edicion-fmd',
                'iron-maiden-seventh-son-eddie',
                'iron-maiden-no-prayer-1990-run-for-your-lives',
                'iron-maiden-bring-your-daughter-single',
                'iron-maiden-fear-of-the-dark-1992-run-for-your-lives',
                'cd-iron-maiden-fear-of-the-dark-edicion-fmd--p7022',
                'iron-maiden-a-real-dead-one',
                'cd-iron-maiden-brave-new-world--p5035',
                'iron-maiden-a-matter-of-life-and-death',
                'iron-maiden-the-reincarnation-of-benjamin-breeg',
                'iron-maiden-the-final-frontier',
                'cd-iron-maiden-the-book-of-souls-v2--p5034',
                'cd-iron-maiden-the-book-fmd--p7028',
                'iron-maiden-senjutsu-samurai-eddie',
                'iron-maiden-the-future-past-world-tour-2024',
                'iron-maiden-maiden-mania-80-87',
                'iron-maiden-eddie-electrico',
                'iron-maiden-eddie-classic',
                'iron-maiden-eddie-classic-yellow',
                'iron-maiden-eddie-night-blue',
                'iron-maiden-eddie-est-1975',
                'iron-maiden-eddie-est-1975-hacha',
                'iron-maiden-eddie-chicago-mutant',
                'iron-maiden-legacy-of-the-beast-grid',
                'cd-iron-maiden-eddie-fmd--p7017',
                'cd-iron-maiden-eddie-la-momia-fmd--p7020',
                'iron-maiden-eddie-v1',
                'iron-maiden-eddie-v2',
                'iron-maiden-eddie-v3',
                'iron-maiden-eddie-v4',
                'iron-maiden-a-matter-emblema-y-soldados'
            ],
            suppressNewBadges: true,
            cardImageOverrides: {
                'iron-maiden-eddie-argentina-estadio-huracan-fmd': '/images/iron_maiden/iron_maiden_eddie_argentina_doble_estampa.jpg'
            },
            editorialBadges: {
                'cd-iron-maiden-eddie-gaucho-argentino--p7040': 'ORIGINAL FMD',
                'iron-maiden-eddie-tanguero-original-fmd': 'ORIGINAL FMD',
                'iron-maiden-eddie-huracan-original-fmd': 'ORIGINAL FMD',
                'iron-maiden-eddie-gaucho-tempestad-original-fmd': 'ORIGINAL FMD',
                'iron-maiden-eddie-libertador-cruce-de-los-andes-original-fmd': 'ORIGINAL FMD',
                'iron-maiden-eddie-libertador-cordillera-original-fmd': 'ORIGINAL FMD',
                'iron-maiden-eddie-cuatro-jinetes-del-apocalipsis-original-fmd': 'ORIGINAL FMD',
                'iron-maiden-run-for-your-lives-2026-oficial': 'TOUR 2026',
                'iron-maiden-run-for-your-lives-fmd-2026': 'ORIGINAL FMD',
                'iron-maiden-eddie-reaper-original-fmd': 'ORIGINAL FMD',
                'iron-maiden-eddie-argentina-seleccion-fmd': 'ORIGINAL FMD',
                'iron-maiden-fear-of-the-dark-halloween-edition-fmd': 'ORIGINAL FMD',
                'iron-maiden-fear-of-the-dark-halloween-2026-original-fmd': 'ORIGINAL FMD',
                'iron-maiden-the-clairvoyant': 'SINGLE',
                'iron-maiden-the-clairvoyant-edicion-fmd': 'ORIGINAL FMD',
                'iron-maiden-eddie-en-llamas-original-fmd': 'ORIGINAL FMD',
                'iron-maiden-stranger-in-a-strange-land-sepia': 'SINGLE',
                'iron-maiden-the-reincarnation-of-benjamin-breeg': 'SINGLE',
                'iron-maiden-somewhere-in-time-40th-fmd': '40 AÑOS'
            },
            initialCatalogVisibleLimit: 16,
            showcaseFirst: true,
            showcase: {
                campaignPreview: 'iron-maiden-nine-albums-tour',
                title: 'DESTACADOS · RUN FOR YOUR LIVES 2026',
                copy: 'Una selección de las eras y diseños protagonistas del Run For Your Lives.',
                ctaLabel: 'VER COLECCIÓN COMPLETA',
                durationSeconds: 48,
                showNames: true,
                labels: {
                    'iron-maiden-run-for-your-lives-2026-oficial': 'Run For Your Lives 2026',
                    'iron-maiden-1980-run-for-your-lives': 'Iron Maiden',
                    'iron-maiden-killers-1981-run-for-your-lives': 'Killers',
                    'iron-maiden-number-of-the-beast-1982-run-for-your-lives': 'The Number of the Beast',
                    'iron-maiden-piece-of-mind-1983-run-for-your-lives': 'Piece of Mind',
                    'iron-maiden-powerslave-1984-run-for-your-lives': 'Powerslave',
                    'iron-maiden-somewhere-in-time-1986-run-for-your-lives': 'Somewhere in Time',
                    'iron-maiden-seventh-son-1988-run-for-your-lives': 'Seventh Son',
                    'iron-maiden-no-prayer-1990-run-for-your-lives': 'No Prayer for the Dying',
                    'iron-maiden-fear-of-the-dark-1992-run-for-your-lives': 'Fear of the Dark'
                },
                badges: {
                    'iron-maiden-run-for-your-lives-2026-oficial': ['TOUR 2026'],
                    'iron-maiden-1980-run-for-your-lives': ['1980'],
                    'iron-maiden-killers-1981-run-for-your-lives': ['1981'],
                    'iron-maiden-number-of-the-beast-1982-run-for-your-lives': ['1982'],
                    'iron-maiden-piece-of-mind-1983-run-for-your-lives': ['1983'],
                    'iron-maiden-powerslave-1984-run-for-your-lives': ['1984'],
                    'iron-maiden-somewhere-in-time-1986-run-for-your-lives': ['1986'],
                    'iron-maiden-seventh-son-1988-run-for-your-lives': ['1988'],
                    'iron-maiden-no-prayer-1990-run-for-your-lives': ['1990'],
                    'iron-maiden-fear-of-the-dark-1992-run-for-your-lives': ['1992']
                },
                order: [
                    'iron-maiden-run-for-your-lives-2026-oficial',
                    'iron-maiden-1980-run-for-your-lives',
                    'iron-maiden-killers-1981-run-for-your-lives',
                    'iron-maiden-number-of-the-beast-1982-run-for-your-lives',
                    'iron-maiden-piece-of-mind-1983-run-for-your-lives',
                    'iron-maiden-powerslave-1984-run-for-your-lives',
                    'iron-maiden-somewhere-in-time-1986-run-for-your-lives',
                    'iron-maiden-seventh-son-1988-run-for-your-lives',
                    'iron-maiden-no-prayer-1990-run-for-your-lives',
                    'iron-maiden-fear-of-the-dark-1992-run-for-your-lives'
                ]
            },
            editorialCollection: {
                id: 'bandSinglesCollection',
                kicker: 'SINGLES DE IRON MAIDEN',
                title: 'CLÁSICOS Y REINTERPRETACIONES FMD',
                copy: 'Portadas y canciones esenciales. En los modelos con dos versiones podés elegir el arte clásico o la reinterpretación FMD.',
                cards: [
                    { designId: 'iron-maiden-2-minutes-to-midnight-singles', label: '2 Minutes to Midnight', image: '/images/iron_maiden/singles originales y fmd edition/2 MINUTES 4-5 FOR IG MOCK REMERA.jpg' },
                    { designId: 'iron-maiden-aces-high-singles', label: 'Aces High', image: '/images/iron_maiden/singles originales y fmd edition/ACES OR-4-5 FOR IG MOCK REMERA.jpg' },
                    { designId: 'iron-maiden-run-to-the-hills', label: 'Run to the Hills · 3 versiones', image: '/images/iron_maiden/singles originales y fmd edition/RUN ORIGINAL 4-5 FOR IG MOCK REMERA.jpg' },
                    { designId: 'iron-maiden-wasted-years-singles', label: 'Wasted Years', image: '/images/iron_maiden/singles originales y fmd edition/WASTED 4-5 FOR IG MOCK REMERA.jpg' },
                    { designId: 'iron-maiden-flight-of-icarus-singles', label: 'Flight of Icarus', image: '/images/iron_maiden/singles originales y fmd edition/FLIGHT-4-5 FOR IG MOCK REMERA.jpg' },
                    { designId: 'iron-maiden-number-of-the-beast-singles', label: 'The Number of the Beast', image: '/images/iron_maiden/singles originales y fmd edition/NUMBER 666-4-5 FOR IG MOCK REMERA.jpg' },
                    { designId: 'cd-iron-maiden-can-i-play-with-madness--p5033', label: 'Can I Play with Madness', image: '/images/iron_maiden/singles originales y fmd edition/CAN I PLAY4-5 FOR IG MOCK REMERA.jpg' },
                    { designId: 'iron-maiden-the-evil-that-men-do-single', label: 'The Evil That Men Do', image: '/images/iron_maiden/singles originales y fmd edition/THE EVIL 4-5 FOR IG MOCK REMERA.jpg' },
                    { designId: 'iron-maiden-bring-your-daughter-single', label: 'Bring Your Daughter… to the Slaughter', image: '/images/iron_maiden/singles originales y fmd edition/BRING 4-5 FOR IG MOCK REMERA.jpg' },
                    { designId: 'iron-maiden-sanctuary-single', label: 'Sanctuary', image: '/images/iron_maiden/singles originales y fmd edition/SANTUARY 4-5 FOR IG MOCK REMERA.jpg' },
                    { designId: 'iron-maiden-purgatory-single', label: 'Purgatory', image: '/images/iron_maiden/singles originales y fmd edition/PURGA 4-5 FOR IG MOCK REMERA.jpg' }
                ],
                note: 'Cada canción aparece una sola vez. Abrí el diseño para elegir la versión disponible.',
                ctaLabel: 'VER LA COLECCIÓN COMPLETA'
            },
            realProductProof: {
                kicker: 'IRON MAIDEN',
                title: 'PRODUCCIÓN FMD',
                copy: 'Una selección de nuestros trabajos terminados en el taller.',
                specs: [
                    'Algodón peinado 24/1',
                    'Impresión DTG directa sobre la tela'
                ],
                images: [
                    {
                        src: '/images/iron_maiden/prendas_reales/eddie_gaucho_frente.jpg',
                        alt: 'Frente real de la remera Eddie Gaucho Argentino terminada',
                        label: 'Eddie Gaucho Argentino · Frente',
                        width: 1080,
                        height: 1350
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/eddie vs huracan.jpg',
                        alt: 'Remera terminada Eddie en Huracán con estampa frontal',
                        label: 'Eddie en Huracán · Frente',
                        width: 1086,
                        height: 1448
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/killers real.jpg',
                        alt: 'Remera terminada Killers con Eddie en la ciudad',
                        label: 'Killers · Frente',
                        width: 1080,
                        height: 1350
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/trooper.jpg',
                        alt: 'Remera terminada The Trooper con estampa frontal',
                        label: 'The Trooper · Frente',
                        width: 968,
                        height: 1592
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/eddie-tanguero-frente-real.jpg',
                        alt: 'Remera terminada Eddie Tanguero con estampa frontal',
                        label: 'Eddie Tanguero · Frente',
                        width: 941,
                        height: 1672
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/a-matter-of-life-and-death-frente-real.jpg',
                        alt: 'Remera terminada A Matter of Life and Death con estampa frontal',
                        label: 'A Matter of Life and Death · Frente',
                        width: 1086,
                        height: 1448
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/powerslave-frente-real.jpg',
                        alt: 'Remera terminada Powerslave con estampa frontal',
                        label: 'Powerslave · Frente',
                        width: 941,
                        height: 1672
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/somewhere-in-time-frente-real.jpg',
                        alt: 'Remera terminada Somewhere in Time con estampa frontal',
                        label: 'Somewhere in Time · Frente',
                        width: 941,
                        height: 1672
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/fear-of-the-dark-frente-real.jpg',
                        alt: 'Remera terminada Fear of the Dark con estampa frontal',
                        label: 'Fear of the Dark · Frente',
                        width: 1122,
                        height: 1402
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/run-for-your-lives-2026-frente-real.jpg',
                        alt: 'Remera terminada Run For Your Lives Argentina 2026 con estampa frontal',
                        label: 'Run For Your Lives Argentina 2026 · Frente',
                        width: 941,
                        height: 1672
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/eddie-circular-fmd-frente-real.jpg',
                        alt: 'Remera terminada Eddie Circular FMD con estampa frontal',
                        label: 'Eddie Circular FMD · Frente',
                        width: 941,
                        height: 1672
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/eddie-gaucho-con-fechas-frente-real.jpg',
                        alt: 'Remera terminada Eddie Gaucho Argentino con fechas de Buenos Aires 2026 en el frente',
                        label: 'Eddie Gaucho con fechas · Frente',
                        width: 941,
                        height: 1672
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/eddie_gaucho_dorso.jpg',
                        alt: 'Dorso real Buenos Aires 2026 de la remera Eddie Gaucho Argentino terminada',
                        label: 'Eddie Gaucho Argentino · Dorso Buenos Aires 2026',
                        width: 1086,
                        height: 1448
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/eddie-tanguero-dorso-real.jpg',
                        alt: 'Dorso terminado de Eddie Tanguero con fechas de Buenos Aires 2026',
                        label: 'Eddie Tanguero · Dorso Buenos Aires 2026',
                        width: 941,
                        height: 1672
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/powerslave-dorso-real.jpg',
                        alt: 'Dorso terminado de Powerslave con emblema alado',
                        label: 'Powerslave · Dorso',
                        width: 941,
                        height: 1672
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/somewhere-in-time-dorso-real.jpg',
                        alt: 'Dorso terminado de Somewhere in Time con Eddie cósmico',
                        label: 'Somewhere in Time · Dorso Eddie cósmico',
                        width: 941,
                        height: 1672
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/run-for-your-lives-world-tour-2026-dorso-real.jpg',
                        alt: 'Dorso terminado Run For Your Lives World Tour 2026 con fechas de Latinoamérica',
                        label: 'Run For Your Lives 2026 · Dorso de gira',
                        width: 941,
                        height: 1672
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/run-for-your-lives-logo-dorso-real.jpg',
                        alt: 'Dorso terminado con el logo Run For Your Lives',
                        label: 'Run For Your Lives · Dorso con logo',
                        width: 941,
                        height: 1672
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/eddie-gaucho-buenos-aires-dorso-real.jpg',
                        alt: 'Otra vista del dorso terminado Eddie Gaucho Buenos Aires 2026',
                        label: 'Eddie Gaucho · Dorso Buenos Aires 2026',
                        width: 941,
                        height: 1672
                    },
                    {
                        src: '/images/iron_maiden/prendas_reales/detalle_dtg.jpg',
                        alt: 'Detalle macro de la impresión DTG sobre algodón peinado',
                        label: 'Detalle de impresión DTG',
                        width: 1122,
                        height: 1402
                    }
                ]
            },
            featuredCollection: {
                kicker: 'EDICIÓN ESPECIAL',
                title: 'SOMEWHERE IN TIME · 40 AÑOS',
                copy: 'Cinco portadas para celebrar uno de los discos esenciales de Iron Maiden. Elegí tu frente y combiná la versión doble con dos dorsos opcionales.',
                cards: [
                    {
                        designId: 'cd-iron-maiden-somewhere-in-time--p5037',
                        label: 'Portada clásica',
                        image: '/images/iron_maiden/somewhere in time/iron_maiden_somewhere.jpg'
                    },
                    {
                        designId: 'iron-maiden-somewhere-in-time-40th-fmd',
                        label: 'Edición FMD · Frente y dorso',
                        image: '/images/iron_maiden/somewhere in time/iron_maiden_somewhere_fmd_doble.jpg',
                        preview: '/images/iron_maiden/somewhere in time/iron_maiden_somewhere_fmd_doble.jpg',
                        printMode: 'double'
                    },
                    {
                        designId: 'iron-maiden-somewhere-in-time-40th-eddie',
                        label: 'Cyborg Eddie',
                        image: '/images/iron_maiden/somewhere in time/iron_maiden_somewhere_eddie.jpg'
                    },
                    {
                        designId: 'iron-maiden-somewhere-in-time-40th-black',
                        label: 'Eddie monocromo',
                        image: '/images/iron_maiden/somewhere in time/iron_maiden_somewhere_black.jpg'
                    },
                    {
                        designId: 'iron-maiden-somewhere-back-in-time-world-tour',
                        label: 'Somewhere Back in Time',
                        image: '/images/iron_maiden/somewhere in time/iron_maiden_somewhere_back_in_time.jpg'
                    }
                ],
                note: 'Disponibles con estampa frontal o frente + dorso.',
                ctaLabel: 'VER LOS DISEÑOS DE SOMEWHERE IN TIME',
                query: 'Somewhere in Time'
            },
            modalBackCarouselDesignIds: [
                'cd-iron-maiden-somewhere-in-time--p5037',
                'iron-maiden-somewhere-in-time-40th-fmd',
                'iron-maiden-somewhere-in-time-40th-eddie',
                'iron-maiden-somewhere-in-time-40th-black',
                'iron-maiden-somewhere-back-in-time-world-tour'
            ],
            garments: [
                { key: 'remera', title: 'REMERAS', price: 'Desde $36.000', image: '/images/iron_maiden/9 discos 1 tour/iron_maiden_number.jpg', alt: 'Remera Iron Maiden The Number of the Beast' },
                { key: 'hoodie', title: 'HOODIES', price: 'Desde $53.000', image: '/images/iron_maiden/9 discos 1 tour/hoodie_iron_maiden_killers.jpg', alt: 'Hoodie Iron Maiden Killers' },
                { key: 'buzo_cuello_redondo', title: 'BUZOS', price: 'Negro: frontal $54.000 · doble $60.000. Blanco: $51.000 / $57.000', image: '/images/iron_maiden/9 discos 1 tour/buzo_iron_maiden_number.jpg', alt: 'Buzo cuello redondo Iron Maiden The Number of the Beast' }
            ]
        },
        {
            output: 'hermetica/index.html',
            slug: 'hermetica',
            publishedAt: '2026-07-29',
            band: 'Hermetica',
            displayName: 'HERMÉTICA',
            title: 'Hermética: remeras, hoodies y buzos | Five Magics Designs',
            description: 'Diseños de Hermética en remeras, hoodies y buzos hechos a pedido. Elegí solo frente o frente y dorso, talle, color y forma de entrega.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/hermetica/',
            image: '/images/banda_sugeridas/hermetica/remera_hermetica_acido.png',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/banda_sugeridas/hermetica/remera_hermetica_acido.png',
            heroTitle: 'REMERAS, HOODIES Y BUZOS',
            heroCopy: 'Explorá diseños de Hermética y homenajes a Ricardo Iorio. Elegí tu favorito y armá tu pedido.',
            relatedArchive: {
                label: 'SEGUÍ RECORRIENDO',
                title: 'RICARDO IORIO',
                href: '/ricardo-iorio/'
            },
            finalTitle: '¿BUSCABAS OTRO DISEÑO DE HERMÉTICA?',
            finalCopy: 'También hacemos diseños personalizados a partir de una tapa, imagen o idea.',
            whatsappMessage: 'Hola FMD! Quiero consultar por un diseño de Hermética a partir de una tapa, imagen o idea.',
            defaultGarment: 'remera',
            usesShownComposition: true,
            designOrder: [
                'hermetica-logo-y-simbolo',
                'hermetica-formacion',
                'hermetica-acido-argentino',
                'hermetica-victimas-del-vaciamiento',
                'hermetica-victimas-del-vaciamiento-banda',
                'hermetica-en-concierto',
                'hermetica-interpretes'
            ],
            garments: [
                { key: 'hoodie', title: 'HOODIES', price: 'Negro: frontal $56.000 · doble $62.000. Blanco: $53.000 / $59.000', image: '/images/banda_sugeridas/hermetica/hoodie_hermetica_acido.jpg', alt: 'Hoodie Hermética Ácido Argentino' },
                { key: 'buzo_cuello_redondo', title: 'BUZOS', price: 'Negro: frontal $54.000 · doble $60.000. Blanco: $51.000 / $57.000', image: '/images/banda_sugeridas/hermetica/buzo_hermetica_acido.jpg', alt: 'Buzo cuello redondo Hermética Ácido Argentino' },
                { key: 'remera', title: 'REMERAS', price: 'Negra: frontal $39.000 · doble $47.000. Blanca: $36.000 / $44.000', image: '/images/banda_sugeridas/hermetica/remera_hermetica_acido.png', alt: 'Remera Hermética Ácido Argentino' }
            ]
        },
        {
            output: 'ricardo-iorio/index.html',
            slug: 'ricardo-iorio',
            publishedAt: '2026-07-30',
            band: 'Ricardo Iorio',
            displayName: 'V8 · HERMÉTICA · ALMAFUERTE · IORIO SOLISTA',
            title: 'V8, Hermética, Almafuerte y Ricardo Iorio | Five Magics Designs',
            description: 'Diseños de V8, Hermética, Almafuerte y Ricardo Iorio solista en remeras, hoodies y buzos hechos a pedido.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/ricardo-iorio/',
            image: '/images/banda_sugeridas/ricardo_iorio/remera_v8_hermetica_almafuerte_iorio.jpg',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/banda_sugeridas/ricardo_iorio/remera_v8_hermetica_almafuerte_iorio.jpg',
            heroTitle: 'REMERAS, HOODIES Y BUZOS',
            heroCopy: 'Recorré el legado de Ricardo Iorio: V8, Hermética, Almafuerte y su etapa solista. Elegí tu diseño y armá tu pedido.',
            finalTitle: '¿BUSCABAS OTRO DISEÑO DE V8, HERMÉTICA, ALMAFUERTE O IORIO?',
            finalCopy: 'También hacemos diseños personalizados a partir de una tapa, imagen o idea.',
            whatsappMessage: 'Hola FMD! Quiero consultar por un diseño de Ricardo Iorio, V8, Hermética o Almafuerte.',
            defaultGarment: 'remera',
            usesShownComposition: true,
            sharedDesignIds: [
                'hermetica-victimas-del-vaciamiento-banda'
            ],
            sharedBands: ['Hermetica', 'Almafuerte'],
            collections: [
                {
                    id: 'v8',
                    label: 'V8',
                    match: {
                        designIds: ['v8-tiempos-metalicos', 'v8-luchando-por-el-metal', 'v8-hermetica-almafuerte-iorio']
                    }
                },
                {
                    id: 'hermetica',
                    label: 'HERMÉTICA',
                    match: {
                        bands: ['Hermetica'],
                        designIds: ['v8-hermetica-almafuerte-iorio']
                    }
                },
                {
                    id: 'almafuerte',
                    label: 'ALMAFUERTE',
                    match: {
                        bands: ['Almafuerte'],
                        designIds: [
                            'almafuerte-banda-y-cartas',
                            'almafuerte-a-fondo-blanco',
                            'almafuerte-album-homonimo',
                            'almafuerte-en-obras',
                            'almafuerte-piedra-libre',
                            'almafuerte-iorio-malvinas',
                            'almafuerte-toro-y-pampa',
                            'almafuerte-trillando-la-fina',
                            'v8-hermetica-almafuerte-iorio'
                        ]
                    }
                },
                {
                    id: 'solista',
                    label: 'IORIO SOLISTA',
                    match: {
                        designIds: [
                            'ricardo-iorio-metal-pesado-argentino',
                            'ricardo-iorio-metal-pesado-argentino-en-vivo',
                            'ricardo-iorio-unas-estrofas-mas',
                            'ricardo-iorio-en-vivo-con-guitarra',
                            'ricardo-iorio-avivando-la-llama',
                            'ricardo-iorio-en-vivo-blanco-y-negro-v3',
                            'ricardo-iorio-metal-pesado-argentino-en-vivo-v2',
                            'ricardo-iorio-en-vivo-con-cruz-v5',
                            'ricardo-iorio-bueno-malo-y-feo',
                            'ricardo-iorio-ilustracion',
                            'ricardo-iorio-leyenda',
                            'ricardo-iorio-en-vivo-v2',
                            'ricardo-iorio-blanco-y-negro'
                        ]
                    }
                }
            ],
            designOrder: [
                'v8-tiempos-metalicos',
                'v8-luchando-por-el-metal',
                'v8-hermetica-almafuerte-iorio',
                'hermetica-logo-y-simbolo',
                'hermetica-formacion',
                'hermetica-acido-argentino',
                'hermetica-victimas-del-vaciamiento',
                'hermetica-victimas-del-vaciamiento-banda',
                'hermetica-en-concierto',
                'hermetica-interpretes',
                'almafuerte-banda-y-cartas',
                'almafuerte-a-fondo-blanco',
                'almafuerte-album-homonimo',
                'almafuerte-en-obras',
                'almafuerte-piedra-libre',
                'almafuerte-iorio-malvinas',
                'almafuerte-toro-y-pampa',
                'almafuerte-trillando-la-fina',
                'ricardo-iorio-metal-pesado-argentino',
                'ricardo-iorio-metal-pesado-argentino-en-vivo',
                'ricardo-iorio-metal-pesado-argentino-en-vivo-v2',
                'ricardo-iorio-avivando-la-llama',
                'ricardo-iorio-unas-estrofas-mas',
                'ricardo-iorio-en-vivo-con-guitarra',
                'ricardo-iorio-en-vivo-blanco-y-negro-v3',
                'ricardo-iorio-en-vivo-con-cruz-v5',
                'ricardo-iorio-bueno-malo-y-feo',
                'ricardo-iorio-ilustracion',
                'ricardo-iorio-leyenda',
                'ricardo-iorio-en-vivo-v2',
                'ricardo-iorio-blanco-y-negro'
            ],
            garments: [
                { key: 'hoodie', title: 'HOODIES', price: 'Negro: frontal $56.000 · doble $62.000. Blanco: $53.000 / $59.000', image: '/images/banda_sugeridas/ricardo_iorio/hoodie_ioriov4.jpg', alt: 'Hoodie Ricardo Iorio solista' },
                { key: 'buzo_cuello_redondo', title: 'BUZOS', price: 'Negro: frontal $54.000 · doble $60.000. Blanco: $51.000 / $57.000', image: '/images/banda_sugeridas/hermetica/buzo_hermetica_acido.jpg', alt: 'Buzo Hermética Ácido Argentino' },
                { key: 'remera', title: 'REMERAS', price: 'Negra: frontal $39.000 · doble $47.000. Blanca: $36.000 / $44.000', image: '/images/banda_sugeridas/ricardo_iorio/remera_almafuerte_album.jpg', alt: 'Remera Almafuerte' }
            ]
        },
        {
            output: 'ozzy/index.html',
            slug: 'ozzy',
            publishedAt: '2026-08-18',
            band: 'Ozzy Osbourne',
            displayName: 'OZZY OSBOURNE',
            title: 'Ozzy Osbourne: remeras, hoodies y buzos | Five Magics Designs',
            description: 'Diseños de Ozzy Osbourne en remeras, hoodies y buzos hechos a pedido. Elegí prenda, estampa, talle y color.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/ozzy/',
            designOrder: ["cd-ozzy-osbourne-blizzard-of-ozz--p5013","cd-ozzy-osbourne-blizzard-of-ozz-luna-azul--p5013","cd-ozzy-osbourne-diary-of-a-madman--p5013","cd-ozzy-osbourne-speak-of-the-devil--p5013","cd-ozzy-osbourne-bark-at-the-moon--p5013","cd-ozzy-osbourne-the-ultimate-sin--p5013","cd-ozzy-osbourne-ozzy--p5013","cd-ozzy-osbourne-ozzy-osbourne--p5013","cd-ozzy-osbourne-calavera-alada--p5013","cd-ozzy-osbourne-logo-ozzy-osbourne--p5013"],
            image: '/images/banda_sugeridas/ozzy/hoodie_ozzy_blizzard.jpg',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/banda_sugeridas/ozzy/hoodie_ozzy_blizzard.jpg',
            heroTitle: 'REMERAS, HOODIES Y BUZOS',
            heroCopy: 'Explorá diseños de Ozzy Osbourne en remeras, hoodies y buzos. Elegí tu favorito y armá tu pedido.',
            finalTitle: '¿BUSCABAS OTRO DISEÑO DE OZZY?',
            finalCopy: 'También hacemos diseños personalizados a partir de una tapa, imagen o idea.',
            whatsappMessage: 'Hola FMD! Quiero consultar por un diseño de Ozzy Osbourne a partir de una tapa, imagen o idea.',
            defaultGarment: 'hoodie',
            usesShownComposition: true,
            showSizeGuide: true,
            garments: [
                { key: 'hoodie', title: 'HOODIES', price: 'Negro: frontal $56.000 · doble $62.000. Blanco: $53.000 / $59.000', image: '/images/banda_sugeridas/ozzy/hoodie_ozzy_blizzard.jpg', alt: 'Hoodie Ozzy Osbourne Blizzard of Ozz' },
                { key: 'buzo_cuello_redondo', title: 'BUZOS', price: 'Negro: frontal $54.000 · doble $60.000. Blanco: $51.000 / $57.000', image: '/images/banda_sugeridas/ozzy/buzo_bark_at_the_moon.jpg', alt: 'Buzo cuello redondo Ozzy Osbourne Bark at the Moon' },
                { key: 'remera', title: 'REMERAS', price: 'Negra: frontal $39.000 · doble $47.000. Blanca: $36.000 / $44.000', image: '/images/banda_sugeridas/ozzy/remera_ozzy_blizzard_of_ozz.jpg', alt: 'Remera Ozzy Osbourne Blizzard of Ozz' }
            ]
        },
        {
            output: 'helloween/index.html',
            slug: 'helloween',
            publishedAt: '2026-08-19',
            band: 'Helloween',
            relatedArchive: {
                href: '/?banda=Gamma%20Ray#catalogoPrincipal',
                label: 'TAMBIÉN TE PUEDE GUSTAR',
                title: 'GAMMA RAY · KAI HANSEN'
            },
            displayName: 'HELLOWEEN',
            title: 'Helloween: remeras, hoodies y buzos | Five Magics Designs',
            description: 'Diseños de Helloween en remeras, hoodies y buzos hechos a pedido. Elegí prenda, estampa, talle y color.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/helloween/',
            image: '/images/banda_sugeridas/helloween/helloween_40_tour.jpg',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/banda_sugeridas/helloween/helloween_40_tour.jpg',
            heroTitle: 'REMERAS, HOODIES Y BUZOS',
            heroCopy: '<strong>Más de 50 diseños disponibles</strong><br>Explorá clásicos, álbumes y ediciones FMD. Elegí tu favorito y armá el pedido.',
            heroCtaLabel: 'VER TODOS LOS DISEÑOS',
            heroQualityLine: 'DTG PREMIUM · ALGODÓN PEINADO · SIN TACTO PLÁSTICO',
            eventDay: {
                startsAt: '2026-09-13T00:00:00-03:00',
                endsAt: '2026-09-14T00:30:00-03:00',
                label: 'HOY · HELLOWEEN 40 YEARS · BUENOS AIRES 🎃'
            },
            instagram: {
                handle: '@fivemagicsdesigns',
                href: 'https://www.instagram.com/fivemagicsdesigns/'
            },
            moveShippingAfterShowcase: false,
            sharedDesignIds: ['kai-hansen-born-with-a-hammer'],
            finishedGarments: [
                { src: '/images/banda_sugeridas/helloween/grillas_prendas_reales/prendas-terminadas-01.jpg', alt: 'Cuatro remeras terminadas de Helloween: Pumpkin Buenos Aires, Eagle Fly Free, setlist del show y Keeper Buenos Aires' },
                { src: '/images/banda_sugeridas/helloween/grillas_prendas_reales/prendas-terminadas-02.jpg', alt: 'Cuatro remeras terminadas de Helloween con estampas de Keeper y Live in the U.K.' },
                { src: '/images/banda_sugeridas/helloween/grillas_prendas_reales/prendas-terminadas-03.jpg', alt: 'Cuatro remeras terminadas de Helloween con estampas de The Time of the Oath, Gambling with the Devil, Dr. Stein y Better Than Raw' },
                { src: '/images/banda_sugeridas/helloween/grillas_prendas_reales/prendas-terminadas-04.jpg', alt: 'Cuatro remeras terminadas de Helloween con estampas de Drunk Pumpkin, Savage Pumpkins, Universe y Walls of Jericho' },
                { src: '/images/banda_sugeridas/helloween/grillas_prendas_reales/prendas-terminadas-05.jpg', alt: 'Cuatro remeras terminadas de Helloween con estampas de Buenos Aires, Dr. Stein y Better Than Raw' }
            ],
            modalBackCarouselDesignIds: [
                'helloween-eagle-fly-free',
                'helloween-pumpkin-buenos-aires-edicion-fmd'
            ],
            suppressNewBadges: true,
            cardImageOverrides: {
                'helloween-keeper-i-setlist-buenos-aires-2026': '/images/banda_sugeridas/helloween/helloween_keepers_I_+_dorso_tour.jpg'
            },
            editorialBadges: {
                'kai-hansen-born-with-a-hammer': 'BONUS TRACK · ESTRENO',
                'helloween-keeper-i-setlist-buenos-aires-2026': 'EDICIÓN BUENOS AIRES',
                'helloween-eagle-fly-free': 'EDICIÓN BUENOS AIRES',
                'helloween-pumpkin-buenos-aires-edicion-fmd': 'EDICIÓN BUENOS AIRES',
                'helloween-40-years-tour-buenos-aires': 'EDICIÓN BUENOS AIRES',
                'helloween-buenos-aires-2026': 'EDICIÓN BUENOS AIRES',
                'helloween-40-tour': 'TOUR 2026',
                'helloween-40-years-anniversary-tour-v1': 'TOUR 2026',
                'helloween-40-years-anniversary-tour-v2': 'TOUR 2026',
                'helloween-40-years-anniversary-tour-v3': 'TOUR 2026',
                'helloween-40-years-tour-latin-america-2026': 'TOUR 2026',
                'helloween-40-years-the-tracks': 'TOUR 2026',
                'helloween-40th-anniversary-logo': 'TOUR 2026',
                'helloween-40-years': 'TOUR 2026',
                'helloween-giants-and-monsters-buenos-aires': 'EDICIÓN BUENOS AIRES',
                'helloween-40-years-tour-merch': 'TOUR 2026',
                'helloween-40-years-tour-circular': 'TOUR 2026',
                'helloween-dr-stein-arte-original-fmd': 'ORIGINAL FMD',
                'helloween-keeper-of-the-seven-keys-part-i-arte-original-fmd': 'ORIGINAL FMD',
                'helloween-keeper-of-the-seven-keys-parts-i-ii-arte-original-fmd': 'ORIGINAL FMD',
                'helloween-drunk-pumpkin-arte-original-fmd': 'ORIGINAL FMD',
                'helloween-universe-arte-original-fmd': 'ORIGINAL FMD',
                'helloween-savage-pumpkins-arte-original-fmd': 'ORIGINAL FMD'
            },
            postShow: {
                activateAt: '2026-09-13T23:00:00-03:00',
                title: 'HELLOWEEN 40 YEARS · BUENOS AIRES 🎃',
                subtitle: 'Una noche para llevar puesta.',
                highlight: '{count} diseños para elegir y personalizar',
                copy: 'Eagle Fly Free · Keeper · Dr. Stein · 40 Years · Buenos Aires 2026 · originales FMD',
                ctaLabel: 'VER LA COLECCIÓN',
                featured: {
                    title: 'HELLOWEEN BUENOS AIRES 2026',
                    kicker: 'ELEGÍ TU FRENTE Y TU DORSO',
                    copy: 'Tres frentes destacados para llevarte un recuerdo del show.',
                    note: 'Elegí uno de los frentes. Podés pedirlo solo o combinarlo con cualquiera de los dos dorsos conmemorativos.',
                    groups: [
                        {
                            title: '1. ELEGÍ EL FRENTE',
                            images: [
                                {
                                    src: '/images/banda_sugeridas/helloween/eagle_fly_free_especial/Frente Azul Keeper II.jpg',
                                    alt: 'Frente Eagle Fly Free Azul Keeper II',
                                    label: 'EAGLE · AZUL KEEPER II'
                                },
                                {
                                    src: '/images/banda_sugeridas/helloween/eagle_fly_free_especial/Frente Fuego Show.jpg',
                                    alt: 'Frente Eagle Fly Free Fuego Show',
                                    label: 'EAGLE · FUEGO SHOW'
                                },
                                {
                                    src: '/images/banda_sugeridas/helloween/show_2026_verticales/remera_helloween_55_pumpkin_bsas_fmd_edition.jpg',
                                    alt: 'Frente Pumpkin Buenos Aires',
                                    label: 'PUMPKIN BUENOS AIRES'
                                }
                            ]
                        },
                        {
                            title: '2. ELEGÍ EL DORSO',
                            images: [
                                {
                                    src: '/images/banda_sugeridas/helloween/eagle_fly_free_especial/Dorso 40 Years + Fecha.jpg',
                                    alt: 'Dorso 40 Years con fecha Buenos Aires 2026',
                                    label: '40 YEARS + FECHA'
                                },
                                {
                                    src: '/images/banda_sugeridas/helloween/dorso/remera_helloween_65_set_list_40years_dorso.jpg',
                                    alt: 'Dorso con setlist completo del show en Buenos Aires 2026',
                                    label: 'SETLIST COMPLETO + FECHA'
                                }
                            ]
                        }
                    ],
                    ctas: [
                        {
                            designId: 'helloween-eagle-fly-free',
                            label: 'VER EAGLE FLY FREE'
                        },
                        {
                            designId: 'helloween-pumpkin-buenos-aires-edicion-fmd',
                            label: 'VER PUMPKIN BUENOS AIRES'
                        }
                    ]
                }
            },
            finalTitle: 'NO ENCONTRASTE EL DISEÑO QUE BUSCABAS',
            finalCopy: 'Mandanos la tapa, imagen o idea de Helloween que tenés en mente y la llevamos a la prenda que elijas.',
            finalCtaLabel: 'CONTANOS TU IDEA',
            whatsappMessage: 'Hola FMD! Estoy buscando un diseño de Helloween que no encontré en la colección. ¿Puedo enviarles una imagen o contarles la idea?',
            defaultGarment: 'remera',
            defaultCollection: '',
            allCollectionLabel: 'VER TODOS',
            usesShownComposition: false,
            showSizeGuide: true,
            showcase: {
                campaignPreview: 'helloween-show-2026',
                title: 'DISEÑOS DESTACADOS',
                copy: 'Clásicos, tour y originales FMD. Tocá uno para verlo en detalle.',
                ctaLabel: 'VER TODOS LOS DISEÑOS',
                durationSeconds: 72,
                order: [
                    'kai-hansen-born-with-a-hammer',
                    'helloween-eagle-fly-free',
                    'helloween-pumpkin-buenos-aires-edicion-fmd',
                    'helloween-40-years-tour-buenos-aires',
                    'helloween-angel-demonio',
                    'helloween-keeper-of-the-seven-keys-parts-i-ii-arte-original-fmd',
                    'helloween-dr-stein-arte-original-fmd',
                    'helloween-dr-stein-40-years',
                    'helloween-pumpkins-united-iconos',
                    'helloween-i-want-out',
                    'helloween-pumpkin-boxer',
                    'helloween-keeper-united',
                    'helloween-drunk-pumpkin-arte-original-fmd',
                    'helloween-universe-arte-original-fmd',
                    'helloween-future-world-pumpkin-guitarist',
                    'helloween-savage-pumpkins-arte-original-fmd',
                    'helloween-keeper-of-the-seven-keys-part-i',
                    'helloween-better-than-raw',
                    'helloween-gambling-with-the-devil',
                    'helloween-40-tour',
                    'helloween-dr-stein',
                    'helloween-walls-of-jericho',
                    'helloween-pumpkins-united',
                    'helloween-into-the-sun',
                    'helloween-40-years-anniversary-tour-v1',
                    'helloween-the-dark-ride',
                    'helloween-future-world',
                    'helloween-keeper-of-the-seven-keys-part-ii',
                    'helloween-pumpkin-wizard',
                    'helloween-buenos-aires-2026',
                    'helloween-7-sinners',
                    'helloween-pumpkin-guitarist',
                    'helloween-the-legacy',
                    'helloween-metal-jukebox',
                    'helloween-40-years-anniversary-tour-v2',
                    'helloween-pumpkins-united-ii',
                    'helloween-fire-pumpkin',
                    'helloween-angel-pumpkin',
                    'helloween-universe',
                    'helloween-giants-and-monsters',
                    'helloween-straight-out-of-hell',
                    'helloween-pumpkins-united-tour-2017-2018-v1',
                    'helloween-into-the-sun-v2',
                    'helloween-skull-pumpkin',
                    'helloween-united-alive',
                    'helloween-40th-anniversary-logo',
                    'helloween-drunk-pumpkin',
                    'helloween-savage-pumpkins',
                    'helloween-march-of-time',
                    'helloween-pumpkin-logo',
                    'helloween-master',
                    'helloween-established-1984',
                    'helloween-keeper-of-time',
                    'helloween-pumpkin-rocker',
                    'helloween-pumpkins-united-tour-2017-2018-v2',
                    'helloween-40-years-anniversary-tour-v3',
                    'helloween-live-in-the-uk',
                    'helloween-the-time-of-the-oath'
                ]
            },
            designOrder: [
                'kai-hansen-born-with-a-hammer',
                'helloween-eagle-fly-free',
                'helloween-pumpkin-buenos-aires-edicion-fmd',
                'helloween-keeper-i-setlist-buenos-aires-2026',
                'helloween-40-years-tour-buenos-aires',
                'helloween-angel-demonio',
                'helloween-keeper-of-the-seven-keys-parts-i-ii-arte-original-fmd',
                'helloween-dr-stein-arte-original-fmd',
                'helloween-dr-stein-40-years',
                'helloween-pumpkins-united-iconos',
                'helloween-i-want-out',
                'helloween-pumpkin-boxer',
                'helloween-keeper-united',
                'helloween-drunk-pumpkin-arte-original-fmd',
                'helloween-universe-arte-original-fmd',
                'helloween-future-world-pumpkin-guitarist',
                'helloween-savage-pumpkins-arte-original-fmd',
                'helloween-buenos-aires-2026',
                'helloween-40-tour',
                'helloween-40-years-anniversary-tour-v1',
                'helloween-40-years-anniversary-tour-v2',
                'helloween-40-years-anniversary-tour-v3',
                'helloween-40-years-tour-latin-america-2026',
                'helloween-40-years-the-tracks',
                'helloween-40th-anniversary-logo',
                'helloween-40-years',
                'helloween-walls-of-jericho',
                'helloween-keeper-of-the-seven-keys-part-i',
                'helloween-keepers',
                'helloween-keeper-of-the-seven-keys-part-i-arte-original-fmd',
                'helloween-future-world',
                'helloween-keeper-of-the-seven-keys-part-ii',
                'helloween-dr-stein',
                'helloween-march-of-time',
                'helloween-live-in-the-uk',
                'helloween-master',
                'helloween-the-time-of-the-oath',
                'helloween-the-time',
                'helloween-better-than-raw',
                'helloween-metal-jukebox',
                'helloween-the-dark-ride',
                'helloween-the-legacy',
                'helloween-gambling-with-the-devil',
                'helloween-7-sinners',
                'helloween-straight-out-of-hell',
                'helloween-pumpkins-united',
                'helloween-pumpkins-united-ii',
                'helloween-pumpkins-united-seven-pumpkins',
                'helloween-pumpkins-united-tour-2017-2018-v1',
                'helloween-pumpkins-united-tour-2017-2018-v2',
                'helloween-united-alive',
                'helloween-helloween-2021',
                'helloween-giants-and-monsters',
                'helloween-into-the-sun',
                'helloween-into-the-sun-v2',
                'helloween-united-forces',
                'helloween-established-1984',
                'helloween-pumpkin-logo',
                'helloween-pumpkin-wizard',
                'helloween-angel-pumpkin',
                'helloween-drunk-pumpkin',
                'helloween-fire-pumpkin',
                'helloween-skull-pumpkin',
                'helloween-pumpkin-guitarist',
                'helloween-pumpkin-rocker',
                'helloween-savage-pumpkins',
                'helloween-keeper-of-time',
                'helloween-master-of-keys',
                'helloween-universe',
                'helloween-giants-and-monsters-pumpkins',
                'helloween-giants-and-monsters-buenos-aires',
                'helloween-40-years-tour-merch',
                'helloween-40-years-tour-circular'
            ],
            collections: [
                { id: 'show-2026', label: 'SHOW 2026', match: { designIds: [
                    'helloween-eagle-fly-free',
                    'helloween-pumpkin-buenos-aires-edicion-fmd',
                    'helloween-keeper-i-setlist-buenos-aires-2026',
                    'helloween-40-years-tour-buenos-aires',
                    'helloween-buenos-aires-2026',
                    'helloween-40-tour',
                    'helloween-40-years-anniversary-tour-v1',
                    'helloween-40-years-anniversary-tour-v2',
                    'helloween-40-years-anniversary-tour-v3',
                    'helloween-40-years-tour-latin-america-2026',
                    'helloween-40-years-the-tracks',
                    'helloween-40th-anniversary-logo',
                    'helloween-40-years',
                    'helloween-giants-and-monsters-buenos-aires',
                    'helloween-40-years-tour-merch',
                    'helloween-40-years-tour-circular',
                    'helloween-dr-stein-40-years'
                ] } },
                { id: 'originales-fmd', label: 'ORIGINALES FMD', match: { designIds: [
                    'helloween-dr-stein-arte-original-fmd',
                    'helloween-keeper-of-the-seven-keys-part-i-arte-original-fmd',
                    'helloween-keeper-of-the-seven-keys-parts-i-ii-arte-original-fmd',
                    'helloween-drunk-pumpkin-arte-original-fmd',
                    'helloween-universe-arte-original-fmd',
                    'helloween-savage-pumpkins-arte-original-fmd'
                ] } },
                { id: 'era-1985-1989', label: '1985-1989', match: { designIds: [
                    'helloween-walls-of-jericho',
                    'helloween-keeper-of-the-seven-keys-part-i',
                    'helloween-keeper-i-setlist-buenos-aires-2026',
                    'helloween-keeper-of-the-seven-keys-parts-i-ii-arte-original-fmd',
                    'helloween-keepers',
                    'helloween-keeper-of-the-seven-keys-part-i-arte-original-fmd',
                    'helloween-future-world',
                    'helloween-future-world-pumpkin-guitarist',
                    'helloween-keeper-of-the-seven-keys-part-ii',
                    'helloween-eagle-fly-free',
                    'helloween-i-want-out',
                    'helloween-keeper-united',
                    'helloween-dr-stein',
                    'helloween-dr-stein-arte-original-fmd',
                    'helloween-march-of-time',
                    'helloween-live-in-the-uk'
                ] } },
                { id: 'era-1990-1999', label: '1990-1999', match: { designIds: [
                    'helloween-master',
                    'helloween-the-time-of-the-oath',
                    'helloween-the-time',
                    'helloween-better-than-raw',
                    'helloween-metal-jukebox'
                ] } },
                { id: 'era-2000-2009', label: '2000-2009', match: { designIds: [
                    'helloween-the-dark-ride',
                    'helloween-the-legacy',
                    'helloween-gambling-with-the-devil'
                ] } },
                { id: 'era-2010-2019', label: '2010-2019', match: { designIds: [
                    'helloween-7-sinners',
                    'helloween-straight-out-of-hell',
                    'helloween-pumpkins-united',
                    'helloween-pumpkins-united-ii',
                    'helloween-pumpkins-united-seven-pumpkins',
                    'helloween-pumpkins-united-tour-2017-2018-v1',
                    'helloween-pumpkins-united-tour-2017-2018-v2',
                    'helloween-united-alive',
                    'helloween-pumpkins-united-iconos'
                ] } },
                { id: 'actuales', label: 'ACTUALES', match: { designIds: [
                    'helloween-helloween-2021',
                    'helloween-giants-and-monsters',
                    'helloween-into-the-sun',
                    'helloween-into-the-sun-v2',
                    'helloween-united-forces',
                    'helloween-giants-and-monsters-buenos-aires',
                    'helloween-giants-and-monsters-pumpkins'
                ] } },
                { id: 'iconos', label: 'CLASICOS E ICONOS', match: { designIds: [
                    'helloween-angel-demonio',
                    'helloween-established-1984',
                    'helloween-pumpkin-logo',
                    'helloween-pumpkin-wizard',
                    'helloween-angel-pumpkin',
                    'helloween-drunk-pumpkin',
                    'helloween-drunk-pumpkin-arte-original-fmd',
                    'helloween-fire-pumpkin',
                    'helloween-skull-pumpkin',
                    'helloween-pumpkin-guitarist',
                    'helloween-pumpkin-rocker',
                    'helloween-pumpkin-boxer',
                    'helloween-savage-pumpkins',
                    'helloween-savage-pumpkins-arte-original-fmd',
                    'helloween-keeper-of-time',
                    'helloween-master-of-keys',
                    'helloween-universe',
                    'helloween-universe-arte-original-fmd'
                ] } }
            ],
            garments: [
                { key: 'hoodie', title: 'HOODIES', price: 'Negro: frontal $56.000 · doble $62.000. Blanco: $53.000 / $59.000', image: '/images/banda_sugeridas/helloween/hoodie_helloween_tour_40.jpg', alt: 'Hoodie Helloween 40 Years Anniversary Tour' },
                { key: 'buzo_cuello_redondo', title: 'BUZOS', price: 'Negro: frontal $54.000 · doble $60.000. Blanco: $51.000 / $57.000', image: '/images/banda_sugeridas/helloween/buzo_helloween_keeper_I.jpg', alt: 'Buzo cuello redondo Helloween Keeper of the Seven Keys Part I' },
                { key: 'remera', title: 'REMERAS', price: 'Negra: frontal $39.000 · doble $47.000. Blanca: $36.000 / $44.000', image: '/images/banda_sugeridas/helloween/helloween_40_tour.jpg', alt: 'Remera Helloween 40 Tour' }
            ]
        },
        {
            output: 'pantera/index.html',
            slug: 'pantera',
            publishedAt: '2026-08-20',
            band: 'Pantera',
            displayName: 'PANTERA',
            title: 'Pantera: remeras, hoodies y buzos | Five Magics Designs',
            description: 'Colección Pantera: discos clásicos, Dimebag Darrell, CFH y tours. Remeras clásicas y oversize, hoodies y buzos. Producción a pedido y envíos a todo el país.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/pantera/',
            image: '/images/pantera/bonus-tracks/en-vivo-y-giras/remera_pantera_donington.jpg',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/pantera/bonus-tracks/en-vivo-y-giras/remera_pantera_donington.jpg',
            heroTitle: 'DISCOS, INTEGRANTES Y BONUS TRACKS',
            heroCopy: 'De Cowboys from Hell a Reinventing the Steel. Explorá los discos, elegí tu integrante favorito o descubrí logos, giras y ediciones especiales.',
            finalTitle: '¿BUSCABAS OTRO DISEÑO DE PANTERA?',
            finalCopy: 'También hacemos diseños personalizados a partir de una tapa, imagen o idea.',
            whatsappMessage: 'Hola FMD! Quiero consultar por un diseño de Pantera a partir de una tapa, imagen o idea.',
            defaultGarment: 'remera',
            usesShownComposition: false,
            showSizeGuide: true,
            collections: [
                {
                    "id": "albums",
                    "label": "POR DISCO",
                    "match": {
                        "designIds": [
                            "cd-pantera-cowboys-from-hell--p4192",
                            "cd-pantera-vulgar-display-of-power--p4191",
                            "pantera-vulgar-display-of-power-alternativo",
                            "cd-pantera-vulgar-fmd--p4191",
                            "cd-pantera-mouth-for-war--p4194",
                            "cd-pantera-far-beyond-driven--p4193",
                            "cd-pantera-the-great-southern-trendkill--p4194",
                            "cd-pantera-the-great-southern-trendkill--p412",
                            "pantera-reinventing-the-steel"
                        ]
                    }
                },
                {
                    "id": "members",
                    "label": "POR INTEGRANTE",
                    "match": {
                        "designIds": [
                            "cd-pantera-color--p47",
                            "cd-pantera-darrell-v2--p329",
                            "cd-pantera-dime-cfh-fuego-edition--p324",
                            "pantera-dimebag-live-v2",
                            "pantera-dimebag-darrell-guitarra-naranja",
                            "cd-pantera-dimebag-darrell-abbott-white--p326",
                            "cd-pantera-dimebag-darrell-bn--p46",
                            "pantera-dimebag-darrell-guitar-black",
                            "cd-pantera-dimebag-darrell-guitar-gold--p48",
                            "cd-pantera-dimebag-darrell-homenaje--p327",
                            "pantera-dimebag-darrell-legend",
                            "cd-pantera-dimebag-darrell-live--p5126",
                            "cd-pantera-dimebag-fire--p6002",
                            "cd-pantera-dimebag-logo-fuego--p410",
                            "cd-pantera-dimebag-tribute-edition-v1--p323",
                            "pantera-dimebag-y-vinnie-homenaje-y-firma",
                            "cd-pantera-guitar-dimebag--p411",
                            "cd-pantera-phil-anselmo-v1--p417",
                            "cd-pantera-phil-anselmo-v2--p417",
                            "cd-pantera-phil-emblem--p4190"
                        ]
                    }
                },
                {
                    "id": "bonus",
                    "label": "BONUS TRACKS",
                    "match": {
                        "designIds": [
                            "cd-pantera-101-live--p328",
                            "cd-pantera-band-v1--p413",
                            "pantera-banda-calavera-alada",
                            "pantera-cfh-rojo-pecho",
                            "pantera-cfh-simbolo-rojo",
                            "pantera-cfh-the-demos",
                            "pantera-live-from-donington-94",
                            "cd-pantera-pantera--p6008",
                            "pantera-pink-from-hell",
                            "pantera-serpiente-colmillos",
                            "pantera-serpiente-v3",
                            "cd-pantera-snake-v1--p414",
                            "cd-pantera-snake-v2--p415",
                            "cd-pantera-tour-2000--p418"
                        ]
                    }
                },
                {
                    "id": "cowboys",
                    "label": "Cowboys from Hell · 1990",
                    "match": {
                        "designIds": [
                            "cd-pantera-cowboys-from-hell--p4192"
                        ]
                    }
                },
                {
                    "id": "vulgar",
                    "label": "Vulgar Display of Power · 1992",
                    "match": {
                        "designIds": [
                            "cd-pantera-vulgar-display-of-power--p4191",
                            "pantera-vulgar-display-of-power-alternativo",
                            "cd-pantera-vulgar-fmd--p4191",
                            "cd-pantera-mouth-for-war--p4194"
                        ]
                    }
                },
                {
                    "id": "far-beyond",
                    "label": "Far Beyond Driven · 1994",
                    "match": {
                        "designIds": [
                            "cd-pantera-far-beyond-driven--p4193"
                        ]
                    }
                },
                {
                    "id": "trendkill",
                    "label": "The Great Southern Trendkill · 1996",
                    "match": {
                        "designIds": [
                            "cd-pantera-the-great-southern-trendkill--p4194",
                            "cd-pantera-the-great-southern-trendkill--p412"
                        ]
                    }
                },
                {
                    "id": "reinventing",
                    "label": "Reinventing the Steel · 2000",
                    "match": {
                        "designIds": [
                            "pantera-reinventing-the-steel"
                        ]
                    }
                },
                {
                    "id": "dimebag",
                    "label": "DIMEBAG DARRELL",
                    "match": {
                        "designIds": [
                            "cd-pantera-color--p47",
                            "cd-pantera-darrell-v2--p329",
                            "cd-pantera-dime-cfh-fuego-edition--p324",
                            "pantera-dimebag-live-v2",
                            "pantera-dimebag-darrell-guitarra-naranja",
                            "cd-pantera-dimebag-darrell-abbott-white--p326",
                            "cd-pantera-dimebag-darrell-bn--p46",
                            "pantera-dimebag-darrell-guitar-black",
                            "cd-pantera-dimebag-darrell-guitar-gold--p48",
                            "cd-pantera-dimebag-darrell-homenaje--p327",
                            "pantera-dimebag-darrell-legend",
                            "cd-pantera-dimebag-darrell-live--p5126",
                            "cd-pantera-dimebag-fire--p6002",
                            "cd-pantera-dimebag-logo-fuego--p410",
                            "cd-pantera-dimebag-tribute-edition-v1--p323",
                            "pantera-dimebag-y-vinnie-homenaje-y-firma",
                            "cd-pantera-guitar-dimebag--p411"
                        ]
                    }
                },
                {
                    "id": "phil",
                    "label": "PHIL ANSELMO",
                    "match": {
                        "designIds": [
                            "cd-pantera-phil-anselmo-v1--p417",
                            "cd-pantera-phil-anselmo-v2--p417",
                            "cd-pantera-phil-emblem--p4190"
                        ]
                    }
                },
                {
                    "id": "cfh",
                    "label": "LOGOS / CFH",
                    "match": {
                        "designIds": [
                            "pantera-cfh-rojo-pecho",
                            "pantera-cfh-simbolo-rojo",
                            "pantera-cfh-the-demos",
                            "cd-pantera-pantera--p6008",
                            "pantera-pink-from-hell"
                        ]
                    }
                },
                {
                    "id": "live",
                    "label": "EN VIVO / GIRAS",
                    "match": {
                        "designIds": [
                            "cd-pantera-101-live--p328",
                            "pantera-live-from-donington-94",
                            "cd-pantera-tour-2000--p418"
                        ]
                    }
                }
            ],
            designOrder: [
                "cd-pantera-cowboys-from-hell--p4192",
                "cd-pantera-vulgar-display-of-power--p4191",
                "pantera-vulgar-display-of-power-alternativo",
                "cd-pantera-vulgar-fmd--p4191",
                "cd-pantera-mouth-for-war--p4194",
                "cd-pantera-far-beyond-driven--p4193",
                "cd-pantera-the-great-southern-trendkill--p4194",
                "cd-pantera-the-great-southern-trendkill--p412",
                "pantera-reinventing-the-steel",
                "cd-pantera-color--p47",
                "cd-pantera-darrell-v2--p329",
                "cd-pantera-dime-cfh-fuego-edition--p324",
                "pantera-dimebag-live-v2",
                "pantera-dimebag-darrell-guitarra-naranja",
                "cd-pantera-dimebag-darrell-abbott-white--p326",
                "cd-pantera-dimebag-darrell-bn--p46",
                "pantera-dimebag-darrell-guitar-black",
                "cd-pantera-dimebag-darrell-guitar-gold--p48",
                "cd-pantera-dimebag-darrell-homenaje--p327",
                "pantera-dimebag-darrell-legend",
                "cd-pantera-dimebag-darrell-live--p5126",
                "cd-pantera-dimebag-fire--p6002",
                "cd-pantera-dimebag-logo-fuego--p410",
                "cd-pantera-dimebag-tribute-edition-v1--p323",
                "pantera-dimebag-y-vinnie-homenaje-y-firma",
                "cd-pantera-guitar-dimebag--p411",
                "cd-pantera-phil-anselmo-v1--p417",
                "cd-pantera-phil-anselmo-v2--p417",
                "cd-pantera-phil-emblem--p4190",
                "cd-pantera-101-live--p328",
                "cd-pantera-band-v1--p413",
                "pantera-banda-calavera-alada",
                "pantera-cfh-rojo-pecho",
                "pantera-cfh-simbolo-rojo",
                "pantera-cfh-the-demos",
                "pantera-live-from-donington-94",
                "cd-pantera-pantera--p6008",
                "pantera-pink-from-hell",
                "pantera-serpiente-colmillos",
                "pantera-serpiente-v3",
                "cd-pantera-snake-v1--p414",
                "cd-pantera-snake-v2--p415",
                "cd-pantera-tour-2000--p418"
            ],
            garments: [
                { key: 'remera', title: 'REMERAS', price: 'Negra: frontal $39.000 · doble $47.000. Blanca: $36.000 / $44.000', image: '/images/pantera/bonus-tracks/en-vivo-y-giras/remera_pantera_donington.jpg', alt: 'Remera Pantera Live From Donington 1994' },
                { key: 'hoodie', title: 'HOODIES', price: 'Negro: frontal $56.000 · doble $62.000. Blanco: $53.000 / $59.000', image: '/images/pantera/discos/1996-the-great-southern-trendkill/hoodie_pantera_the_great_southern_trendkill.jpg', alt: 'Hoodie Pantera The Great Southern Trendkill' },
                { key: 'buzo_cuello_redondo', title: 'BUZOS', price: 'Negro: frontal $54.000 · doble $60.000. Blanco: $51.000 / $57.000', image: '/images/pantera/bonus-tracks/logos-y-cfh/buzo_pantera_logo_rojo.png', alt: 'Buzo Pantera CFH rojo, frente y dorso' }
            ]
        },
        {
            output: 'tarja/index.html',
            slug: 'tarja',
            publishedAt: '2026-08-17',
            band: 'Tarja Turunen',
            displayName: 'TARJA TURUNEN',
            title: 'Tarja Turunen: remeras, hoodies y buzos | Five Magics Designs',
            description: 'Diseños de Tarja Turunen en remeras, hoodies y buzos hechos a pedido. Elegí prenda, estampa, talle y color.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/tarja/',
            designOrder: ["cd-tarja-turunen-tarja-my-winter-storm--p5039","cd-tarja-turunen-tarja-die-alive--p5039","cd-tarja-turunen-tarja-spirits--p5039","cd-tarja-turunen-tarja-frission--p5039","cd-tarja-turunen-tarja-frission-v2--p5039","cd-tarja-turunen-tarja-frission-noir--p5039","cd-tarja-turunen-tarja-filth-idc--p5039","cd-tarja-turunen-tarja-live--p5039","cd-tarja-turunen-tarja-logo-2026--p5039"],
            image: '/images/banda_sugeridas/tarja/hoodie_tarja_my_winter_storm.jpg',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/banda_sugeridas/tarja/hoodie_tarja_my_winter_storm.jpg',
            heroTitle: 'REMERAS, HOODIES Y BUZOS',
            heroCopy: 'Explorá diseños de la carrera solista de Tarja Turunen. Elegí tu favorito y armá tu pedido.',
            finalTitle: '¿BUSCABAS OTRO DISEÑO DE TARJA?',
            finalCopy: 'También hacemos diseños personalizados a partir de una tapa, imagen o idea.',
            whatsappMessage: 'Hola FMD! Quiero consultar por un diseño de Tarja Turunen a partir de una tapa, imagen o idea.',
            defaultGarment: 'hoodie',
            usesShownComposition: true,
            showSizeGuide: true,
            garments: [
                { key: 'hoodie', title: 'HOODIES', price: 'Negro: frontal $56.000 · doble $62.000. Blanco: $53.000 / $59.000', image: '/images/banda_sugeridas/tarja/hoodie_tarja_my_winter_storm.jpg', alt: 'Hoodie Tarja Turunen My Winter Storm' },
                { key: 'buzo_cuello_redondo', title: 'BUZOS', price: 'Negro: frontal $54.000 · doble $60.000. Blanco: $51.000 / $57.000', image: '/images/banda_sugeridas/tarja/buzo_tarja_my_winter_storm.jpg', alt: 'Buzo cuello redondo Tarja Turunen My Winter Storm' },
                { key: 'remera', title: 'REMERAS', price: 'Negra: frontal $39.000 · doble $47.000. Blanca: $36.000 / $44.000', image: '/images/banda_sugeridas/tarja/remera_tarja_my_winter_storm.jpg', alt: 'Remera Tarja Turunen My Winter Storm' }
            ]
        },
        {
            output: 'epica/index.html',
            slug: 'epica',
            publishedAt: '2026-08-17',
            band: 'Epica',
            displayName: 'EPICA',
            title: 'EPICA: remeras, hoodies y buzos | Five Magics Designs',
            description: 'Diseños de EPICA en remeras, hoodies y buzos hechos a pedido. Elegí prenda, estampa, talle y color.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/epica/',
            image: '/images/banda_sugeridas/epica/hoodie_epica_the_phantom_agony.jpg',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/banda_sugeridas/epica/hoodie_epica_the_phantom_agony.jpg',
            heroTitle: 'REMERAS, HOODIES Y BUZOS',
            heroCopy: 'Explorá diseños de EPICA en remeras, hoodies y buzos. Elegí tu favorito y armá tu pedido.',
            finalTitle: '¿BUSCABAS OTRO DISEÑO DE EPICA?',
            finalCopy: 'También hacemos diseños personalizados a partir de una tapa, imagen o idea.',
            whatsappMessage: 'Hola FMD! Quiero consultar por un diseño de EPICA a partir de una tapa, imagen o idea.',
            defaultGarment: 'remera',
            usesShownComposition: true,
            showSizeGuide: true,
            designOrder: ["cd-epica-the-phantom-agony--p5016","cd-epica-design-your-universe--p5016","cd-epica-the-quantum-enigma--p5016","cd-epica-the-holographic-principle--p5016","cd-epica-omega--p5016","cd-epica-aspiral--p5016","epica-retrospect","cd-epica-omega-alive-dvd--p5016","cd-epica-20th-anniversary--p5016","cd-epica-logo--p5016"],
            collections: [{"id":"discos","label":"DISCOS","match":{"designIds":["cd-epica-the-phantom-agony--p5016","cd-epica-design-your-universe--p5016","cd-epica-the-quantum-enigma--p5016","cd-epica-the-holographic-principle--p5016","cd-epica-omega--p5016","cd-epica-aspiral--p5016"]}},{"id":"vivo-aniversarios","label":"EN VIVO Y ANIVERSARIOS","match":{"designIds":["epica-retrospect","cd-epica-omega-alive-dvd--p5016","cd-epica-20th-anniversary--p5016"]}},{"id":"logos","label":"LOGOS","match":{"designIds":["cd-epica-logo--p5016"]}}],
            garments: [
                { key: 'hoodie', title: 'HOODIES', price: 'Negro: frontal $56.000 · doble $62.000. Blanco: $53.000 / $59.000', image: '/images/banda_sugeridas/epica/hoodie_epica_the_phantom_agony.jpg', alt: 'Hoodie EPICA The Phantom Agony' },
                { key: 'buzo_cuello_redondo', title: 'BUZOS', price: 'Negro: frontal $54.000 · doble $60.000. Blanco: $51.000 / $57.000', image: '/images/banda_sugeridas/epica/buzo_epica_quantum_enigma.jpg', alt: 'Buzo cuello redondo EPICA The Quantum Enigma' },
                { key: 'remera', title: 'REMERAS', price: 'Negra: frontal $39.000 · doble $47.000. Blanca: $36.000 / $44.000', image: '/images/banda_sugeridas/epica/remera_epica_aspiral.jpg', alt: 'Remera EPICA Aspiral' }
            ]
        },
        {
            output: 'dream-theater/index.html',
            slug: 'dream-theater',
            publishedAt: '2026-08-23',
            band: 'Dream Theater',
            displayName: 'DREAM THEATER',
            title: 'Dream Theater: remeras, hoodies y buzos | Five Magics Designs',
            description: 'Diseños de Dream Theater en remeras, hoodies y buzos hechos a pedido. Elegí prenda, estampa, talle y color.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/dream-theater/',
            image: '/images/banda_sugeridas/dream_theater/hoodie_dream_theater_images_and_words.jpg',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/banda_sugeridas/dream_theater/hoodie_dream_theater_images_and_words.jpg',
            heroTitle: 'REMERAS, HOODIES Y BUZOS',
            heroCopy: 'Explorá diseños de Dream Theater y elegí tu favorito para armar el pedido.',
            finalTitle: '¿BUSCABAS OTRO DISEÑO DE DREAM THEATER?',
            finalCopy: 'También hacemos diseños personalizados a partir de una tapa, imagen o idea.',
            whatsappMessage: 'Hola FMD! Quiero consultar por un diseño de Dream Theater a partir de una tapa, imagen o idea.',
            defaultGarment: 'hoodie',
            usesShownComposition: true,
            showSizeGuide: true,
            designOrder: [
                'dream-theater-images-and-words',
                'dream-theater-awake',
                'dream-theater-scenes-from-a-memory',
                'dream-theater-six-degrees',
                'dream-theater-train-of-thought',
                'dream-theater-octavarium',
                'dream-theater-black-clouds',
                'dream-theater-parasomnia',
                'dream-theater-logo'
            ],
            garments: [
                { key: 'hoodie', title: 'HOODIES', price: 'Negro: frontal $56.000 · doble $62.000. Blanco: $53.000 / $59.000', image: '/images/banda_sugeridas/dream_theater/hoodie_dream_theater_images_and_words.jpg', alt: 'Hoodie Dream Theater Images and Words' },
                { key: 'buzo_cuello_redondo', title: 'BUZOS', price: 'Negro: frontal $54.000 · doble $60.000. Blanco: $51.000 / $57.000', image: '/images/banda_sugeridas/dream_theater/buzo_dream_theater_images_and_words.jpg', alt: 'Buzo cuello redondo Dream Theater Images and Words' },
                { key: 'remera', title: 'REMERAS', price: 'Negra: frontal $39.000 · doble $47.000. Blanca: $36.000 / $44.000', image: '/images/banda_sugeridas/dream_theater/remera_dream_theater_images_and_words.jpg', alt: 'Remera Dream Theater Images and Words' }
            ]
        },
        {
            output: 'sonata-arctica/index.html',
            slug: 'sonata-arctica',
            publishedAt: '2026-09-07',
            band: 'Sonata Arctica',
            displayName: 'SONATA ARCTICA',
            heroDisplayName: 'SONATA ARCTICA · 30TH ANNIVERSARY TOUR',
            title: 'Sonata Arctica: remeras, hoodies y buzos | Five Magics Designs',
            description: 'Diseños de Sonata Arctica en remeras, hoodies y buzos hechos a pedido. Colección especial 30th Anniversary Tour 2026.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/sonata-arctica/',
            image: '/images/banda_sugeridas/sonata_artica/remera_sonata_artica_30th_argentina_band_solo.jpg',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/banda_sugeridas/sonata_artica/remera_sonata_artica_30th_argentina_band_solo.jpg',
            heroTitle: '29 SEPTIEMBRE · TEATRO FLORES · BUENOS AIRES',
            heroCopy: '<strong>16 diseños disponibles</strong><br>Elegí tu favorita y armá tu pedido.',
            heroCtaLabel: 'VER DISEÑOS',
            heroNotice: 'Si la querés para el show, consultanos antes de comprar para confirmar entrega.',
            heroQualityLine: 'DTG PREMIUM · ALGODÓN PEINADO · SIN TACTO PLÁSTICO',
            finalTitle: '¿BUSCABAS OTRO DISEÑO DE SONATA ARCTICA?',
            finalCopy: 'También hacemos diseños personalizados a partir de una tapa, imagen o idea.',
            whatsappMessage: 'Hola FMD! Estoy buscando un diseño de Sonata Arctica que no encontré en la colección. ¿Puedo enviarles una imagen o contarles la idea?',
            defaultGarment: 'remera',
            showGarmentSelector: false,
            usesShownComposition: false,
            showSizeGuide: true,
            designOrder: [
                'sonata-arctica-30th-anniversary-tour-buenos-aires',
                'sonata-arctica-ecliptica',
                'sonata-arctica-reckoning-night',
                'sonata-arctica-wolf-and-raven-edicion-fmd',
                'sonata-arctica-silence',
                'sonata-arctica-pariahs-child',
                'sonata-arctica-30th-anniversary-tour-banda-buenos-aires',
                'sonata-arctica-for-the-sake-of-revenge',
                'sonata-arctica-takatalvi',
                'sonata-arctica-the-collection',
                'sonata-arctica-the-last-amazing-grays',
                'sonata-arctica-wolf-and-raven',
                'sonata-arctica-winterhearts-guild',
                'sonata-arctica-unia',
                'sonata-arctica-the-days-of-grays',
                'sonata-arctica-stones-grow-her-name'
            ],
            garments: [
                { key: 'remera', title: 'REMERAS', price: 'Negra: frontal $39.000 · doble $47.000. Blanca: $36.000 / $44.000', image: '/images/banda_sugeridas/sonata_artica/remera_sonata_artica_30th_argentina_band_solo.jpg', alt: 'Remera Sonata Arctica 30th Anniversary Tour con la banda en Buenos Aires 2026' }
            ]
        },
        {
            output: 'marty-friedman/index.html',
            slug: 'marty-friedman',
            publishedAt: '2026-10-30',
            band: 'Marty Friedman',
            displayName: 'MARTY FRIEDMAN',
            heroDisplayName: 'MARTY FRIEDMAN · ARGENTINA 2026',
            title: 'Marty Friedman Argentina 2026: remeras | Five Magics Designs',
            description: 'Colecci\u00f3n especial de Marty Friedman en Argentina: 34 a\u00f1os de Scenes, cl\u00e1sicos solistas, Cacophony y Buenos Aires 2026 en remeras hechas a pedido.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/marty-friedman/',
            image: '/images/musicians/Marty_Friedman/TOUR 4.jpg',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/musicians/Marty_Friedman/TOUR 4.jpg',
            heroTitle: '17 NOVIEMBRE \u00b7 ND TEATRO \u00b7 BUENOS AIRES',
            heroCopy: '<strong>SCENES \u00b7 34TH ANNIVERSARY</strong><br>Una colecci\u00f3n especial para celebrar el disco completo en vivo, su carrera solista y la historia de Marty junto a Cacophony y Megadeth.',
            heroCtaLabel: 'VER COLECCI\u00d3N',
            heroQualityLine: 'REMERAS DTG \u00b7 ALGOD\u00d3N PEINADO \u00b7 HECHAS A PEDIDO',
            promoKicker: 'ENV\u00cdOS A TODO EL PA\u00cdS',
            promoTitle: 'BENEFICIOS POR CANTIDAD',
            finalTitle: '\u00bfBUSCABAS OTRO DISE\u00d1O DE MARTY FRIEDMAN?',
            finalCopy: 'Tambi\u00e9n podemos trabajar un dise\u00f1o a partir de una tapa, imagen o idea.',
            whatsappMessage: 'Hola FMD! Quiero consultar por un dise\u00f1o de Marty Friedman a partir de una tapa, imagen o idea.',
            defaultGarment: 'remera',
            showGarmentSelector: false,
            usesShownComposition: true,
            showSizeGuide: true,
            catalogNoteTitle: 'REMERAS HECHAS A PEDIDO',
            catalogNoteCopy: 'Eleg\u00ed tu dise\u00f1o, talle y estampa: solo frente o frente y dorso.',
            sharedDesignIds: [
                'cd-megadeth-1990-cte--p29',
                'cd-megadeth-1990-rip--p29',
                'cd-megadeth-1992-firma--p29',
                'cd-megadeth-marty-bn--p29'
            ],
            designOrder: [
                'marty-friedman-scenes-34th-anniversary-buenos-aires-2026',
                'marty-friedman-camiseta-argentina',
                'marty-friedman-retrato-1992',
                'marty-friedman-en-vivo-luces-rojas',
                'marty-friedman-scenes-34th-anniversary-tour',
                'marty-friedman-scenes-buenos-aires-2026-doble-estampa',
                'marty-friedman-buenos-aires-2026-live',
                'marty-friedman-scenes-1992',
                'marty-friedman-scenes-34th-anniversary',
                'marty-friedman-cacophony-marty-friedman-jason-becker',
                'marty-friedman-dragons-kiss',
                'marty-friedman-drama',
                'marty-friedman-introduction',
                'marty-friedman-logo-rojo',
                'marty-friedman-simbolo',
                'marty-friedman-band',
                'marty-friedman-live',
                'marty-friedman-live-smoke',
                'cd-megadeth-1990-cte--p29',
                'cd-megadeth-1990-rip--p29',
                'cd-megadeth-1992-firma--p29',
                'cd-megadeth-marty-bn--p29'
            ],
            garments: [
                { key: 'remera', title: 'REMERAS', price: 'Negra: frontal $39.000 · doble $47.000. Blanca: $36.000 / $44.000', image: '/images/musicians/Marty_Friedman/TOUR 4.jpg', alt: 'Remera Marty Friedman Scenes 34th Anniversary Buenos Aires 2026' }
            ]
        },
        {
            output: 'def-leppard/index.html',
            slug: 'def-leppard',
            publishedAt: '2026-10-30',
            band: 'Def Leppard',
            displayName: 'DEF LEPPARD',
            heroDisplayName: 'DEF LEPPARD · ARGENTINA 2026',
            title: 'Def Leppard Argentina 2026: remeras | Five Magics Designs',
            description: 'Colecci\u00f3n especial de Def Leppard para Argentina 2026. Dise\u00f1os de Hysteria, Pyromania, cl\u00e1sicos y Tour 2026 en remeras hechas a pedido.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/def-leppard/',
            image: '/images/banda_sugeridas/def_leppard/def 8.jpg',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/banda_sugeridas/def_leppard/def 8.jpg',
            heroTitle: '5 NOVIEMBRE · MOVISTAR ARENA · BUENOS AIRES',
            heroCopy: '<strong>COLECCI\u00d3N ESPECIAL DEF LEPPARD EN ARGENTINA</strong><br>Tour 2026, Hysteria, Pyromania y cl\u00e1sicos para elegir tu dise\u00f1o y armar el pedido.',
            heroCtaLabel: 'VER COLECCI\u00d3N',
            heroQualityLine: 'DTG PREMIUM \u00b7 ALGOD\u00d3N PEINADO \u00b7 SIN TACTO PL\u00c1STICO',
            promoKicker: 'ENV\u00cdOS A TODO EL PA\u00cdS',
            promoTitle: 'BENEFICIOS POR CANTIDAD',
            finalTitle: '\u00bfBUSCABAS OTRO DISE\u00d1O DE DEF LEPPARD?',
            finalCopy: 'Tambi\u00e9n podemos trabajar un dise\u00f1o a partir de una tapa, imagen o idea.',
            whatsappMessage: 'Hola FMD! Quiero consultar por un dise\u00f1o de Def Leppard a partir de una tapa, imagen o idea.',
            defaultGarment: 'remera',
            showGarmentSelector: false,
            usesShownComposition: true,
            showSizeGuide: true,
            catalogNoteTitle: 'REMERAS HECHAS A PEDIDO',
            catalogNoteCopy: 'Eleg\u00ed tu dise\u00f1o, talle y estampa: solo frente o frente y dorso.',
            designOrder: ["cd-def-leppard-rock-brigade--p5004","cd-def-leppard-pyromania--p5004","cd-def-leppard-pyromania-white--p5004","cd-def-leppard-pyromania-leopardo--p5004","cd-def-leppard-hysteria--p5004","cd-def-leppard-hysteria-white--p5004","cd-def-leppard-hysteria-leopardo-electrico--p5004","cd-def-leppard-hysteria-rock-brigade--p5004","cd-def-leppard-love-bites--p5004","cd-def-leppard-rock-till-you-drop-1983--p5004","cd-def-leppard-hysteria-1988-tour--p5004","cd-def-leppard-tour-2026--p5004","cd-def-leppard-est-1977--p5004","cd-def-leppard-logo-clasico--p5004","cd-def-leppard-shattered-logo--p5004"],
            collections: [{"id":"discos","label":"DISCOS Y CANCIONES","match":{"designIds":["cd-def-leppard-rock-brigade--p5004","cd-def-leppard-pyromania--p5004","cd-def-leppard-pyromania-white--p5004","cd-def-leppard-pyromania-leopardo--p5004","cd-def-leppard-hysteria--p5004","cd-def-leppard-hysteria-white--p5004","cd-def-leppard-hysteria-leopardo-electrico--p5004","cd-def-leppard-hysteria-rock-brigade--p5004","cd-def-leppard-love-bites--p5004"]}},{"id":"tours","label":"TOURS","match":{"designIds":["cd-def-leppard-rock-till-you-drop-1983--p5004","cd-def-leppard-hysteria-1988-tour--p5004","cd-def-leppard-tour-2026--p5004"]}},{"id":"logos","label":"LOGOS","match":{"designIds":["cd-def-leppard-est-1977--p5004","cd-def-leppard-logo-clasico--p5004","cd-def-leppard-shattered-logo--p5004"]}}],
            garments: [
                { key: 'remera', title: 'REMERAS', price: 'Negra: frontal $39.000 · doble $47.000. Blanca: $36.000 / $44.000', image: '/images/banda_sugeridas/def_leppard/def 8.jpg', alt: 'Remera Def Leppard Tour 2026 Argentina' }
            ]
        },
        {
            output: 'argentina/index.html',
            slug: 'argentina',
            band: 'Argentina',
            displayName: 'ARGENTINA 2026',
            title: 'Argentina 2026: remeras, hoodies y buzos | Five Magics Designs',
            description: 'Diseños de Argentina 2026 en remeras, hoodies y buzos hechos a pedido. Elegí solo frente o frente y dorso, talle, color y forma de entrega.',
            canonical: 'https://catalogo.fivemagicsdesigns.com/argentina/',
            image: '/images/argentina/remera_malvinas.jpg',
            imageUrl: 'https://catalogo.fivemagicsdesigns.com/images/argentina/remera_malvinas.jpg',
            heroTitle: 'REMERAS, HOODIES Y BUZOS',
            heroCopy: 'Ediciones especiales de Argentina para el Mundial 2026. Elegí tu diseño y armá tu pedido.',
            finalTitle: '¿BUSCABAS OTRO DISEÑO DE ARGENTINA?',
            finalCopy: 'También hacemos diseños personalizados a partir de una imagen, camiseta o idea.',
            whatsappMessage: 'Hola FMD! Quiero consultar por un diseño personalizado de Argentina.',
            defaultGarment: 'remera',
            usesShownComposition: true,
            designOrder: [
                'argentina-nunca-fue-un-partido-mas-malvinas-2026',
                'argentina-malvinas-resultado-2-1-2026',
                'argentina-escudo-malvinas-blanco-2026',
                'argentina-tres-estrellas-malvinas-blanco-2026',
                'argentina-escudo-resultado-malvinas-negro-2026',
                'argentina-tres-estrellas-15-julio-2026-doble',
                'argentina-festejo-2-1-malvinas-2026',
                'argentina-tres-estrellas-malvinas-15-julio-remera-blanca-2026',
                'argentina-estrellas-malvinas-v1-remera-negra-2026',
                'argentina-estrellas-malvinas-v1-remera-blanca-2026',
                'argentina-estrellas-malvinas-v2-remera-negra-2026',
                'argentina-estrellas-malvinas-v2-remera-blanca-2026',
                'argentina-estrellas-malvinas-v3-remera-negra-2026',
                'argentina-estrellas-malvinas-v3-remera-blanca-2026',
                'argentina-escudo-afa-remera-blanca-2026',
                'argentina-malvinas-tipografico-remera-negra-2026',
                'argentina-malvinas-remera-negra-2026',
                'argentina-malvinas-remera-blanca-2026',
                'argentina-malvinas-hoodie-negro-2026',
                'argentina-malvinas-hoodie-blanco-2026',
                'argentina-tres-estrellas-malvinas-hoodie-negro-2026',
                'argentina-tres-estrellas-malvinas-v2-hoodie-negro-2026',
                'argentina-tres-estrellas-malvinas-v2-hoodie-blanco-2026',
                'argentina-malvinas-buzo-negro-2026',
                'argentina-malvinas-buzo-blanco-2026'
            ],
            showSizeGuide: true,
            garments: [
                { key: 'hoodie', title: 'HOODIES', price: 'Negro: frontal $56.000 · doble $62.000. Blanco: $53.000 / $59.000', image: '/images/argentina/hoodie_malvinas.jpg', alt: 'Hoodie negro Las Malvinas son Argentinas' },
                { key: 'buzo_cuello_redondo', title: 'BUZOS', price: 'Negro: frontal $54.000 · doble $60.000. Blanco: $51.000 / $57.000', image: '/images/argentina/buzo_malvinas.jpg', alt: 'Buzo cuello redondo negro Las Malvinas son Argentinas' },
                { key: 'remera', title: 'REMERAS', price: 'Negra: frontal $39.000 · doble $47.000. Blanca: $36.000 / $44.000', image: '/images/argentina/remera_malvinas.jpg', alt: 'Remera negra Las Malvinas son Argentinas' }
            ]
        }
    ]);
});
