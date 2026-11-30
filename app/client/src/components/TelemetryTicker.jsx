import { useState } from 'react'

const TELEMETRY_LINES = [
  'fps: 60.0 | verticalRecoilDeg: 14.2° | syncOffset: 0ms | #JusticeForHimassTanVuu',
  'ping: 12ms | packetLoss: 0.0% | tickRate: 128Hz | #JusticeForHimassTanVuu',
  'inputLag: 4ms | frameTime: 16.7ms | crosshairDrift: 0.0px | #JusticeForHimassTanVuu',
]

function TelemetryGroup({ hidden }) {
  return (
    <ul
      className="ticker__group"
      aria-label={hidden ? undefined : 'Thông số kỹ thuật'}
      aria-hidden={hidden ? 'true' : undefined}
    >
      {TELEMETRY_LINES.map((line) => (
        <li key={line} className="ticker__item">
          {line}
        </li>
      ))}
    </ul>
  )
}

function TelemetryTicker() {
  const [isPaused, setIsPaused] = useState(false)

  return (
    <div className="ticker">
      <div className="ticker__viewport">
        <div className={isPaused ? 'ticker__track is-paused' : 'ticker__track'}>
          <TelemetryGroup />
          {/* Bản sao để chữ chạy liền mạch, trình đọc màn hình bỏ qua */}
          <TelemetryGroup hidden />
        </div>
      </div>

      <button
        type="button"
        className="ticker__toggle"
        aria-pressed={isPaused}
        aria-label="Tạm dừng dải chữ chạy"
        onClick={() => setIsPaused((prev) => !prev)}
      >
        <span aria-hidden="true">{isPaused ? '▶' : '❚❚'}</span>
      </button>
    </div>
  )
}

export default TelemetryTicker
