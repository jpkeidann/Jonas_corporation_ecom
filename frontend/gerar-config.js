// Lê o .env (ou as variáveis do Vercel) e gera js/config.js
const fs = require('fs')
try { process.loadEnvFile('.env') } catch {}
const env = { API_URL: process.env.API_URL || 'http://localhost:3000' }
fs.writeFileSync('js/config.js', 'window.ENV=' + JSON.stringify(env) + ';\n')
console.log('js/config.js gerado com API_URL =', env.API_URL)
