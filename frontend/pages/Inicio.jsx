import { useNavigate } from 'react-router-dom'
import { ITEMS, STATUS_CONFIG } from '../data'

export default function Inicio() {
  const navigate = useNavigate()

  const counts = {
    total: ITEMS.length,
    perdido: ITEMS.filter((i) => i.status === 'perdido').length,
    encontrado: ITEMS.filter((i) => i.status === 'encontrado').length,
    devolvido: ITEMS.filter((i) => i.status === 'devolvido').length,
  }

  const recent = [...ITEMS]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4)

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#070c17',
        color: '#e8edf8',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Hero */}
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: '56px 40px 48px',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        {/* Ambient glows */}
        <div
          style={{
            position: 'absolute',
            top: -80,
            left: -80,
            width: 400,
            height: 400,
            background:
              'radial-gradient(circle, rgba(59,125,233,0.15) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            position: 'absolute',
            top: -40,
            right: 60,
            width: 300,
            height: 300,
            background:
              'radial-gradient(circle, rgba(227,6,19,0.08) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            maxWidth: 900,
            margin: '0 auto',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {/* Brand */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              marginBottom: 36,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: '#E30613',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <i
                className="bi bi-search"
                style={{
                  color: '#fff',
                  fontSize: 22,
                }}
              />
            </div>

            <div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 22,
                  letterSpacing: '-0.02em',
                  color: '#fff',
                }}
              >
                ZYRAX LOST
              </div>

              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  color: '#3b7de9',
                  letterSpacing: '0.15em',
                }}
              >
                SENAI ACHADOS & PERDIDOS
              </div>
            </div>

            <div
              style={{
                marginLeft: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(59,125,233,0.12)',
                border: '1px solid rgba(59,125,233,0.25)',
                borderRadius: 20,
                padding: '5px 12px',
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: '#22c55e',
                  display: 'inline-block',
                  boxShadow: '0 0 6px #22c55e',
                }}
              />

              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  color: '#22c55e',
                }}
              >
                Sistema Online
              </span>
            </div>
          </div>

          {/* Título */}
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(32px, 5vw, 52px)',
              fontWeight: 800,
              lineHeight: 1.1,
              marginBottom: 16,
              color: '#fff',
            }}
          >
            Encontre o que foi perdido
            <br />
            <span style={{ color: '#3b7de9' }}>no SENAI.</span>
          </h1>

          <p
            style={{
              color: 'rgba(255,255,255,0.45)',
              fontSize: 16,
              lineHeight: 1.7,
              maxWidth: 520,
              marginBottom: 36,
            }}
          >
            Sistema centralizado de achados e perdidos para todas as unidades
            SENAI. Registre, busque e recupere itens com agilidade.
          </p>

          {/* Search */}
          <div
            style={{
              display: 'flex',
              gap: 10,
              maxWidth: 560,
              marginBottom: 40,
            }}
          >
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: 'rgba(255,255,255,0.06)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 12,
                padding: '12px 16px',
              }}
            >
              <i
                className="bi bi-search"
                style={{
                  color: 'rgba(255,255,255,0.3)',
                  fontSize: 16,
                }}
              />

              <input
                placeholder="Buscar item perdido ou encontrado..."
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#e8edf8',
                  fontSize: 14,
                  width: '100%',
                  padding: 0,
                }}
              />
            </div>

            <button
              onClick={() => navigate('/estoque')}
              style={{
                background: '#3b7de9',
                color: '#fff',
                border: 'none',
                borderRadius: 12,
                padding: '0 22px',
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: 14,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Buscar
            </button>
          </div>

          {/* Quick actions */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 12,
              maxWidth: 760,
            }}
          >
            {[
              {
                icon: 'bi-megaphone-fill',
                label: 'Reportar Item Perdido',
                to: '/publicar',
                color: '#ef4444',
              },
              {
                icon: 'bi-boxes',
                label: 'Ver Estoque',
                to: '/estoque',
                color: '#22c55e',
              },
              {
                icon: 'bi-qr-code',
                label: 'Gerar QR Code',
                to: '/qrcode',
                color: '#3b7de9',
              },
              {
                icon: 'bi-grid-1x2-fill',
                label: 'Painel Admin',
                to: '/dashboard',
                color: '#f59e0b',
              },
            ].map(({ icon, label, to, color }) => (
              <button
                key={to}
                onClick={() => navigate(to)}
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  backdropFilter: 'blur(16px)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 12,
                  padding: '16px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  textAlign: 'left',
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    background: `${color}18`,
                    border: `1px solid ${color}30`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <i
                    className={`bi ${icon}`}
                    style={{
                      color,
                      fontSize: 17,
                    }}
                  />
                </div>

                <span
                  style={{
                    color: '#e8edf8',
                    fontSize: 13,
                    fontWeight: 500,
                  }}
                >
                  {label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats + Recent */}
      <div
        style={{
          flex: 1,
          padding: '36px 40px',
          maxWidth: 940,
          margin: '0 auto',
          width: '100%',
        }}
      >
        {/* Stats */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 12,
            marginBottom: 32,
          }}
        >
          {[
            {
              label: 'Total',
              value: counts.total,
              color: '#3b7de9',
              icon: 'bi-collection',
            },
            {
              label: 'Perdidos',
              value: counts.perdido,
              color: '#ef4444',
              icon: 'bi-exclamation-circle',
            },
            {
              label: 'Encontrados',
              value: counts.encontrado,
              color: '#22c55e',
              icon: 'bi-check-circle',
            },
            {
              label: 'Devolvidos',
              value: counts.devolvido,
              color: '#f59e0b',
              icon: 'bi-bag-check',
            },
          ].map(({ label, value, color, icon }) => (
            <div
              key={label}
              style={{
                background: 'rgba(255,255,255,0.04)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 12,
                padding: '16px 18px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <span
                  style={{
                    color: 'rgba(255,255,255,0.4)',
                    fontSize: 11,
                    fontFamily: 'var(--font-mono)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                  }}
                >
                  {label}
                </span>

                <i
                  className={`bi ${icon}`}
                  style={{
                    color,
                    fontSize: 15,
                  }}
                />
              </div>

              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  color,
                  fontSize: 32,
                  fontWeight: 800,
                }}
              >
                {value}
              </div>
            </div>
          ))}
        </div>

        {/* Recent */}
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
            }}
          >
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                color: '#fff',
                fontSize: 16,
                fontWeight: 700,
              }}
            >
              Registros Recentes
            </h2>

            <button
              onClick={() => navigate('/estoque')}
              style={{
                background: 'none',
                border: 'none',
                color: '#3b7de9',
                fontSize: 12,
                fontFamily: 'var(--font-mono)',
                cursor: 'pointer',
              }}
            >
              ver todos <i className="bi bi-arrow-right" />
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            {recent.map((item) => {
              const cfg = STATUS_CONFIG[item.status]

              return (
                <div
                  key={item.id}
                  onClick={() => navigate('/estoque')}
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    borderRadius: 10,
                    padding: '14px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    cursor: 'pointer',
                    transition: 'background 0.15s',
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 8,
                      background: `${cfg.color}18`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <i
                      className={`bi ${cfg.icon}`}
                      style={{
                        color: cfg.color,
                        fontSize: 16,
                      }}
                    />
                  </div>

                  <div
                    style={{
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        color: '#e8edf8',
                        fontSize: 13,
                        fontWeight: 500,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {item.title}
                    </div>

                    <div
                      style={{
                        color: 'rgba(255,255,255,0.35)',
                        fontSize: 11,
                        marginTop: 2,
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      {item.code} · {item.location}
                    </div>
                  </div>

                  <span
                    style={{
                      color: cfg.color,
                      background: cfg.bg,
                      border: `1px solid ${cfg.color}30`,
                      fontFamily: 'var(--font-mono)',
                      fontSize: 11,
                      padding: '3px 10px',
                      borderRadius: 20,
                      flexShrink: 0,
                    }}
                  >
                    {cfg.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}