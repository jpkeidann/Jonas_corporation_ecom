const { completarEndereco } = require('../utils/viacep')
async function buscar(req, res) {
    const r = await completarEndereco({ cep: req.params.cep, numero: 's/n' }, true)
    if (r.erro) return res.status(r.erro.codigo).json({ message: r.erro.message })
    return res.json(r.endereco)
}
module.exports = { buscar }
