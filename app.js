const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { engine } = require('express-handlebars');

const app = express();
const PORT = 3000;

// Handlebars setup
app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', './views');

// Config
const BEARER_TOKEN = 'testing1234';
const BASIC_USER = 'admin';
const BASIC_PASS = 'password123';

// Static oil price data
const oilData = {
  market: "Global Energy Exchange",
  last_updated: "2026-03-15T12:55:00Z",
  currency: "USD",
  data: [
    { symbol: "WTI", name: "West Texas Intermediate", price: 78.45, change: 0.12 },
    { symbol: "BRENT", name: "Brent Crude", price: 82.30, change: -0.05 },
    { symbol: "NAT_GAS", name: "Natural Gas", price: 2.15, change: 0.02 }
  ]
};

// 1. IP Filtering - only allow localhost
app.use((req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  if (ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1') {
    next();
  } else {
    res.status(403).json({ error: 'Forbidden: IP not allowed' });
  }
});

// 2. CORS - restrict to local development origin
app.use(cors({ origin: 'http://localhost:3000' }));

// 3. Rate Limiting - 10 requests per minute
app.use(rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: 'Too many requests, please try again later.' }
}));

// 4. Bearer Token Auth middleware (used on /api/oil-prices)
function bearerAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (authHeader === `Bearer ${BEARER_TOKEN}`) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized: Invalid or missing Bearer token' });
  }
}

// Basic Auth middleware (used on /dashboard)
function basicAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Basic ')) {
    res.set('WWW-Authenticate', 'Basic realm="Dashboard"');
    return res.status(401).send('Authentication required');
  }
  const [user, pass] = Buffer.from(authHeader.slice(6), 'base64').toString().split(':');
  if (user === BASIC_USER && pass === BASIC_PASS) {
    next();
  } else {
    res.set('WWW-Authenticate', 'Basic realm="Dashboard"');
    res.status(401).send('Invalid credentials');
  }
}

// Routes

// GET /api/oil-prices - Bearer token protected
app.get('/api/oil-prices', bearerAuth, (req, res) => {
  res.json(oilData);
});

// GET /dashboard - Basic Auth protected, renders Handlebars view
app.get('/dashboard', basicAuth, (req, res) => {
  const viewData = {
    ...oilData,
    data: oilData.data.map(item => ({
      ...item,
      changeClass: item.change >= 0 ? 'positive' : 'negative',
      changeDisplay: (item.change >= 0 ? '+' : '') + item.change
    }))
  };
  res.render('dashboard', viewData);
});

// GET /logout - clears Basic Auth session
app.get('/logout', (req, res) => {
  res.set('WWW-Authenticate', 'Basic realm="Dashboard"');
  res.status(401).send('Logged Out. <a href="/dashboard">Login again</a>');
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
