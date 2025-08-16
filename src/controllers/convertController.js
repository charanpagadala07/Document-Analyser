const fs = require('fs');
const path = require('path');
const { v4: uuid } = require('uuid');
const { convert } = require('pdf-poppler');
const analyzeImagesWithPerplexity = require('../services/perplexityAnalyzer');
const rimraf = require('rimraf'); // npm install rimraf

exports.handlePDFConversion = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No PDF uploaded.' });
  }

  const inputPath = req.file.path;
  const outputDir = path.join('output', uuid());
  fs.mkdirSync(outputDir, { recursive: true });

  const options = {
    format: 'jpeg',
    out_dir: outputDir,
    out_prefix: path.parse(req.file.filename).name,
    page: null
  };

  try {
    // Convert PDF -> images
    await convert(inputPath, options);

    const imagePaths = fs.readdirSync(outputDir)
      .filter(file => file.toLowerCase().endsWith('.jpg'))
      .map(file => path.join(outputDir, file));

    if (imagePaths.length === 0) {
      return res.status(500).json({ error: 'PDF conversion failed, no images produced.' });
    }

    // Analyze images with Perplexity
    const perplexityResponse = await analyzeImagesWithPerplexity(imagePaths);

    res.json({ extracted_text: perplexityResponse });
  } catch (err) {
    console.error('Conversion or Analysis Error:', err);
    res.status(500).json({ error: 'Failed to process PDF', details: err.message });
  } finally {
    // Clean up uploaded PDF and generated images
    try { fs.unlinkSync(inputPath); } catch {}
    try { rimraf.sync(outputDir); } catch {}
  }
};
