import { useNavigate } from 'react-router-dom'
import { STATUS_CONFIG } from '../data'

export default function ItemCard({ item }) {
  const navigate = useNavigate()

  const cfg = STATUS_CONFIG[item.status]

  return (
    <div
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
      {/* Ícone */}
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

      {/* Informações */}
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

      {/* Status */}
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
}