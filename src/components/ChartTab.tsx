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
import styles from "./ChartTab.module.css"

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

  const activeChart = charts.find((chart) => chart.id === activeChartId)
  console.log("Active chart:", activeChart)


  // Function to export chart as PNG ('Download' Function)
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

  // Validate chart data before rendering (Kiểm tra dữ liệu biểu đồ trước khi hiển thị)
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
      <div className={styles.emptyState}>
        <div className={styles.emptyStateIcon}>📊</div>
        <h3 className={styles.emptyStateTitle}>Chưa có biểu đồ nào</h3>
        <p className={styles.emptyStateDescription}>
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
      <div className={styles.errorState}>
        <div className={styles.errorIcon}>⚠️</div>
        <h3 className={styles.errorTitle}>Lỗi dữ liệu biểu đồ</h3>
        <p className={styles.errorDescription}>
          Dữ liệu biểu đồ không hợp lệ. Vui lòng thử tạo biểu đồ mới.
        </p>
      </div>
    )
  }

  return (
    <div className={styles.chartTabContainer}>
      {/* Chart History Sidebar */}
      <div className={styles.mainContainer}>
        {/* Sidebar */}
        <div className={styles.sidebar}>
          <h4 className={styles.sidebarTitle}>
            📊 Lịch sử biểu đồ
          </h4>
          <div className={styles.chartList}>
            {charts.map((chart) => (
              <div
                key={chart.id}
                onClick={() => onSelectChart?.(chart.id)}
                className={`${styles.chartItem} ${chart.id === activeChartId ? styles.active : ''}`}
              >
                <div className={styles.chartItemTitle}>{chart.title}</div>
                <div className={styles.chartItemTimestamp}>{chart.timestamp}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Chart Area */}
        <div className={styles.chartContent}>
          {/* Chart Header */}
          <div className={styles.chartHeader}>
            <div className={styles.chartHeaderContent}>
              <h3 className={styles.chartTitle}>
                {activeChart.title}
              </h3>
              <button
                onClick={() => exportChart(activeChart.id)}
                className={styles.exportButton}
              >
                📥 Tải xuống
              </button>
            </div>
          </div>

          {/* Chart Container */}
          <div className={styles.chartContainer}>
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
            <div className={styles.insightsContainer}>
              <h4 className={styles.insightsTitle}>
                💡 Insights chính
              </h4>
              <div className={styles.insightsList}>
                {activeChart.insights.map((insight, index) => (
                  <div
                    key={index}
                    className={styles.insightItem}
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
