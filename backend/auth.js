const jwt = require('jsonwebtoken')
const Usuario = require('./models/Usuario')
const { jwt: cfg } = require('./regras')

const autenticar = async (req, res, next) => {
    const [tipo, token] = String(req.headers.authorization || '').split(' ')
    if (tipo !== 'Bearer' || !token) {
        return res.status(401).json({ message: 'Token não informado! Use Authorization: Bearer <token>' })
    }
    let payload
    try {
        payload = jwt.verify(token, cfg.secret)
    } catch (err) {
        return res.status(401).json({ message: err.name === 'TokenExpiredError' ? 'Token expirado! Faça login novamente.' : 'Token inválido!' })
    }
    try {
        const usuario = await Usuario.findByPk(payload.codUsuario, { attributes: ['codUsuario', 'tipo_usuario'] })
        if (!usuario) return res.status(401).json({ message: 'Usuário do token não existe mais!' })
        req.usuario = { codUsuario: usuario.codUsuario, tipo_usuario: usuario.tipo_usuario }
        return next()
    } catch (err) {
        console.error('Erro ao validar o token', err)
        return res.status(500).json({ message: 'Erro ao validar o token' })
    }
}

const apenasAdmin = (req, res, next) => {
    if (!req.usuario || req.usuario.tipo_usuario !== 'ADMIN') {
        return res.status(403).json({ message: 'Acesso restrito a administradores!' })
    }
    return next()
}
module.exports = { autenticar, apenasAdmin }
