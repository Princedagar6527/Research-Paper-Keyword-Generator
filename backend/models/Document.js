const mongoose = require('mongoose');

const keywordSchema = new mongoose.Schema({
  keyword: { type: String, required: true },
  score: { type: Number, default: 0 },
  rank: { type: Number },
  type: { type: String, enum: ['single', 'bigram'], default: 'single' },
  edited: { type: Boolean, default: false }
}, { _id: false });

const documentSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  filepath: { type: String, required: true },
  keywords: [keywordSchema],
  metadata: {
    title: String,
    author: String,
    creationDate: Date,
    subject: String
  },
  pageCount: { type: Number, default: 0 },
  textLength: { type: Number, default: 0 },
  uploadDate: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Document', documentSchema);
