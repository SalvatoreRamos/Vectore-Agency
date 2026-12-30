import express from 'express';
import { body, validationResult } from 'express-validator';
import Project from '../models/Project.js';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/projects
// @desc    Get all portfolio projects (sanitized for White-Label / NDA privacy)
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { scope, sector, wraps } = req.query;
        const query = {};

        if (wraps === 'true' || wraps === '1') {
            query.$or = [
                { showInWraps: true },
                {
                    showInWraps: { $exists: false },
                    scope: 'global',
                    category: { $regex: /wrap|vehicul|flota|van|truck|moto/i }
                }
            ];
        } else if (scope && scope !== 'all') {
            if (scope === 'local') {
                query.$or = [{ scope: 'local' }, { scope: { $exists: false } }, { scope: null }];
            } else {
                query.scope = scope;
            }
        }

        if (sector) {
            query.sector = sector;
        }

        let projects = await Project.find(query).sort({ isFeatured: -1, date: -1, createdAt: -1 });
        if (wraps === 'true' || wraps === '1') {
            projects.sort((a, b) => {
                const oa = Number(a.wrapsOrder || 0);
                const ob = Number(b.wrapsOrder || 0);
                if (oa > 0 && ob > 0 && oa !== ob) return oa - ob;
                if (oa > 0 && ob <= 0) return -1;
                if (ob > 0 && oa <= 0) return 1;
                return new Date(b.createdAt || b.date || 0) - new Date(a.createdAt || a.date || 0);
            });
        }

        const publicProjects = projects.map((p) => p.toPublicJSON());

        res.json({ success: true, data: publicProjects });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching projects', error: error.message });
    }
});

// @route   GET /api/projects/admin/all
// @desc    Get raw projects including internal NDA client names for Admin Panel
// @access  Private/Admin
router.get('/admin/all', [authenticate, isAdmin], async (req, res) => {
    try {
        const projects = await Project.find().sort({ createdAt: -1 });
        res.json({ success: true, data: projects });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching admin projects', error: error.message });
    }
});

// @route   POST /api/projects
// @desc    Create new project (supports White-Label NDA mode)
// @access  Private/Admin
router.post('/', [authenticate, isAdmin], [
    body('title').notEmpty().withMessage('Title is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('thumbnail').notEmpty().withMessage('Thumbnail is required')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const payload = { ...req.body };
        if (!payload.client && payload.isWhiteLabel) {
            payload.client = 'Confidencial (NDA)';
        }

        const project = new Project(payload);
        await project.save();

        res.status(201).json({ success: true, message: 'Project created successfully', data: project });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error creating project', error: error.message });
    }
});

// @route   PUT /api/projects/:id
// @desc    Update project
// @access  Private/Admin
router.put('/:id', [authenticate, isAdmin], async (req, res) => {
    try {
        const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
        res.json({ success: true, message: 'Project updated successfully', data: project });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error updating project', error: error.message });
    }
});

// @route   DELETE /api/projects/:id
// @desc    Delete project
// @access  Private/Admin
router.delete('/:id', [authenticate, isAdmin], async (req, res) => {
    try {
        const project = await Project.findByIdAndDelete(req.params.id);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
        res.json({ success: true, message: 'Project deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error deleting project', error: error.message });
    }
});

export default router;
