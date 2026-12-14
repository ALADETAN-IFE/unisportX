// const fetch = require('node-fetch');
const axios = require('axios');

exports.universitiesProxy = async (req, res) => {
  const { country } = req.query;
<<<<<<< HEAD
  if (typeof country !== 'string' || !country.trim()) {
    return res.status(400).json({ error: 'Valid country query parameter is required' });
  }
  try {
    const response = await axios.get('http://universities.hipolabs.com/search', {
      params: { country: country.trim() },
    });
=======
  try {
    // const response = await fetch(`http://universities.hipolabs.com/search?country=${encodeURIComponent(country)}`);
    // const data = await response.json();
    // res.json(data);
    // const response = await axios.get(`http://universities.hipolabs.com/search`, {
    //   params: { country }
    // });
    const response = await axios.get(`http://universities.hipolabs.com/search?country=${country}`);
>>>>>>> 232ac7ef58846b550560931e2637a6aeacd4ec6c
    console.log("country:", country)
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch universities' });
  }
};
