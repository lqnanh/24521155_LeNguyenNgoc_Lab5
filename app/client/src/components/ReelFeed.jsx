import { useState } from 'react'
import reels from '../data/reels.js'
import ReelCard from './ReelCard.jsx'
import '../styles/Reels.css'

function ReelFeed() {
  // Callback ref: khi section được gắn vào DOM, setFeedEl chạy và component render lại,
  // nhờ đó ReelCard nhận được root thật để tạo observer
  const [feedEl, setFeedEl] = useState(null)

  return (
    <section
      ref={setFeedEl}
      className="reel-feed"
      aria-label="Danh sách video"
      tabIndex={0}
    >
      {reels.map((reel) => (
        <ReelCard key={reel._id} reel={reel} root={feedEl} />
      ))}
    </section>
  )
}

export default ReelFeed
