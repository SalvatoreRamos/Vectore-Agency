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
    } catch (err) {
        console.warn('⚠️ B2B data alignment warning:', err.message);
    }
}
