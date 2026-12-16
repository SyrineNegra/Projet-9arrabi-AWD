const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Commentaire = sequelize.define('Commentaire', {
  id: { type: DataTypes.BIGINT, autoIncrement: true, primaryKey: true },
  description: { type: DataTypes.TEXT },
  image: { type: DataTypes.STRING }
}, { tableName: 'commentaires', timestamps: false });

module.exports = Commentaire;