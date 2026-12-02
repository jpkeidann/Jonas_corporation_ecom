const conn = require('./db/conn')
require('./models/rel')
async function syncDatabase() {
    try {
        console.log('Conectando ao banco de dados...')
        await conn.authenticate()
        await conn.sync({ force: true })
        console.log('Estrutura do banco sincronizada.')
    } catch (err) {
        console.error('Falha ao sincronizar o banco:', err)
        process.exitCode = 1
    } finally {
        await conn.close()
    }
}
syncDatabase()
