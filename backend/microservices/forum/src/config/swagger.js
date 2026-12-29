const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');

const KEYCLOAK_BASE =
    process.env.KEYCLOAK_ISSUER || 'http://localhost:8180/realms/9arrabi_Realm';

module.exports = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Forum API',
      version: '1.0.0',
      description: 'API Publications et Commentaires - 9arrabi',
    },
    // URL relative : marche sur 8085 (gateway) comme sur 8199 (direct)
    servers: [{ url: '/', description: 'Serveur courant' }],
    components: {
      securitySchemes: {
        keycloak_oauth2: {
          type: 'oauth2',
          description: 'Keycloak OAuth2 - Gateway',
          flows: {
            authorizationCode: {
              authorizationUrl: `${KEYCLOAK_BASE}/protocol/openid-connect/auth`,
              tokenUrl: `${KEYCLOAK_BASE}/protocol/openid-connect/token`,
              scopes: {
                openid: 'OpenID Connect',
                profile: 'User profile',
                email: 'User email',
              },
            },
          },
        },
      },
    },
    security: [{ keycloak_oauth2: [] }],
  },
  apis: [path.join(__dirname, '../routes/*.js').replace(/\\/g, '/')],
});