interface ChatMessage {
role: "user" | "assistant"
content: string
}

export class ApiService {
static async fetchTableData(baseId: string, tableId: string) {
  const response = await fetch("/api/data", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      baseId,
      tableId,
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`HTTP ${response.status}: ${errorText}`)
  }

  const result = await response.json()
  return result.data || []
}

static async loadDataToAI(tableData: string) {
  const response = await fetch("/api/ai/load-data", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tableData: tableData,
    }),
  })

  const result = await response.json()

  if (!response.ok) {
    if (response.status === 413) {
      throw new Error(`⚠️ Dữ liệu quá lớn cho AI xử lý. Vui lòng thử với bảng nhỏ hơn.`)
    }
    throw new Error(result.error || "Không thể load dữ liệu vào AI")
  }

  return result
}

static async sendChatMessage(message: string, tableData: string) {
  const response = await fetch("/api/ai/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message,
      tableData,
    }),
  })

  if (!response.ok) {
    throw new Error("Lỗi khi gọi AI")
  }

  return await response.json()
}
}