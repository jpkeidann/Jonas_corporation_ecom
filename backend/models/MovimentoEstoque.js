const { DataTypes } = require('sequelize')
const db = require('../db/conn')
const MovimentoEstoque = db.define('movimentoEstoque', {
    codMovimento: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    idProduto: { type: DataTypes.INTEGER, allowNull: false },
    idUsuario: { type: DataTypes.INTEGER, allowNull: false },
    idPedido: { type: DataTypes.INTEGER, allowNull: true },
    tipo: { type: DataTypes.ENUM('ENTRADA', 'SAIDA'), allowNull: false },
    quantidade: { type: DataTypes.INTEGER, allowNull: false },
    motivo: { type: DataTypes.STRING(255), allowNull: false },
    dataMovimento: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, { timestamps: false, tableName: 'movimentos_estoque' })
module.exports = MovimentoEstoque
