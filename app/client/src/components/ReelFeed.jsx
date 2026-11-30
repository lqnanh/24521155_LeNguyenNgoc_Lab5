import { useState } from 'react'
import { useReels } from '../hooks/useReels.js'
import ReelCard from './ReelCard.jsx'
import TelemetryTicker from './TelemetryTicker.jsx'
import '../styles/Reels.css'

function ReelFeed() {
  const { reels, loading, error, endorse } = useReels()
  // Callback ref: khi section được gắn vào DOM, setFeedEl chạy và component render lại,
  // nhờ đó ReelCard nhận được root thật để tạo observer
  const [feedEl, setFeedEl] = useState(null)

  return (
    <>
      <TelemetryTicker />

      <section
        ref={setFeedEl}
        className="reel-feed"
        aria-label="Danh sách video"
        tabIndex={0}
      >
        {loading ? (
          <p aria-busy="true">Đang tải...</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : reels.length === 0 ? (
          <p>Chưa có video nào.</p>
        ) : (
          reels.map((reel) => (
            <ReelCard key={reel._id} reel={reel} root={feedEl} onEndorse={endorse} />
          ))
        )}
      </section>
    </>
  )
}

export default ReelFeed
