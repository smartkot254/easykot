require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const cameraRoutes = require('./routes/cameras');
const recordingRoutes = require('./routes/recordings');
const authRoutes = require('./routes/auth');
const { generalLimiter } = require('./middleware/rateLimiter');

const app = express();
const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0';

app.set('trust proxy', 1);

const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:5173', 'http://localhost:5000'];

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'SmartKot backend is running' });
});

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "blob:", "http:", "https:"],
      mediaSrc: ["'self'", "blob:", "http:", "https:"],
      connectSrc: ["'self'", "http:", "https:", "ws:", "wss:"]
    }
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

app.use(cors({
  origin: '*',
  credentials: false,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key']
}));

app.use(express.json({ limit: '10mb' }));

app.use('/streams', express.static(path.join(__dirname, 'public/streams')));
app.use('/recordings', express.static(path.join(__dirname, 'recordings')));

app.use('/api/auth', authRoutes);
app.use('/api/cameras', cameraRoutes);
app.use('/api/recordings', recordingRoutes);

const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));

app.get('*', (req, res) => {
  if (!req.path.startsWith('/api') && !req.path.startsWith('/streams') && !req.path.startsWith('/recordings') && !req.path.startsWith('/health')) {
    const indexPath = path.join(distPath, 'index.html');
    if (require('fs').existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      res.status(404).json({ error: 'Frontend not built. Run npm run build first.' });
    }
  }
});

app.listen(PORT, HOST, () => {
  console.log(`SmartKot server running on http://${HOST}:${PORT}`);
});
