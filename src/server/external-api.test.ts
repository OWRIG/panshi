import { delay, HttpResponse, http } from "msw"
import { setupServer } from "msw/node"
import { afterAll, afterEach, beforeAll, expect, it } from "vitest"

const url = "https://notice.example.com/latest"
const server = setupServer(http.get(url, () => HttpResponse.text("周五盘点")))

beforeAll(() => server.listen({ onUnhandledFrame: "error" }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

// 仅供示例。实际项目里直接导入要测试的函数。
async function getNotice(timeout = 3000) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(timeout) })
    return response.ok ? await response.text() : "暂无公告"
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") return "暂无公告"
    throw error
  }
}

it("显示外部服务返回的公告", async () => {
  expect(await getNotice()).toBe("周五盘点")
})

it("外部服务返回 500 时显示默认文案", async () => {
  server.use(http.get(url, () => new HttpResponse(null, { status: 500 })))
  expect(await getNotice()).toBe("暂无公告")
})

it("外部服务超时时显示默认文案", async () => {
  server.use(
    http.get(url, async () => {
      await delay(100)
      return HttpResponse.text("迟到的公告")
    }),
  )
  expect(await getNotice(20)).toBe("暂无公告")
})
