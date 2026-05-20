const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0' });
});

// TMDB API proxy
app.get('/api/tmdb/*', async (req, res) => {
  try {
    const tmdbKey = process.env.TMDB_API_KEY;
    if (!tmdbKey) {
      return res.status(500).json({ error: 'TMDB_API_KEY not configured' });
    }
    
    const tmdbUrl = `https://api.themoviedb.org/3${req.params[0]}${req.url.split('?')[1] ? '?' + req.url.split('?')[1] : ''}`;
    const response = await axios.get(tmdbUrl, {
      headers: { 'Authorization': `Bearer ${tmdbKey}` }
    });
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// AniList GraphQL proxy
app.post('/api/anilist', async (req, res) => {
  try {
    const query = req.body.query;
    const variables = req.body.variables;
    
    const response = await axios.post('https://graphql.anilist.co', { query, variables }, {
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
    });
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Stream sources proxy
app.get('/api/stream/:type/:id/:season?/:episode?', async (req, res) => {
  try {
    const { type, id, season, episode } = req.params;
    let streamUrl = '';
    
    // VidSrc.me (main source)
    if (type === 'movie') {
      streamUrl = `https://vidsrc.xyz/embed/movie/${id}`;
    } else if (type === 'tv') {
      streamUrl = `https://vidsrc.xyz/embed/tv/${id}/${season}/${episode}`;
    }
    
    // Return embed URL (client will iframe it)
    res.json({ embedUrl: streamUrl, source: 'vidsrc' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// AllManga anime source (simplified)
app.get('/api/anime/:id/:episode?', async (req, res) => {
  try {
    // AllManga requires complex scraping, returning simplified response
    // In production, would need proper scraper
    res.json({ 
      error: 'AllManga scraping not implemented - use VidSrc for anime too',
      alternative: 'Many anime series are available via TMDB/VidSrc'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Serve SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`StreamBert web server running on port ${PORT}`);
  if (!process.env.TMDB_API_KEY) {
    console.warn('WARNING: TMDB_API_KEY not configured - TMDB features will not work');
  }
});