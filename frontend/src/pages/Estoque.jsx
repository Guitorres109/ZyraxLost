import './Estoque.css'
import { useState } from 'react'
import { ITEMS, CATEGORIES, STATUS_CONFIG, fmtDate } from '../data'
import StatusBadge from '../components/StatusBadge'

const CAT_ICONS = {
  'Eletrônicos': 'bi-phone', 'Documentos': 'bi-file-earmark-text', 'Vestuário': 'bi-bag',
  'Acessórios': 'bi-watch', 'Chaves': 'bi-key', 'Carteira/Bolsa': 'bi-wallet2',
  'Material Escolar': 'bi-book', 'Outros': 'bi-box',
}

export default function Estoque() {
  const [items, setItems] = useState(ITEMS)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<Status | 'todos'>('todos')
  const [filterCat, setFilterCat] = useState<Category | 'todas'>('todas')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [selected, setSelected] = useState(null)

  const filtered = items.filter(i => {
    const q = search.toLowerCase()
    return (i.title.toLowerCase().includes(q) || i.code.toLowerCase().includes(q) || i.reporter.toLowerCase().includes(q) || i.location.toLowerCase().includes(q)) &&
      (filterStatus === 'todos' || i.status === filterStatus) &&
      (filterCat === 'todas' || i.category === filterCat)
  })

  const glass = { background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14 }

  return (
    <div className="estoque-screen" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color: '#fff', marginBottom: 2 }}>
            <i className="bi bi-boxes" style={{ color: '#22c55e', marginRight: 10 }} />Estoque de Achados & Perdidos
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
            {filtered.length} de {items.length} itens
          </p>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {['grid', 'list'].map(v => (
            <button key={v} onClick={() => setView(v)}
              style={{ background: view === v ? 'rgba(59,125,233,0.15)' : 'rgba(255,255,255,0.04)', border: view === v ? '1px solid rgba(59,125,233,0.3)' : '1px solid rgba(255,255,255,0.08)', color: view === v ? '#3b7de9' : 'rgba(255,255,255,0.4)', borderRadius: 8, padding: '8px 12px', cursor: 'pointer', transition: 'all 0.15s' }}>
              <i className={`bi bi-${v === 'grid' ? 'grid' : 'list-ul'}`} style={{ fontSize: 16 }} />
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ ...glass, padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 200, borderRadius: 10 }}>
          <i className="bi bi-search" style={{ color: 'rgba(255,255,255,0.3)', fontSize: 15 }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por título, código, local..."
            style={{ background: 'transparent', border: 'none', padding: 0, fontSize: 13 }} />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '8px 12px', width: 'auto' }}>
          <option value="todos">Todos os status</option>
          {(Object.keys(STATUS_CONFIG)).map(s => <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>)}
        </select>
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: '8px 12px', width: 'auto' }}>
          <option value="todas">Todas as categorias</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {view === 'grid' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
          {filtered.map(item => {
            const cfg = STATUS_CONFIG[item.status]
            const icon = CAT_ICONS[item.category] || 'bi-box'
            return (
              <div key={item.id} onClick={() => setSelected(item)}
                style={{ ...glass, padding: '16px', cursor: 'pointer', transition: 'all 0.18s' }}
                className="hover:bg-white/[0.07] hover:border-white/20">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: `${cfg.color}15`, border: `1px solid ${cfg.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i className={`bi ${icon}`} style={{ color: cfg.color, fontSize: 18 }} />
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <div style={{ fontFamily: 'var(--font-display)', color: '#fff', fontSize: 14, fontWeight: 700, marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</div>
                <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, marginBottom: 10 }}>{item.category}</div>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <i className="bi bi-geo-alt" style={{ color: 'rgba(255,255,255,0.25)', fontSize: 11 }} />
                    <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.location}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#3b7de9', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 600 }}>{item.code}</span>
                    <span style={{ color: 'rgba(255,255,255,0.25)', fontFamily: 'var(--font-mono)', fontSize: 10 }}>{fmtDate(item.date)}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div style={glass}>
          <div style={{ display: 'grid', gridTemplateColumns: '88px 1fr 130px 1fr 100px 120px 90px', padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)', borderRadius: '14px 14px 0 0' }}>
            {['Código', 'Item', 'Categoria', 'Local', 'Data', 'Status', 'Ação'].map(h => (
              <span key={h} style={{ color: 'rgba(255,255,255,0.25)', fontFamily: 'var(--font-mono)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{h}</span>
            ))}
          </div>
          {filtered.map((item, idx) => (
            <div key={item.id} onClick={() => setSelected(item)}
              style={{ display: 'grid', gridTemplateColumns: '88px 1fr 130px 1fr 100px 120px 90px', padding: '13px 16px', alignItems: 'center', borderBottom: idx < filtered.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none', cursor: 'pointer', transition: 'background 0.12s' }}
              className="hover:bg-white/[0.03]">
              <span style={{ color: '#3b7de9', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 600 }}>{item.code}</span>
              <div>
                <div style={{ color: '#e8edf8', fontSize: 13, fontWeight: 500 }}>{item.title}</div>
                <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11 }}>{item.reporter}</div>
              </div>
              <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: 12 }}>{item.category}</span>
              <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: 8 }}>{item.location}</span>
              <span style={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>{fmtDate(item.date)}</span>
              <StatusBadge status={item.status} />
              <select value={item.status} onChange={e => { e.stopPropagation(); setItems(prev => prev.map(i => i.id === item.id ? { ...i, status: e.target.value } : i)) }}
                onClick={e => e.stopPropagation()}
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, padding: '4px 6px', fontSize: 10, width: 'auto' }}>
                {(Object.keys(STATUS_CONFIG)).map(s => <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>)}
              </select>
            </div>
          ))}
        </div>
      )}

      {/* Item modal */}
      {selected && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}
          onClick={() => setSelected(null)}>
          <div style={{ background: '#0f1520', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 16, maxWidth: 480, width: '100%', overflow: 'hidden' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ background: 'linear-gradient(135deg, rgba(59,125,233,0.15), rgba(0,48,135,0.3))', padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span style={{ color: '#3b7de9', fontFamily: 'var(--font-mono)', fontSize: 11 }}>{selected.code} · {selected.unit}</span>
                <h2 style={{ fontFamily: 'var(--font-display)', color: '#fff', fontSize: 18, fontWeight: 800, marginTop: 4 }}>{selected.title}</h2>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 8, padding: '6px 8px', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}>✕</button>
            </div>
            <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <StatusBadge status={selected.status} />
                <span style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.5)', borderRadius: 20, padding: '4px 12px', fontSize: 11, fontFamily: 'var(--font-mono)', border: '1px solid rgba(255,255,255,0.1)' }}>{selected.category}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[{ l: 'Solicitante', v: selected.reporter }, { l: 'Data', v: fmtDate(selected.date) }, { l: 'Telefone', v: selected.phone || '—' }, { l: 'Unidade', v: selected.unit }].map(({ l, v }) => (
                  <div key={l} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '10px 12px', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 3 }}>{l}</div>
                    <div style={{ color: '#e8edf8', fontSize: 13 }}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 5, display: 'flex', gap: 6, alignItems: 'center' }}>
                  <i className="bi bi-geo-alt" />Local
                </div>
                <div style={{ color: '#e8edf8', fontSize: 13 }}>{selected.location}</div>
              </div>
              {selected.description && (
                <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 5 }}>Descrição</div>
                  <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13, lineHeight: 1.6 }}>{selected.description}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
