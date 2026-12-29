const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const publicationRoutes = require('./routes/publication.routes');
const commentaireRoutes = require('./routes/commentaire.routes');
const { requireAuth } = require('./middlewares/keycloakAuth');

const app = express();

app.use(cors({
    origin: [
        'http://localhost:8085',
        'http://127.0.0.1:8085',
        'http://localhost:8199',
        'http://127.0.0.1:8199',
    ],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
const SPEC_URL = '/forum/v3/api-docs';
const UI_URL = '/forum/swagger-ui/index.html';

const uiOptions = {
    explorer: true,
    swaggerUrl: SPEC_URL,
    swaggerOptions: {
        url: SPEC_URL,
        oauth: {
            clientId: process.env.KEYCLOAK_SWAGGER_CLIENT_ID || '9arrabi-web',
            usePkceWithAuthorizationCodeGrant: true,
        },
    },
};
const uiHtml = swaggerUi.generateHTML(null, uiOptions);

app.get([SPEC_URL, '/v3/api-docs'], (req, res) => res.json(swaggerSpec));

app.get('/forum/api-docs', (req, res) => res.redirect(UI_URL));

app.get(['/forum/swagger-ui', UI_URL], (req, res) => {
    if (req.path === '/forum/swagger-ui') return res.redirect(UI_URL);
    res.send(uiHtml);
});
app.use('/forum/swagger-ui', swaggerUi.serveFiles(null, uiOptions));

app.use('/api/forum', requireAuth);

app.use('/api/forum/publications', publicationRoutes);
app.use('/api/forum/commentaire', commentaireRoutes);

module.exports = app;