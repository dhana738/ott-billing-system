const mysql = require('mysql2');
require('dotenv').config();

// Create a connection pool (like a queue of database connections)
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
});

// Use promise-based queries (makes code cleaner)
const db = pool.promise();

module.exports = db;