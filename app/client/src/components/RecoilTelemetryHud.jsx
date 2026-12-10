// Định dạng số: tối đa 2 chữ số thập phân, dấu chấm thập phân
const numberFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

// Tên hiển thị của vòng đấu
const STAGE_LABELS = {
  qualifier: 'Qualifier',
  group: 'Group',
  final: 'Final',
  scrim: 'Scrim',
}

// Chỉ nhận số hữu hạn, còn lại coi như thiếu
function isNumber(value) {
  return typeof value === 'number' && Number.isFinite(value)
}

// Số kèm đơn vị, thiếu thì hiện "—"
function formatValue(value, unit = '') {
  return isNumber(value) ? `${numberFormat.format(value)}${unit}` : '—'
}

// Vòng đấu, trống thì hiện "—"
function formatStage(stage) {
  if (typeof stage !== 'string' || stage.trim() === '') return '—'
  return STAGE_LABELS[stage] ?? stage
}

// Nhãn theo fps, tính lại mỗi lần render
function getFpsStatus(fps) {
  if (!isNumber(fps)) return null
  if (fps >= 59.4) return { label: 'NOMINAL', tone: 'nominal' }
  if (fps >= 55) return { label: 'MARGINAL', tone: 'marginal' }
  return { label: 'DESYNC', tone: 'desync' }
}

export default function RecoilTelemetryHud({ reel }) {
  if (!reel) return null

  const status = getFpsStatus(reel.fps)

  return (
    <div className="recoil-hud">
      <dl className="recoil-hud__list">
        <dt>FPS</dt>
        <dd>
          {formatValue(reel.fps)}
          {status && (
            <span className={`recoil-hud__status recoil-hud__status--${status.tone}`}>
              {status.label}
            </span>
          )}
        </dd>

        <dt>Recoil</dt>
        <dd>{formatValue(reel.verticalRecoilDeg, '°')}</dd>

        <dt>A/V offset</dt>
        <dd>{formatValue(reel.syncOffsetMs, ' ms')}</dd>

        <dt>Stage</dt>
        <dd>{formatStage(reel.stage)}</dd>
      </dl>
    </div>
  )
}
