// Tên vòng đấu, khớp với bảng thông số (RecoilTelemetryHud.jsx)
const STAGE_LABELS = {
  qualifier: 'Qualifier',
  group: 'Group',
  final: 'Final',
  scrim: 'Scrim',
}

const PLAYERS = ['Himass', 'TanVuu']

// null nghĩa là "Tất cả"
const ALL_OPTION = { value: null, label: 'Tất cả' }

function stageLabel(stage) {
  return STAGE_LABELS[stage] ?? stage
}

// Một nhóm nút, chỉ chọn được 1 nút
function FilterGroup({ label, options, value, onChange }) {
  return (
    <div className="reel-filters__group" role="group" aria-label={label}>
      {/* Nhãn nhìn thấy, trình đọc màn hình đã có aria-label nên ẩn đi */}
      <span className="reel-filters__label" aria-hidden="true">
        {label}
      </span>

      {options.map((option) => (
        <button
          key={option.value ?? 'all'}
          type="button"
          className="reel-filters__btn"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

// Chỉ hiện nút và báo ra ngoài khi bấm, không giữ danh sách video
function ReelFilters({ stages, player, stage, onPlayerChange, onStageChange }) {
  const playerOptions = [
    ALL_OPTION,
    ...PLAYERS.map((name) => ({ value: name, label: name })),
  ]

  const stageOptions = [
    ALL_OPTION,
    ...stages.map((s) => ({ value: s, label: stageLabel(s) })),
  ]

  return (
    <div className="reel-filters">
      <FilterGroup
        label="Người chơi"
        options={playerOptions}
        value={player}
        onChange={onPlayerChange}
      />
      <FilterGroup
        label="Vòng đấu"
        options={stageOptions}
        value={stage}
        onChange={onStageChange}
      />
    </div>
  )
}

export default ReelFilters
