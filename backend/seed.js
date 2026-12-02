require('dotenv').config()
const bcrypt = require('bcrypt')
const db = require('./db/conn')
const { Usuario, Categoria, Produto, Estoque } = require('./models/rel')
const { bcryptRounds } = require('./regras')
async function seed() {
    try {
        await db.authenticate()
        const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', bcryptRounds)
        const [admin] = await Usuario.findOrCreate({
            where: { email: (process.env.ADMIN_EMAIL || 'admin@jonascorp.com').toLowerCase() },
            defaults: { nome: 'Administrador', email: (process.env.ADMIN_EMAIL || 'admin@jonascorp.com').toLowerCase(), senha: hash, tipo_usuario: 'ADMIN' }
        })
        const [categoria] = await Categoria.findOrCreate({ where: { nome: 'Hardware' }, defaults: { descricao: 'Componentes e periféricos' } })
        console.log(`Seed concluído. Admin: ${admin.email}; categoria: ${categoria.nome}`)
    } catch (err) {
        console.error('Erro no seed:', err)
        process.exitCode = 1
    } finally { await db.close() }
}
seed()
