import './CadastrarItem.css'
import { useState } from 'react'
import { CATEGORIES } from '../data'

const glass = {
  background: 'rgba(255,255,255,0.04)',
  backdropFilter: 'blur(16px)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 14,
}

const initialForm = {
  title: '',
  category: '',
  status: 'perdido',
  unit: '',
  location: '',
  date: new Date().toISOString().slice(0, 10),
  reporter: '',
  phone: '',
  description: '',
}

export default function CadastrarItem() {
  const [form, setForm] = useState(initialForm)
  const [saved, setSaved] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((previousForm) => ({ ...previousForm, [name]: value }))
    setSaved(false)
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    // Substitua este trecho pela chamada à API ou pela atualização do ITEMS.
    console.log('Item cadastrado:', form)
    setSaved(true)
  }

  const handleClear = () => {
    setForm(initialForm)
    setSaved(false)
  }

  const inputStyle = {
    width: '100%',
    boxSizing: 'border-box',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 8,
    color: '#e8edf8',
    padding: '10px 12px',
    fontSize: 13,
    outline: 'none',
  }

  const labelStyle = {
    display: 'block',
    color: 'rgba(255,255,255,0.45)',
    fontFamily: 'var(--font-mono)',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    marginBottom: 7,
  }

  return (
    <div className="cadastrar-item-screen" style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 920, margin: '0 auto' }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color: '#fff', marginBottom: 2 }}>
          <i className="bi bi-plus-circle-fill" style={{ color: '#22c55e', marginRight: 10 }} />
          Cadastrar Item
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
          Registre um item perdido ou encontrado no sistema.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 16 }}>
        <div style={{ ...glass, padding: 22 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', color: '#fff', fontSize: 15, fontWeight: 700, marginBottom: 18 }}>
            Informações do item
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label htmlFor="title" style={labelStyle}>Título do item</label>
              <input id="title" name="title" value={form.title} onChange={handleChange} placeholder="Ex.: Mochila preta" required style={inputStyle} />
            </div>

            <div>
              <label htmlFor="category" style={labelStyle}>Categoria</label>
              <select id="category" name="category" value={form.category} onChange={handleChange} required style={inputStyle}>
                <option value="">Selecione uma categoria</option>
                {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
            </div>

            <div>
              <label htmlFor="status" style={labelStyle}>Status</label>
              <select id="status" name="status" value={form.status} onChange={handleChange} style={inputStyle}>
                <option value="perdido">Perdido</option>
                <option value="encontrado">Encontrado</option>
                <option value="pendente">Pendente</option>
                <option value="devolvido">Devolvido</option>
              </select>
            </div>

            <div>
              <label htmlFor="unit" style={labelStyle}>Unidade SENAI</label>
              <select id="unit" name="unit" value={form.unit} onChange={handleChange} required style={inputStyle}>
                <option value="">Selecione a unidade</option>
                <option value="SENAI Guarulhos">SENAI Guarulhos</option>
                <option value="SENAI Guarulhos - Dutra">SENAI Guarulhos - Dutra</option>
                <option value="SENAI Santo André">SENAI Santo André</option>
                <option value="SENAI Mauá">SENAI Mauá</option>
                <option value="SENAI São Bernardo">SENAI São Bernardo</option>
                <option value="SENAI São Caetano">SENAI São Caetano</option>
              </select>
            </div>

            <div>
              <label htmlFor="date" style={labelStyle}>Data do registro</label>
              <input id="date" name="date" type="date" value={form.date} onChange={handleChange} required style={inputStyle} />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label htmlFor="location" style={labelStyle}>Local onde foi perdido/encontrado</label>
              <input id="location" name="location" value={form.location} onChange={handleChange} placeholder="Ex.: Bloco A, sala 12" required style={inputStyle} />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label htmlFor="description" style={labelStyle}>Descrição e características</label>
              <textarea id="description" name="description" value={form.description} onChange={handleChange} placeholder="Informe cor, marca, detalhes e outras características..." rows={5} style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.5 }} />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ ...glass, padding: 20 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', color: '#fff', fontSize: 15, fontWeight: 700, marginBottom: 16 }}>
              Dados do solicitante
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label htmlFor="reporter" style={labelStyle}>Nome</label>
                <input id="reporter" name="reporter" value={form.reporter} onChange={handleChange} placeholder="Nome completo" required style={inputStyle} />
              </div>
              <div>
                <label htmlFor="phone" style={labelStyle}>Telefone</label>
                <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="(11) 99999-9999" style={inputStyle} />
              </div>
            </div>
          </div>

          <div style={{ background: 'rgba(59,125,233,0.08)', border: '1px solid rgba(59,125,233,0.2)', borderRadius: 12, padding: 16, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <i className="bi bi-info-circle-fill" style={{ color: '#3b7de9', fontSize: 16, flexShrink: 0 }} />
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, lineHeight: 1.55, margin: 0 }}>
              Preencha os dados com atenção. Essas informações ajudam na identificação e na devolução do item.
            </p>
          </div>

          {saved && (
            <div style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)', color: '#86efac', borderRadius: 10, padding: 12, fontSize: 12 }}>
              <i className="bi bi-check-circle-fill" style={{ marginRight: 7 }} />
              Item cadastrado com sucesso.
            </div>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" onClick={handleClear} style={{ flex: 1, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.65)', borderRadius: 9, padding: '11px 14px', fontFamily: 'var(--font-display)', fontWeight: 600, cursor: 'pointer' }}>
              Limpar
            </button>
            <button type="submit" style={{ flex: 1, background: '#22c55e', border: 'none', color: '#07120b', borderRadius: 9, padding: '11px 14px', fontFamily: 'var(--font-display)', fontWeight: 700, cursor: 'pointer' }}>
              <i className="bi bi-check-lg" style={{ marginRight: 6 }} />Salvar item
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
