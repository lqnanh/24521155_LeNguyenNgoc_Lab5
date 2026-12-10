import { useMemo, useState } from 'react'
import { useReels } from '../hooks/useReels.js'
import ReelCard from './ReelCard.jsx'
import ReelFilters from './ReelFilters.jsx'
import TelemetryTicker from './TelemetryTicker.jsx'
import '../styles/Reels.css'

// Mảng rỗng cố định, tránh tạo mảng mới mỗi lần render
const EMPTY = []

// Các vòng đấu có trong dữ liệu, theo thứ tự xuất hiện; bỏ video không có vòng
function getStages(reels) {
  const stages = []
  for (const { stage } of reels) {
    if (typeof stage === 'string' && stage.trim() !== '' && !stages.includes(stage)) {
      stages.push(stage)
    }
  }
  return stages
}

function ReelFeed() {
  const { reels, loading, error, endorse } = useReels()
  // Callback ref: khi section được gắn vào DOM, setFeedEl chạy và component render lại,
  // nhờ đó ReelCard nhận được root thật để tạo observer
  const [feedEl, setFeedEl] = useState(null)
  // Lựa chọn lọc, null là "Tất cả"
  const [player, setPlayer] = useState(null)
  const [stage, setStage] = useState(null)

  const allReels = Array.isArray(reels) ? reels : EMPTY

  const stages = useMemo(() => getStages(allReels), [allReels])

  // Vòng đã chọn không còn trong dữ liệu thì coi như "Tất cả"
  const activeStage = stage !== null && stages.includes(stage) ? stage : null

  // Tính lúc render, không lưu vào state
  const filteredReels = useMemo(
    () =>
      allReels.filter(
        (reel) =>
          (player === null || reel.player === player) &&
          // Video không có vòng chỉ hiện khi chọn "Tất cả"
          (activeStage === null || reel.stage === activeStage)
      ),
    [allReels, player, activeStage]
  )

  const showFilters = !loading && !error && allReels.length > 0

  return (
    <>
      <TelemetryTicker />

      {/* Bộ lọc nằm ngoài khung cuộn để không bị cuộn mất */}
      {showFilters && (
        <ReelFilters
          stages={stages}
          player={player}
          stage={activeStage}
          onPlayerChange={setPlayer}
          onStageChange={setStage}
        />
      )}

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
        ) : allReels.length === 0 ? (
          <p>Chưa có video nào.</p>
        ) : filteredReels.length === 0 ? (
          <p>Không có video phù hợp</p>
        ) : (
          filteredReels.map((reel) => (
            <ReelCard key={reel._id} reel={reel} root={feedEl} onEndorse={endorse} />
          ))
        )}
      </section>
    </>
  )
}

export default ReelFeed
