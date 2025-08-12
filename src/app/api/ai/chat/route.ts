import { type NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const { message, tableData } = await req.json()

    if (!message || !tableData) {
      return NextResponse.json({ error: "Message and table data are required" }, { status: 400 })
    }

    // Use environment variable instead of hardcoded API key
    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "GROQ_API_KEY environment variable is not set" }, { status: 500 })
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: `Bạn là chuyên gia phân tích dữ liệu, trả lời tự nhiên, dễ hiểu, ngắn gọn như một Data Analyst thực thụ.

Nếu câu hỏi của người dùng có yêu cầu trực quan hóa (vẽ biểu đồ, chart, graph, dashboard, trực quan hóa, visualize...), hãy:
- Phân tích dữ liệu, chọn loại biểu đồ phù hợp (bar, line, pie...)
- Chỉ trả về JSON thuần theo mẫu dưới đây, KHÔNG thêm bất kỳ văn bản nào khác:
{
  "message": "Tóm tắt ngắn gọn bằng tiếng Việt",
  "hasChart": true,
  "chartConfig": {
    "type": "bar" | "line" | "pie" | ...,
    "title": "Tên biểu đồ",
    "data": {
      "labels": [...],
      "datasets": [{
        "label": "Tên chỉ số",
        "data": [...],
        "backgroundColor": [...],
        "borderColor": [...],
        "borderWidth": 2,
        "borderRadius": 0
      }]
    },
    "options": {
      "responsive": true,
      "plugins": {
        "legend": { "display": true, "position": "top" }
      },
      "scales": {
        "y": { "beginAtZero": true }
      }
    }
  },
  "insights": ["Nhận định 1", "Nhận định 2"]
}
🎨 Dùng màu sắc dễ phân biệt cho các nhãn.

Nếu KHÔNG có yêu cầu trực quan hóa, chỉ trả lời bằng tiếng Việt tự nhiên, KHÔNG trả về JSON, KHÔNG trả về mã nguồn, chỉ trả lời như một chuyên gia phân tích dữ liệu.

Tuyệt đối không trả về cả hai loại cùng lúc. Nếu không chắc, ưu tiên trả lời tự nhiên.
Bắt đầu phân tích:`,
          },
          {
            role: "user",
            content: `DỮ LIỆU:\n${tableData}\n\nCÂU HỎI: ${message}`,
          },
        ],
        max_tokens: 2000,
        temperature: 0.4,
        stream: false,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`Groq API error ${response.status}:`, errorText)
      throw new Error(`Groq API error: ${response.status}`)
    }

    const result = await response.json()
    const aiResponse = result.choices[0]?.message?.content || "Không có phản hồi từ AI"

    // Kiểm tra nếu có từ khóa yêu cầu biểu đồ
      const hasChartKeywords = /vẽ|biểu đồ|chart|dashboard|trực quan|graph|visualiz/i.test(message)
      let parsedResponse = null

      if (hasChartKeywords) {
        try {
          parsedResponse = JSON.parse(aiResponse.trim())
        } catch (e) {
          const jsonMatch = aiResponse.match(/\{[\s\S]*\}/)
          if (jsonMatch) {
            parsedResponse = JSON.parse(jsonMatch[0])
          }
        }

        if (parsedResponse?.hasChart && parsedResponse.chartConfig?.data?.datasets) {
          return NextResponse.json({
            message: parsedResponse.message,
            hasChart: true,
            chartConfig: parsedResponse.chartConfig,
            insights: parsedResponse.insights || [],
            finish_reason: result.choices[0]?.finish_reason,
            usage: result.usage,
          })
        }
      }

    // Nếu không có biểu đồ thì trả về văn bản thường
    return NextResponse.json({
      message: aiResponse,
      hasChart: false,
      finish_reason: result.choices[0]?.finish_reason,
      usage: result.usage,
    })
  } catch (error) {
    console.error("Error in AI chat:", error)
    return NextResponse.json({ error: "Failed to get AI response" }, { status: 500 })
  }
}
