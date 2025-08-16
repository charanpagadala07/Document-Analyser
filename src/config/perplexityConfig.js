require('dotenv').config();
const axios = require('axios');

const perplexity = axios.create({
  baseURL: 'https://api.perplexity.ai', // ✅ correct base URL (no /v1)
  headers: {
    'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`,
    'Content-Type': 'application/json'
  }
});

module.exports = perplexity;
