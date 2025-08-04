import { type NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  try {
    if (!process.env.LARK_APP_ID || !process.env.LARK_APP_SECRET) {
      return NextResponse.json({ error: "Server configuration error: Missing environment variables" }, { status: 500 })
    }

    const body = await req.json()
    const { baseId, tableId } = body

    if (!baseId || !tableId) {
      return NextResponse.json({ error: "baseId và tableId là bắt buộc" }, { status: 400 })
    }

    const { fetchRecords } = await import("@/lib/fetchRecords")
    const data = await fetchRecords(baseId, tableId)

    return NextResponse.json({
      success: true,
      count: data.length,
      data: data,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
