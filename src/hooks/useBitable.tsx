"use client"

import { useState, useEffect } from "react"
import { bitable } from "@lark-base-open/js-sdk"

interface Table {
id: string
name: string
}

export function useBitable() {
const [tables, setTables] = useState<Table[]>([])
const [baseId, setBaseId] = useState("")
const [isInitialized, setIsInitialized] = useState(false)
const [error, setError] = useState("")

useEffect(() => {
  async function init() {
    try {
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

      const tableList = await bitable.base.getTableMetaList()
      const formattedTables = tableList.map((t) => ({
        id: t.id,
        name: t.name,
      }))
      setTables(formattedTables)

      let currentBaseId = ""
      try {
        const activeTable = await bitable.base.getActiveTable()
        currentBaseId = (activeTable as any)?.baseId || ""
      } catch (err) {
        // Fallback to URL parsing
      }

      if (!currentBaseId) {
        const url = window.location.href
        const baseIdMatch = url.match(/base\/([^/?]+)/)
        if (baseIdMatch) {
          currentBaseId = baseIdMatch[1]
        }
      }

      if (!currentBaseId) {
        try {
          const selection = await bitable.base.getSelection()
          currentBaseId = (selection as any)?.baseId || ""
        } catch (err) {
          // Final fallback
        }
      }

      setBaseId(currentBaseId)
      setIsInitialized(true)
    } catch (err) {
      const errorMsg = `Không thể khởi tạo SDK: ${err}`
      setError(errorMsg)
      console.error(err)
    }
  }

  init()
}, [])

return {
  tables,
  baseId,
  isInitialized,
  error: error,
  setError
}
}