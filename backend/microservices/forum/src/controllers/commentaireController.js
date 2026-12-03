const { Commentaire, Publication } = require('../models');

exports.getAll = async (req, res) => {
  const where = req.query.publicationId ? { publicationId: req.query.publicationId } : {};
  const coms = await Commentaire.findAll({ where });
  res.status(200).json(coms);
};

exports.getById = async (req, res) => {
  const com = await Commentaire.findByPk(req.params.id);
  if (!com) return res.status(404).json({ message: 'Commentaire not found' });
  res.status(200).json(com);
};

exports.create = async (req, res) => {
  const { description, image, publicationId } = req.body;
  if (publicationId !== undefined && publicationId !== null) {
    const pub = await Publication.findByPk(publicationId);
    if (!pub) return res.status(404).json({ message: 'Publication not found' });
  }
  const com = await Commentaire.create({
    description,
    image: image ?? null,
    publicationId: publicationId ?? null
  });
  res.status(200).json(com);
};

exports.update = async (req, res) => {
  const com = await Commentaire.findByPk(req.params.id);
  if (!com) return res.status(404).json({ message: 'Commentaire not found' });
  await com.update(req.body);
  res.status(200).json(com);
};

exports.remove = async (req, res) => {
  const com = await Commentaire.findByPk(req.params.id);
  if (!com) return res.status(404).json({ message: 'Commentaire not found' });
  await com.destroy();
  res.status(200).json({ deleted: true });
};