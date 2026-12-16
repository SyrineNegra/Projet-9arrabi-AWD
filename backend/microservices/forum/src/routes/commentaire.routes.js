const router = require('express').Router();
const ctrl = require('../controllers/commentaireController');

/**
 * @openapi
 * /api/forum/commentaire:
 *   get:
 *     summary: Get all commentaires
 *     description: Returns all commentaires, optionally filtered by publicationId.
 *     parameters:
 *       - in: query
 *         name: publicationId
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of commentaires retrieved
 */
router.get('/', ctrl.getAll);

/**
 * @openapi
 * /api/forum/commentaire/{id}:
 *   get:
 *     summary: Get commentaire by ID
 *     description: Returns a single commentaire by its ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Commentaire found
 *       404:
 *         description: Commentaire not found
 */
router.get('/:id', ctrl.getById);

/**
 * @openapi
 * /api/forum/commentaire:
 *   post:
 *     summary: Create commentaire
 *     description: Creates a new commentaire.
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
 *         description: Commentaire created
 *       404:
 *         description: Publication not found
 */
router.post('/', ctrl.create);

/**
 * @openapi
 * /api/forum/commentaire/{id}:
 *   put:
 *     summary: Update commentaire
 *     description: Updates an existing commentaire by ID.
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
 *         description: Commentaire updated
 *       404:
 *         description: Commentaire not found
 */
router.put('/:id', ctrl.update);

/**
 * @openapi
 * /api/forum/commentaire/{id}:
 *   delete:
 *     summary: Delete commentaire
 *     description: Deletes a commentaire by ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Commentaire deleted
 *       404:
 *         description: Commentaire not found
 */
router.delete('/:id', ctrl.remove);

module.exports = router;