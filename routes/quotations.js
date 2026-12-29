import express from 'express';
import rateLimit from 'express-rate-limit';
import Lead from '../models/Lead.js';
import { authenticate, isAdmin } from '../middleware/auth.js';
import sendEmail from '../utils/sendEmail.js';

const router = express.Router();

const quotationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: {
        success: false,
        message: 'Demasiadas solicitudes desde esta red. Por favor escríbenos directamente por WhatsApp.'
    }
});

/**
 * POST /api/quotations
 * Stores B2B Corporate Quotation (WhatsApp Direct or Formal Email Proforma)
 */
router.post('/', quotationLimiter, async (req, res) => {
    try {
        // Invisible honeypot check against bots
        if (req.body.website_url) {
            return res.json({ success: true, quotationCode: 'COT-0000' });
        }

        const {
            name,
            companyOrRuc,
            company,
            city,
            service,
            referenceItem,
            description,
            channel = 'whatsapp_direct',
            email = '',
            phone = '',
            rfpLink = '',
            timeline = '',
            budget = ''
        } = req.body;

        const cleanName = (name || '').trim();
        const cleanEntity = (companyOrRuc || company || '').trim();
        const cleanCity = (city || '').trim();
        const cleanDesc = (description || '').trim();
        const cleanEmail = (email || '').trim().toLowerCase();

        if (!cleanName || !cleanDesc) {
            return res.status(400).json({
                success: false,
                message: 'Por favor completa tu Nombre y cuéntanos brevemente qué necesitas.'
            });
        }

        if (channel === 'formal_proforma') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!cleanEmail || !emailRegex.test(cleanEmail)) {
                return res.status(400).json({
                    success: false,
                    message: 'Ingresa un correo electrónico válido para enviarte la cotización.'
                });
            }
        }

        const safeSource = ['en', 'es', 'b2b'].includes(req.body.source) ? req.body.source : 'b2b';

        const lead = new Lead({
            name: cleanName,
            companyOrRuc: cleanEntity,
            company: cleanEntity,
            city: cleanCity,
            service: (service || '').trim(),
            referenceItem: (referenceItem || '').trim(),
            description: cleanDesc,
            channel: ['whatsapp_direct', 'formal_proforma', 'web_brief'].includes(channel) ? channel : 'whatsapp_direct',
            email: cleanEmail,
            phone: (phone || '').trim(),
            rfpLink: (rfpLink || '').trim(),
            timeline,
            budget,
            source: safeSource
        });

        await lead.save();

        // Fire-and-forget email notifications when configured (never block fast WhatsApp response)
        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            const adminRecipient = process.env.ADMIN_EMAIL || 'agenciavectore@gmail.com';
            const channelLabel = lead.channel === 'formal_proforma' ? 'Proforma Formal por Email' : 'Puente Directo WhatsApp';

            sendEmail({
                email: adminRecipient,
                subject: `[${lead.quotationCode}] Nueva Cotización — ${cleanEntity || cleanName}${cleanCity ? ` (${cleanCity})` : ''}`,
                message: `
                    <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; color: #130e3a;">
                        <h2 style="color: #8655FF; margin-bottom: 4px;">Nueva Solicitud ${lead.quotationCode}</h2>
                        <p style="color: #555; margin-top: 0;">Canal: <strong>${channelLabel}</strong> · Origen: <strong>${safeSource.toUpperCase()}</strong> · Score: <strong>${lead.qualificationScore}/100</strong></p>
                        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
                            <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Contacto:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${cleanName}</td></tr>
                            ${cleanEntity ? `<tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Negocio / Empresa:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${cleanEntity}</td></tr>` : ''}
                            ${cleanCity ? `<tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Ciudad / País:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${cleanCity}</td></tr>` : ''}
                            <tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Servicio:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${lead.service || 'Consulta General'} ${lead.referenceItem ? `(${lead.referenceItem})` : ''}</td></tr>
                            ${cleanEmail ? `<tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Email:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${cleanEmail}</td></tr>` : ''}
                            ${lead.phone ? `<tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Teléfono:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;">${lead.phone}</td></tr>` : ''}
                            ${lead.rfpLink ? `<tr><td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Archivos / Link:</strong></td><td style="padding: 8px; border-bottom: 1px solid #eee;"><a href="${lead.rfpLink}">${lead.rfpLink}</a></td></tr>` : ''}
                        </table>
                        <div style="background: #f6f7fb; padding: 14px; border-radius: 8px; font-size: 14px;">
                            <strong>Requerimiento:</strong><br/>${cleanDesc.replace(/\n/g, '<br/>')}
                        </div>
                    </div>
                `
            }).catch((err) => console.warn('Admin quotation email skipped:', err.message));

            if (lead.channel === 'formal_proforma' && cleanEmail) {
                const isEn = safeSource === 'en';
                sendEmail({
                    email: cleanEmail,
                    subject: isEn
                        ? `Quote Request Received (${lead.quotationCode}) — Agencia Vectore`
                        : `Solicitud Recibida (${lead.quotationCode}) — Agencia Vectore`,
                    message: isEn ? `
                        <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #130e3a; line-height: 1.6;">
                            <div style="background: #0c0927; color: #fff; padding: 24px; border-radius: 12px 12px 0 0;">
                                <span style="font-size: 12px; letter-spacing: 0.1em; color: #a67fff; text-transform: uppercase;">Agencia Vectore · International Studio</span>
                                <h2 style="margin: 8px 0 0;">Request Registered: ${lead.quotationCode}</h2>
                            </div>
                            <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 12px 12px;">
                                <p>Hi <strong>${cleanName}</strong>,</p>
                                <p>Thanks for reaching out! We've received your brief${cleanEntity ? ` for <strong>${cleanEntity}</strong>` : ''} and will reply shortly with timeline and pricing.</p>
                                <p style="background: #f6f7fb; padding: 12px 16px; border-left: 3px solid #8655FF; font-size: 14px;">
                                    <strong>Reference Code:</strong> ${lead.quotationCode}<br/>
                                    <strong>Direct Contact:</strong> contacto@agenciavectore.com · +51 950 699 910
                                </p>
                            </div>
                        </div>
                    ` : `
                        <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #130e3a; line-height: 1.6;">
                            <div style="background: #0c0927; color: #fff; padding: 24px; border-radius: 12px 12px 0 0;">
                                <span style="font-size: 12px; letter-spacing: 0.1em; color: #a67fff; text-transform: uppercase;">Agencia Vectore</span>
                                <h2 style="margin: 8px 0 0;">Solicitud Registrada: ${lead.quotationCode}</h2>
                            </div>
                            <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 12px 12px;">
                                <p>Hola <strong>${cleanName}</strong>,</p>
                                <p>Recibimos tu consulta${cleanEntity ? ` para <strong>${cleanEntity}</strong>` : ''}. Estamos revisando el alcance para responderte a la brevedad con la cotización.</p>
                                <p style="background: #f6f7fb; padding: 12px 16px; border-left: 3px solid #8655FF; font-size: 14px;">
                                    <strong>Código de Solicitud:</strong> ${lead.quotationCode}<br/>
                                    <strong>Atención Directa:</strong> contacto@agenciavectore.com · +51 950 699 910
                                </p>
                            </div>
                        </div>
                    `
                }).catch((err) => console.warn('Client acknowledgment email skipped:', err.message));
            }
        }

        res.status(201).json({
            success: true,
            quotationCode: lead.quotationCode,
            message: 'Solicitud corporativa registrada correctamente.',
            data: {
                id: lead._id,
                quotationCode: lead.quotationCode,
                priority: lead.priority
            }
        });
    } catch (error) {
        console.error('Quotation creation error:', error);
        res.status(500).json({
            success: false,
            message: 'No se pudo procesar la solicitud en este momento.'
        });
    }
});

/**
 * GET /api/quotations/admin
 * Admin CRM inbox listing
 */
router.get('/admin', [authenticate, isAdmin], async (req, res) => {
    try {
        const leads = await Lead.find().sort({
            readAt: 1,
            priority: -1,
            createdAt: -1
        });

        const stats = {
            total: leads.length,
            pending: leads.filter(l => l.status === 'new').length,
            responded: leads.filter(l => l.status === 'contacted').length,
            qualified: leads.filter(l => l.status === 'qualified').length,
            closed: leads.filter(l => l.status === 'closed').length
        };

        res.json({ success: true, data: leads, stats });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error al cargar cotizaciones.' });
    }
});

export default router;
