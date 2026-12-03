const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Publication = sequelize.define('Publication', {
  id: { type: DataTypes.BIGINT, autoIncrement: true, primaryKey: true },
  titre: { type: DataTypes.STRING },
  description: { type: DataTypes.TEXT },
  imageP: { type: DataTypes.STRING },
  categorie: { type: DataTypes.STRING },
  nombre_likes: { type: DataTypes.INTEGER, defaultValue: 0 }
}, { tableName: 'publications', timestamps: false });

module.exports = Publication;