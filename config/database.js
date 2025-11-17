const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL || 'postgres://avnadmin:AVNS_zdKvnHI-nocI1vbCI-Y@code-push-apptile-f89e.d.aivencloud.com:15803/defaultdb';

const pool = new Pool({
  connectionString,
  ssl: {
    rejectUnauthorized: false,
  },
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

module.exports = pool;
