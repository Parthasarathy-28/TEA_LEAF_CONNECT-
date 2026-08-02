const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const { initDB, dbQuery } = require('./config/db');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Initialize DB schema
initDB();

// Welcome / Root API Info Route (Prevents "Cannot GET /" error)
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>TeaLeaf Connect API Server</title>
      <style>
        body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 3rem; text-align: center; }
        .card { max-width: 600px; margin: 0 auto; background: #1e293b; padding: 2.5rem; border-radius: 1.5rem; border: 1px solid #334155; shadow: 0 20px 25px -5px rgba(0,0,0,0.5); }
        h1 { color: #4ade80; margin-bottom: 0.5rem; }
        p { color: #94a3b8; font-size: 0.95rem; }
        a { color: #38bdf8; text-decoration: none; font-weight: bold; }
        a:hover { text-decoration: underline; }
        .badge { display: inline-block; padding: 0.25rem 0.75rem; background: #166534; color: #bbf7d0; border-radius: 9999px; font-size: 0.8rem; font-weight: bold; margin-top: 1rem; }
      </style>
    </head>
    <body>
      <div class="card">
        <h1>🍃 TeaLeaf Connect Backend API</h1>
        <p>The backend REST API server is running smoothly on <code>http://localhost:${PORT}</code></p>
        <span class="badge">STATUS: ONLINE</span>
        <hr style="border-color: #334155; margin: 1.5rem 0;">
        <p>Frontend Application: <a href="http://localhost:3000" target="_blank">http://localhost:3000</a></p>
        <p>Health Check: <a href="/api/health">/api/health</a></p>
        <p>Tea Marketplace Lots: <a href="/api/tea-lots">/api/tea-lots</a></p>
        <p>Public Broadcasts: <a href="/api/broadcasts">/api/broadcasts</a></p>
      </div>
    </body>
    </html>
  `);
});

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tea-lots', require('./routes/teaLots'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/market-prices', require('./routes/marketPrices'));
app.use('/api/weather', require('./routes/weather'));
app.use('/api/reminders', require('./routes/reminders'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/admin', require('./routes/admin'));

// New Workflow Routes
app.use('/api/factories', require('./routes/factories'));
app.use('/api/leaf-sales', require('./routes/leafSales'));
app.use('/api/buyer-purchases', require('./routes/buyerPurchases'));


// Public Broadcasts route
app.get('/api/broadcasts', async (req, res) => {
  try {
    const broadcasts = await dbQuery.all('SELECT * FROM broadcasts ORDER BY created_at DESC LIMIT 10');
    return res.json(broadcasts);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch news & broadcasts.' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'TeaLeaf Connect API server is running smoothly 🍃' });
});

// Auto seed check on server boot
const seedIfEmpty = async () => {
  try {
    const userCount = await dbQuery.get('SELECT COUNT(*) as count FROM users');
    if (userCount && userCount.count === 0) {
      console.log('Database empty. Running seed data generator...');
      const seed = require('./seed');
      await seed.runSeed();
    }
  } catch (err) {
    console.error('Error during auto-seed check:', err.message);
  }
};

setTimeout(seedIfEmpty, 1500);

app.listen(PORT, () => {
  console.log(`🍵 TeaLeaf Connect Backend Server listening on http://localhost:${PORT}`);
});
