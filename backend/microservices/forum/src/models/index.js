const sequelize = require('../config/db');
const Publication = require('./publication.model');
const Commentaire = require('./commentaire.model');

Publication.hasMany(Commentaire, { foreignKey: 'publicationId', as: 'commentaires' });
Commentaire.belongsTo(Publication, { foreignKey: 'publicationId', as: 'publication' });

module.exports = { sequelize, Publication, Commentaire };