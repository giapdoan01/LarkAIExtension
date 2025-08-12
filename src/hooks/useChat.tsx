"use client"

import { useState } from "react"
import { ApiService } from "@/utils/apiService"
import type { ChartType } from "chart.js"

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

export function useChat() {
const [messages, setMessages] = useState<ChatMessage[]>([])
const [userInput, setUserInput] = useState("")
const [aiLoading, setAiLoading] = useState(false)
const [dataLoaded, setDataLoaded] = useState(false)
const [aiFormatData, setAiFormatData] = useState("")
const [charts, setCharts] = useState<ChartData[]>([])
const [activeChartId, setActiveChartId] = useState<string | null>(null)

const initializeChat = () => {
  setDataLoaded(true)
  setMessages([
    {
      role: "assistant",
      content: `Hôm nay bạn muốn phân tích gì?`,
    },
  ])
}

const handleSendMessage = async (onTabChange: (tab: "chart") => void) => {
  if (!userInput.trim() || !dataLoaded) return

  const newMessage: ChatMessage = {
    role: "user",
    content: userInput,
  }

  setMessages((prev) => [...prev, newMessage])
  setUserInput("")
  setAiLoading(true)

  try {
    const result = await ApiService.sendChatMessage(userInput, aiFormatData)

    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: result.message,
      },
    ])

    if (result.hasChart && result.chartConfig) {
      if (
        result.chartConfig.data &&
        result.chartConfig.data.datasets &&
        Array.isArray(result.chartConfig.data.datasets) &&
        result.chartConfig.data.datasets.length > 0 &&
        result.chartConfig.data.labels &&
        Array.isArray(result.chartConfig.data.labels)
      ) {
        const newChart: ChartData = {
          id: Date.now().toString(),
          title: result.chartConfig.title || "Biểu đồ mới",
          chartConfig: result.chartConfig,
          insights: result.insights || [],
          timestamp: new Date().toLocaleTimeString("vi-VN"),
        }

        setCharts((prev) => [...prev, newChart])
        setActiveChartId(newChart.id)
        onTabChange("chart")

        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "✅ **Biểu đồ đã được tạo!** Đã chuyển sang tab Chart để xem kết quả.",
          },
        ])
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "⚠️ Có lỗi khi tạo biểu đồ. Dữ liệu không hợp lệ. Vui lòng thử lại với câu hỏi khác.",
          },
        ])
      }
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

return {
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
}
}