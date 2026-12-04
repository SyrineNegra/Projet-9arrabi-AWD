const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const publicationRoutes = require('./routes/publication.routes');
const commentaireRoutes = require('./routes/commentaire.routes');

const app = express();

app.use(cors({
    origin: ['http://localhost:8085', 'http://localhost:8099'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());

app.get('/v3/api-docs', (req, res) => {
    res.json(swaggerSpec);
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/forum/publications', publicationRoutes);
app.use('/api/forum/commentaire', commentaireRoutes);

module.exports = app;