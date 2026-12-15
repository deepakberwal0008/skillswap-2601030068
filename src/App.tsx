import { useState } from 'react'
import { CheckCircle2, ShieldAlert, X } from 'lucide-react'
import { BookingModal } from './components/BookingModal'
import { DemoAuditDrawer } from './components/DemoAuditDrawer'
import { ActiveTab, Header, LandingSummaryStrip } from './components/Header'
import { MarketplaceView } from './components/MarketplaceView'
import { MentorDeskView } from './components/MentorDeskView'
import { MySessionsView } from './components/MySessionsView'
import { WalletView } from './components/WalletView'
import { SkillOffer } from './domain/types'
import { useSkillSwapStore } from './state/useSkillSwapStore'

export function App() {
  const {
    state,
    theme,
    now,
    toast,
    audit,
    dismissToast,
    toggleTheme,
    switchMember,
    handleBookSlot,
    handleCancelBooking,
    handleCompleteSession,
    handleRateSession,
    handleCreateOffer,
    resetDemo,
  } = useSkillSwapStore()

  const [activeTab, setActiveTab] = useState<ActiveTab>('marketplace')
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null)
  const [auditOpen, setAuditOpen] = useState(false)

  const selectedOffer: SkillOffer | null = selectedOfferId
    ? state.offers.find((o) => o.id === selectedOfferId) ?? null
    : null

  const auditValues = Object.values(audit)
  const auditDoneCount = auditValues.filter(Boolean).length

  return (
    <div className="bg-grid-pattern relative min-h-screen flex flex-col overflow-x-clip">
      {/* Multi-layered Moving Aurora Mesh + Subtle Film Grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div
          className="animate-orb-slow absolute -top-40 -left-24 h-[34rem] w-[34rem] rounded-full blur-[90px] opacity-75"
          style={{
            background: 'radial-gradient(circle, var(--orb-1) 0%, transparent 70%)',
          }}
        />
        <div
          className="animate-orb-reverse absolute top-1/4 -right-36 h-[38rem] w-[38rem] rounded-full blur-[100px] opacity-70"
          style={{
            background: 'radial-gradient(circle, var(--orb-2) 0%, transparent 70%)',
          }}
        />
        <div
          className="animate-orb-mid absolute -bottom-40 left-1/3 h-[30rem] w-[30rem] rounded-full blur-[95px] opacity-60"
          style={{
            background: 'radial-gradient(circle, var(--orb-3) 0%, transparent 70%)',
          }}
        />
        <div className="noise-overlay absolute inset-0" />
      </div>

      <Header
        state={state}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onSwitchMember={switchMember}
        theme={theme}
        onToggleTheme={toggleTheme}
        onResetDemo={resetDemo}
        onOpenAudit={() => setAuditOpen(true)}
        auditDoneCount={auditDoneCount}
        auditTotalCount={auditValues.length}
        now={now}
      />

      {/* Global Animated Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          className="animate-toast-in pointer-events-none fixed bottom-5 right-5 z-50 max-w-md px-4 sm:px-0"
        >
          <div
            role="status"
            className={`pointer-events-auto flex items-start gap-2.5 rounded-2xl border px-4 py-3.5 text-sm shadow-2xl backdrop-blur-2xl ${
              toast.ok
                ? 'border-[var(--emerald-ok)]/45 bg-[var(--bg-surface)] text-[var(--text-primary)]'
                : 'border-[var(--crimson-err)]/55 bg-[var(--crimson-soft)] text-[var(--crimson-err)]'
            }`}
          >
            {toast.ok ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--emerald-ok)]" />
            ) : (
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--crimson-err)]" />
            )}
            <p className="font-semibold leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss message"
              className="ml-2 shrink-0 rounded-lg p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <LandingSummaryStrip
          state={state}
          onQuickNavigate={setActiveTab}
          onOpenAudit={() => setAuditOpen(true)}
        />

        <div key={activeTab} className="animate-rise-in">
          {activeTab === 'marketplace' && (
            <MarketplaceView
              state={state}
              now={now}
              onSelectOffer={(offer) => setSelectedOfferId(offer.id)}
            />
          )}

          {activeTab === 'wallet' && <WalletView state={state} />}

          {activeTab === 'sessions' && (
            <MySessionsView
              state={state}
              now={now}
              onCancelBooking={handleCancelBooking}
              onRateSession={handleRateSession}
              onGoToMarketplace={() => setActiveTab('marketplace')}
            />
          )}

          {activeTab === 'mentor' && (
            <MentorDeskView
              state={state}
              now={now}
              onCreateOffer={handleCreateOffer}
              onCompleteSession={handleCompleteSession}
            />
          )}
        </div>
      </main>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 py-4 text-center text-xs text-[var(--text-secondary)] backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <span>
            <strong className="text-[var(--text-primary)]">SkillSwap</strong> ·
            Peer Skill Exchange &amp; Time-Credit Platform
          </span>
          <span className="font-mono-num">
            Roll No:{' '}
            <strong className="text-[var(--text-primary)]">
              {state.rollNumber}
            </strong>{' '}
            · LocalStorage Persistent · Ledger Verified
          </span>
        </div>
      </footer>

      {selectedOffer && (
        <BookingModal
          state={state}
          offer={selectedOffer}
          now={now}
          onClose={() => setSelectedOfferId(null)}
          onBookSlot={handleBookSlot}
          onGoToSessions={() => setActiveTab('sessions')}
        />
      )}

      <DemoAuditDrawer
        open={auditOpen}
        audit={audit}
        onClose={() => setAuditOpen(false)}
        onJumpToScenario={(memberId, tab) => {
          switchMember(memberId)
          setActiveTab(tab)
        }}
      />
    </div>
  )
}

export default App
