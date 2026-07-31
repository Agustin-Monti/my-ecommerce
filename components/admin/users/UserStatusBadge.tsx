'use client'

interface UserStatusBadgeProps {
  isAdmin: boolean
  isActive?: boolean
}

export default function UserStatusBadge({ isAdmin, isActive = true }: UserStatusBadgeProps) {
  if (isAdmin) {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          padding: '4px 10px',
          borderRadius: '9999px',
          fontSize: '12px',
          fontWeight: '600',
          backgroundColor: '#8b5cf6',
          color: '#ffffff'
        }}
      >
        👑 Administrador
      </span>
    )
  }
  
  if (!isActive) {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          padding: '4px 10px',
          borderRadius: '9999px',
          fontSize: '12px',
          fontWeight: '600',
          backgroundColor: '#ef4444',
          color: '#ffffff'
        }}
      >
        ⛔ Inactivo
      </span>
    )
  }
  
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '4px 10px',
        borderRadius: '9999px',
        fontSize: '12px',
        fontWeight: '600',
        backgroundColor: '#10b981',
        color: '#ffffff'
      }}
    >
      ✅ Cliente
    </span>
  )
}