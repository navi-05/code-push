const express = require('express');
const cors = require('cors');
const pool = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

app.get('/api/getLatestBundle', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM bundles WHERE is_active = true ORDER BY created_at DESC LIMIT 1'
    );

    if (result.rows.length === 0) {
      return res.json({ success: true, hasUpdate: false, message: 'No bundles available' });
    }

    const bundle = result.rows[0];
    res.json({
      success: true,
      hasUpdate: true,
      bundle: {
        version: bundle.version,
        label: bundle.label,
        description: bundle.description,
        bundleUrl: bundle.bundle_url,
        bundleHash: bundle.bundle_hash,
        bundleSize: bundle.bundle_size,
        isMandatory: false,
        createdAt: bundle.created_at,
      },
    });
  } catch (error) {
    console.error('Error getting latest bundle:', error);
    res.status(500).json({ success: false, error: 'Failed to get latest bundle' });
  }
});

app.post('/api/uploadBundle', async (req, res) => {
  try {
    const { version, label, description, bundleHash, bundleSize, bundleUrl } = req.body;

    if (!version || !label || !bundleHash || !bundleSize || !bundleUrl) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await pool.query(
      `INSERT INTO bundles (version, label, description, bundle_hash, bundle_size, bundle_url)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [version, label, description, bundleHash, bundleSize, bundleUrl]
    );

    res.status(201).json({
      success: true,
      data: {
        id: result.rows[0].id,
        version: result.rows[0].version,
        label: result.rows[0].label,
        createdAt: result.rows[0].created_at,
      },
    });
  } catch (error) {
    console.error('Error uploading bundle:', error);
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/bundles', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM bundles ORDER BY created_at DESC');
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error listing bundles:', error);
    res.status(500).json({ error: 'Failed to list bundles' });
  }
});

app.delete('/api/bundles/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM bundles WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Bundle deleted' });
  } catch (error) {
    console.error('Error deleting bundle:', error);
    res.status(500).json({ error: 'Failed to delete bundle' });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/', (req, res) => {
  res.json({
    name: 'Simple CodePush Server',
    version: '1.0.0',
    endpoints: {
      getLatestBundle: 'GET /api/getLatestBundle',
      uploadBundle: 'POST /api/uploadBundle',
      listBundles: 'GET /api/bundles',
      deleteBundle: 'DELETE /api/bundles/:id',
      health: 'GET /health',
    },
  });
});

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

async function startServer() {
  try {
    console.log('Testing database connection...');
    await pool.query('SELECT NOW()');
    console.log('✓ Database connected');

    app.listen(PORT, () => {
      console.log(`Simple CodePush server running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

