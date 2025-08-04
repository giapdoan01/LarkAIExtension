import { type NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  console.log("🔍 [DEBUG] API /api/data được gọi")

  try {
    // Kiểm tra environment variables
    console.log("🔍 [DEBUG] Checking environment variables...")
    console.log("LARK_APP_ID exists:", !!process.env.LARK_APP_ID)
    console.log("LARK_APP_SECRET exists:", !!process.env.LARK_APP_SECRET)

    if (!process.env.LARK_APP_ID || !process.env.LARK_APP_SECRET) {
      console.log("❌ [ERROR] Missing environment variables")
      return NextResponse.json({ error: "Server configuration error: Missing environment variables" }, { status: 500 })
    }

    // Parse request body
    console.log("🔍 [DEBUG] Parsing request body...")
    const body = await req.json()
    console.log("🔍 [DEBUG] Request body:", body)

    const { baseId, tableId } = body

    if (!baseId || !tableId) {
      console.log("❌ [ERROR] Missing baseId or tableId")
      return NextResponse.json({ error: "baseId và tableId là bắt buộc" }, { status: 400 })
    }

    console.log("🔍 [DEBUG] baseId:", baseId)
    console.log("🔍 [DEBUG] tableId:", tableId)

    // Import và gọi fetchRecords
    console.log("🔍 [DEBUG] Importing fetchRecords...")
    try {
      const { fetchRecords } = await import("@/lib/fetchRecords")
      console.log("✅ [DEBUG] fetchRecords imported successfully")

      console.log("🔍 [DEBUG] Calling fetchRecords...")
      const data = await fetchRecords(baseId, tableId)

      console.log("✅ [DEBUG] Data fetched successfully!")
      console.log("🔍 [DEBUG] Data length:", data?.length || 0)
      console.log("🔍 [DEBUG] First 2 records:", data?.slice(0, 2))

      return NextResponse.json({
        success: true,
        count: data.length,
        data: data,
        debug: {
          baseId,
          tableId,
          recordCount: data.length,
          sampleData: data.slice(0, 2),
        },
      })
    } catch (importError) {
      console.log("❌ [ERROR] Failed to import or call fetchRecords:", importError)
      return NextResponse.json(
        {
          success: false,
          error: `Import/Call error: ${importError instanceof Error ? importError.message : "Unknown error"}`,
          debug: {
            step: "fetchRecords import/call",
            baseId,
            tableId,
          },
        },
        { status: 500 },
      )
    }
  } catch (error) {
    console.log("❌ [ERROR] General error in API route:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        debug: {
          step: "general",
          errorType: typeof error,
          errorMessage: error instanceof Error ? error.message : String(error),
        },
      },
      { status: 500 },
    )
  }
}
