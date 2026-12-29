const router = require('express').Router();
const ctrl = require('../controllers/publicationController');
const moderate = require('../middlewares/moderation');

/**
 * @openapi
 * /api/forum/publications:
 *   get:
 *     summary: Liste des publications
 *     description: Retourne toutes les publications.
 *     security:
 *       - keycloak_oauth2: []
 *     responses:
 *       200:
 *         description: OK
 *       401:
 *         description: Non authentifié
 */
router.get('/', ctrl.getAll);

/**
 * @openapi
 * /api/forum/publications/{id}:
 *   get:
 *     summary: Détails d'une publication
 *     description: Retourne une publication par ID.
 *     security:
 *       - keycloak_oauth2: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: OK
 *       401:
 *         description: Non authentifié
 *       404:
 *         description: Introuvable
 */
router.get('/:id', ctrl.getById);

/**
 * @openapi
 * /api/forum/publications:
 *   post:
 *     summary: Créer une publication
 *     description: Ajoute une publication.
 *     security:
 *       - keycloak_oauth2: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titre:
 *                 type: string
 *               description:
 *                 type: string
 *               imageP:
 *                 type: string
 *               categorie:
 *                 type: string
 *               nombre_likes:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Créée
 *       201:
 *         description: Créée avec succès
 *       401:
 *         description: Non authentifié
 */
router.post('/', moderate, ctrl.create);

/**
 * @openapi
 * /api/forum/publications/{id}:
 *   put:
 *     summary: Modifier une publication
 *     description: Met à jour une publication par ID.
 *     security:
 *       - keycloak_oauth2: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titre:
 *                 type: string
 *               description:
 *                 type: string
 *               imageP:
 *                 type: string
 *               categorie:
 *                 type: string
 *               nombre_likes:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Mis à jour
 *       401:
 *         description: Non authentifié
 *       404:
 *         description: Introuvable
 */
router.put('/:id', moderate, ctrl.update);

/**
 * @openapi
 * /api/forum/publications/{id}:
 *   delete:
 *     summary: Supprimer une publication
 *     description: Supprime une publication par ID.
 *     security:
 *       - keycloak_oauth2: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Effacé avec succès
 *       401:
 *         description: Non authentifié
 *       404:
 *         description: Introuvable
 */
router.delete('/:id', ctrl.remove);

module.exports = router;