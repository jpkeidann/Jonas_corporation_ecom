const { soDigitos, vazio } = require('./helpers')
async function completarEndereco(dados, consultarCep = true) {
    const cep = soDigitos(dados.cep)
    if (cep.length !== 8) return { erro: { codigo: 400, message: 'CEP inválido! Informe 8 dígitos.' } }
    let endereco = { cep: cep.replace(/^(\d{5})(\d{3})$/, '$1-$2') }
    if (consultarCep) {
        try {
            const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
            if (!resposta.ok) throw new Error('ViaCEP indisponível')
            const d = await resposta.json()
            if (d.erro) return { erro: { codigo: 404, message: 'CEP não encontrado.' } }
            endereco = { ...endereco, logradouro: d.logradouro || '', bairro: d.bairro || '', localidade: d.localidade || '', uf: d.uf || '' }
        } catch (e) {
            return { erro: { codigo: 502, message: 'Não foi possível consultar o CEP. Tente novamente.' } }
        }
    } else {
        endereco = { ...endereco, logradouro: dados.logradouro, bairro: dados.bairro, localidade: dados.localidade, uf: dados.uf }
    }
    endereco.numero = String(dados.numero || '').trim()
    endereco.complemento = vazio(dados.complemento) ? null : String(dados.complemento).trim()
    if (!endereco.numero) return { erro: { codigo: 400, message: 'Número do endereço é obrigatório.' } }
    if (!endereco.logradouro || !endereco.bairro || !endereco.localidade || !endereco.uf) {
        return { erro: { codigo: 400, message: 'Complete os dados do endereço para este CEP.' } }
    }
    return { endereco }
}
module.exports = { completarEndereco }
