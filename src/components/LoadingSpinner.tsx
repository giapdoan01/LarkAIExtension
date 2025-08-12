"use client"

interface LoadingSpinnerProps {
message?: string
}

export default function LoadingSpinner({ 
message = "Đang khởi tạo..." 
}: LoadingSpinnerProps) {
return (
  <div style={{
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '200px',
    padding: '40px 20px'
  }}>
    <div style={{
      width: '40px',
      height: '40px',
      border: '4px solid #e5e7eb',
      borderTop: '4px solid #3b82f6',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
      marginBottom: '16px'
    }} />
    <div style={{
      color: '#6b7280',
      fontSize: '16px',
      fontWeight: '500',
      textAlign: 'center'
    }}>
      {message}
    </div>
    
    <style jsx>{`
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `}</style>
  </div>
)
}