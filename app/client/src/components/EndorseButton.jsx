import { useRef, useState } from 'react'

export function EndorseButton({ reel, onEndorse }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(null)
  const pendingRef = useRef(false)

  async function handleClick(event) {
    // Không để click lan lên phần tử cha (vd: vùng bấm để bật/tắt video)
    event.stopPropagation()
    if (pendingRef.current || !onEndorse) return

    pendingRef.current = true
    setPending(true)
    setError(null)

    try {
      await onEndorse(reel._id)
    } catch (err) {
      setError(err.message || 'Không gửi được lượt ủng hộ')
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  return (
    <div className="reel-endorse">
      {error && (
        <p className="reel-endorse__error" role="alert">
          {error}
        </p>
      )}
      <button
        type="button"
        className="reel-endorse__btn"
        onClick={handleClick}
        aria-disabled={pending}
        aria-label={`Ủng hộ kháng cáo: ${reel.title}, hiện có ${reel.endorsements} lượt`}
      >
        <span aria-hidden="true">{pending ? '…' : '👍'}</span>
        <span className="reel-endorse__count" aria-hidden="true">
          {reel.endorsements}
        </span>
      </button>
    </div>
  )
}
