export const processNullValues = (data: any[]): any[] => {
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
        const names = value.map((item) => item.name || item.en_name || JSON.stringify(item))
        processedRecord[key] = names.length > 0 ? names.join(", ") : null
      } else {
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

export const convertToAITableFormat = (data: any[]): string => {
if (data.length === 0) return "Không có dữ liệu"

const allHeaders = new Set<string>()
data.forEach((record) => {
  Object.keys(record).forEach((key) => allHeaders.add(key))
})
const headers = Array.from(allHeaders).sort()

let tableFormat = `=== THÔNG TIN BẢNG DỮ LIỆU ===\n`
tableFormat += `Tổng số bản ghi: ${data.length}\n`
tableFormat += `Các cột: ${headers.join(", ")}\n\n`

tableFormat += `=== PHÂN TÍCH CỘT CHI TIẾT ===\n`
headers.forEach((header) => {
  const values = data.map((record) => record[header])
  const nonNullValues = values.filter((v) => v !== null)
  const nullCount = values.length - nonNullValues.length

  const numericValues = nonNullValues.filter((v) => !isNaN(Number.parseFloat(String(v))))
  const isNumericColumn = numericValues.length > nonNullValues.length * 0.7

  tableFormat += `\n📊 ${header}:\n`
  tableFormat += `• Loại: ${isNumericColumn ? "SỐ (có thể tính tổng)" : "TEXT/CATEGORY"}\n`
  tableFormat += `• Có dữ liệu: ${nonNullValues.length}, Null: ${nullCount}\n`

  if (isNumericColumn) {
    const sum = numericValues.reduce((acc, val) => acc + Number.parseFloat(String(val)), 0)
    const avg = sum / numericValues.length
    tableFormat += `• Tổng: ${sum.toLocaleString("vi-VN")}\n`
    tableFormat += `• Trung bình: ${avg.toLocaleString("vi-VN")}\n`
  }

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

tableFormat += `\n=== HƯỚNG DẪN TÍNH TOÁN ===\n`
tableFormat += `• Để tính tổng theo nhóm: GROUP BY cột category, SUM cột số\n`
tableFormat += `• Để tính phần trăm: (giá trị / tổng) * 100\n`
tableFormat += `• Để so sánh: sắp xếp theo giá trị giảm dần\n`
tableFormat += `• Luôn sử dụng dữ liệu đã tính toán cho biểu đồ, không dùng raw data\n`

return tableFormat
}