import './Dashboard.css'
import { useState } from 'react'
import { ITEMS, CATEGORIES, STATUS_CONFIG, fmtDate } from '../data'
import StatusBadge from '../components/StatusBadge'

const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago']
const BAR_DATA = [4, 7, 5, 9, 6, 11, 8, 12]

export default function Dashboard() {
  const [items, setItems] = useState(ITEMS)

  const counts = {
    total: items.length,
    perdido: items.filter((item) => item.status === 'perdido').length,
    encontrado: items.filter((item) => item.status === 'encontrado').length,
    devolvido: items.filter((item) => item.status === 'devolvido').length,
    pendente: items.filter((item) => item.status === 'pendente').length,
  }

  const devRate = counts.total
    ? Math.round((counts.devolvido / counts.total) * 100)
    : 0

  const recent = [...items]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6)

  const byCat = CATEGORIES
    .map((cat) => ({
      cat,
      count: items.filter((item) => item.category === cat).length,
    }))
    .sort((a, b) => b.count - a.count)
    .filter((category) => category.count > 0)

  const glassCard = {
    background: 'rgba(255,255,255,0.04)',
    backdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 14,
    padding: '20px',
  }

  return (
    <div className="dashboard-screen" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div>
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 22,
            fontWeight: 800,
            color: '#fff',
            marginBottom: 2,
          }}
        >
          Dashboard Admin
        </h1>
        <p
          style={{
            color: 'rgba(255,255,255,0.35)',
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
          }}
        >
          Visão geral ·{' '}
          {new Date().toLocaleDateString('pt-BR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </p>
      </div>

      {/* Stat cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 12,
        }}
      >
        {[
          {
            label: 'Total',
            value: counts.total,
            color: '#3b7de9',
            icon: 'bi-collection-fill',
            sub: 'itens cadastrados',
          },
          {
            label: 'Perdidos',
            value: counts.perdido,
            color: '#ef4444',
            icon: 'bi-exclamation-circle-fill',
            sub: 'sem localização',
          },
          {
            label: 'Encontrados',
            value: counts.encontrado,
            color: '#22c55e',
            icon: 'bi-check-circle-fill',
            sub: 'aguardando dono',
          },
          {
            label: 'Devolvidos',
            value: counts.devolvido,
            color: '#3b82f6',
            icon: 'bi-bag-check-fill',
            sub: 'casos encerrados',
          },
          {
            label: 'Pendentes',
            value: counts.pendente,
            color: '#f59e0b',
            icon: 'bi-hourglass-split',
            sub: 'em verificação',
          },
        ].map(({ label, value, color, icon, sub }) => (
          <div key={label} style={{ ...glassCard, padding: '18px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 10,
              }}
            >
              <span
                style={{
                  color: 'rgba(255,255,255,0.35)',
                  fontSize: 10,
                  fontFamily: 'var(--font-mono)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                }}
              >
                {label}
              </span>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 7,
                  background: `${color}18`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <i className={`bi ${icon}`} style={{ color, fontSize: 14 }} />
              </div>
            </div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                color,
                fontSize: 34,
                fontWeight: 800,
                lineHeight: 1,
              }}
            >
              {value}
            </div>
            <div
              style={{
                color: 'rgba(255,255,255,0.25)',
                fontSize: 11,
                marginTop: 6,
              }}
            >
              {sub}
            </div>
          </div>
        ))}
      </div>

      {/* Middle row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 16 }}>
        {/* Bar chart */}
        <div style={glassCard}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: 20,
            }}
          >
            <div>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  color: '#fff',
                  fontSize: 15,
                  fontWeight: 700,
                  marginBottom: 3,
                }}
              >
                Registros Mensais
              </h2>
              <p
                style={{
                  color: 'rgba(255,255,255,0.3)',
                  fontSize: 11,
                  fontFamily: 'var(--font-mono)',
                }}
              >
                2026 — todos os itens
              </p>
            </div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                color: '#3b7de9',
                fontSize: 28,
                fontWeight: 800,
              }}
            >
              +{BAR_DATA[BAR_DATA.length - 1]}
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: 8,
              height: 100,
            }}
          >
            {BAR_DATA.map((value, index) => {
              const height = (value / Math.max(...BAR_DATA)) * 100
              const isLast = index === BAR_DATA.length - 1

              return (
                <div
                  key={`${MONTHS[index]}-${value}`}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 6,
                    height: '100%',
                    justifyContent: 'flex-end',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      height: `${height}%`,
                      background: isLast
                        ? '#3b7de9'
                        : 'rgba(59,125,233,0.25)',
                      borderRadius: '4px 4px 0 0',
                      transition: 'height 0.6s ease',
                      minHeight: 4,
                      border: isLast
                        ? 'none'
                        : '1px solid rgba(59,125,233,0.15)',
                    }}
                  />
                  <span
                    style={{
                      color: 'rgba(255,255,255,0.3)',
                      fontSize: 10,
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {MONTHS[index]}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* KPI */}
        <div style={glassCard}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              color: '#fff',
              fontSize: 15,
              fontWeight: 700,
              marginBottom: 14,
            }}
          >
            Indicadores
          </h2>
          <div
            style={{
              background: 'linear-gradient(135deg, #003087, #3b7de9)',
              borderRadius: 10,
              padding: '18px',
              marginBottom: 12,
              textAlign: 'center',
            }}
          >
            <div
              style={{
                color: 'rgba(255,255,255,0.6)',
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                marginBottom: 4,
              }}
            >
              Taxa de Devolução
            </div>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                color: '#fff',
                fontSize: 44,
                fontWeight: 800,
                lineHeight: 1,
              }}
            >
              {devRate}%
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div
              style={{
                background: 'rgba(255,255,255,0.05)',
                borderRadius: 8,
                padding: '12px',
                border: '1px solid rgba(255,255,255,0.07)',
              }}
            >
              <div
                style={{
                  color: 'rgba(255,255,255,0.3)',
                  fontSize: 10,
                  marginBottom: 4,
                }}
              >
                Top Categoria
              </div>
              <div style={{ color: '#e8edf8', fontWeight: 600, fontSize: 12 }}>
                {byCat[0]?.cat ?? '—'}
              </div>
              <div style={{ color: '#3b7de9', fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                {byCat[0]?.count ?? 0}
              </div>
            </div>
            <div
              style={{
                background: 'rgba(255,255,255,0.05)',
                borderRadius: 8,
                padding: '12px',
                border: '1px solid rgba(255,255,255,0.07)',
              }}
            >
              <div
                style={{
                  color: 'rgba(255,255,255,0.3)',
                  fontSize: 10,
                  marginBottom: 4,
                }}
              >
                Pendentes
              </div>
              <div
                style={{
                  color: '#f59e0b',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 26,
                  fontWeight: 800,
                  lineHeight: 1,
                }}
              >
                {counts.pendente}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent table */}
      <div style={glassCard}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              color: '#fff',
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            Registros Recentes
          </h2>
          <span
            style={{
              color: 'rgba(255,255,255,0.3)',
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
            }}
          >
            {items.length} itens
          </span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                {['Código', 'Item', 'Categoria', 'Local', 'Data', 'Status', 'Ação'].map((heading) => (
                  <th
                    key={heading}
                    style={{
                      textAlign: 'left',
                      padding: '8px 12px',
                      color: 'rgba(255,255,255,0.3)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10,
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      fontWeight: 500,
                    }}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.map((item) => (
                <tr
                  key={item.id}
                  style={{
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                    transition: 'background 0.12s',
                    cursor: 'pointer',
                  }}
                  className="hover:bg-white/[0.03]"
                >
                  <td style={{ padding: '12px', color: '#3b7de9', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 600 }}>
                    {item.code}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <div style={{ color: '#e8edf8', fontSize: 13, fontWeight: 500 }}>{item.title}</div>
                    <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11 }}>{item.reporter}</div>
                  </td>
                  <td style={{ padding: '12px', color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>{item.category}</td>
                  <td style={{ padding: '12px', color: 'rgba(255,255,255,0.4)', fontSize: 11, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.location}
                  </td>
                  <td style={{ padding: '12px', color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                    {fmtDate(item.date)}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <StatusBadge status={item.status} />
                  </td>
                  <td style={{ padding: '12px' }}>
                    <select
                      value={item.status}
                      onChange={(event) =>
                        setItems((previousItems) =>
                          previousItems.map((currentItem) =>
                            currentItem.id === item.id
                              ? { ...currentItem, status: event.target.value }
                              : currentItem,
                          ),
                        )
                      }
                      style={{
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: '#e8edf8',
                        fontFamily: 'var(--font-mono)',
                        fontSize: 10,
                        borderRadius: 6,
                        padding: '4px 8px',
                        width: 'auto',
                      }}
                    >
                      {Object.keys(STATUS_CONFIG).map((status) => (
                        <option key={status} value={status}>
                          {STATUS_CONFIG[status].label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
