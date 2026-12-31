/**
 * @module controllers/hipolabsUniversitiesProxy
 * @description Server-side proxy for querying HipoLabs universities by country over HTTPS/HTTP.
 */
// const fetch = require('node-fetch');
const axios = require('axios');

exports.universitiesProxy = async (req, res) => {
  const { country } = req.query;
  if (typeof country !== 'string' || !country.trim()) {
    return res.status(400).json({ error: 'Valid country query parameter is required' });
  }
  try {
    const response = await axios.get('http://universities.hipolabs.com/search', {
      params: { country: country.trim() },
    });
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch universities' });
  }
};
