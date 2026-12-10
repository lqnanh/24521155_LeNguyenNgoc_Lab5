import { useEffect, useRef, useState } from 'react'
import { EndorseButton } from './EndorseButton.jsx'
import RecoilTelemetryHud from './RecoilTelemetryHud.jsx'

const VISIBLE_THRESHOLD = 0.75

// Gọi play() an toàn: trình duyệt có thể chặn tự phát (NotAllowedError),
// hoặc lệnh play bị pause() cắt ngang (AbortError, bỏ qua được)
function safePlay(video) {
  const promise = video.play()
  if (promise && typeof promise.catch === 'function') {
    promise.catch((err) => {
      if (err && err.name !== 'AbortError') {
        console.warn('Không thể tự phát video:', err)
      }
    })
  }
}

function ReelCard({ reel, root, onEndorse }) {
  const videoRef = useRef(null)
  // true khi người dùng tự bấm dừng, để observer không tự phát lại
  const userPausedRef = useRef(false)
  // Trạng thái phát thật của video, cập nhật qua sự kiện play/pause
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    // Chưa có khung cuộn thì chưa tạo observer
    if (!video || !root) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const isVisible = entry.intersectionRatio >= VISIBLE_THRESHOLD

          if (isVisible) {
            if (!userPausedRef.current) {
              safePlay(video)
            }
          } else {
            video.pause()
            // Khi video đã khuất, quay lại thì tự phát tiếp
            userPausedRef.current = false
          }
        })
      },
      { root, threshold: VISIBLE_THRESHOLD }
    )

    observer.observe(video)

    return () => {
      observer.disconnect()
    }
  }, [root])

  function handleTogglePlay() {
    const video = videoRef.current
    if (!video) return

    if (video.paused) {
      userPausedRef.current = false
      safePlay(video)
    } else {
      userPausedRef.current = true
      video.pause()
    }
  }

  return (
    <article className="reel-card">
      <video
        ref={videoRef}
        src={reel.videoUrl}
        muted
        playsInline
        loop
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <h2 className="reel-card__title">{reel.title}</h2>

      <RecoilTelemetryHud reel={reel} />

      <button
        type="button"
        aria-pressed={isPlaying}
        aria-label={`Phát video: ${reel.title}`}
        onClick={handleTogglePlay}
      >
        <span aria-hidden="true">{isPlaying ? '❚❚' : '▶'}</span>
      </button>

      <EndorseButton reel={reel} onEndorse={onEndorse} />
    </article>
  )
}

export default ReelCard
