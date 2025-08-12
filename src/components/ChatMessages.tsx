"use client"

interface ChatMessage {
role: "user" | "assistant"
content: string
}

interface ChatMessagesProps {
messages: ChatMessage[]
aiLoading: boolean
}

export default function ChatMessages({ messages, aiLoading }: ChatMessagesProps) {
return (
  <div style={{
    maxHeight: '400px',
    overflowY: 'auto',
    padding: '20px',
    backgroundColor: '#f8fafc',
    borderRadius: '12px',
    marginBottom: '20px',
    border: '1px solid #e2e8f0'
  }}>
    {messages.map((msg, index) => (
      <div
        key={index}
        style={{
          marginBottom: '16px',
          padding: '16px',
          borderRadius: '12px',
          backgroundColor: msg.role === "user" ? '#e0f9ebff' : '#f5eae1ff',
          border: `1px solid ${msg.role === "user" ? '#6ff671ff' : '#ffb870ff'}`,
          maxWidth: '85%',
          marginLeft: msg.role === "user" ? 'auto' : '0',
          marginRight: msg.role === "user" ? '0' : 'auto'
        }}
      >
        <div
          style={{
            fontWeight: '600',
            marginBottom: '8px',
            color: msg.role === "user" ? '#08951bff' : '#e87204ff',
            fontSize: '14px'
          }}
        >
          {msg.role === "user" ? "👤 Bạn:" : "🤖 AI Analyst:"}
        </div>
        <div
          style={{
            lineHeight: '1.6',
            color: '#374151',
            fontSize: '14px'
          }}
          dangerouslySetInnerHTML={{
            __html: msg.content
              .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
              .replace(/• /g, "• ")
              .replace(/\n/g, "<br>"),
          }}
        />
      </div>
    ))}
    {aiLoading && (
      <div style={{
        textAlign: 'center',
        padding: '20px',
        color: '#6b7280',
        fontStyle: 'italic',
        backgroundColor: '#f3f4f6',
        borderRadius: '8px',
        border: '1px dashed #d1d5db'
      }}>
        🤖 AI đang tính toán và phân tích dữ liệu...
      </div>
    )}
  </div>
)
}