const { Publication } = require('../models');

exports.getAll = async (req, res) => {
  const pubs = await Publication.findAll();
  res.status(200).json(pubs);
};

exports.getById = async (req, res) => {
  const pub = await Publication.findByPk(req.params.id);
  if (!pub) return res.status(404).json({ message: 'Publication not found' });
  res.status(200).json(pub);
};

exports.create = async (req, res) => {
  const { titre, description, imageP, categorie, nombre_likes } = req.body;
  const pub = await Publication.create({
    titre,
    description,
    imageP: imageP ?? null,
    categorie,
    nombre_likes: nombre_likes ?? 0
  });
  res.status(200).json(pub);
};

exports.update = async (req, res) => {
  const pub = await Publication.findByPk(req.params.id);
  if (!pub) return res.status(404).json({ message: 'Publication not found' });
  await pub.update(req.body);
  res.status(200).json(pub);
};

exports.remove = async (req, res) => {
  const pub = await Publication.findByPk(req.params.id);
  if (!pub) return res.status(404).json({ message: 'Publication not found' });
  await pub.destroy();
  res.status(200).json({ deleted: true });
};