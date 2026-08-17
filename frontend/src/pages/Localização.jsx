import './Localizacao.css'
import { useState } from 'react'
import { ITEMS, fmtDate } from '../data'
import StatusBadge from '../components/StatusBadge'

const UNIT_COORDS = {
  'SENAI Santo André': { lat: -23.6737, lng: -46.5295, address: 'Av. Adib Chammas, 40 — Vila Gilda, Santo André - SP' },
  'SENAI Mauá':        { lat: -23.6683, lng: -46.4658, address: 'R. Tibiriçá, 490 — Jardim Zaíra, Mauá - SP' },
  'SENAI São Bernardo': { lat: -23.7057, lng: -46.5659, address: 'R. Alexander Fleming, 701 — São Bernardo do Campo - SP' },
  'SENAI São Caetano': { lat: -23.6206, lng: -46.5513, address: 'Av. Goiás, 3015 — São Caetano do Sul - SP' },
  'SENAI Guarulhos': { lat: -23.4542, lng: -46.5148, address: 'Av. Dr. Renato de Andrade Maia, 601 — Jardim Paraventi, Guarulhos - SP' },
  'SENAI Guarulhos - Dutra': { lat: -23.4427, lng: -46.4937, address: 'Av. Carmela Dutra, 380 — Jardim Presidente Dutra, Guarulhos - SP' },
}

export default function Localizacao() {
  const [selectedId, setSelectedId] = useState(ITEMS[0].id)
  const item = ITEMS.find(i => i.id === selectedId) || ITEMS[0]
  const coords = UNIT_COORDS[item.unit] || UNIT_COORDS['SENAI Santo André']

  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - 0.01},${coords.lat - 0.008},${coords.lng + 0.01},${coords.lat + 0.008}&layer=mapnik&marker=${coords.lat},${coords.lng}`
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${coords.lat},${coords.lng}`

  const glass = { background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14 }

  return (
    <div className="localizacao-screen" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color: '#fff', marginBottom: 2 }}>
          <i className="bi bi-geo-alt-fill" style={{ color: '#ef4444', marginRight: 10 }} />
          Localização do Item
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
          Veja onde o item foi perdido ou encontrado no mapa.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 16 }}>
        {/* Item selector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ ...glass, padding: '14px' }}>
            <div style={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-mono)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
              Selecionar Item
            </div>
            <input placeholder="Filtrar..." style={{ marginBottom: 10, fontSize: 12 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 340, overflowY: 'auto' }}>
              {ITEMS.map(i => (
                <button key={i.id} onClick={() => setSelectedId(i.id)}
                  style={{ background: selectedId === i.id ? 'rgba(59,125,233,0.15)' : 'rgba(255,255,255,0.03)', border: selectedId === i.id ? '1px solid rgba(59,125,233,0.3)' : '1px solid rgba(255,255,255,0.05)', borderRadius: 8, padding: '9px 12px', textAlign: 'left', cursor: 'pointer', transition: 'all 0.15s' }}>
                  <div style={{ color: selectedId === i.id ? '#3b7de9' : '#e8edf8', fontSize: 12, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{i.title}</div>
                  <div style={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-mono)', fontSize: 10, marginTop: 2 }}>{i.code}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Map + details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Item card */}
          <div style={{ ...glass, padding: '16px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <i className="bi bi-geo-alt-fill" style={{ color: '#ef4444', fontSize: 20 }} />
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', color: '#fff', fontSize: 16, fontWeight: 700 }}>{item.title}</div>
                <div style={{ color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-mono)', fontSize: 11, marginTop: 2 }}>{item.code} · {fmtDate(item.date)}</div>
              </div>
            </div>
            <StatusBadge status={item.status} />
          </div>

          {/* Map */}
          <div style={{ ...glass, padding: 0, overflow: 'hidden', position: 'relative', borderRadius: 14 }}>
            <iframe
              src={mapUrl}
              width="100%"
              height="340"
              style={{ border: 'none', display: 'block', filter: 'invert(0.9) hue-rotate(180deg) saturate(0.8)' }}
              title="Mapa do item"
              sandbox="allow-scripts allow-same-origin"
            />
            {/* Overlay badge */}
            <div style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(7,12,23,0.85)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '8px 12px', display: 'flex', gap: 8, alignItems: 'center' }}>
              <i className="bi bi-building" style={{ color: '#3b7de9', fontSize: 14 }} />
              <div>
                <div style={{ color: '#e8edf8', fontSize: 12, fontWeight: 600 }}>{item.unit}</div>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10, fontFamily: 'var(--font-mono)' }}>{coords.address}</div>
              </div>
            </div>
          </div>

          {/* Details grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            <div style={{ ...glass, padding: '14px 16px' }}>
              <div style={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6, display: 'flex', gap: 5, alignItems: 'center' }}>
                <i className="bi bi-geo" />Local Exato
              </div>
              <div style={{ color: '#e8edf8', fontSize: 12, lineHeight: 1.5 }}>{item.location}</div>
            </div>
            <div style={{ ...glass, padding: '14px 16px' }}>
              <div style={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6, display: 'flex', gap: 5, alignItems: 'center' }}>
                <i className="bi bi-crosshair" />Coordenadas
              </div>
              <div style={{ color: '#3b7de9', fontFamily: 'var(--font-mono)', fontSize: 11 }}>{coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}</div>
            </div>
            <div style={{ ...glass, padding: '14px 16px' }}>
              <div style={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6, display: 'flex', gap: 5, alignItems: 'center' }}>
                <i className="bi bi-person" />Solicitante
              </div>
              <div style={{ color: '#e8edf8', fontSize: 12 }}>{item.reporter}</div>
              <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11 }}>{item.phone}</div>
            </div>
          </div>

          {/* Navigate */}
          <div style={{ display: 'flex', gap: 10 }}>
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer"
              style={{ flex: 1, background: '#3b7de9', color: '#fff', borderRadius: 10, padding: '12px', textDecoration: 'none', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <i className="bi bi-navigation-fill" />Abrir no Google Maps
            </a>
            <button
              onClick={() => navigator.clipboard?.writeText(`${coords.lat}, ${coords.lng}`)}
              style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '12px 16px', fontFamily: 'var(--font-body)', fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
              <i className="bi bi-copy" />Copiar Coords
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}