"use client"

import { useState } from "react"
import ChartTab from "@/components/ChartTab"
import TableSelection from "@/components/TableSelection"
import ChatMessages from "@/components/ChatMessages"
import ChatInput from "@/components/ChatInput"
import TabNavigation from "@/components/TabNavigation"
import ErrorNotification from "@/components/ErrorNotification"
import LoadingSpinner from "@/components/LoadingSpinner"
import { useBitable } from "@/hooks/useBitable"
import { useChat } from "@/hooks/useChat"
import { ApiService } from "@/utils/apiService"
import { processNullValues, convertToAITableFormat } from "@/utils/dataUtils"
import { styles } from "@/utils/styles"

export default function Page() {
const { tables, baseId, isInitialized, error, setError } = useBitable()
const {
  messages,
  userInput,
  setUserInput,
  aiLoading,
  dataLoaded,
  aiFormatData,
  setAiFormatData,
  charts,
  activeChartId,
  setActiveChartId,
  initializeChat,
  handleSendMessage
} = useChat()

const [selectedTableId, setSelectedTableId] = useState("")
const [loading, setLoading] = useState(false)
const [recordCount, setRecordCount] = useState(0)
const [activeTab, setActiveTab] = useState<"chat" | "chart">("chat")

// Auto-select first table when tables are loaded
useState(() => {
  if (tables.length > 0 && !selectedTableId) {
    setSelectedTableId(tables[0].id)
  }
})

const handleGetData = async () => {
  if (!selectedTableId || !baseId) {
    setError("Vui lòng chọn bảng")
    return
  }

  setLoading(true)
  setError("")
  setRecordCount(0)

  try {
    const data = await ApiService.fetchTableData(baseId, selectedTableId)
    const processedData = processNullValues(data)
    setRecordCount(processedData.length)

    const aiFormatData = convertToAITableFormat(processedData)
    setAiFormatData(aiFormatData)

    const dataSize = new TextEncoder().encode(aiFormatData).length
    if (dataSize > 8000) {
      setError(
        `⚠️ Dữ liệu quá lớn cho AI xử lý (${dataSize} bytes). Bảng có ${recordCount} bản ghi. Vui lòng thử với bảng nhỏ hơn.`
      )
      return
    }

    await ApiService.loadDataToAI(aiFormatData)
    initializeChat()
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Có lỗi xảy ra"
    setError(errorMsg)
    console.error("Error:", err)
  } finally {
    setLoading(false)
  }
}

if (!isInitialized) {
  return <LoadingSpinner />
}

return (
  <div style={styles.container}>
    <h1 style={styles.header}>
      <span style={styles.logo}>BQ</span>
      Smart Analytics & Aggregation Charts
    </h1>

    <TableSelection
      tables={tables}
      selectedTableId={selectedTableId}
      onTableSelect={setSelectedTableId}
      onGetData={handleGetData}
      loading={loading}
    />

    <ErrorNotification error={error} />

    {dataLoaded && (
      <div style={styles.contentWrapper}>
        <TabNavigation
          activeTab={activeTab}
          onTabChange={setActiveTab}
          chartCount={charts.length}
        />

        <div style={styles.tabContent}>
          {activeTab === "chat" ? (
            <div style={styles.chatContainer}>
              <ChatMessages messages={messages} aiLoading={aiLoading} />
              <ChatInput
                userInput={userInput}
                onInputChange={setUserInput}
                onSendMessage={() => handleSendMessage(setActiveTab)}
                aiLoading={aiLoading}
                dataLoaded={dataLoaded}
              />
            </div>
          ) : (
            <ChartTab
              charts={charts}
              activeChartId={activeChartId}
              onSelectChart={setActiveChartId}
            />
          )}
        </div>
      </div>
    )}
  </div>
)
}