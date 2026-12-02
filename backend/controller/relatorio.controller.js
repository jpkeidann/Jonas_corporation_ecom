const { QueryTypes } = require('sequelize')
const db = require('../db/conn')
const Estoque = require('../models/Estoque')
const Produto = require('../models/Produto')
async function vendas(req, res) {
    try {
        const meses = Math.min(24, Math.max(1, Number(req.query.meses) || 12))
        const porCategoria = await db.query(`SELECT c.nome AS categoria, SUM(ip.valorTotalItem) AS faturamento FROM itens_pedidos ip JOIN produtos p ON p.codProduto=ip.idProduto JOIN categorias c ON c.codCategoria=p.idCategoria JOIN pedidos pe ON pe.codPedido=ip.idPedido WHERE pe.status <> 'CANCELADO' GROUP BY c.codCategoria,c.nome ORDER BY faturamento DESC`, { type: QueryTypes.SELECT })
        const mensal = await db.query(`SELECT DATE_FORMAT(dataPedido,'%Y-%m') AS mes, SUM(valorTotal) AS faturamento FROM pedidos WHERE status <> 'CANCELADO' AND dataPedido >= DATE_SUB(CURDATE(), INTERVAL ${meses} MONTH) GROUP BY DATE_FORMAT(dataPedido,'%Y-%m') ORDER BY mes`, { type: QueryTypes.SELECT })
        return res.json({ vendasPorCategoria: porCategoria, faturamentoMensal: mensal })
    } catch (err) { console.error(err); return res.status(500).json({ message: 'Não foi possível gerar o relatório de vendas.' }) }
}
async function estoque(req, res) {
    try {
        const dados = await Estoque.findAll({ include: [{ model: Produto, as: 'produtoEstoque', attributes: ['nome'] }] })
        return res.json({ estoquePorProduto: dados.map(x => ({ produto: x.produtoEstoque?.nome || `Produto ${x.idProduto}`, quantidade: x.quantidade_atual, minimo: x.quantidade_minima })) })
    } catch (err) { console.error(err); return res.status(500).json({ message: 'Não foi possível gerar o relatório de estoque.' }) }
}
module.exports = { vendas, estoque }
