"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const index_js_1 = require("../middleware/index.js");
const cloudinaryService_js_1 = require("../services/cloudinaryService.js");
const router = (0, express_1.Router)();
// Use memory storage — no filesystem writes (required for Vercel serverless)
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        }
        else {
            cb(new Error('Only image files are allowed!'), false);
        }
    },
});
// POST /api/v1/upload
router.post('/', index_js_1.authenticate, upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            res.status(400).json({ success: false, message: 'Please upload an image' });
            return;
        }
        const folder = req.user?.businessId ? `business-${req.user.businessId}` : 'bizhub';
        const imageUrl = await (0, cloudinaryService_js_1.uploadImageBuffer)(req.file.buffer, req.file.mimetype, folder);
        res.json({
            success: true,
            message: 'Image uploaded successfully',
            data: {
                url: imageUrl,
            },
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Image upload failed',
        });
    }
});
exports.default = router;
//# sourceMappingURL=upload.js.map