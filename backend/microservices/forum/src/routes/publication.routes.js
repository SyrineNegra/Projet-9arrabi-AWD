const router = require('express').Router();
const ctrl = require('../controllers/publicationController');

/**
 * @openapi
 * /api/forum/publications:
 *   get:
 *     summary: Get all publications
 *     description: Returns the list of all publications.
 *     responses:
 *       200:
 *         description: List of publications retrieved
 */
router.get('/', ctrl.getAll);

/**
 * @openapi
 * /api/forum/publications/{id}:
 *   get:
 *     summary: Get publication by ID
 *     description: Returns a single publication by its ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Publication found
 *       404:
 *         description: Publication not found
 */
router.get('/:id', ctrl.getById);

/**
 * @openapi
 * /api/forum/publications:
 *   post:
 *     summary: Create publication
 *     description: Creates a new publication.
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
 *         description: Publication created
 */
router.post('/', ctrl.create);

/**
 * @openapi
 * /api/forum/publications/{id}:
 *   put:
 *     summary: Update publication
 *     description: Updates an existing publication by ID.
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
 *         description: Publication updated
 *       404:
 *         description: Publication not found
 */
router.put('/:id', ctrl.update);

/**
 * @openapi
 * /api/forum/publications/{id}:
 *   delete:
 *     summary: Delete publication
 *     description: Deletes a publication by ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Publication deleted
 *       404:
 *         description: Publication not found
 */
router.delete('/:id', ctrl.remove);

module.exports = router;