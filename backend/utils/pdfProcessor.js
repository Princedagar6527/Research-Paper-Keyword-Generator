// utils/pdfProcessor.js
const pdfParse = require('pdf-parse-new');
const fs = require('fs');

function parsePDFDate(pdfDateString) {
  if (!pdfDateString) return null;
  
  try {
    const match = pdfDateString.match(/D:(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/);
    if (match) {
      const [, year, month, day, hour, minute, second] = match;
      return new Date(year, month - 1, day, hour, minute, second);
    }
    return new Date(pdfDateString);
  } catch (error) {
    return null;
  }
}

async function extractTextFromPDF(filePath) {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    
    console.log('📄 Processing PDF...');
    const data = await pdfParse(dataBuffer);
    
    console.log('✅ PDF parsed successfully');
    console.log('Pages:', data.numpages);
    console.log('Text length:', data.text.length);
    console.log('Text preview:', data.text.substring(0, 200));
    
    if (data.text.length === 0) {
      console.warn('⚠️ Warning: No text extracted. PDF might be image-based.');
    }
    
    return {
      text: data.text,
      numPages: data.numpages,
      metadata: {
        title: data.info?.Title || 'Unknown',
        author: data.info?.Author || 'Unknown',
        creationDate: parsePDFDate(data.info?.CreationDate),
        subject: data.info?.Subject || ''
      }
    };
  } catch (error) {
    console.error('PDF processing error:', error);
    throw new Error(`PDF processing failed: ${error.message}`);
  }
}

function preprocessText(text) {
  if (!text) return '';
  text = text.replace(/\s+/g, ' ');
  text = text.replace(/[^a-zA-Z0-9\s-]/g, '');
  return text.toLowerCase().trim();
}

module.exports = { extractTextFromPDF, preprocessText };





