const natural = require('natural');
const TfIdf = natural.TfIdf;
const tokenizer = new natural.WordTokenizer();
const stopwords = require('stopwords').english;

function extractKeywords(text, topN = 15) {
  const tokens = tokenizer.tokenize(text.toLowerCase());
  
  const filteredTokens = tokens.filter(token => 
    !stopwords.includes(token) && 
    token.length > 3 &&
    /^[a-z]+$/.test(token)
  );
  
  const cleanedText = filteredTokens.join(' ');
  const tfidf = new TfIdf();
  tfidf.addDocument(cleanedText);
  
  const keywords = [];
  tfidf.listTerms(0).slice(0, topN * 2).forEach(item => {
    if (item.term.length > 3 && item.tfidf > 0.1) {
      keywords.push({
        keyword: item.term,
        score: parseFloat(item.tfidf.toFixed(4)),
        rank: keywords.length + 1
      });
    }
  });
  
  return keywords.slice(0, topN);
}

function extractBigrams(text, topN = 5) {
  const NGrams = natural.NGrams;
  const tokens = tokenizer.tokenize(text.toLowerCase());
  const bigrams = NGrams.bigrams(tokens);
  const bigramCounts = {};
  
  bigrams.forEach(bigram => {
    const phrase = bigram.join(' ');
    if (!stopwords.includes(bigram[0]) && !stopwords.includes(bigram[1])) {
      bigramCounts[phrase] = (bigramCounts[phrase] || 0) + 1;
    }
  });
  
  return Object.entries(bigramCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([phrase, count]) => ({
      keyword: phrase,
      frequency: count,
      type: 'bigram'
    }));
}

module.exports = { extractKeywords, extractBigrams };
