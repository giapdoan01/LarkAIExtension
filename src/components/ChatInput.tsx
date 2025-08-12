"use client"

interface ChatInputProps {
userInput: string
onInputChange: (value: string) => void
onSendMessage: () => void
aiLoading: boolean
dataLoaded: boolean
}

export default function ChatInput({
userInput,
onInputChange,
onSendMessage,
aiLoading,
dataLoaded,
}: ChatInputProps) {
const quickChartQuestions = [
  "Tổng chi phí theo phòng ban",
  "So sánh doanh thu các khu vực", 
  "Phân bố ngân sách theo dự án",
  "Biểu đồ tổng tiền theo đơn vị",
]

const handleKeyPress = (e: React.KeyboardEvent) => {
  if (e.key === "Enter") {
    onSendMessage()
  }
}

const isDisabled = aiLoading || !dataLoaded

return (
  <div>
    <div style={{
      display: 'flex',
      gap: '12px',
      marginBottom: '16px'
    }}>
      <input
        type="text"
        value={userInput}
        onChange={(e) => onInputChange(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder="💬 Hỏi về tổng hợp dữ liệu... (VD: Tổng chi phí theo phòng ban)"
        disabled={isDisabled}
        style={{
          flex: 1,
          padding: '12px 16px',
          border: '2px solid #e5e7eb',
          borderRadius: '8px',
          fontSize: '14px',
          backgroundColor: isDisabled ? '#f9fafb' : 'white',
          color: isDisabled ? '#9ca3af' : '#374151',
          cursor: isDisabled ? 'not-allowed' : 'text',
          transition: 'border-color 0.2s ease'
        }}
        onFocus={(e) => !isDisabled && (e.target.style.borderColor = '#3b82f6')}
        onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
      />
      <button
        onClick={onSendMessage}
        disabled={isDisabled || !userInput.trim()}
        style={{
          backgroundColor: (isDisabled || !userInput.trim()) ? '#9ca3af' : '#10b981',
          color: 'white',
          padding: '12px 20px',
          border: 'none',
          borderRadius: '8px',
          fontSize: '14px',
          fontWeight: '600',
          cursor: (isDisabled || !userInput.trim()) ? 'not-allowed' : 'pointer',
          transition: 'all 0.2s ease',
          whiteSpace: 'nowrap'
        }}
        onMouseEnter={(e) => {
          if (!isDisabled && userInput.trim()) {
            e.currentTarget.style.backgroundColor = '#df6f05ff'
          }
        }}
        onMouseLeave={(e) => {
          if (!isDisabled && userInput.trim()) {
            e.currentTarget.style.backgroundColor = '#F97A00'
          }
        }}
      >
        {aiLoading ? "⏳" : "🚀 Gửi"}
      </button>
    </div>

    <div>
      <div style={{
        marginBottom: '8px',
        fontSize: '13px',
        fontWeight: '500',
        color: '#6b7280'
      }}>
        🧮 Tính toán nhanh:
      </div>
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px'
      }}>
        {quickChartQuestions.map((question, index) => (
          <button
            key={index}
            onClick={() => onInputChange(question)}
            style={{
              padding: '6px 12px',
              backgroundColor: '#f3f4f6',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#374151',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#e5e7eb'
              e.currentTarget.style.borderColor = '#9ca3af'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#f3f4f6'
              e.currentTarget.style.borderColor = '#d1d5db'
            }}
          >
            {question}
          </button>
        ))}
      </div>
    </div>
  </div>
)
}