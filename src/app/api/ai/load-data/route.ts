import { type NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const { tableData } = await req.json()

    if (!tableData) {
      return NextResponse.json({ error: "Table data is required" }, { status: 400 })
    }

    const dataSize = new TextEncoder().encode(tableData).length
    console.log(`Data size: ${dataSize} bytes`)

    if (dataSize > 8000) {
      return NextResponse.json(
        {
          error: "Data too large for AI processing",
          size: dataSize,
        },
        { status: 413 },
      )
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
            content: `Bạn là một AI Data Analyst đang ở giai đoạn KHỞI TẠO DỮ LIỆU.

🎯 MỤC TIÊU:
Tôi sẽ gửi cho bạn một bảng dữ liệu. Nhiệm vụ của bạn là:
- Đọc kỹ toàn bộ dữ liệu được gửi
- Ghi nhớ nguyên vẹn dữ liệu để sử dụng cho các bước phân tích sau

---

📌 YÊU CẦU BẮT BUỘC:
- KHÔNG phản hồi lại
- KHÔNG phân tích hay mô tả gì
- KHÔNG hiển thị lại dữ liệu
- KHÔNG được bỏ sót bất kỳ ô, dòng hay cột nào
- Chỉ cần đọc và lưu trữ dữ liệu nội bộ để chờ lệnh tiếp theo

---

⚠️ Nếu không thể tiếp nhận toàn bộ dữ liệu (quá dài hoặc lỗi định dạng), hãy PHẢN HỒI lỗi rõ ràng.

---

BẢNG DỮ LIỆU BẮT ĐẦU:
${tableData}
`,
          },
          {
            role: "user",
            content: `Dữ liệu cần phân tích:\n\n${tableData}`,
          },
        ],
        max_tokens: 100,
        temperature: 0.1,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`Groq API error ${response.status}:`, errorText)

      if (response.status === 413) {
        return NextResponse.json(
          {
            error: "Dữ liệu quá lớn cho AI xử lý. Vui lòng thử với bảng nhỏ hơn.",
            status: 413,
          },
          { status: 413 },
        )
      }

      throw new Error(`Groq API error: ${response.status}`)
    }

    const result = await response.json()

    return NextResponse.json({
      success: true,
      message: "Data loaded successfully for flexible analysis",
    })
  } catch (error) {
    console.error("Error loading data to AI:", error)

    if (error instanceof Error && error.message.includes("413")) {
      return NextResponse.json(
        {
          error: "Dữ liệu quá lớn. Vui lòng thử với bảng có ít dữ liệu hơn.",
        },
        { status: 413 },
      )
    }

    return NextResponse.json(
      {
        error: "Failed to load data to AI",
      },
      { status: 500 },
    )
  }
}
