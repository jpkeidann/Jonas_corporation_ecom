require('dotenv').config({ quiet: true })
const { Sequelize } = require('sequelize')

// Railway fornece a URL completa (MYSQL_URL / DATABASE_URL); localmente usa DB_* do .env
const url = process.env.DATABASE_URL || process.env.MYSQL_URL
// Em banco local, permite a troca da chave RSA exigida por sha256_password.
// Use somente em desenvolvimento sem TLS; em produção, prefira TLS ou serverPublicKey.
const permitirBuscaChavePublica = !url && process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== 'false'
const opcoes = {
    dialect: 'mysql',
    logging: false,
    dialectOptions: { allowPublicKeyRetrieval: permitirBuscaChavePublica }
}

const db = url
    ? new Sequelize(url, opcoes)
    : new Sequelize(
        process.env.DB_NAME || 'db_jonascorp',
        process.env.DB_USER || 'root',
        process.env.DB_PASS || '',
        { ...opcoes, host: process.env.DB_HOST || 'localhost', port: Number(process.env.DB_PORT) || 3306 }
    )

module.exports = db
