import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || '4000';

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/version', (_req, res) => {
  res.json({ service: 'weatherpulse-backend', version: '0.1.0' });
});

// Заглушка для будущего прокси погоды
app.get('/api/ping', (_req, res) => {
  res.json({ message: 'pong' });
});

// Простое кэширование в памяти (TTL 10 минут)
interface CacheEntry { data: any; expires: number; }
const weatherCache = new Map<string, CacheEntry>();
const WEATHER_TTL_MS = 10 * 60 * 1000;

// /api/weather/:location прокси к WeatherAPI current.json
app.get('/api/weather/:location', async (req, res) => {
  const location = req.params.location;
  const apiKey = process.env.WEATHER_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'WEATHER_API_KEY not configured' });
  }

  const cacheKey = location.toLowerCase();
  const now = Date.now();
  const cached = weatherCache.get(cacheKey);
  if (cached && cached.expires > now) {
    return res.json({ source: 'cache', ...cached.data });
  }

  try {
    const { data } = await axios.get('https://api.weatherapi.com/v1/current.json', {
      params: { key: apiKey, q: location, aqi: 'no' }
    });
    const simplified = {
      location: data.location?.name,
      country: data.location?.country,
      localtime: data.location?.localtime,
      temp_c: data.current?.temp_c,
      temp_f: data.current?.temp_f,
      condition: data.current?.condition?.text,
      icon: data.current?.condition?.icon,
      wind_kph: data.current?.wind_kph,
      wind_mph: data.current?.wind_mph,
      humidity: data.current?.humidity,
      pressure_mb: data.current?.pressure_mb,
    };
    weatherCache.set(cacheKey, { data: simplified, expires: now + WEATHER_TTL_MS });
    res.json({ source: 'api', ...simplified });
  } catch (e: any) {
    console.error('Weather proxy error:', e?.message);
    res.status(502).json({ error: 'Failed to fetch weather', details: e?.message });
  }
});

app.listen(Number(PORT), () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
