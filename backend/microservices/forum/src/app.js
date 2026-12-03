const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const publicationRoutes = require('./routes/publication.routes');
const commentaireRoutes = require('./routes/commentaire.routes');

const app = express();
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/forum/publications', publicationRoutes);
app.use('/api/forum/commentaire', commentaireRoutes);

module.exports = app;