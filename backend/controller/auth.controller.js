const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')
const { jwt: cfg } = require('../regras')
const { ehEmail } = require('../utils/helpers')

async function login(req, res) {
    const { email, senha } = req.body || {}
    if (!ehEmail(email) || !senha) return res.status(400).json({ message: 'Informe e-mail e senha válidos.' })
    try {
        const usuario = await Usuario.unscoped().findOne({ where: { email: String(email).trim().toLowerCase() } })
        if (!usuario || !(await bcrypt.compare(String(senha), usuario.senha))) {
            return res.status(401).json({ message: 'E-mail ou senha incorretos.' })
        }
        const token = jwt.sign({ codUsuario: usuario.codUsuario }, cfg.secret, { expiresIn: cfg.expiresIn })
        return res.status(200).json({ message: 'Login realizado com sucesso!', token })
    } catch (err) {
        console.error('Erro no login', err)
        return res.status(500).json({ message: 'Não foi possível realizar o login.' })
    }
}
module.exports = { login }
