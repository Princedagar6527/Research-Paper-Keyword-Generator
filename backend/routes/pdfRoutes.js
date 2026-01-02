const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { extractTextFromPDF, preprocessText } = require('../utils/pdfProcessor');
const { extractKeywords, extractBigrams } = require('../utils/keywordExtractor');
const Document = require('../models/Document');

const router = express.Router();

const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = './uploads';
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueName + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed!'), false);
    }
  }
});

router.post('/upload', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'No PDF file uploaded' 
      });
    }

    const pdfData = await extractTextFromPDF(req.file.path);
    const cleanedText = preprocessText(pdfData.text);
    const keywords = extractKeywords(cleanedText, 15);
    const bigrams = extractBigrams(pdfData.text, 5);
    const allKeywords = [...keywords, ...bigrams];
    
    const document = new Document({
      filename: req.file.originalname,
      filepath: req.file.path,
      keywords: allKeywords,
      metadata: pdfData.metadata,
      pageCount: pdfData.numPages,
      textLength: pdfData.text.length
    });
    
    await document.save();
    
    res.json({
      success: true,
      documentId: document._id,
      keywords: allKeywords,
      metadata: pdfData.metadata,
      pageCount: pdfData.numPages
    });
    
  } catch (error) {
    console.error('Error processing PDF:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ 
        success: false, 
        message: 'Document not found' 
      });
    }
    res.json({ success: true, document });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id/keywords', async (req, res) => {
  try {
    const { keywords } = req.body;
    const document = await Document.findByIdAndUpdate(
      req.params.id,
      { keywords, updatedAt: Date.now() },
      { new: true }
    );
    res.json({ success: true, document });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
