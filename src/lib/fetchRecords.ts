// Tạo file fetchRecords tạm thời để test
export async function fetchRecords(baseId: string, tableId: string) {
  console.log("🔍 [DEBUG] fetchRecords called with:", { baseId, tableId })

  try {
    // Kiểm tra environment variables
    const appId = process.env.LARK_APP_ID
    const appSecret = process.env.LARK_APP_SECRET

    console.log("🔍 [DEBUG] Environment check in fetchRecords:")
    console.log("- LARK_APP_ID:", appId ? `${appId.substring(0, 8)}...` : "MISSING")
    console.log("- LARK_APP_SECRET:", appSecret ? `${appSecret.substring(0, 8)}...` : "MISSING")

    if (!appId || !appSecret) {
      throw new Error("Missing LARK_APP_ID or LARK_APP_SECRET")
    }

    // Bước 1: Lấy access token
    console.log("🔍 [DEBUG] Step 1: Getting access token...")
    const tokenResponse = await fetch("https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        app_id: appId,
        app_secret: appSecret,
      }),
    })

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text()
      console.log("❌ [ERROR] Token request failed:", tokenResponse.status, errorText)
      throw new Error(`Token request failed: ${tokenResponse.status} - ${errorText}`)
    }

    const tokenData = await tokenResponse.json()
    console.log("✅ [DEBUG] Token response:", {
      code: tokenData.code,
      msg: tokenData.msg,
      hasToken: !!tokenData.tenant_access_token,
    })

    if (tokenData.code !== 0) {
      throw new Error(`Token error: ${tokenData.msg}`)
    }

    const accessToken = tokenData.tenant_access_token

    // Bước 2: Lấy dữ liệu từ bảng
    console.log("🔍 [DEBUG] Step 2: Fetching table data...")
    const dataUrl = `https://open.feishu.cn/open-apis/bitable/v1/apps/${baseId}/tables/${tableId}/records`
    console.log("🔍 [DEBUG] Data URL:", dataUrl)

    const dataResponse = await fetch(dataUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    })

    if (!dataResponse.ok) {
      const errorText = await dataResponse.text()
      console.log("❌ [ERROR] Data request failed:", dataResponse.status, errorText)
      throw new Error(`Data request failed: ${dataResponse.status} - ${errorText}`)
    }

    const result = await dataResponse.json()
    console.log("✅ [DEBUG] Data response:", {
      code: result.code,
      msg: result.msg,
      hasData: !!result.data,
      recordCount: result.data?.items?.length || 0,
    })

    if (result.code !== 0) {
      throw new Error(`Data fetch error: ${result.msg}`)
    }

    const records = result.data?.items || []
    console.log("🔍 [DEBUG] Raw records sample:", records.slice(0, 2))

    // Xử lý dữ liệu
    const processedRecords = records.map((record: any, index: number) => {
      console.log(`🔍 [DEBUG] Processing record ${index + 1}:`, record)

      const processedRecord: any = {
        record_id: record.record_id,
        created_time: record.created_time,
        last_modified_time: record.last_modified_time,
      }

      // Xử lý fields
      if (record.fields) {
        Object.keys(record.fields).forEach((fieldKey) => {
          const fieldValue = record.fields[fieldKey]
          processedRecord[fieldKey] = fieldValue
        })
      }

      return processedRecord
    })

    console.log("✅ [DEBUG] Final processed records:", processedRecords.length)
    console.log("🔍 [DEBUG] Sample processed record:", processedRecords[0])

    return processedRecords
  } catch (error) {
    console.log("❌ [ERROR] fetchRecords error:", error)
    throw error
  }
}
