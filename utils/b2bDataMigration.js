import Product from '../models/Product.js';
import Project from '../models/Project.js';
import SiteConfig, { DEFAULT_SECTORS, DEFAULT_BUSINESS_LINES } from '../models/SiteConfig.js';

/**
 * Non-destructive, idempotent data alignment:
 * 1. Archives duplicate, B2C micro-items, and stock-photo items cleanly.
 * 2. Replaces legacy "taller propio / planta propia" claims with honest "talleres aliados, un solo responsable".
 * 3. Migrates legacy Gmail display email to domain email (contacto@agenciavectore.com) & aligns sectors to real work.
 */
export async function runB2BDataAlignment() {
    try {
        // 1. Archive duplicate, B2C micro-items, or stock-photo items cleanly (non-destructive)
        await Product.updateMany(
            {
                name: {
                    $in: [
                        'Rescate de Logo (Vectorización)',
                        'Menú QR Interactivo',
                        'Displays BTL',
                        'Tazas Sublimadas',
                        '100 Stickers Troquelados Premium',
                        'Trípticos Informativos',
                        'Señaléticas',
                        'Plancha de Vinil',
                        'Letrero Luminoso Circular'
                    ]
                }
            },
            { $set: { isAvailable: false } }
        );

        // Fix misleading legacy materials on kept production items
        await Product.updateOne(
            { name: 'Viniles para Malls y Cines' },
            {
                $set: {
                    name: 'Viniles de Gran Formato UV',
                    description: 'Impresión UV de alto tránsito, murales promocionales y vinil microperforado para locales y retail.',
                    material: 'Vinil Adhesivo UV Laminado',
                    dimensions: 'A medida'
                }
            }
        );

        await Product.updateOne(
            { name: 'Letreros Corpóreos LED' },
            {
                $set: {
                    material: 'Acrílico, Alucobond y LED IP67',
                    description: 'Letras volumétricas en acrílico, Alucobond y acero con iluminación LED y montaje supervisado.'
                }
            }
        );

        // 2. Sanitize stray trailing quotes & strip any Unsplash stock URLs across Products
        const allProducts = await Product.find({});
        for (const prod of allProducts) {
            let changed = false;
            if (typeof prod.description === 'string') {
                const cleaned = prod.description.replace(/["”]+$/g, '').trim();
                if (cleaned !== prod.description) {
                    prod.description = cleaned;
                    changed = true;
                }
            }
            if (Array.isArray(prod.images) && prod.images.some(img => /images\.unsplash\.com/i.test(img?.url || ''))) {
                prod.images = prod.images.filter(img => !/images\.unsplash\.com/i.test(img?.url || ''));
                changed = true;
            }
            if (changed) await prod.save();
        }

        const allProjects = await Project.find({});
        for (const proj of allProjects) {
            let changed = false;
            if (typeof proj.description === 'string') {
                const cleaned = proj.description.replace(/["”]+$/g, '').trim();
                if (cleaned !== proj.description) {
                    proj.description = cleaned;
                    changed = true;
                }
            }
            if (changed) await proj.save();
        }

        // 3. Align SiteConfig singleton with honest positioning & domain email
        const siteCfg = await SiteConfig.findOne({ key: 'main' });
        if (siteCfg) {
            let cfgChanged = false;

            if (siteCfg.hero?.subtitle && /(taller propio|planta propia|con taller en pucallpa)/i.test(siteCfg.hero.subtitle)) {
                siteCfg.hero.subtitle = 'Producción local en Pucallpa con talleres aliados bajo un solo responsable (cero flete desde Lima), diseño de wraps para EE. UU. y software propio.';
                cfgChanged = true;
            }

            if (siteCfg.corporate?.email && /agenciavectore@gmail\.com/i.test(siteCfg.corporate.email)) {
                siteCfg.corporate.email = 'contacto@agenciavectore.com';
                cfgChanged = true;
            }

            if (siteCfg.corporate?.rucInfo && /RUC\s*20/i.test(siteCfg.corporate.rucInfo)) {
                siteCfg.corporate.rucInfo = 'Facturación Electrónica & OS · Confidencialidad (NDA)';
                cfgChanged = true;
            }

            if (Array.isArray(siteCfg.corporate?.businessLines)) {
                const hasLegacyLine = siteCfg.corporate.businessLines.some(
                    l => l && /(planta propia|taller propio)/i.test(l.description || '')
                );
                if (hasLegacyLine) {
                    siteCfg.corporate.businessLines = DEFAULT_BUSINESS_LINES;
                    cfgChanged = true;
                }
            }

            if (Array.isArray(siteCfg.sectors)) {
                const hasUnbackedSectors = siteCfg.sectors.some(
                    s => s && /(Banca & Finanzas|Entidades del Estado|Cines & Entretenimiento)/i.test(s.name || '')
                );
                if (hasUnbackedSectors) {
                    siteCfg.sectors = DEFAULT_SECTORS;
                    cfgChanged = true;
                }
            }

            if (cfgChanged) {
                await siteCfg.save();
            }
        }

        // 4. One-time idempotent seed of 11 real US vehicle wrap projects for /wraps international SEO
        let cfgForSeed = siteCfg || await SiteConfig.findOne({ key: 'main' });
        if (!cfgForSeed) {
            cfgForSeed = await SiteConfig.create({ key: 'main' });
        }

        if (!cfgForSeed.migrations?.wrapsPortfolioSeededV1) {
            // Enable & enrich existing Tesla Ink 181 project if present
            await Project.updateOne(
                { title: /Tesla Wrap Design - Tattoo Studio/i },
                {
                    $set: {
                        showInWraps: true,
                        wrapsOrder: 2,
                        titleEn: 'Tesla Cybertruck — Ink 181 Tattoo Studio Wrap',
                        descriptionEn: 'Matte black & custom script full wrap for a New York tattoo studio Tesla Cybertruck, built on exact 1:1 panels ready for RIP printing.'
                    }
                }
            );

            const WRAPS_SEED_V1 = [
                {
                    title: 'VW ID. Buzz — Wrap Psicodélico (Best Wrap NY 2026)',
                    titleEn: 'VW ID. Buzz — Award-Winning Full Custom Wrap (Best Wrap NY 2026)',
                    client: 'NY Wrapz',
                    sector: 'Vehicle Wraps (EE. UU. & Perú)',
                    location: 'New York, US',
                    category: 'Branding Vehicular',
                    scope: 'global',
                    isFeatured: true,
                    showInWraps: true,
                    wrapsOrder: 1,
                    deliverables: ['5-Angle Mockup', '1:1 Print-Ready Panels', 'CMYK RIP Files'],
                    description: 'Wrap vehicular integral ganador del premio Best Wrap en Town of Hempstead NY 2026 Fall Finale, diseñado a escala 1:1 listo para impresión y montaje.',
                    descriptionEn: 'Winner of "Best Wrap" at Town of Hempstead NY 2026 Fall Finale. Full psychedelic illustration engineered across sliding doors, wheel wells, and rear liftgate on 1:1 print-ready panels.',
                    thumbnail: '/assets/wraps/vw-id-buzz-psychedelic-best-wrap-ny.webp',
                    images: [
                        { url: '/assets/wraps/vw-id-buzz-psychedelic-best-wrap-ny.webp', caption: 'VW ID. Buzz Full Wrap — Installed in New York' },
                        { url: '/assets/wraps/vw-id-buzz-psychedelic-5-angle-sheet.webp', caption: 'VW ID. Buzz — 5-Angle Print-Ready Design Sheet' },
                        { url: '/assets/wraps/vw-id-buzz-psychedelic-rear-view.webp', caption: 'VW ID. Buzz — Rear Quarter Panel Alignment' },
                        { url: '/assets/wraps/vw-id-buzz-best-wrap-ny-trophy.webp', caption: 'Town of Hempstead NY 2026 Fall Finale — Best Wrap Trophy' }
                    ],
                    tags: ['vw-id-buzz', 'full-wrap', 'new-york', 'best-wrap']
                },
                {
                    title: 'Tesla Cybertruck — Premiere Socials Matte Purple Wrap',
                    titleEn: 'Tesla Cybertruck — Premiere Socials Full Matte Purple Wrap',
                    client: 'NY Wrapz',
                    sector: 'Vehicle Wraps (EE. UU. & Perú)',
                    location: 'New York, US',
                    category: 'Branding Vehicular',
                    scope: 'global',
                    showInWraps: true,
                    wrapsOrder: 3,
                    deliverables: ['3D Concept Mockup', '1:1 Panel Cut Layout', 'Print-Ready CMYK'],
                    description: 'Diseño integral en degradado púrpura mate para Tesla Cybertruck, producido con precisión milimétrica para los ángulos planos de la carrocería.',
                    descriptionEn: 'Custom matte purple gradient commercial wrap for Tesla Cybertruck, pre-flighted with clean seam alignment across angular stainless steel panels.',
                    thumbnail: '/assets/wraps/tesla-cybertruck-premiere-socials-wrap.webp',
                    images: [
                        { url: '/assets/wraps/tesla-cybertruck-premiere-socials-wrap.webp', caption: 'Tesla Cybertruck — Shop Installation in Progress' },
                        { url: '/assets/wraps/tesla-cybertruck-premiere-socials-rear.webp', caption: 'Tesla Cybertruck — Installed Rear 3/4 View' },
                        { url: '/assets/wraps/tesla-cybertruck-premiere-socials-render.webp', caption: 'Tesla Cybertruck — Client Approval Render' }
                    ],
                    tags: ['tesla-cybertruck', 'full-wrap', 'new-york']
                },
                {
                    title: 'Always Rolling Bespoke — Ford Transit Connect Wrap',
                    titleEn: 'Ford Transit Connect — Always Rolling Bespoke Luxury Fleet Wrap',
                    client: 'Always Rolling Bespoke',
                    sector: 'Vehicle Wraps (EE. UU. & Perú)',
                    location: 'Long Island, NY',
                    category: 'Branding Vehicular',
                    scope: 'global',
                    showInWraps: true,
                    wrapsOrder: 4,
                    deliverables: ['Ford Transit Connect 1:1 Template', 'Photorealistic Mockup', 'Print-Ready PDF'],
                    description: 'Rotulado comercial premium negro y dorado para Ford Transit Connect en Long Island, con tipografía de alto contraste y lectura limpia en movimiento.',
                    descriptionEn: 'High-contrast black and gold commercial wrap for a Long Island Ford Transit Connect fleet van, balancing luxury branding with instant highway readability.',
                    thumbnail: '/assets/wraps/always-rolling-ford-transit-connect-wrap.webp',
                    images: [
                        { url: '/assets/wraps/always-rolling-ford-transit-connect-wrap.webp', caption: 'Ford Transit Connect — Rear 3/4 Commercial Wrap' },
                        { url: '/assets/wraps/always-rolling-bespoke-panel-art.webp', caption: 'Always Rolling Bespoke — Side Panel Typography & Gold Graphics' }
                    ],
                    tags: ['ford-transit', 'commercial-van', 'fleet-wrap']
                },
                {
                    title: 'ATC Restoration — Van Comercial de Emergencias 24/7',
                    titleEn: 'Commercial Cargo Van — ATC Restoration 24/7 Emergency Wrap',
                    client: 'ATC Restoration',
                    sector: 'Vehicle Wraps (EE. UU. & Perú)',
                    location: 'New York, US',
                    category: 'Branding Vehicular',
                    scope: 'global',
                    showInWraps: true,
                    wrapsOrder: 5,
                    deliverables: ['Cargo Van 1:1 Template', 'Side & Rear Doors', 'RIP-Ready Print Files'],
                    description: 'Wrap comercial fuego/agua de alto impacto para van de restauración de emergencias 24/7, con número telefónico sobredimensionado y puertas traseras optimizadas.',
                    descriptionEn: 'High-impact fire & water restoration cargo van wrap engineered for instant phone number legibility on side panels and rear barn doors.',
                    thumbnail: '/assets/wraps/atc-restoration-commercial-cargo-van-wrap.webp',
                    images: [
                        { url: '/assets/wraps/atc-restoration-commercial-cargo-van-wrap.webp', caption: 'ATC Restoration — Full Commercial Cargo Van Side' },
                        { url: '/assets/wraps/atc-restoration-van-rear-doors.webp', caption: 'ATC Restoration — Rear Barn Doors Layout' }
                    ],
                    tags: ['cargo-van', 'restoration-wrap', 'commercial-van']
                },
                {
                    title: 'Drywall District — Wrap Comercial 4 Vistas para Van',
                    titleEn: 'Commercial Cargo Van — Drywall District Full Fleet Wrap',
                    client: 'Drywall District',
                    sector: 'Vehicle Wraps (EE. UU. & Perú)',
                    location: 'United States',
                    category: 'Branding Vehicular',
                    scope: 'global',
                    showInWraps: true,
                    wrapsOrder: 6,
                    deliverables: ['4-Angle Client Proof', '1:1 Exact Bleed', 'Contractor Fleet Branding'],
                    description: 'Diseño integral naranja y negro para van de contratista de drywall y remodelación, optimizado para máxima visibilidad en obra y autopista.',
                    descriptionEn: 'Bold high-visibility contractor cargo van wrap designed to turn job-site parking into non-stop local lead generation across all 4 angles.',
                    thumbnail: '/assets/wraps/drywall-district-commercial-van-4-angle.webp',
                    images: [
                        { url: '/assets/wraps/drywall-district-commercial-van-4-angle.webp', caption: 'Drywall District — 4-Angle Commercial Van Proof' },
                        { url: '/assets/wraps/drywall-district-van-side-wrap.webp', caption: 'Drywall District — Full Side Elevation' }
                    ],
                    tags: ['cargo-van', 'contractor-wrap', 'fleet-wrap']
                },
                {
                    title: 'EK Gaming Trailer — Wrap Completo para Tráiler Cerrado',
                    titleEn: 'Enclosed Event Trailer — EK Gaming Trailer Full Wrap (NYC)',
                    client: 'EK Gaming Trailer',
                    sector: 'Vehicle Wraps (EE. UU. & Perú)',
                    location: 'New York, US',
                    category: 'Branding Vehicular',
                    scope: 'global',
                    showInWraps: true,
                    wrapsOrder: 7,
                    deliverables: ['Enclosed Trailer 1:1 Panels', 'Rear Ramp Graphics', 'High-Res CMYK'],
                    description: 'Wrap de cobertura total para tráiler cerrado de eventos gamer en Nueva York, integrando costuras limpias alrededor de puertas, ventanas y rampa trasera.',
                    descriptionEn: 'Full-coverage commercial wrap for a New York mobile gaming trailer, seamlessly laid out around side doors, trim moldings, and the rear loading ramp.',
                    thumbnail: '/assets/wraps/ek-gaming-enclosed-trailer-wrap-ny.webp',
                    images: [
                        { url: '/assets/wraps/ek-gaming-enclosed-trailer-wrap-ny.webp', caption: 'EK Gaming — Enclosed Event Trailer Full Side Wrap' },
                        { url: '/assets/wraps/ek-gaming-trailer-rear-ramp.webp', caption: 'EK Gaming — Rear Ramp Door Services Layout' }
                    ],
                    tags: ['box-truck', 'enclosed-trailer', 'event-wrap']
                },
                {
                    title: 'Double You Fitness — Wrap Comercial para Van Sprinter',
                    titleEn: 'Mercedes Sprinter Van — Double You Fitness Commercial Wrap',
                    client: 'Double You Fitness',
                    sector: 'Vehicle Wraps (EE. UU. & Perú)',
                    location: 'United States',
                    category: 'Branding Vehicular',
                    scope: 'global',
                    showInWraps: true,
                    wrapsOrder: 8,
                    deliverables: ['Sprinter 1:1 Print Panels', 'Side & Rear Mockups', 'CMYK RIP Files'],
                    description: 'Wrap promocional de alto impacto para van comercial Mercedes Sprinter de entrenamiento móvil y eventos corporativos.',
                    descriptionEn: 'Attention-grabbing mobile fitness commercial van wrap built for Mercedes Sprinter proportions with bold rear call-to-action typography.',
                    thumbnail: '/assets/wraps/double-you-fitness-commercial-van-wrap.webp',
                    images: [
                        { url: '/assets/wraps/double-you-fitness-commercial-van-wrap.webp', caption: 'Double You Fitness — Full Side Sprinter Van Wrap' },
                        { url: '/assets/wraps/double-you-fitness-van-rear-doors.webp', caption: 'Double You Fitness — Rear Doors App Promo Layout' }
                    ],
                    tags: ['mercedes-sprinter', 'commercial-van', 'full-wrap']
                },
                {
                    title: 'Steak N Chips — Wrap Completo para Food Truck',
                    titleEn: 'Commercial Food Truck — Steak N Chips Full Wrap Design',
                    client: 'Steak N Chips',
                    sector: 'Vehicle Wraps (EE. UU. & Perú)',
                    location: 'United States',
                    category: 'Branding Vehicular',
                    scope: 'global',
                    showInWraps: true,
                    wrapsOrder: 9,
                    deliverables: ['Food Truck 4-Angle Proof', 'Serving Window Cutouts', '1:1 Print Files'],
                    description: 'Diseño integral amarillo y negro para food truck con ilustración de mascota, fotografía de producto y recortes exactos para ventana de atención.',
                    descriptionEn: 'Full commercial food truck wrap featuring custom mascot artwork, appetizing food photography, and exact serving-window and awning clearance.',
                    thumbnail: '/assets/wraps/steak-n-chips-food-truck-wrap.webp',
                    images: [
                        { url: '/assets/wraps/steak-n-chips-food-truck-wrap.webp', caption: 'Steak N Chips — Full Food Truck Side Wrap' },
                        { url: '/assets/wraps/steak-n-chips-food-truck-4-angle.webp', caption: 'Steak N Chips — Complete 4-Angle Print Sheet' }
                    ],
                    tags: ['food-truck', 'box-truck', 'full-wrap']
                },
                {
                    title: 'Express Refrigeration Inc. — Mercedes Sprinter Van NYC',
                    titleEn: 'Mercedes Sprinter — Express Refrigeration Commercial Fleet Wrap (NYC)',
                    client: 'Express Refrigeration Inc.',
                    sector: 'Vehicle Wraps (EE. UU. & Perú)',
                    location: 'New York, US',
                    category: 'Branding Vehicular',
                    scope: 'global',
                    showInWraps: true,
                    wrapsOrder: 10,
                    deliverables: ['Partial Fleet Wrap', '4-Angle Proof', 'Cost-Optimized Vinyl Layout'],
                    description: 'Rotulado parcial de flota para Mercedes Sprinter de refrigeración comercial en Nueva York, diseñado para minimizar desperdicio de vinilo e instalar rápido.',
                    descriptionEn: 'Clean, cost-effective partial commercial wrap for a New York HVAC & refrigeration Sprinter fleet, maximizing visual clarity with minimal vinyl waste.',
                    thumbnail: '/assets/wraps/express-refrigeration-sprinter-van-nyc.webp',
                    images: [
                        { url: '/assets/wraps/express-refrigeration-sprinter-van-nyc.webp', caption: 'Express Refrigeration — Installed Sprinter Fleet Wrap' },
                        { url: '/assets/wraps/express-refrigeration-sprinter-4-angle.webp', caption: 'Express Refrigeration — 4-Angle Fleet Template Sheet' }
                    ],
                    tags: ['mercedes-sprinter', 'partial-wrap', 'fleet-wrap']
                },
                {
                    title: 'Selenis Cleaning Services — Wrap Comercial para SUV',
                    titleEn: 'Commercial SUV — Selenis Cleaning Services Partial Wrap',
                    client: 'Selenis Cleaning Services',
                    sector: 'Vehicle Wraps (EE. UU. & Perú)',
                    location: 'New York, US',
                    category: 'Branding Vehicular',
                    scope: 'global',
                    showInWraps: true,
                    wrapsOrder: 11,
                    deliverables: ['SUV Side & Rear Layout', 'Perforated Rear Window', '1:1 Print Files'],
                    description: 'Wrap comercial elegante en negro y magenta para SUV de servicios de limpieza residencial y comercial, incluyendo microperforado trasero.',
                    descriptionEn: 'Sleek partial commercial wrap for a black service SUV combining clean service bullets, rear perforated window graphics, and rapid installation layout.',
                    thumbnail: '/assets/wraps/selenis-cleaning-commercial-suv-wrap.webp',
                    images: [
                        { url: '/assets/wraps/selenis-cleaning-commercial-suv-wrap.webp', caption: 'Selenis Cleaning Services — Installed SUV Side Wrap' },
                        { url: '/assets/wraps/selenis-cleaning-suv-rear-wrap.webp', caption: 'Selenis Cleaning Services — Rear Tailgate & Window Layout' }
                    ],
                    tags: ['suv-wrap', 'partial-wrap', 'commercial-wrap']
                },
                {
                    title: 'Immaculate Detailz — Wrap para Camión Freightliner',
                    titleEn: 'Freightliner Commercial Truck — Immaculate Detailz Full Cab Wrap',
                    client: 'Immaculate Detailz',
                    sector: 'Vehicle Wraps (EE. UU. & Perú)',
                    location: 'New York, US',
                    category: 'Branding Vehicular',
                    scope: 'global',
                    showInWraps: true,
                    wrapsOrder: 12,
                    deliverables: ['Heavy Truck 1:1 Template', 'Hood & Cab Side Panels', 'RIP Print Files'],
                    description: 'Diseño de wrap de alto impacto para cabina y capó de camión comercial Freightliner en Nueva York.',
                    descriptionEn: 'Heavy-duty Freightliner commercial truck cab and hood wrap engineered for deep fenders, louver vents, and high-impact street presence.',
                    thumbnail: '/assets/wraps/immaculate-detailz-freightliner-truck-wrap.webp',
                    images: [
                        { url: '/assets/wraps/immaculate-detailz-freightliner-truck-wrap.webp', caption: 'Immaculate Detailz — Installed Freightliner Front & Hood' },
                        { url: '/assets/wraps/immaculate-detailz-truck-side-wrap.webp', caption: 'Immaculate Detailz — Full Side Truck Concept' }
                    ],
                    tags: ['box-truck', 'freightliner', 'truck-wrap']
                }
            ];

            for (const item of WRAPS_SEED_V1) {
                const exists = await Project.findOne({
                    $or: [{ thumbnail: item.thumbnail }, { title: item.title }]
                }).lean();
                if (!exists) {
                    await Project.create(item);
                }
            }

            cfgForSeed.migrations = cfgForSeed.migrations || {};
            cfgForSeed.migrations.wrapsPortfolioSeededV1 = true;
            await cfgForSeed.save();
            console.log('✅ Seeded 11 real US vehicle wrap projects for /wraps SEO');
        }
    } catch (err) {
        console.warn('⚠️ B2B data alignment warning:', err.message);
    }
}
