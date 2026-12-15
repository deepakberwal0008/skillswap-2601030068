import { useMemo, useState } from 'react'
import {
  ArrowUpDown,
  Briefcase,
  Clock,
  Code2,
  Coins,
  Filter,
  GraduationCap,
  Languages,
  Music,
  Palette,
  Search,
  Sparkles,
  Star,
  Trophy,
  UserX,
  X,
} from 'lucide-react'
import {
  ALL_CATEGORIES,
  ALL_LEVELS,
  filterAndSortOffers,
  getMemberById,
  getMentorLeaderboard,
  getOfferRatingSummary,
  getOpenSlotsForOffer,
  getRecommendedOffersForMember,
} from '../domain/skillSwapEngine'
import {
  MarketplaceQuery,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
} from '../domain/types'
import { SpotlightCard } from './SpotlightCard'

interface MarketplaceViewProps {
  state: SkillSwapState
  now: number
  onSelectOffer: (offer: SkillOffer) => void
}

const CATEGORY_ACCENT: Record<SkillCategory, string> = {
  Programming: 'from-indigo-500 via-violet-500 to-sky-400',
  Design: 'from-rose-500 via-pink-500 to-amber-400',
  Music: 'from-violet-500 via-fuchsia-500 to-indigo-400',
  Languages: 'from-emerald-500 via-teal-400 to-cyan-400',
  Academics: 'from-sky-500 via-cyan-400 to-indigo-400',
  'Career & Tools': 'from-amber-500 via-orange-400 to-rose-400',
}

const CATEGORY_ICON: Record<SkillCategory, typeof Code2> = {
  Programming: Code2,
  Design: Palette,
  Music: Music,
  Languages: Languages,
  Academics: GraduationCap,
  'Career & Tools': Briefcase,
}

export function MarketplaceView({
  state,
  now,
  onSelectOffer,
}: MarketplaceViewProps) {
  const [query, setQuery] = useState<MarketplaceQuery>({
    search: '',
    category: 'All',
    level: 'All',
    sortBy: 'rating-desc',
  })

  const filteredOffers = useMemo(
    () => filterAndSortOffers(state, query, now),
    [state, query, now]
  )

  const recommendations = useMemo(
    () => getRecommendedOffersForMember(state, state.activeMemberId, now, 3),
    [state, now]
  )

  const leaderboard = useMemo(() => getMentorLeaderboard(state), [state])
  const maxCompleted = Math.max(
    1,
    ...leaderboard.map((e) => e.completedSessions)
  )

  const hasActiveFilters =
    query.search.trim().length > 0 ||
    query.category !== 'All' ||
    query.level !== 'All'

  const clearFilters = () => {
    setQuery({
      search: '',
      category: 'All',
      level: 'All',
      sortBy: 'rating-desc',
    })
  }

  return (
    <div className="space-y-4">
      {/* Sleek Single-Line Personalized Recommendations Ribbon */}
      <div
        aria-label="Recommended offers"
        className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-2.5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-primary)]">
            <Sparkles className="h-3.5 w-3.5 animate-pulse" />
            For You
          </span>
          {recommendations.basedOnCategories.length > 0 && (
            <span className="hidden rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-primary)] sm:inline">
              {recommendations.basedOnCategories.join(' · ')}
            </span>
          )}
          <span className="text-[var(--border-strong)]">|</span>
          {recommendations.offers.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              {recommendations.offers.map((offer) => {
                const openSlots = getOpenSlotsForOffer(state, offer.id, now).length
                return (
                  <button
                    key={offer.id}
                    type="button"
                    onClick={() => onSelectOffer(offer)}
                    className="surface-muted inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold transition hover:-translate-y-0.5 hover:border-[var(--accent-primary)] cursor-pointer"
                  >
                    <span className="text-[var(--text-primary)]">
                      {offer.title}
                    </span>
                    <span className="font-mono-num text-[11px] font-bold text-[var(--accent-primary)]">
                      {offer.creditCost}cr
                    </span>
                    <span className="font-mono-num text-[10px] text-[var(--emerald-ok)]">
                      {openSlots} open
                    </span>
                  </button>
                )
              })}
            </div>
          ) : (
            <span className="text-xs text-[var(--text-secondary)]">
              Book your first session to unlock personalized category matches.
            </span>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Main Marketplace Column */}
        <div className="space-y-4 lg:col-span-9">
          {/* Search, Category, Level, Sort Bar */}
          <div className="surface-card rounded-2xl p-3.5 space-y-2.5">
            <div className="grid gap-2.5 sm:grid-cols-12">
              <div className="relative sm:col-span-5">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
                <label htmlFor="marketplace-search" className="sr-only">
                  Search offers by skill title or mentor name
                </label>
                <input
                  id="marketplace-search"
                  type="text"
                  value={query.search}
                  onChange={(e) =>
                    setQuery((q) => ({ ...q, search: e.target.value }))
                  }
                  placeholder="Search skill or mentor..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2 pl-9 pr-8 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] transition focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]"
                />
                {query.search && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery((q) => ({ ...q, search: '' }))}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="sm:col-span-3">
                <label htmlFor="filter-category" className="sr-only">
                  Filter by category
                </label>
                <div className="relative">
                  <Filter className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <select
                    id="filter-category"
                    value={query.category}
                    onChange={(e) =>
                      setQuery((q) => ({
                        ...q,
                        category: e.target.value as SkillCategory | 'All',
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2 pl-8 pr-3 text-sm font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none cursor-pointer"
                  >
                    <option value="All">All Categories</option>
                    {ALL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="filter-level" className="sr-only">
                  Filter by level
                </label>
                <select
                  id="filter-level"
                  value={query.level}
                  onChange={(e) =>
                    setQuery((q) => ({
                      ...q,
                      level: e.target.value as SkillLevel | 'All',
                    }))
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none cursor-pointer"
                >
                  <option value="All">All Levels</option>
                  {ALL_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="sort-offers" className="sr-only">
                  Sort offers
                </label>
                <div className="relative">
                  <ArrowUpDown className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <select
                    id="sort-offers"
                    value={query.sortBy}
                    onChange={(e) =>
                      setQuery((q) => ({
                        ...q,
                        sortBy: e.target.value as MarketplaceQuery['sortBy'],
                      }))
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2 pl-8 pr-2 text-sm font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none cursor-pointer"
                  >
                    <option value="rating-desc">Top Rated</option>
                    <option value="cost-asc">Cost: Low → High</option>
                    <option value="cost-desc">Cost: High → Low</option>
                    <option value="slots-desc">Most Open Slots</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
              <span>
                Showing{' '}
                <strong className="font-mono-num text-[var(--text-primary)]">
                  {filteredOffers.length}
                </strong>{' '}
                of {state.offers.length} peer skill offers
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
                >
                  Clear search &amp; filters
                </button>
              )}
            </div>
          </div>

          {/* Offers Grid */}
          {filteredOffers.length === 0 ? (
            <div className="animate-rise-in surface-card rounded-2xl p-10 text-center">
              <p className="font-editorial text-xl font-bold">
                No skill offers match those filters
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Try broadening your search query, category, or skill level.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="btn-shimmer mt-4 rounded-xl px-4 py-2 text-sm font-bold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Reset Marketplace Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredOffers.map((offer, idx) => {
                const mentor = getMemberById(state, offer.mentorId)
                const openSlots = getOpenSlotsForOffer(state, offer.id, now)
                const isFullyBooked = openSlots.length === 0
                const isSelfOffer = offer.mentorId === state.activeMemberId
                const rating = getOfferRatingSummary(state, offer.id)
                const CatIcon = CATEGORY_ICON[offer.category]

                return (
                  <SpotlightCard
                    key={offer.id}
                    style={{ animationDelay: `${Math.min(idx * 30, 300)}ms` }}
                    className={`animate-rise-in surface-card flex flex-col justify-between overflow-hidden rounded-2xl ${
                      isFullyBooked
                        ? 'opacity-75'
                        : 'surface-card-interactive group'
                    }`}
                  >
                    <div
                      className={`h-[3px] w-full bg-gradient-to-r ${CATEGORY_ACCENT[offer.category]}`}
                    />

                    <div className="relative z-10 flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-muted)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                            <CatIcon className="h-3 w-3 text-[var(--accent-primary)]" />
                            {offer.category}
                          </span>
                          <span
                            className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold ${
                              offer.level === 'Beginner'
                                ? 'bg-[var(--emerald-soft)] text-[var(--emerald-ok)]'
                                : offer.level === 'Intermediate'
                                  ? 'bg-[var(--amber-soft)] text-[var(--amber-warn)]'
                                  : 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                            }`}
                          >
                            {offer.level}
                          </span>
                        </div>

                        <h3 className="mt-3 text-base font-bold leading-snug tracking-tight text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]">
                          {offer.title}
                        </h3>

                        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                          {offer.description}
                        </p>
                      </div>

                      <div className="mt-4 space-y-3 pt-3 border-t border-[var(--border-subtle)]">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--bg-muted)] font-mono-num text-[10px] font-bold text-[var(--text-primary)] ring-1 ring-[var(--border-subtle)]">
                              {mentor?.avatarInitials}
                            </span>
                            <span className="font-semibold text-[var(--text-primary)]">
                              {mentor?.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 rounded-full bg-[var(--bg-muted)] px-2 py-0.5">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                            <span className="font-mono-num font-bold text-[var(--text-primary)]">
                              {rating.average !== null ? rating.average : 'New'}
                            </span>
                            {rating.count > 0 && (
                              <span className="text-[var(--text-secondary)]">
                                ({rating.count})
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-3">
                            <span className="font-mono-num inline-flex items-center gap-1 font-bold text-[var(--accent-primary)]">
                              <Coins className="h-3.5 w-3.5" />
                              {offer.creditCost} cr
                            </span>
                            <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
                              <Clock className="h-3.5 w-3.5" />
                              {offer.durationMinutes}m
                            </span>
                          </div>

                          {isFullyBooked ? (
                            <span className="rounded-full bg-[var(--crimson-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--crimson-err)]">
                              Fully Booked
                            </span>
                          ) : (
                            <span className="font-mono-num inline-flex items-center gap-1.5 rounded-full bg-[var(--emerald-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--emerald-ok)]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[var(--emerald-ok)] animate-pulse" />
                              {openSlots.length} open
                            </span>
                          )}
                        </div>

                        {isFullyBooked ? (
                          <button
                            type="button"
                            disabled
                            className="w-full cursor-not-allowed rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] py-2 text-xs font-bold text-[var(--text-secondary)]"
                          >
                            Fully Booked
                          </button>
                        ) : isSelfOffer ? (
                          <button
                            type="button"
                            onClick={() => onSelectOffer(offer)}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-muted)] py-2 text-xs font-bold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <UserX className="h-3.5 w-3.5" />
                            Your Offer (Self-Block)
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSelectOffer(offer)}
                            className="btn-shimmer w-full rounded-xl py-2 text-xs font-bold text-white shadow-sm transition-all duration-200 hover:shadow-md cursor-pointer"
                            style={{
                              background:
                                'linear-gradient(135deg, var(--accent-primary), #6366f1)',
                            }}
                          >
                            Select Time Slot →
                          </button>
                        )}
                      </div>
                    </div>
                  </SpotlightCard>
                )
              })}
            </div>
          )}
        </div>

        {/* Right Rail: Top Mentors Leaderboard with Animated Progress Bars */}
        <aside className="space-y-4 lg:col-span-3">
          <SpotlightCard className="surface-card rounded-2xl p-4">
            <div className="relative z-10">
              <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
                <Trophy className="h-4 w-4 text-[var(--amber-warn)]" />
                <div>
                  <h2 className="text-sm font-bold">Top Mentors</h2>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    By completed sessions
                  </p>
                </div>
              </div>

              <ol className="mt-3 space-y-2.5">
                {leaderboard.map((entry, idx) => {
                  const pct = Math.round(
                    (entry.completedSessions / maxCompleted) * 100
                  )
                  return (
                    <li
                      key={entry.member.id}
                      className={`rounded-xl p-2.5 transition-all duration-200 hover:-translate-x-0.5 ${
                        entry.member.id === state.activeMemberId
                          ? 'bg-[var(--accent-soft)] border border-[var(--accent-primary)]/40'
                          : 'bg-[var(--bg-muted)]/75 hover:bg-[var(--bg-muted)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
                              idx === 0
                                ? 'bg-amber-400/20 text-amber-400'
                                : idx === 1
                                  ? 'bg-zinc-400/20 text-zinc-300'
                                  : 'bg-[var(--bg-surface-solid)] text-[var(--text-secondary)]'
                            }`}
                          >
                            #{idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-[var(--text-primary)]">
                              {entry.member.name}
                            </div>
                            <div className="text-[11px] text-[var(--text-secondary)]">
                              {entry.completedSessions} done ·{' '}
                              {entry.averageRating !== null
                                ? `${entry.averageRating} ★`
                                : 'Unrated'}
                            </div>
                          </div>
                        </div>
                        <div className="font-mono-num shrink-0 text-xs font-bold text-[var(--emerald-ok)]">
                          +{entry.creditsEarned}
                        </div>
                      </div>
                      <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
                        <div
                          className="h-full rounded-full bg-[var(--emerald-ok)] transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </li>
                  )
                })}
              </ol>
            </div>
          </SpotlightCard>

          <SpotlightCard className="surface-card rounded-2xl p-4 text-xs text-[var(--text-secondary)]">
            <div className="relative z-10 space-y-2">
              <h3 className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Protocol Guarantees
              </h3>
              <ul className="space-y-1.5 leading-relaxed">
                <li>
                  • Max <strong>3 active bookings</strong> per learner.
                </li>
                <li>• Overlapping time slots automatically blocked.</li>
                <li>• Mentor paid only after session start + completion.</li>
                <li>
                  • Cancel ≥2h before: 100% refund; &lt;2h: 50% rounded down.
                </li>
              </ul>
            </div>
          </SpotlightCard>
        </aside>
      </div>
    </div>
  )
}
