import ThemeToggle from './components/ThemeToggle.jsx'
import EvidenceGrid from './components/EvidenceGrid.jsx'
import ReelFeed from './components/ReelFeed.jsx'
import ChatRoom from './components/ChatRoom.jsx'
import AppealDraftPanel from './components/AppealDraftPanel.jsx'
import { useAppDispatch, useAppState } from './context/AppProvider.jsx'
import { useEvidenceMcp } from './hooks/useEvidenceMcp.js'
import { useTelemetryMcp } from './hooks/useTelemetryMcp.js'
import { useAppealMcp } from './hooks/useAppealMcp.js'

const TABS = [
  { id: 'reels', label: 'Reels' },
  { id: 'evidence', label: 'Bằng chứng' },
  { id: 'chat', label: 'Chat' },
]

function App() {
  useEvidenceMcp()
  useTelemetryMcp()
  useAppealMcp()
  const { activeTab } = useAppState()
  const dispatch = useAppDispatch()

  const currentTab = TABS.find((tab) => tab.id === activeTab)

  return (
    <main className="app">
      <h1>#JusticeForHimassTanVuu</h1>

      <ThemeToggle />

      <div className="tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className="btn"
            aria-pressed={activeTab === tab.id}
            onClick={() => dispatch({ type: 'SET_TAB', payload: tab.id })}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <AppealDraftPanel />

      <p>Đang ở tab: {currentTab ? currentTab.label : activeTab}</p>

      {activeTab === 'reels' && <ReelFeed />}
      {activeTab === 'evidence' && <EvidenceGrid />}
      {activeTab === 'chat' && <ChatRoom />}
    </main>
  )
}

export default App
