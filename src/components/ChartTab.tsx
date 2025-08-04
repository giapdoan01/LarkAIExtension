"use client"

import { useRef } from "react"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  Filler,
} from "chart.js"
import { Chart } from "react-chartjs-2"
import type { ChartType } from "chart.js"

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  Filler,
)

interface ChartTabProps {
  charts: Array<{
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
  }>
  activeChartId: string | null
  onSelectChart?: (chartId: string) => void
}

export default function ChartTab({ charts, activeChartId, onSelectChart }: ChartTabProps) {
  const chartRefs = useRef<{ [key: string]: any }>({})

  console.log("ChartTab render - charts:", charts.length, "activeChartId:", activeChartId)

  const activeChart = charts.find((chart) => chart.id === activeChartId)
  console.log("Active chart:", activeChart)

  const exportChart = (chartId: string) => {
    const chartInstance = chartRefs.current[chartId]
    if (chartInstance && chartInstance.canvas) {
      try {
        const url = chartInstance.canvas.toDataURL("image/png")
        const link = document.createElement("a")
        link.download = `chart-${chartId}.png`
        link.href = url
        link.click()
      } catch (error) {
        console.error("Error exporting chart:", error)
        alert("Không thể xuất biểu đồ. Vui lòng thử lại.")
      }
    }
  }

  // Validate chart data before rendering
  const validateChartData = (chartConfig: any) => {
    if (!chartConfig || !chartConfig.data) {
      console.error("Chart config or data is missing")
      return false
    }

    if (!chartConfig.data.labels || !Array.isArray(chartConfig.data.labels)) {
      console.error("Chart labels are missing or not an array")
      return false
    }

    if (!chartConfig.data.datasets || !Array.isArray(chartConfig.data.datasets)) {
      console.error("Chart datasets are missing or not an array")
      return false
    }

    if (chartConfig.data.datasets.length === 0) {
      console.error("Chart datasets array is empty")
      return false
    }

    const dataset = chartConfig.data.datasets[0]
    if (!dataset.data || !Array.isArray(dataset.data)) {
      console.error("Dataset data is missing or not an array")
      return false
    }

    if (chartConfig.data.labels.length !== dataset.data.length) {
      console.error("Labels and data length mismatch")
      return false
    }

    return true
  }

  if (!activeChart) {
    return (
      <div
        style={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
          color: "#7f8c8d",
          textAlign: "center",
          padding: "40px",
        }}
      >
        <div style={{ fontSize: "48px", marginBottom: "20px" }}>📊</div>
        <h3 style={{ fontSize: "18px", marginBottom: "10px", color: "#2c3e50" }}>Chưa có biểu đồ nào</h3>
        <p style={{ fontSize: "14px", lineHeight: "1.5" }}>
          Hãy yêu cầu AI tạo biểu đồ trong tab Chat
          <br />
          Ví dụ: "Vẽ biểu đồ tròn phân bố CPU"
        </p>
      </div>
    )
  }

  // Validate active chart data
  if (!validateChartData(activeChart.chartConfig)) {
    return (
      <div
        style={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
          color: "#e74c3c",
          textAlign: "center",
          padding: "40px",
        }}
      >
        <div style={{ fontSize: "48px", marginBottom: "20px" }}>⚠️</div>
        <h3 style={{ fontSize: "18px", marginBottom: "10px", color: "#e74c3c" }}>Lỗi dữ liệu biểu đồ</h3>
        <p style={{ fontSize: "14px", lineHeight: "1.5" }}>
          Dữ liệu biểu đồ không hợp lệ. Vui lòng thử tạo biểu đồ mới.
        </p>
      </div>
    )
  }

  return (
    <div
      style={{
        height: "100%",
        background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
        padding: "20px",
        overflow: "auto",
      }}
    >
      {/* Chart History Sidebar */}
      <div style={{ display: "flex", gap: "20px", height: "100%" }}>
        {/* Sidebar */}
        <div
          style={{
            width: "200px",
            background: "rgba(255, 255, 255, 0.9)",
            borderRadius: "12px",
            padding: "15px",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            maxHeight: "100%",
            overflowY: "auto",
          }}
        >
          <h4
            style={{
              fontSize: "14px",
              fontWeight: "600",
              color: "#2c3e50",
              marginBottom: "15px",
              fontFamily: "'Inter', sans-serif",
            }}
          >
            📊 Lịch sử biểu đồ
          </h4>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {charts.map((chart) => (
              <div
                key={chart.id}
                onClick={() => onSelectChart?.(chart.id)}
                style={{
                  padding: "10px",
                  borderRadius: "8px",
                  background: chart.id === activeChartId ? "rgba(102, 126, 234, 0.1)" : "transparent",
                  border: chart.id === activeChartId ? "1px solid rgba(102, 126, 234, 0.3)" : "1px solid transparent",
                  cursor: "pointer",
                  fontSize: "12px",
                  color: "#2c3e50",
                  fontFamily: "'Inter', sans-serif",
                  transition: "all 0.2s ease",
                }}
                onMouseOver={(e) => {
                  if (chart.id !== activeChartId) {
                    e.currentTarget.style.background = "rgba(102, 126, 234, 0.05)"
                  }
                }}
                onMouseOut={(e) => {
                  if (chart.id !== activeChartId) {
                    e.currentTarget.style.background = "transparent"
                  }
                }}
              >
                <div style={{ fontWeight: "500", marginBottom: "4px" }}>{chart.title}</div>
                <div style={{ fontSize: "10px", color: "#7f8c8d" }}>{chart.timestamp}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Chart Area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {/* Chart Header */}
          <div
            style={{
              background: "rgba(255, 255, 255, 0.9)",
              borderRadius: "12px",
              padding: "20px",
              marginBottom: "20px",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3
                style={{
                  color: "#2c3e50",
                  fontSize: "18px",
                  fontWeight: "600",
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                {activeChart.title}
              </h3>
              <button
                onClick={() => exportChart(activeChart.id)}
                style={{
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  color: "white",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "8px",
                  fontSize: "12px",
                  fontWeight: "500",
                  cursor: "pointer",
                  fontFamily: "'Inter', sans-serif",
                  boxShadow: "0 4px 15px rgba(102, 126, 234, 0.3)",
                  transition: "all 0.2s ease",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = "translateY(-1px)"
                  e.currentTarget.style.boxShadow = "0 6px 20px rgba(102, 126, 234, 0.4)"
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = "translateY(0)"
                  e.currentTarget.style.boxShadow = "0 4px 15px rgba(102, 126, 234, 0.3)"
                }}
              >
                📥 Tải xuống
              </button>
            </div>
          </div>

          {/* Chart Container */}
          <div
            style={{
              background: "rgba(255, 255, 255, 0.9)",
              borderRadius: "12px",
              padding: "30px",
              marginBottom: "20px",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              height: "400px",
              flex: 1,
            }}
          >
            <Chart
              ref={(ref) => {
                if (ref) {
                  chartRefs.current[activeChart.id] = ref
                }
              }}
              type={activeChart.chartConfig.type}
              data={activeChart.chartConfig.data}
              options={{
                ...activeChart.chartConfig.options,
                responsive: true,
                maintainAspectRatio: false,
              }}
            />
          </div>

          {/* Insights */}
          {activeChart.insights && activeChart.insights.length > 0 && (
            <div
              style={{
                background: "rgba(255, 255, 255, 0.9)",
                borderRadius: "12px",
                padding: "20px",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
              }}
            >
              <h4
                style={{
                  color: "#2c3e50",
                  fontSize: "16px",
                  fontWeight: "600",
                  marginBottom: "15px",
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                💡 Insights chính
              </h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {activeChart.insights.map((insight, index) => (
                  <div
                    key={index}
                    style={{
                      background: "rgba(102, 126, 234, 0.05)",
                      padding: "12px 16px",
                      borderRadius: "8px",
                      borderLeft: "4px solid #667eea",
                      fontSize: "13px",
                      color: "#2c3e50",
                      fontFamily: "'Inter', sans-serif",
                      lineHeight: "1.5",
                    }}
                  >
                    • {insight}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
