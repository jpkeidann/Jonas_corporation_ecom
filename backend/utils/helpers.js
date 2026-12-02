const vazio = v => v === undefined || v === null || String(v).trim() === ''
const soDigitos = v => String(v ?? '').replace(/\D/g, '')
const inteiro = (v, minimo = 0) => {
    if (v === undefined || v === null || String(v).trim() === '') return null
    const n = Number(v)
    return Number.isSafeInteger(n) && n >= minimo ? n : null
}
const ehEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || ''))
const pick = (obj, campos) => Object.fromEntries(Object.entries(obj || {}).filter(([k]) => campos.includes(k)))
module.exports = { vazio, soDigitos, inteiro, ehEmail, pick }
