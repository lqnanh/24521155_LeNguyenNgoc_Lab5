import { z } from 'zod'

// reelId: đúng 24 ký tự 0-9 a-f
const REEL_ID_RE = /^[0-9a-f]{24}$/

// Link: http:, https:, www.
const LINK_RE = /\bhttps?:|\bwww\./i

// Thẻ HTML: có dấu < hoặc >
const HTML_RE = /[<>]/

// Ký tự điều khiển, trừ xuống dòng \n
const CONTROL_RE = /(?!\n)\p{Cc}/gu

// Từ 2 dòng trống liên tiếp trở lên
const MULTI_BLANK_LINES_RE = /\n(?:[^\S\n]*\n){2,}/g

// Làm sạch chữ: bỏ ký tự điều khiển (giữ xuống dòng), gộp dòng trống, trim
function cleanText(text) {
  // Không phải chuỗi thì trả nguyên để zod báo lỗi kiểu
  if (typeof text !== 'string') return text

  return text
    .replace(/\r\n?/g, '\n') // \r\n và \r coi là xuống dòng
    .replace(CONTROL_RE, '')
    .replace(MULTI_BLANK_LINES_RE, '\n\n')
    .trim()
}

// Lỗi khi thiếu trường hoặc sai kiểu
function requiredString(label) {
  return {
    error: (issue) =>
      issue.input === undefined ? `Thiếu ${label}` : `${label} phải là chuỗi`,
  }
}

// Chuỗi đã làm sạch, giới hạn độ dài, không link, không thẻ HTML
function cleanedText(label, min, max) {
  return z.preprocess(
    cleanText,
    z
      .string(requiredString(label))
      .min(min, { error: `${label} phải dài ít nhất ${min} ký tự` })
      .max(max, { error: `${label} dài tối đa ${max} ký tự` })
      .refine((value) => !LINK_RE.test(value), {
        error: `${label} không được chứa link (http, https, www)`,
      })
      .refine((value) => !HTML_RE.test(value), {
        error: `${label} không được chứa dấu < hoặc >`,
      })
  )
}

const appealInputSchema = z
  .object(
    {
      reelId: z
        .string(requiredString('reelId'))
        .regex(REEL_ID_RE, { error: 'reelId phải là chuỗi 24 ký tự 0-9 a-f' }),
      reason: cleanedText('Lý do kháng cáo', 20, 1000),
      points: z
        .array(cleanedText('Ý chính', 5, 200), {
          error: (issue) =>
            issue.input === undefined ? 'Thiếu danh sách ý chính' : 'points phải là mảng',
        })
        .min(1, { error: 'Cần ít nhất 1 ý chính' })
        .max(5, { error: 'Tối đa 5 ý chính' }),
    },
    {
      error: (issue) =>
        issue.code === 'invalid_type' ? 'Input phải là object' : undefined,
    }
  )
  .strict()

// Đổi path của zod thành chữ, ví dụ ['points', 1] -> 'points[1]'
function formatPath(path) {
  return path.reduce((text, key) => {
    if (typeof key === 'number') return `${text}[${key}]`
    return text ? `${text}.${String(key)}` : String(key)
  }, '')
}

function describeIssue(issue) {
  if (issue.code === 'unrecognized_keys') {
    return `Trường không được phép: ${issue.keys.join(', ')}`
  }
  const field = formatPath(issue.path) || 'input'
  return `${field}: ${issue.message}`
}

// Kiểm tra input, sai thì ném Error liệt kê các trường sai, đúng thì trả dữ liệu đã làm sạch
function parseAppealInput(input) {
  const result = appealInputSchema.safeParse(input)

  if (!result.success) {
    const lines = result.error.issues.map((issue) => `- ${describeIssue(issue)}`)
    throw new Error(`Đơn kháng cáo không hợp lệ:\n${lines.join('\n')}`)
  }

  return result.data
}

// JSON schema cho inputSchema của công cụ, tạo tự động từ zod
// io: 'output' để lấy giới hạn độ dài của chuỗi sau preprocess
const appealInputJsonSchema = z.toJSONSchema(appealInputSchema, { io: 'output' })

export { cleanText, appealInputSchema, parseAppealInput, appealInputJsonSchema }
