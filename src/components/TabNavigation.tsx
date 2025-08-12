"use client"

interface TabNavigationProps {
activeTab: "chat" | "chart"
onTabChange: (tab: "chat" | "chart") => void
chartCount: number
}

export default function TabNavigation({
activeTab,
onTabChange,
chartCount,
}: TabNavigationProps) {
return (
  <div style={{
    display: 'flex',
    backgroundColor: '#f1f5f9',
    borderRadius: '12px',
    padding: '4px',
    marginBottom: '20px',
    border: '1px solid #e2e8f0'
  }}>
    <button
      onClick={() => onTabChange("chat")}
      style={{
        flex: 1,
        padding: '12px 16px',
        backgroundColor: activeTab === "chat" ? '#ff8e2bff' : 'transparent',
        color: activeTab === "chat" ? 'white' : '#64748b',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px'
      }}
      onMouseEnter={(e) => {
        if (activeTab !== "chat") {
          e.currentTarget.style.backgroundColor = '#e2e8f0'
          e.currentTarget.style.color = '#475569'
        }
      }}
      onMouseLeave={(e) => {
        if (activeTab !== "chat") {
          e.currentTarget.style.backgroundColor = 'transparent'
          e.currentTarget.style.color = '#64748b'
        }
      }}
    >
      💬 Chat
    </button>
    <button
      onClick={() => onTabChange("chart")}
      style={{
        flex: 1,
        padding: '12px 16px',
        backgroundColor: activeTab === "chart" ? '#ff8e2bff' : 'transparent',
        color: activeTab === "chart" ? 'white' : '#64748b',
        border: 'none',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px'
      }}
      onMouseEnter={(e) => {
        if (activeTab !== "chart") {
          e.currentTarget.style.backgroundColor = '#e2e8f0'
          e.currentTarget.style.color = '#475569'
        }
      }}
      onMouseLeave={(e) => {
        if (activeTab !== "chart") {
          e.currentTarget.style.backgroundColor = 'transparent'
          e.currentTarget.style.color = '#64748b'
        }
      }}
    >
      📊 Chart
      {chartCount > 0 && (
        <span style={{ 
          fontSize: '10px',
          backgroundColor: activeTab === "chart" ? 'rgba(255,255,255,0.2)' : '#ef4444',
          color: activeTab === "chart" ? 'white' : 'white',
          padding: '2px 6px',
          borderRadius: '10px',
          minWidth: '18px',
          textAlign: 'center'
        }}>
          {chartCount}
        </span>
      )}
    </button>
  </div>
)
}