const fs = require('fs');
const path = require('path');
const perplexity = require('../config/perplexityConfig');
const promptTemplate = require('./prompt');

module.exports = async function analyzeImagesWithPerplexity(imagePaths) {
  const imagesData = imagePaths.map(imgPath => {
    const b64 = fs.readFileSync(path.resolve(imgPath), { encoding: 'base64' });
    return `data:image/jpeg;base64,${b64}`;
  });

  const content = [
    { type: 'text', text: promptTemplate },
    ...imagesData.map(uri => ({
      type: 'image_url',
      image_url: { url: uri }
    }))
  ];

  const requestBody = {
    model: 'sonar-pro',
    messages: [{ role: 'user', content }],
    max_tokens: 4096
  };

  try {
    const response = await perplexity.post('/chat/completions', requestBody);
    let raw = response.data.choices[0].message.content;

    // Try to parse JSON safely
    try {
      return JSON.parse(raw);
    } catch (e) {
      console.warn("⚠️ Perplexity response was not clean JSON. Attempting to fix...");
      // Remove markdown fences/backticks if any
      raw = raw.replace(/```json|```/g, '').trim();
      return JSON.parse(raw);
    }
  } catch (error) {
    console.error('Perplexity API Error:', error.response?.data || error.message);
    throw new Error('Failed to analyze images with Perplexity.');
  }
};
