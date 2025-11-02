const { body, param, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

const isValidUrl = (url) => {
  try {
    const parsedUrl = new URL(url);
    const validProtocols = ['http:', 'https:', 'rtsp:', 'rtmp:'];
    return validProtocols.includes(parsedUrl.protocol);
  } catch {
    return false;
  }
};

const sanitizeUrl = (url) => {
  if (!url || typeof url !== 'string') {
    throw new Error('Invalid URL');
  }
  
  url = url.trim();
  
  if (!isValidUrl(url)) {
    throw new Error('Invalid URL format');
  }
  
  const parsedUrl = new URL(url);
  
  if (parsedUrl.protocol === 'rtsp:' || parsedUrl.protocol === 'rtmp:') {
    const allowedPorts = [554, 1935, 5000, 8554];
    const port = parsedUrl.port ? parseInt(parsedUrl.port) : (parsedUrl.protocol === 'rtsp:' ? 554 : 1935);
    
    if (!allowedPorts.includes(port)) {
      throw new Error(`Invalid port ${port}. Allowed ports: ${allowedPorts.join(', ')}`);
    }
  }
  
  if (parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:') {
    const allowedPorts = [80, 443, 8080, 8888, 5000];
    const port = parsedUrl.port ? parseInt(parsedUrl.port) : (parsedUrl.protocol === 'https:' ? 443 : 80);
    
    if (!allowedPorts.includes(port)) {
      throw new Error(`Invalid HTTP/HTTPS port ${port}. Allowed ports: ${allowedPorts.join(', ')}`);
    }
  }
  
  if (parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1') {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Localhost URLs not allowed in production');
    }
  }
  
  return url;
};

const validateHlsUrl = (url) => {
  if (!url || typeof url !== 'string') {
    throw new Error('Invalid HLS URL');
  }
  
  url = url.trim();
  
  if (!url.endsWith('.m3u8') && !url.endsWith('.flv')) {
    throw new Error('HLS URL must end with .m3u8 or .flv');
  }
  
  return sanitizeUrl(url);
};

const cameraValidators = {
  create: [
    body('name').trim().notEmpty().isLength({ min: 1, max: 100 }).withMessage('Name must be 1-100 characters'),
    body('location').optional().trim().isLength({ max: 200 }).withMessage('Location must be max 200 characters'),
    body('rtspUrl').trim().notEmpty().custom((value) => {
      sanitizeUrl(value);
      return true;
    }).withMessage('Invalid RTSP URL'),
    body('streamMode').optional().isIn(['local', 'vps']).withMessage('Stream mode must be local or vps'),
    body('vpsStreamUrl').optional().custom((value, { req }) => {
      if (req.body.streamMode === 'vps' && value) {
        validateHlsUrl(value);
      }
      return true;
    }).withMessage('Invalid VPS stream URL'),
    body('vpsPushEndpoint').optional().trim().isLength({ max: 500 }).withMessage('VPS push endpoint too long'),
    handleValidationErrors
  ],
  update: [
    param('id').trim().notEmpty().matches(/^[a-zA-Z0-9_-]+$/).withMessage('Invalid camera ID'),
    body('name').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Name must be 1-100 characters'),
    body('location').optional().trim().isLength({ max: 200 }).withMessage('Location must be max 200 characters'),
    body('rtspUrl').optional().trim().custom((value) => {
      if (value) sanitizeUrl(value);
      return true;
    }).withMessage('Invalid RTSP URL'),
    body('streamMode').optional().isIn(['local', 'vps']).withMessage('Stream mode must be local or vps'),
    body('vpsStreamUrl').optional().custom((value) => {
      if (value) validateHlsUrl(value);
      return true;
    }).withMessage('Invalid VPS stream URL'),
    body('vpsPushEndpoint').optional().trim().isLength({ max: 500 }).withMessage('VPS push endpoint too long'),
    handleValidationErrors
  ],
  delete: [
    param('id').trim().notEmpty().matches(/^[a-zA-Z0-9_-]+$/).withMessage('Invalid camera ID'),
    handleValidationErrors
  ]
};

const streamValidators = {
  start: [
    body('cameraId').trim().notEmpty().matches(/^[a-zA-Z0-9_-]+$/).withMessage('Invalid camera ID'),
    handleValidationErrors
  ],
  stop: [
    body('cameraId').trim().notEmpty().matches(/^[a-zA-Z0-9_-]+$/).withMessage('Invalid camera ID'),
    handleValidationErrors
  ]
};

const recordingValidators = {
  start: [
    body('cameraId').trim().notEmpty().matches(/^[a-zA-Z0-9_-]+$/).withMessage('Invalid camera ID'),
    body('rtspUrl').trim().notEmpty().custom((value) => {
      sanitizeUrl(value);
      return true;
    }).withMessage('Invalid RTSP URL'),
    body('cameraName').trim().notEmpty().isLength({ min: 1, max: 100 }).withMessage('Camera name must be 1-100 characters'),
    handleValidationErrors
  ],
  stop: [
    body('cameraId').trim().notEmpty().matches(/^[a-zA-Z0-9_-]+$/).withMessage('Invalid camera ID'),
    handleValidationErrors
  ]
};

module.exports = {
  cameraValidators,
  streamValidators,
  recordingValidators,
  sanitizeUrl,
  validateHlsUrl,
  isValidUrl,
  handleValidationErrors
};
