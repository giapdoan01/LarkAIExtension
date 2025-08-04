"use client"

import { useEffect, useState } from "react"
import { bitable } from "@lark-base-open/js-sdk"
import ChartTab from "@/components/ChartTab"
import type { ChartType } from "chart.js"

interface Table {
  id: string
  name: string
}

interface ChatMessage {
  role: "user" | "assistant"
  content: string
}

interface ChartData {
  id: string
  title: string
  chartConfig: {
    type: ChartType
    data: {
      labels: string[]
      datasets: Array<{
        data: number[]
        backgroundColor?: string[]
        borderColor?: string[]
        borderWidth?: number
        label?: string
        [key: string]: any
      }>
    }
    options: any
  }
  insights: string[]
  timestamp: string
}

export default function Page() {
  const [tables, setTables] = useState<Table[]>([])
  const [selectedTableId, setSelectedTableId] = useState("")
  const [baseId, setBaseId] = useState("")
  const [tableData, setTableData] = useState<any[]>([])
  const [tableHtml, setTableHtml] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [isInitialized, setIsInitialized] = useState(false)
  const [debugInfo, setDebugInfo] = useState("")
  const [recordCount, setRecordCount] = useState(0)

  // AI Chat states
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [userInput, setUserInput] = useState("")
  const [aiLoading, setAiLoading] = useState(false)
  const [dataLoaded, setDataLoaded] = useState(false)
  const [aiFormatData, setAiFormatData] = useState("")

  // Tab and Chart states
  const [activeTab, setActiveTab] = useState<"chat" | "chart">("chat")
  const [charts, setCharts] = useState<ChartData[]>([])
  const [activeChartId, setActiveChartId] = useState<string | null>(null)

  useEffect(() => {
    async function init() {
      try {
        setDebugInfo("Đang khởi tạo SDK...")

        await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error("Timeout")), 10000)

          const checkReady = async () => {
            try {
              const tableList = await bitable.base.getTableMetaList()
              clearTimeout(timeout)
              resolve(tableList)
            } catch (err) {
              setTimeout(checkReady, 200)
            }
          }
          checkReady()
        })

        setDebugInfo("SDK đã sẵn sàng, đang lấy danh sách bảng...")

        const tableList = await bitable.base.getTableMetaList()
        const formattedTables = tableList.map((t) => ({
          id: t.id,
          name: t.name,
        }))
        setTables(formattedTables)
        setDebugInfo(`Đã lấy được ${formattedTables.length} bảng`)

        let currentBaseId = ""
        try {
          const activeTable = await bitable.base.getActiveTable()
          currentBaseId = (activeTable as any)?.baseId || ""
          setDebugInfo((prev) => prev + `, BaseId từ activeTable: ${currentBaseId}`)
        } catch (err) {
          setDebugInfo((prev) => prev + `, Lỗi lấy activeTable: ${err}`)
        }

        if (!currentBaseId) {
          const url = window.location.href
          const baseIdMatch = url.match(/base\/([^/?]+)/)
          if (baseIdMatch) {
            currentBaseId = baseIdMatch[1]
            setDebugInfo((prev) => prev + `, BaseId từ URL: ${currentBaseId}`)
          }
        }

        if (!currentBaseId) {
          try {
            const selection = await bitable.base.getSelection()
            currentBaseId = (selection as any)?.baseId || ""
            setDebugInfo((prev) => prev + `, BaseId từ selection: ${currentBaseId}`)
          } catch (err) {
            setDebugInfo((prev) => prev + `, Lỗi lấy selection: ${err}`)
          }
        }

        setBaseId(currentBaseId)
        setDebugInfo((prev) => prev + `, Final BaseId: ${currentBaseId}`)
        setIsInitialized(true)

        if (formattedTables.length > 0) {
          setSelectedTableId(formattedTables[0].id)
          setDebugInfo((prev) => prev + `, Auto selected: ${formattedTables[0].name}`)
        }
      } catch (err) {
        const errorMsg = `Không thể khởi tạo SDK: ${err}`
        setError(errorMsg)
        setDebugInfo(errorMsg)
        console.error(err)
      }
    }

    init()
  }, [])

  const handleGetData = async () => {
    if (!selectedTableId || !baseId) {
      setError("Vui lòng chọn bảng")
      return
    }

    setLoading(true)
    setError("")
    setTableData([])
    setTableHtml("")
    setRecordCount(0)
    setDataLoaded(false)

    try {
      const response = await fetch("/api/data", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          baseId,
          tableId: selectedTableId,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`HTTP ${response.status}: ${errorText}`)
      }

      const result = await response.json()
      const data = result.data || []

      // Xử lý null values trước
      const processedData = processNullValues(data)

      // Convert thành table view
      const htmlTable = convertToTable(processedData)
      setTableData(processedData)
      setTableHtml(htmlTable)
      setRecordCount(processedData.length)

      // Load data vào AI với format table có null
      const aiFormatData = convertToAITableFormat(processedData)
      setAiFormatData(aiFormatData)
      await loadDataToAI(aiFormatData)
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Có lỗi xảy ra"
      setError(errorMsg)
      console.error("Error:", err)
    } finally {
      setLoading(false)
    }
  }

  const processNullValues = (data: any[]): any[] => {
    return data.map((record) => {
      const processedRecord: any = {}

      Object.keys(record).forEach((key) => {
        const value = record[key]

        if (value === null || value === undefined) {
          processedRecord[key] = null
        } else if (Array.isArray(value)) {
          if (value.length === 0) {
            processedRecord[key] = null
          } else if (typeof value[0] === "object" && value[0] !== null) {
            // Xử lý array of objects (như user info)
            const names = value.map((item) => item.name || item.en_name || JSON.stringify(item))
            processedRecord[key] = names.length > 0 ? names.join(", ") : null
          } else {
            // Array of strings
            processedRecord[key] = value.join(", ")
          }
        } else if (typeof value === "object") {
          processedRecord[key] = JSON.stringify(value)
        } else {
          const stringValue = String(value).trim()
          processedRecord[key] = stringValue === "" ? null : stringValue
        }
      })

      return processedRecord
    })
  }

  const loadDataToAI = async (tableData: string) => {
    try {
      setAiLoading(true)

      // Kiểm tra kích thước dữ liệu trước khi gửi
      const dataSize = new TextEncoder().encode(tableData).length
      console.log(`Data size: ${dataSize} bytes, Records: ${recordCount}`)

      if (dataSize > 8000) {
        setError(
          `⚠️ Dữ liệu quá lớn cho AI xử lý (${dataSize} bytes). Bảng có ${recordCount} bản ghi. Vui lòng thử với bảng nhỏ hơn.`,
        )
        return
      }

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
          setError(
            `⚠️ Dữ liệu quá lớn cho AI xử lý (${dataSize} bytes). Bảng có ${recordCount} bản ghi. Vui lòng thử với bảng nhỏ hơn.`,
          )
          return
        }
        throw new Error(result.error || "Không thể load dữ liệu vào AI")
      }

      setDataLoaded(true)
      setMessages([
        {
          role: "assistant",
          content: `Hôm nay bạn muốn phân tích gì?`,
        },
      ])
    } catch (err) {
      console.error("Error loading data to AI:", err)
      setError(`Không thể load dữ liệu vào AI. Kích thước: ${new TextEncoder().encode(tableData).length} bytes`)
    } finally {
      setAiLoading(false)
    }
  }

  const handleSendMessage = async () => {
    if (!userInput.trim() || !dataLoaded) return

    const newMessage: ChatMessage = {
      role: "user",
      content: userInput,
    }

    setMessages((prev) => [...prev, newMessage])
    setUserInput("")
    setAiLoading(true)

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userInput,
          tableData: aiFormatData,
        }),
      })

      if (!response.ok) {
        throw new Error("Lỗi khi gọi AI")
      }

      const result = await response.json()

      // Add AI response to chat
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.message,
        },
      ])

      // If AI generated a chart, add it to charts and switch to chart tab
      if (result.hasChart && result.chartConfig) {
        console.log("Chart detected, validating config:", result.chartConfig)

        // Validate chart config before adding
        if (
          result.chartConfig.data &&
          result.chartConfig.data.datasets &&
          Array.isArray(result.chartConfig.data.datasets) &&
          result.chartConfig.data.datasets.length > 0 &&
          result.chartConfig.data.labels &&
          Array.isArray(result.chartConfig.data.labels)
        ) {
          console.log("Chart config is valid, creating chart...")

          const newChart: ChartData = {
            id: Date.now().toString(),
            title: result.chartConfig.title || "Biểu đồ mới",
            chartConfig: result.chartConfig,
            insights: result.insights || [],
            timestamp: new Date().toLocaleTimeString("vi-VN"),
          }

          console.log("Adding new chart:", newChart)
          setCharts((prev) => {
            const updated = [...prev, newChart]
            console.log("Updated charts array:", updated)
            return updated
          })

          console.log("Setting active chart ID:", newChart.id)
          setActiveChartId(newChart.id)

          console.log("Switching to chart tab...")
          setActiveTab("chart")

          // Add success message to chat
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: "✅ **Biểu đồ đã được tạo!** Đã chuyển sang tab Chart để xem kết quả.",
            },
          ])
        } else {
          console.error("Invalid chart config received:", result.chartConfig)
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: "⚠️ Có lỗi khi tạo biểu đồ. Dữ liệu không hợp lệ. Vui lòng thử lại với câu hỏi khác.",
            },
          ])
        }
      } else {
        console.log("No chart in response, hasChart:", result.hasChart)
      }
    } catch (err) {
      console.error("Error sending message:", err)
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "❌ **Lỗi:** Xin lỗi, có lỗi xảy ra khi xử lý câu hỏi của bạn. Vui lòng thử lại.",
        },
      ])
    } finally {
      setAiLoading(false)
    }
  }

  const convertToTable = (data: any[]): string => {
    if (data.length === 0) return "<p>Không có dữ liệu</p>"

    // Lấy tất cả các headers từ tất cả records
    const allHeaders = new Set<string>()
    data.forEach((record) => {
      Object.keys(record).forEach((key) => allHeaders.add(key))
    })

    const headers = Array.from(allHeaders).sort()

    // Tạo HTML table
    let tableHtml = `<table class="data-table">
      <thead>
        <tr>
          ${headers.map((header) => `<th>${header}</th>`).join("")}
        </tr>
      </thead>
      <tbody>`

    // Tạo data rows
    data.forEach((record) => {
      tableHtml += "<tr>"
      headers.forEach((header) => {
        const value = record[header]
        let cellContent = ""

        if (value === null) {
          cellContent = '<span class="null-value">null</span>'
        } else {
          cellContent = String(value)
        }

        tableHtml += `<td>${cellContent}</td>`
      })
      tableHtml += "</tr>"
    })

    tableHtml += "</tbody></table>"
    return tableHtml
  }

  const convertToAITableFormat = (data: any[]): string => {
    if (data.length === 0) return "Không có dữ liệu"

    // Lấy tất cả các headers
    const allHeaders = new Set<string>()
    data.forEach((record) => {
      Object.keys(record).forEach((key) => allHeaders.add(key))
    })
    const headers = Array.from(allHeaders).sort()

    // Tạo format tối ưu cho AI với khả năng tính toán
    let tableFormat = `=== THÔNG TIN BẢNG DỮ LIỆU ===\n`
    tableFormat += `Tổng số bản ghi: ${data.length}\n`
    tableFormat += `Các cột: ${headers.join(", ")}\n\n`

    // Phân tích từng cột để AI hiểu được loại dữ liệu
    tableFormat += `=== PHÂN TÍCH CỘT CHI TIẾT ===\n`
    headers.forEach((header) => {
      const values = data.map((record) => record[header])
      const nonNullValues = values.filter((v) => v !== null)
      const nullCount = values.length - nonNullValues.length

      // Kiểm tra xem có phải cột số không
      const numericValues = nonNullValues.filter((v) => !isNaN(Number.parseFloat(String(v))))
      const isNumericColumn = numericValues.length > nonNullValues.length * 0.7

      tableFormat += `\n📊 ${header}:\n`
      tableFormat += `• Loại: ${isNumericColumn ? "SỐ (có thể tính tổng)" : "TEXT/CATEGORY"}\n`
      tableFormat += `• Có dữ liệu: ${nonNullValues.length}, Null: ${nullCount}\n`

      if (isNumericColumn) {
        // Tính tổng cho cột số
        const sum = numericValues.reduce((acc, val) => acc + Number.parseFloat(String(val)), 0)
        const avg = sum / numericValues.length
        tableFormat += `• Tổng: ${sum.toLocaleString("vi-VN")}\n`
        tableFormat += `• Trung bình: ${avg.toLocaleString("vi-VN")}\n`
      }

      // Đếm từng giá trị unique (top 10)
      const valueCounts: { [key: string]: number } = {}
      nonNullValues.forEach((value) => {
        const strValue = String(value)
        valueCounts[strValue] = (valueCounts[strValue] || 0) + 1
      })

      if (Object.keys(valueCounts).length > 0) {
        tableFormat += `• Top giá trị:\n`
        Object.entries(valueCounts)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 10)
          .forEach(([value, count]) => {
            const shortValue = value.length > 30 ? value.substring(0, 30) + "..." : value
            tableFormat += `  - "${shortValue}": ${count} lần\n`
          })
      }
    })

    // Thêm mẫu dữ liệu để AI hiểu cấu trúc
    tableFormat += `\n=== MẪU DỮ LIỆU (để hiểu cấu trúc) ===\n`
    const sampleIndices = [0, Math.floor(data.length / 2), data.length - 1].filter(
      (index) => index >= 0 && index < data.length,
    )

    sampleIndices.forEach((index) => {
      const record = data[index]
      tableFormat += `\nBản ghi ${index + 1}:\n`
      headers.forEach((header) => {
        const value = record[header]
        const displayValue = value === null ? "null" : String(value)
        const shortValue = displayValue.length > 50 ? displayValue.substring(0, 50) + "..." : displayValue
        tableFormat += `  ${header}: ${shortValue}\n`
      })
    })

    // Hướng dẫn AI cách tính toán
    tableFormat += `\n=== HƯỚNG DẪN TÍNH TOÁN ===\n`
    tableFormat += `• Để tính tổng theo nhóm: GROUP BY cột category, SUM cột số\n`
    tableFormat += `• Để tính phần trăm: (giá trị / tổng) * 100\n`
    tableFormat += `• Để so sánh: sắp xếp theo giá trị giảm dần\n`
    tableFormat += `• Luôn sử dụng dữ liệu đã tính toán cho biểu đồ, không dùng raw data\n`

    return tableFormat
  }

  // Quick chart questions - cập nhật để focus vào tổng hợp
  const quickChartQuestions = [
    "Tổng chi phí theo phòng ban",
    "So sánh doanh thu các khu vực",
    "Phân bố ngân sách theo dự án",
    "Biểu đồ tổng tiền theo đơn vị",
  ]

  if (!isInitialized) {
    return (
      <div className="container">
        <div className="loading">Đang khởi tạo...</div>
        <div style={{ marginTop: "10px", fontSize: "12px", color: "#666" }}>{debugInfo}</div>
      </div>
    )
  }

  return (
    <div className="container">
      <h1>🚀 Smart Analytics & Aggregation Charts</h1>

      <div className="form-group">
        <label htmlFor="table-select">Chọn bảng:</label>
        <select id="table-select" value={selectedTableId} onChange={(e) => setSelectedTableId(e.target.value)}>
          <option value="">-- Chọn bảng --</option>
          {tables.map((table) => (
            <option key={table.id} value={table.id}>
              {table.name}
            </option>
          ))}
        </select>
      </div>

      <button onClick={handleGetData} disabled={loading} style={{ marginBottom: "20px" }}>
        {loading ? "⏳ Loading..." : "Xác nhận"}
      </button>

      {error && <div className="error">❌ {error}</div>}

      {/* Tab Navigation */}
      {dataLoaded && (
        <div style={{ marginTop: "30px" }}>
          <div
            style={{
              display: "flex",
              borderBottom: "1px solid #ddd",
              marginBottom: "0",
            }}
          >
            <button
              onClick={() => setActiveTab("chat")}
              style={{
                padding: "12px 24px",
                border: "none",
                background: activeTab === "chat" ? "#667eea" : "transparent",
                color: activeTab === "chat" ? "white" : "#666",
                borderRadius: "8px 8px 0 0",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "500",
                position: "relative",
              }}
            >
              💬 Chat
            </button>
            <button
              onClick={() => setActiveTab("chart")}
              style={{
                padding: "12px 24px",
                border: "none",
                background: activeTab === "chart" ? "#667eea" : "transparent",
                color: activeTab === "chart" ? "white" : "#666",
                borderRadius: "8px 8px 0 0",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "500",
                position: "relative",
              }}
            >
              📊 Chart {charts.length > 0 && <span style={{ fontSize: "10px" }}>({charts.length})</span>}
            </button>
          </div>

          {/* Tab Content */}
          <div
            style={{
              border: "1px solid #ddd",
              borderTop: "none",
              borderRadius: "0 0 8px 8px",
              height: "600px",
              overflow: "hidden",
            }}
          >
            {activeTab === "chat" ? (
              <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
                {/* Chat Messages */}
                <div
                  className="chat-messages"
                  style={{
                    flex: 1,
                    overflowY: "auto",
                    padding: "15px",
                    backgroundColor: "#f9f9f9",
                  }}
                >
                  {messages.map((msg, index) => (
                    <div
                      key={index}
                      style={{
                        marginBottom: "15px",
                        padding: "12px",
                        backgroundColor: msg.role === "user" ? "#e3f2fd" : "#f1f8e9",
                        borderRadius: "8px",
                        borderLeft: `4px solid ${msg.role === "user" ? "#2196f3" : "#4caf50"}`,
                      }}
                    >
                      <strong style={{ color: msg.role === "user" ? "#1976d2" : "#388e3c" }}>
                        {msg.role === "user" ? "👤 Bạn:" : "🤖 AI Analyst:"}
                      </strong>
                      <div
                        style={{ marginTop: "8px", lineHeight: "1.6", whiteSpace: "pre-wrap" }}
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
                    <div style={{ padding: "12px", fontStyle: "italic", color: "#666", textAlign: "center" }}>
                      🤖 AI đang tính toán và phân tích dữ liệu...
                    </div>
                  )}
                </div>

                {/* Chat Input */}
                <div style={{ padding: "15px", borderTop: "1px solid #eee", backgroundColor: "white" }}>
                  <div style={{ display: "flex", gap: "10px" }}>
                    <input
                      type="text"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                      placeholder="💬 Hỏi về tổng hợp dữ liệu... (VD: Tổng chi phí theo phòng ban)"
                      style={{
                        flex: 1,
                        padding: "12px",
                        border: "1px solid #ddd",
                        borderRadius: "6px",
                        fontSize: "14px",
                      }}
                      disabled={aiLoading}
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={aiLoading || !userInput.trim()}
                      style={{
                        padding: "12px 20px",
                        minWidth: "80px",
                        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                      }}
                    >
                      {aiLoading ? "⏳" : "🚀 Gửi"}
                    </button>
                  </div>

                  {/* Quick Chart Buttons */}
                  <div style={{ marginTop: "10px" }}>
                    <div style={{ fontSize: "12px", color: "#666", marginBottom: "8px" }}>🧮 Tính toán nhanh:</div>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      {quickChartQuestions.map((question, index) => (
                        <button
                          key={index}
                          onClick={() => setUserInput(question)}
                          style={{
                            padding: "6px 12px",
                            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                            color: "white",
                            border: "none",
                            borderRadius: "20px",
                            fontSize: "11px",
                            cursor: "pointer",
                          }}
                        >
                          {question}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <ChartTab charts={charts} activeChartId={activeChartId} onSelectChart={setActiveChartId} />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
