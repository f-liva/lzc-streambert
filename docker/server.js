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
    
    // Return mock data when TMDB_API_KEY not configured
    if (!tmdbKey || tmdbKey === 'dummy123') {
      const mockData = getMockData(req.params[0]);
      return res.json(mockData);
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

function getMockData(endpoint) {
  if (endpoint.includes('trending')) {
    return {
      results: [
        { id: 550, title: 'Fight Club', poster_path: '/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg', media_type: 'movie', release_date: '1999-10-15' },
        { id: 278, title: 'The Shawshank Redemption', poster_path: '/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg', media_type: 'movie', release_date: '1994-09-23' },
        { id: 238, title: 'The Godfather', poster_path: '/3bhkrj58Vtu7enYsRolD1fZdja1.jpg', media_type: 'movie', release_date: '1972-03-14' },
        { id: 1399, name: 'Game of Thrones', poster_path: '/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg', media_type: 'tv', first_air_date: '2011-04-17' },
        { id: 66732, name: 'Stranger Things', poster_path: '/49WJfeN0moxb9IPfGn8AIqMGskD.jpg', media_type: 'tv', first_air_date: '2016-07-15' },
      ]
    };
  }
  if (endpoint.includes('search')) {
    return {
      results: [
        { id: 550, title: 'Fight Club', poster_path: '/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg', media_type: 'movie', release_date: '1999-10-15' },
      ]
    };
  }
  if (endpoint.match(/\/movie\/\d+$/)) {
    return {
      id: 550,
      title: 'Fight Club',
      overview: 'An insomniac office worker and a devil-may-care soap maker form an underground fight club.',
      release_date: '1999-10-15',
    };
  }
  if (endpoint.match(/\/tv\/\d+$/)) {
    return {
      id: 1399,
      name: 'Game of Thrones',
      overview: 'Seven noble families fight for control of the mythical land of Westeros.',
      first_air_date: '2011-04-17',
      seasons: [
        { season_number: 1, episode_count: 10 },
        { season_number: 2, episode_count: 10 },
        { season_number: 3, episode_count: 10 },
      ]
    };
  }
  if (endpoint.includes('/season/')) {
    return {
      episodes: [
        { episode_number: 1, name: 'Winter Is Coming' },
        { episode_number: 2, name: 'The Kingsroad' },
        { episode_number: 3, name: 'Lord Snow' },
      ]
    };
  }
  return { results: [] };
}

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

app.listen(PORT, '0.0.0.0', () => {
  console.log(`StreamBert web server running on port ${PORT}`);
  if (!process.env.TMDB_API_KEY) {
    console.warn('WARNING: TMDB_API_KEY not configured - TMDB features will not work');
  }
});