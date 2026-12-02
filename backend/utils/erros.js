class ErroNegocio extends Error {
    constructor(status, message) { super(message); this.status = status; this.name = 'ErroNegocio' }
}
function tratarErro(res, err, mensagemPadrao = 'Erro interno') {
    if (err instanceof ErroNegocio || Number.isInteger(err.status)) {
        return res.status(err.status).json({ message: err.message })
    }
    if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({ message: 'Já existe um registro com esses dados.' })
    }
    if (err.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(409).json({ message: 'Operação não permitida: existem registros relacionados.' })
    }
    console.error(mensagemPadrao, err)
    return res.status(500).json({ message: mensagemPadrao })
}
module.exports = { ErroNegocio, tratarErro }
