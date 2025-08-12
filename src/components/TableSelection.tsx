"use client"

interface Table {
id: string
name: string
}

interface TableSelectionProps {
tables: Table[]
selectedTableId: string
onTableSelect: (tableId: string) => void
onGetData: () => void
loading: boolean
}

export default function TableSelection({
tables,
selectedTableId,
onTableSelect,
onGetData,
loading,
}: TableSelectionProps) {
return (
  <div>
    <div style={{
      marginBottom: '15px'
    }}>
      <label 
        htmlFor="table-select"
        style={{
          display: 'block',
          marginBottom: '8px',
          fontWeight: '500',
          color: '#374151'
        }}
      >
        Chọn bảng:
      </label>
      <select
        id="table-select"
        value={selectedTableId}
        onChange={(e) => onTableSelect(e.target.value)}
        style={{
          width: '100%',
          padding: '10px 12px',
          border: '2px solid #e5e7eb',
          borderRadius: '8px',
          fontSize: '14px',
          backgroundColor: 'white',
          cursor: 'pointer',
          transition: 'border-color 0.2s ease',
        }}
        onFocus={(e) => e.target.style.borderColor = '#ff8e2bff'}
        onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
      >
        <option value="">-- Chọn bảng --</option>
        {tables.map((table) => (
          <option key={table.id} value={table.id}>
            {table.name}
          </option>
        ))}
      </select>
    </div>

    <button
      onClick={onGetData}
      disabled={loading}
      style={{
        backgroundColor: loading ? '#9ca3af' : '#ff8e2bff',
        color: 'white',
        padding: '12px 24px',
        border: 'none',
        borderRadius: '8px',
        fontSize: '16px',
        fontWeight: '600',
        cursor: loading ? 'not-allowed' : 'pointer',
        transition: 'all 0.2s ease',
        transform: loading ? 'none' : 'translateY(0)',
      }}
      onMouseEnter={(e) => {
        if (!loading) {
          e.currentTarget.style.backgroundColor = '#ff8419ff'
          e.currentTarget.style.transform = 'translateY(-1px)'
        }
      }}
      onMouseLeave={(e) => {
        if (!loading) {
          e.currentTarget.style.backgroundColor = '#ffa556ff'
          e.currentTarget.style.transform = 'translateY(0)'
        }
      }}
    >
      {loading ? "⏳ Loading..." : "Xác nhận"}
    </button>
  </div>
)
}