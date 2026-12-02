const { Op } = require('sequelize')
const Categoria = require('../models/Categoria')
const Produto = require('../models/Produto')
const validar = v => typeof v.nome === 'string' && v.nome.trim().length > 0 && v.nome.trim().length <= 50
async function cadastrar(req,res){
    if(!validar(req.body || {})) return res.status(400).json({message:'Informe um nome de categoria (máx. 50 caracteres).'})
    try { const d=await Categoria.create({nome:req.body.nome.trim(),descricao:req.body.descricao||null}); return res.status(201).json(d) }
    catch(e){ console.error(e); return res.status(500).json({message:'Não foi possível cadastrar a categoria.'}) }
}
async function listar(req,res){ try{return res.json(await Categoria.findAll({order:[['nome','ASC']]}))}catch(e){console.error(e);return res.status(500).json({message:'Não foi possível listar as categorias.'})} }
async function buscarPorCod(req,res){try{const d=await Categoria.findByPk(req.params.id);return d?res.json(d):res.status(404).json({message:'Categoria não encontrada.'})}catch(e){return res.status(500).json({message:'Erro ao buscar categoria.'})}}
async function buscarPorNome(req,res){try{const d=await Categoria.findOne({where:{nome:{[Op.like]:`%${req.params.nome}%`}}});return d?res.json(d):res.status(404).json({message:'Categoria não encontrada.'})}catch(e){return res.status(500).json({message:'Erro ao buscar categoria.'})}}
async function atualizar(req,res){return salvar(req,res,false)}
async function atualizarParcial(req,res){return salvar(req,res,true)}
async function salvar(req,res,parcial){
    const body=req.body||{}
    if(!parcial&&!validar(body))return res.status(400).json({message:'Informe um nome válido.'})
    if(parcial&&body.nome!==undefined&&!validar(body))return res.status(400).json({message:'Nome inválido.'})
    try{const d=await Categoria.findByPk(req.params.id);if(!d)return res.status(404).json({message:'Categoria não encontrada.'});await d.update({...(body.nome!==undefined?{nome:body.nome.trim()}:{}),...(body.descricao!==undefined?{descricao:body.descricao}:{})});return res.json(d)}catch(e){console.error(e);return res.status(500).json({message:'Não foi possível atualizar a categoria.'})}
}
async function excluir(req,res){try{const d=await Categoria.findByPk(req.params.id);if(!d)return res.status(404).json({message:'Categoria não encontrada.'});const n=await Produto.count({where:{idCategoria:d.codCategoria}});if(n)return res.status(409).json({message:'Não é possível excluir uma categoria que possui produtos.'});await d.destroy();return res.json({message:'Categoria excluída.'})}catch(e){console.error(e);return res.status(500).json({message:'Não foi possível excluir a categoria.'})}}
module.exports={cadastrar,listar,buscarPorCod,buscarPorNome,excluir,atualizar,atualizarParcial}
