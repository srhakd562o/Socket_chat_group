const { Sequelize } = require('sequelize');
const dbConfig = require('./db.config');

const sequelize = new Sequelize(dbConfig.DB, dbConfig.USER, dbConfig.PASSWORD, {
  host: dbConfig.HOST,
  dialect: dbConfig.dialect,
  logging: false, // Disable SQL logging; set to console.log for debugging
  pool: {
    max: 5,       // Maximum number of connections
    min: 0,       // Minimum number of connections
    acquire: 30000, // Max time (ms) to try getting connection before throwing error
    idle: 10000     // Max time (ms) a connection can be idle before being released
  },
  retry: {
    max: 3 // Retry failed queries up to 3 times
  },
  define: {
    timestamps: false // Disable automatic createdAt/updatedAt
  }
});

module.exports = sequelize;
