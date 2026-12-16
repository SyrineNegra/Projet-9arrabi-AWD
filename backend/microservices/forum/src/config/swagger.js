const swaggerJsdoc = require('swagger-jsdoc');

module.exports = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'Forum API', version: '1.0.0' },
    servers: [{ url: 'http://localhost:8099' }]
  },
  apis: ['./src/routes/*.js']
});