const router = require('express').Router();
const ctrl = require('../controllers/commentaireController');
const moderate = require('../middlewares/moderation');

/**
 * @openapi
 * /api/forum/commentaire:
 *   get:
 *     summary: Liste des commentaires
 *     description: Retourne les commentaires (filtre optionnel par publicationId).
 *     parameters:
 *       - in: query
 *         name: publicationId
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/', ctrl.getAll);

/**
 * @openapi
 * /api/forum/commentaire/{id}:
 *   get:
 *     summary: Détails d'un commentaire
 *     description: Retourne un commentaire par ID.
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
 * /api/forum/commentaire:
 *   post:
 *     summary: Créer un commentaire
 *     description: Ajoute un commentaire.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               description:
 *                 type: string
 *               image:
 *                 type: string
 *               publicationId:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Créé
 *       404:
 *         description: Publication introuvable
 */
router.post('/', moderate, ctrl.create);

/**
 * @openapi
 * /api/forum/commentaire/{id}:
 *   put:
 *     summary: Modifier un commentaire
 *     description: Met à jour un commentaire par ID.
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
 *               description:
 *                 type: string
 *               image:
 *                 type: string
 *     responses:
 *       200:
 *         description: Mis à jour
 *       404:
 *         description: Introuvable
 */
router.put('/:id', moderate, ctrl.update);

/**
 * @openapi
 * /api/forum/commentaire/{id}:
 *   delete:
 *     summary: Supprimer un commentaire
 *     description: Supprime un commentaire par ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Supprimé
 *       404:
 *         description: Introuvable
 */
router.delete('/:id', ctrl.remove);

module.exports = router;