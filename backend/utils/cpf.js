const { soDigitos } = require('./helpers')
function validarCPF(valor) {
    const cpf = soDigitos(valor)
    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false
    for (let t = 9; t < 11; t++) {
        let soma = 0
        for (let i = 0; i < t; i++) soma += Number(cpf[i]) * (t + 1 - i)
        const digito = (soma * 10 % 11) % 10
        if (digito !== Number(cpf[t])) return false
    }
    return true
}
module.exports = { validarCPF }
