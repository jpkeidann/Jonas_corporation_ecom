const { Op } = require('sequelize')
const Produto = require('../models/Produto')
const Categoria = require('../models/Categoria')
const Estoque = require('../models/Estoque')
const { inteiro } = require('../utils/helpers')
async function listar(req,res){
    try{
        const where={}
        const termo=req.params.nome || req.query.nome
        if(termo)where.nome={[Op.like]:`%${termo}%`}
        if(req.query.idCategoria){const id=inteiro(req.query.idCategoria,1);if(!id)return res.status(400).json({message:'Categoria inválida.'});where.idCategoria=id}
        where.ativo=true
        const dados=await Produto.findAll({where,include:[{model:Estoque,as:'estoque'}],order:[['nome','ASC']]})
        return res.json(dados)
    }catch(e){console.error(e);return res.status(500).json({message:'Não foi possível listar os produtos.'})}
}
async function listarAdmin(req,res){try{return res.json(await Produto.findAll({include:[{model:Estoque,as:'estoque'}],order:[['nome','ASC']]}))}catch(e){console.error(e);return res.status(500).json({message:'Não foi possível listar os produtos.'})}}
async function buscarPorCod(req,res){try{const d=await Produto.findByPk(req.params.id,{include:[{model:Estoque,as:'estoque'}]});return d?res.json(d):res.status(404).json({message:'Produto não encontrado.'})}catch(e){return res.status(500).json({message:'Erro ao buscar produto.'})}}
async function cadastrar(req,res){
    const b=req.body||{},cat=inteiro(b.idCategoria,1),preco=Number(b.preco),qi=inteiro(b.quantidade_inicial??0,0),qm=inteiro(b.quantidade_minima??0,0)
    if(!cat||!String(b.nome||'').trim()||!Number.isFinite(preco)||preco<0||qi===null||qm===null)return res.status(400).json({message:'Informe categoria, nome, preço e quantidades válidas.'})
    try{
        const criado=await require('../db/conn').transaction(async t=>{
            if(!await Categoria.findByPk(cat,{transaction:t}))throw Object.assign(new Error('Categoria não encontrada.'),{status:404})
            const p=await Produto.create({idCategoria:cat,nome:b.nome.trim(),descricao:b.descricao||null,preco,imagem_url:b.imagem_url||null,ativo:true},{transaction:t})
            await Estoque.create({idProduto:p.codProduto,quantidade_atual:qi,quantidade_minima:qm},{transaction:t})
            return p
        })
        return res.status(201).json(criado)
    }catch(e){console.error(e);return res.status(e.status||500).json({message:e.message||'Não foi possível cadastrar o produto.'})}
}
async function salvar(req,res,parcial){
    const b=req.body||{},v={}
    for(const k of ['idCategoria','nome','descricao','preco','imagem_url','ativo'])if(b[k]!==undefined)v[k]=b[k]
    if(!parcial&&(!v.idCategoria||!v.nome||v.preco===undefined))return res.status(400).json({message:'Informe categoria, nome e preço.'})
    if(v.idCategoria!==undefined&& !inteiro(v.idCategoria,1))return res.status(400).json({message:'Categoria inválida.'})
    if(v.preco!==undefined&&(!Number.isFinite(Number(v.preco))||Number(v.preco)<0))return res.status(400).json({message:'Preço inválido.'})
    if(v.nome!==undefined&&(!String(v.nome).trim()||String(v.nome).length>100))return res.status(400).json({message:'Nome inválido.'})
    try{const p=await Produto.findByPk(req.params.id);if(!p)return res.status(404).json({message:'Produto não encontrado.'});await p.update(v);return res.json(p)}catch(e){console.error(e);return res.status(500).json({message:'Não foi possível atualizar o produto.'})}
}
const atualizar=(req,res)=>salvar(req,res,false),atualizarParcial=(req,res)=>salvar(req,res,true)
async function excluir(req,res){try{const p=await Produto.findByPk(req.params.id);if(!p)return res.status(404).json({message:'Produto não encontrado.'});const Item=require('../models/ItemPedido');if(await Item.count({where:{idProduto:p.codProduto}}))return res.status(409).json({message:'Produto já vendido não pode ser excluído. Desative-o.'});await p.destroy();return res.json({message:'Produto excluído.'})}catch(e){console.error(e);return res.status(500).json({message:'Não foi possível excluir o produto.'})}}
async function buscarPorNome(req,res){ return listar(req,res) }
module.exports={cadastrar,listar,listarAdmin,buscarPorCod,buscarPorNome,excluir,atualizar,atualizarParcial}
