// Gói các lệnh WebMCP để chạy được trên cả Chrome cũ lẫn Chrome mới.
// Chrome 152+ bỏ navigator.modelContext (dùng document.modelContext),
// Chrome 148+ bỏ unregisterTool (gỡ tool bằng AbortSignal),
// Chrome 153+ đổi execute(input, client) thành execute(input, { signal }).

// Lấy modelContext, trình duyệt không hỗ trợ thì trả undefined
export function getModelContext() {
  if (typeof document !== 'undefined' && document.modelContext) {
    return document.modelContext
  }
  if (typeof navigator !== 'undefined' && navigator.modelContext) {
    return navigator.modelContext
  }
  return undefined
}

// Gỡ tool theo tên, chỉ có ở API cũ
function unregisterByName(modelContext, name) {
  try {
    if (typeof modelContext.unregisterTool === 'function') {
      modelContext.unregisterTool(name)
    }
  } catch {
    // Tool chưa được đăng ký -> bỏ qua
  }
}

// Đăng ký 1 tool, trả về hàm gỡ tool (gọi lúc unmount)
export function registerWebMcpTool(modelContext, tool) {
  // Dọn bản đăng ký cũ còn sót (StrictMode / HMR) -> tránh lỗi trùng tên
  unregisterByName(modelContext, tool.name)

  const controller = new AbortController()
  const warn = (err) =>
    console.warn(`[WebMCP] Không đăng ký được tool "${tool.name}":`, err)

  try {
    // API mới: hủy signal là gỡ tool. API cũ bỏ qua tham số thứ 2
    const result = modelContext.registerTool(tool, { signal: controller.signal })
    // Chrome 151+ trả Promise, lỗi đăng ký nằm trong Promise
    if (result && typeof result.catch === 'function') result.catch(warn)
  } catch (err) {
    warn(err)
    return () => {}
  }

  return () => {
    controller.abort()
    unregisterByName(modelContext, tool.name)
  }
}

// Hỏi người dùng trước khi làm việc có thay đổi dữ liệu.
// ask() phải trả true khi người dùng đồng ý.
// API cũ: đi qua client.requestUserInteraction. API mới không truyền client
// -> gọi ask() trực tiếp, người dùng vẫn phải tự bấm đồng ý.
export async function askUserConsent(client, ask) {
  if (client && typeof client.requestUserInteraction === 'function') {
    return client.requestUserInteraction(ask)
  }
  return ask()
}
