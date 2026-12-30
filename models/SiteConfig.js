import mongoose from 'mongoose';

const DEFAULT_SECTORS = [
    { id: 'food', name: 'Gastronomía & Restaurantes', subtitle: '', icon: 'layers', isActive: true, order: 1 },
    { id: 'wraps', name: 'Vehicle Wraps (EE. UU. & Perú)', subtitle: '', icon: 'truck', isActive: true, order: 2 },
    { id: 'tourism', name: 'Turismo & Experiencias', subtitle: '', icon: 'compass', isActive: true, order: 3 },
    { id: 'retail', name: 'Comercio Local & Retail', subtitle: '', icon: 'building', isActive: true, order: 4 },
    { id: 'whitelabel', name: 'Marca Blanca · Agencias de Lima', subtitle: '', icon: 'shield', isActive: true, order: 5 },
    { id: 'software', name: 'Software Operativo & SaaS', subtitle: '', icon: 'activity', isActive: true, order: 6 }
];

const DEFAULT_BUSINESS_LINES = [
    {
        code: 'ESPECIALIDAD 01 · PRODUCCIÓN LOCAL',
        title: 'Producción Local & Marca Blanca',
        description: 'Producción en Pucallpa con talleres aliados bajo un solo responsable, cero flete desde Lima y reporte en campo.'
    },
    {
        code: 'ESPECIALIDAD 02 · DISEÑO & WRAPS',
        title: 'Branding & Vehicle Wraps (Perú / EE. UU.)',
        description: 'Diseño comercial, identidad visual y wraps vehiculares listos para imprimir para talleres en Estados Unidos y Perú.'
    },
    {
        code: 'ESPECIALIDAD 03 · SOFTWARE',
        title: 'Software Propio & Sistemas Operativos',
        description: 'Plataformas SaaS propias (Vectore Flow y Cuadra) y software operativo web/desktop a medida.'
    }
];

const sectorItemSchema = new mongoose.Schema({
    id: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    subtitle: { type: String, trim: true, default: '' },
    icon: { type: String, trim: true, default: 'layers' },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 }
}, { _id: false });

const businessLineSchema = new mongoose.Schema({
    code: { type: String, trim: true, default: '' },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' }
}, { _id: false });

const siteConfigSchema = new mongoose.Schema({
    key: {
        type: String,
        default: 'main',
        unique: true,
        index: true
    },
    hero: {
        backgroundType: {
            type: String,
            enum: ['default', 'image', 'video'],
            default: 'default'
        },
        backgroundUrl: {
            type: String,
            trim: true,
            default: ''
        },
        mobileBackgroundUrl: {
            type: String,
            trim: true,
            default: ''
        },
        overlayOpacity: {
            type: Number,
            default: 0.58,
            min: 0.15,
            max: 0.92
        },
        badgeText: {
            type: String,
            trim: true,
            default: 'PRODUCCIÓN LOCAL PUCALLPA · VEHICLE WRAPS EE. UU. · SOFTWARE'
        },
        headlineLine1: {
            type: String,
            trim: true,
            default: 'Diseño comercial,'
        },
        headlineHighlight: {
            type: String,
            trim: true,
            default: 'wraps vehiculares y ejecución local bajo un solo responsable.'
        },
        subtitle: {
            type: String,
            trim: true,
            default: 'Producción local en Pucallpa con talleres aliados bajo un solo responsable (cero flete desde Lima), diseño de wraps para EE. UU. y software propio.'
        },
        primaryCtaText: {
            type: String,
            trim: true,
            default: 'Cotizar proyecto'
        },
        secondaryCtaText: {
            type: String,
            trim: true,
            default: 'Ver portafolio'
        },
        floatingCard: {
            enabled: { type: Boolean, default: true },
            label: { type: String, trim: true, default: 'CASO RECIENTE' },
            mode: { type: String, enum: ['latest', 'manual'], default: 'latest' },
            projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', default: null }
        }
    },
    sectors: {
        type: [sectorItemSchema],
        default: () => DEFAULT_SECTORS
    },
    corporate: {
        whatsappNumber: {
            type: String,
            trim: true,
            default: '51950699910'
        },
        phoneDisplay: {
            type: String,
            trim: true,
            default: '+51 950 699 910'
        },
        email: {
            type: String,
            trim: true,
            default: 'contacto@agenciavectore.com'
        },
        address: {
            type: String,
            trim: true,
            default: 'Jr. Tarapacá 390, Callería — Pucallpa, Ucayali, Perú'
        },
        rucInfo: {
            type: String,
            trim: true,
            default: 'Facturación Electrónica & OS · Confidencialidad (NDA)'
        },
        businessLines: {
            type: [businessLineSchema],
            default: () => DEFAULT_BUSINESS_LINES
        }
    },
    migrations: {
        wrapsPortfolioSeededV1: {
            type: Boolean,
            default: false
        }
    }
}, {
    timestamps: true
});

export { DEFAULT_SECTORS, DEFAULT_BUSINESS_LINES };
export default mongoose.model('SiteConfig', siteConfigSchema);
