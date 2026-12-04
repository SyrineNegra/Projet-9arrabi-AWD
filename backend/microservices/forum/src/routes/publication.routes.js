const router = require('express').Router();
const ctrl = require('../controllers/publicationController');

/**
 * @openapi
 * /api/forum/publications:
 *   get:
 *     summary: Liste des publications
 *     description: Retourne toutes les publications.
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/', ctrl.getAll);

/**
 * @openapi
 * /api/forum/publications/{id}:
 *   get:
 *     summary: Détails d'une publication
 *     description: Retourne une publication par ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: OK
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
 */
router.post('/', ctrl.create);

/**
 * @openapi
 * /api/forum/publications/{id}:
 *   put:
 *     summary: Modifier une publication
 *     description: Met à jour une publication par ID.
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
 *       404:
 *         description: Introuvable
 */
router.put('/:id', ctrl.update);

/**
 * @openapi
 * /api/forum/publications/{id}:
 *   delete:
 *     summary: Supprimer une publication
 *     description: Supprime une publication par ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Supprimée
 *       404:
 *         description: Introuvable
 */
router.delete('/:id', ctrl.remove);

module.exports = router;