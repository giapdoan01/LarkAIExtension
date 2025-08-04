const { Client, AppType, Domain } = require("@larksuiteoapi/node-sdk")

const client = new Client({
  appId: process.env.LARK_APP_ID,
  appSecret: process.env.LARK_APP_SECRET,
  appType: AppType.SelfBuild,
  domain: Domain.Feishu,
})

export async function fetchRecords(baseId: string, tableId: string) {
  try {
    let hasMore = true
    let pageToken = ""
    const allRecords: any[] = []

    while (hasMore) {
      const res = await client.bitable.appTableRecord.list({
        path: {
          app_token: baseId,
          table_id: tableId,
        },
        params: {
          page_size: 100,
          page_token: pageToken,
        },
      })

      if (res.code !== 0) {
        throw new Error(`Lark API Error: ${res.msg} (Code: ${res.code})`)
      }

      const items = res.data?.items ?? []
      allRecords.push(...items.map((item: any) => item.fields))

      hasMore = res.data?.has_more ?? false
      pageToken = res.data?.page_token ?? ""
    }

    return allRecords
  } catch (error) {
    console.error("fetchRecords error:", error)
    throw error
  }
}
