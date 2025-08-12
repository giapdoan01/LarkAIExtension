"use client"

interface ErrorNotificationProps {
error: string
}

export default function ErrorNotification({ error }: ErrorNotificationProps) {
if (!error) return null

return (
  <div style={{
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    padding: '12px 16px',
    marginTop: '16px',
    marginBottom: '16px',
    color: '#dc2626',
    fontSize: '14px',
    lineHeight: '1.5',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
  }}>
    <span style={{ flexShrink: 0 }}>❌</span>
    <span>{error}</span>
  </div>
)
}