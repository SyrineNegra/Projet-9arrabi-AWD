const { createRemoteJWKSet, jwtVerify } = require('jose');

const ISSUER = process.env.KEYCLOAK_ISSUER || 'http://localhost:8180/realms/9arrabi_Realm';
const JWKS_URI = new URL(`${ISSUER}/protocol/openid-connect/certs`);
const CLIENT_ID = process.env.KEYCLOAK_CLIENT_ID || 'forum';

const jwks = createRemoteJWKSet(JWKS_URI);

function extractRoles(payload) {
    const realmRoles = payload?.realm_access?.roles ?? [];
    const clientRoles = payload?.resource_access?.[CLIENT_ID]?.roles ?? [];
    const webClientRoles = payload?.resource_access?.['9arrabi-web']?.roles ?? [];
    return [...realmRoles, ...clientRoles, ...webClientRoles].map(r => String(r).toLowerCase());
}

function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ message: 'Missing or invalid Bearer token' });
    }

    jwtVerify(token, jwks, { issuer: ISSUER })
        .then(({ payload }) => {
            req.user = {
                sub: payload.sub,
                email: payload.email,
                username: payload.preferred_username,
                roles: extractRoles(payload),
            };
            next();
        })
        .catch(() => {
            res.status(401).json({ message: 'Invalid or expired Keycloak token' });
        });
}

function requireRole(...allowedRoles) {
    const expected = allowedRoles.map(r => r.toLowerCase());
    return (req, res, next) => {
        const roles = req.user?.roles ?? [];
        const ok = expected.some(role => roles.includes(role));
        if (!ok) {
            return res.status(403).json({ message: 'Forbidden: insufficient role' });
        }
        next();
    };
}

module.exports = { requireAuth, requireRole };