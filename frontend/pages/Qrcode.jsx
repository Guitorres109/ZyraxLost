import './QRCodePage.css'
import { useState, useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { ITEMS } from '../data'

export default function QRCodePage() {
  const [selectedCode, setSelectedCode] = useState(ITEMS[0].code)
  const [size, setSize] = useState(200)
  const qrRef = useRef(null)

  const item = ITEMS.find(i => i.code === selectedCode) || ITEMS[0]
  const qrValue = `https://zyraxlost.senai.br/item/${item.code}`

  const handlePrint = () => window.print()

  const handleDownload = () => {
    const svg = qrRef.current?.querySelector('svg')
    if (!svg) return
    const data = new XMLSerializer().serializeToString(svg)
    const blob = new Blob([data], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${item.code}-qrcode.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  const glass = { background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14 }

  return (
    <div className="qrcode-screen" style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 780, margin: '0 auto' }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color: '#fff', marginBottom: 2 }}>
          <i className="bi bi-qr-code" style={{ color: '#3b7de9', marginRight: 10 }} />
          Gerador de QR Code
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
          Gere e imprima o QR Code para colar no item perdido/encontrado.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ ...glass, padding: '20px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', color: '#fff', fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Configurações</h3>

            <div style={{ marginBottom: 16 }}>
              <label style={{ color: 'rgba(255,255,255,0.4)', fontFamily: 'var(--font-mono)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 6 }}>
                Selecionar Item
              </label>
              <select value={selectedCode} onChange={e => setSelectedCode(e.target.value)}>
                {ITEMS.map(i => <option key={i.code} value={i.code}>{i.code} — {i.title}</option>)}
              </select>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ color: 'rgba(255,255,255,0.4)', fontFamily: 'var(--font-mono)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 6 }}>
                Tamanho: {size}px
              </label>
              <input type="range" min={120} max={300} value={size} onChange={e => setSize(Number(e.target.value))}
                style={{ background: 'transparent', border: 'none', padding: '6px 0', width: '100%', accentColor: '#3b7de9' }} />
            </div>

            <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 10, padding: '12px' }}>
              <div style={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
                URL do QR Code
              </div>
              <div style={{ color: '#3b7de9', fontFamily: 'var(--font-mono)', fontSize: 11, wordBreak: 'break-all', lineHeight: 1.5 }}>
                {qrValue}
              </div>
            </div>
          </div>

          {/* Item info */}
          <div style={{ ...glass, padding: '20px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', color: '#fff', fontSize: 14, fontWeight: 700, marginBottom: 14 }}>Informações do Item</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { l: 'Código', v: item.code, color: '#3b7de9' },
                { l: 'Título', v: item.title },
                { l: 'Categoria', v: item.category },
                { l: 'Unidade', v: item.unit },
                { l: 'Solicitante', v: item.reporter },
              ].map(({ l, v, color }) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-mono)', fontSize: 10, textTransform: 'uppercase' }}>{l}</span>
                  <span style={{ color: color || '#e8edf8', fontSize: 12, fontWeight: color ? 600 : 400, fontFamily: color ? 'var(--font-mono)' : 'var(--font-body)' }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* QR Preview */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ ...glass, padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
            <div style={{ background: '#fff', borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }} ref={qrRef}>
              {/* SENAI header on print */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <div style={{ width: 24, height: 24, borderRadius: 4, background: '#E30613', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <i className="bi bi-search" style={{ color: '#fff', fontSize: 11 }} />
                </div>
                <div style={{ fontFamily: 'var(--font-display)', color: '#1a1d26', fontWeight: 800, fontSize: 12 }}>SENAI · ACHADOS & PERDIDOS</div>
              </div>

              <QRCodeSVG
                value={qrValue}
                size={size}
                level="H"
                marginSize={1}
                style={{ borderRadius: 4 }}
              />

              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-mono)', color: '#E30613', fontSize: 14, fontWeight: 700 }}>{item.code}</div>
                <div style={{ fontFamily: 'var(--font-display)', color: '#1a1d26', fontSize: 13, fontWeight: 700, marginTop: 2 }}>{item.title}</div>
                <div style={{ color: '#7a7f94', fontSize: 10, marginTop: 2 }}>Escaneie para ver detalhes</div>
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: 10, width: '100%' }}>
              <button onClick={handleDownload}
                style={{ flex: 1, background: 'rgba(59,125,233,0.12)', border: '1px solid rgba(59,125,233,0.3)', color: '#3b7de9', borderRadius: 10, padding: '11px', fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <i className="bi bi-download" />Baixar SVG
              </button>
              <button onClick={handlePrint}
                style={{ flex: 1, background: '#3b7de9', border: 'none', color: '#fff', borderRadius: 10, padding: '11px', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <i className="bi bi-printer-fill" />Imprimir
              </button>
            </div>
          </div>

          {/* Tip */}
          <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 12, padding: '14px 16px', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <i className="bi bi-lightbulb-fill" style={{ color: '#f59e0b', fontSize: 16, flexShrink: 0, marginTop: 1 }} />
            <div>
              <div style={{ color: '#f59e0b', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Como usar</div>
              <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 12, lineHeight: 1.6 }}>
                Imprima o QR Code e cole no item perdido ou no espaço onde foi encontrado. Qualquer pessoa pode escanear para ver os detalhes e contato do dono.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
