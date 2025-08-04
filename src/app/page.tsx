"use client"

import { useEffect, useState } from "react"
import { bitable } from "@lark-base-open/js-sdk"

interface Table {
  id: string
  name: string
}

export default function Page() {
  const [tables, setTables] = useState<Table[]>([])
  const [selectedTableId, setSelectedTableId] = useState("")
  const [baseId, setBaseId] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [isInitialized, setIsInitialized] = useState(false)
  const [debugInfo, setDebugInfo] = useState("")
  const [fetchResult, setFetchResult] = useState<any>(null)

  useEffect(() => {
    async function init() {
      try {
        console.log("🔍 [DEBUG] Starting SDK initialization...")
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

        console.log("✅ [DEBUG] SDK ready, getting table list...")
        setDebugInfo("SDK đã sẵn sàng, đang lấy danh sách bảng...")

        const tableList = await bitable.base.getTableMetaList()
        console.log("🔍 [DEBUG] Table list:", tableList)

        const formattedTables = tableList.map((t) => ({
          id: t.id,
          name: t.name,
        }))
        setTables(formattedTables)
        setDebugInfo(`Đã lấy được ${formattedTables.length} bảng`)

        // Lấy baseId
        let currentBaseId = ""
        try {
          const activeTable = await bitable.base.getActiveTable()
          currentBaseId = (activeTable as any)?.baseId || ""
          console.log("🔍 [DEBUG] BaseId from activeTable:", currentBaseId)
          setDebugInfo((prev) => prev + `, BaseId từ activeTable: ${currentBaseId}`)
        } catch (err) {
          console.log("❌ [ERROR] Getting activeTable:", err)
          setDebugInfo((prev) => prev + `, Lỗi lấy activeTable: ${err}`)
        }

        if (!currentBaseId) {
          const url = window.location.href
          const baseIdMatch = url.match(/base\/([^/?]+)/)
          if (baseIdMatch) {
            currentBaseId = baseIdMatch[1]
            console.log("🔍 [DEBUG] BaseId from URL:", currentBaseId)
            setDebugInfo((prev) => prev + `, BaseId từ URL: ${currentBaseId}`)
          }
        }

        if (!currentBaseId) {
          try {
            const selection = await bitable.base.getSelection()
            currentBaseId = (selection as any)?.baseId || ""
            console.log("🔍 [DEBUG] BaseId from selection:", currentBaseId)
            setDebugInfo((prev) => prev + `, BaseId từ selection: ${currentBaseId}`)
          } catch (err) {
            console.log("❌ [ERROR] Getting selection:", err)
            setDebugInfo((prev) => prev + `, Lỗi lấy selection: ${err}`)
          }
        }

        setBaseId(currentBaseId)
        console.log("✅ [DEBUG] Final BaseId:", currentBaseId)
        setDebugInfo((prev) => prev + `, Final BaseId: ${currentBaseId}`)
        setIsInitialized(true)

        if (formattedTables.length > 0) {
          setSelectedTableId(formattedTables[0].id)
          setDebugInfo((prev) => prev + `, Auto selected: ${formattedTables[0].name}`)
        }
      } catch (err) {
        console.log("❌ [ERROR] SDK initialization failed:", err)
        const errorMsg = `Không thể khởi tạo SDK: ${err}`
        setError(errorMsg)
        setDebugInfo(errorMsg)
      }
    }

    init()
  }, [])

  const handleGetData = async () => {
    if (!selectedTableId || !baseId) {
      setError("Vui lòng chọn bảng")
      return
    }

    console.log("🔍 [DEBUG] Starting data fetch...")
    console.log("🔍 [DEBUG] baseId:", baseId)
    console.log("🔍 [DEBUG] tableId:", selectedTableId)

    setLoading(true)
    setError("")
    setFetchResult(null)

    try {
      console.log("🔍 [DEBUG] Calling /api/data...")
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

      console.log("🔍 [DEBUG] Response status:", response.status)
      console.log("🔍 [DEBUG] Response ok:", response.ok)

      const result = await response.json()
      console.log("🔍 [DEBUG] Response data:", result)

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${result.error || "Unknown error"}`)
      }

      setFetchResult(result)
      console.log("✅ [DEBUG] Data fetch successful!")
    } catch (err) {
      console.log("❌ [ERROR] Data fetch failed:", err)
      const errorMsg = err instanceof Error ? err.message : "Có lỗi xảy ra"
      setError(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  // Render table data
  const renderTable = (data: any[]) => {
    if (!data || data.length === 0) return <p>Không có dữ liệu</p>

    // Get all unique keys from all records
    const allKeys = new Set<string>()
    data.forEach((record) => {
      Object.keys(record).forEach((key) => allKeys.add(key))
    })
    const headers = Array.from(allKeys).sort()

    return (
      <div style={{ maxHeight: "400px", overflow: "auto", border: "1px solid #ddd", borderRadius: "4px" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
          <thead>
            <tr style={{ backgroundColor: "#f5f5f5" }}>
              {headers.map((header) => (
                <th
                  key={header}
                  style={{
                    border: "1px solid #ddd",
                    padding: "8px",
                    textAlign: "left",
                    position: "sticky",
                    top: 0,
                    backgroundColor: "#f5f5f5",
                  }}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((record, index) => (
              <tr key={index} style={{ backgroundColor: index % 2 === 0 ? "white" : "#f9f9f9" }}>
                {headers.map((header) => (
                  <td key={header} style={{ border: "1px solid #ddd", padding: "8px" }}>
                    {record[header] !== null && record[header] !== undefined ? (
                      typeof record[header] === "object" ? (
                        JSON.stringify(record[header])
                      ) : (
                        String(record[header])
                      )
                    ) : (
                      <span style={{ color: "#999", fontStyle: "italic" }}>null</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  if (!isInitialized) {
    return (
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "20px" }}>
        <div style={{ textAlign: "center", padding: "20px", color: "#666" }}>Đang khởi tạo...</div>
        <div style={{ marginTop: "10px", fontSize: "12px", color: "#666", whiteSpace: "pre-wrap" }}>{debugInfo}</div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "20px" }}>
      <h1>🔍 Debug: Lark Data Fetch Test</h1>

      <div style={{ marginBottom: "15px" }}>
        <label htmlFor="table-select" style={{ display: "block", marginBottom: "5px", fontWeight: "500" }}>
          Chọn bảng:
        </label>
        <select
          id="table-select"
          value={selectedTableId}
          onChange={(e) => setSelectedTableId(e.target.value)}
          style={{
            width: "100%",
            padding: "8px 12px",
            border: "1px solid #ddd",
            borderRadius: "4px",
            fontSize: "14px",
          }}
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
        onClick={handleGetData}
        disabled={loading}
        style={{
          padding: "10px 20px",
          backgroundColor: loading ? "#ccc" : "#007bff",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: loading ? "not-allowed" : "pointer",
          marginBottom: "20px",
        }}
      >
        {loading ? "⏳ Đang tải..." : "🚀 Test Fetch Data"}
      </button>

      {/* Debug Info */}
      <div
        style={{
          marginBottom: "20px",
          padding: "15px",
          backgroundColor: "#f8f9fa",
          borderRadius: "4px",
          border: "1px solid #dee2e6",
        }}
      >
        <h3>🔍 Debug Information:</h3>
        <div style={{ fontSize: "12px", fontFamily: "monospace", whiteSpace: "pre-wrap" }}>{debugInfo}</div>
        {baseId && (
          <div style={{ marginTop: "10px" }}>
            <strong>Base ID:</strong> {baseId}
            <br />
            <strong>Selected Table ID:</strong> {selectedTableId}
          </div>
        )}
      </div>

      {error && (
        <div
          style={{
            backgroundColor: "#fee",
            color: "#c33",
            padding: "10px",
            borderRadius: "4px",
            margin: "10px 0",
            border: "1px solid #fcc",
          }}
        >
          ❌ {error}
        </div>
      )}

      {fetchResult && (
        <div>
          <h3>✅ Kết quả fetch:</h3>

          {/* Summary */}
          <div style={{ marginBottom: "15px", padding: "10px", backgroundColor: "#e8f5e8", borderRadius: "4px" }}>
            <strong>Tổng số bản ghi:</strong> {fetchResult.count}
            <br />
            <strong>Success:</strong> {fetchResult.success ? "✅" : "❌"}
          </div>

          {/* Raw JSON (collapsed) */}
          <details style={{ marginBottom: "20px" }}>
            <summary style={{ cursor: "pointer", fontWeight: "bold" }}>🔍 Raw JSON Response</summary>
            <pre
              style={{
                backgroundColor: "#f8f9fa",
                padding: "10px",
                borderRadius: "4px",
                fontSize: "11px",
                overflow: "auto",
                maxHeight: "300px",
              }}
            >
              {JSON.stringify(fetchResult, null, 2)}
            </pre>
          </details>

          {/* Table View */}
          {fetchResult.data && fetchResult.data.length > 0 && (
            <div>
              <h4>📋 Dữ liệu dạng bảng:</h4>
              {renderTable(fetchResult.data)}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
