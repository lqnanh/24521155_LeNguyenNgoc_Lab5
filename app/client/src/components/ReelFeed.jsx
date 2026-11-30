import reels from '../data/reels.js'
import ReelCard from './ReelCard.jsx'
import '../styles/Reels.css'

function ReelFeed() {
  return (
    <section
      className="reel-feed"
      aria-label="Danh sách video"
      tabIndex={0}
    >
      {reels.map((reel) => (
        <ReelCard key={reel._id} reel={reel} />
      ))}
    </section>
  )
}

export default ReelFeed
