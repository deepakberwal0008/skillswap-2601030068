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
  Programming: 'from-orange-500 via-amber-500 to-orange-400',
  Design: 'from-rose-500 via-pink-500 to-orange-400',
  Music: 'from-violet-500 via-fuchsia-500 to-indigo-400',
  Languages: 'from-emerald-500 via-teal-400 to-cyan-400',
  Academics: 'from-sky-500 via-cyan-400 to-teal-400',
  'Career & Tools': 'from-amber-500 via-yellow-500 to-orange-400',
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
    <div className="space-y-6">
      {/* Personalized Recommendations Strip */}
      <SpotlightCard className="surface-card rounded-2xl p-4 sm:p-5">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--accent-primary)] animate-pulse" />
            <h2 className="text-sm font-bold tracking-tight">
              Recommended for You
            </h2>
            {recommendations.basedOnCategories.length > 0 && (
              <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-primary)]">
                Based on your {recommendations.basedOnCategories.join(' & ')}{' '}
                bookings
              </span>
            )}
          </div>
          <span className="text-xs text-[var(--text-secondary)]">
            {recommendations.offers.length > 0
              ? 'Open peer slots matched to your history'
              : 'Book a session to unlock personalized category picks'}
          </span>
        </div>

        {recommendations.offers.length > 0 && (
          <div className="relative z-10 mt-3 grid gap-3 sm:grid-cols-3">
            {recommendations.offers.map((offer, idx) => {
              const mentor = getMemberById(state, offer.mentorId)
              const openSlots = getOpenSlotsForOffer(state, offer.id, now).length
              const rating = getOfferRatingSummary(state, offer.id)
              const CatIcon = CATEGORY_ICON[offer.category]
              return (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => onSelectOffer(offer)}
                  style={{ animationDelay: `${idx * 60}ms` }}
                  className="animate-rise-in surface-muted group flex flex-col justify-between rounded-xl p-3.5 text-left transition-all duration-200 hover:-translate-y-1 hover:border-[var(--accent-primary)] hover:shadow-md cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-1.5">
                        <CatIcon className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                        {offer.category}
                      </span>
                      <span className="font-mono-num text-[var(--accent-primary)]">
                        {offer.creditCost} cr
                      </span>
                    </div>
                    <div className="mt-1.5 font-semibold text-sm text-[var(--text-primary)] line-clamp-1 group-hover:text-[var(--accent-primary)] transition-colors">
                      {offer.title}
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-[var(--text-secondary)]">
                    <span>{mentor?.name}</span>
                    <span className="font-mono-num">
                      {rating.average ? `${rating.average} ★` : 'New'} ·{' '}
                      {openSlots} open
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </SpotlightCard>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Marketplace Column */}
        <div className="space-y-4 lg:col-span-9">
          {/* Search, Category, Level, Sort Controls */}
          <div className="surface-card rounded-2xl p-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-12">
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
              <p className="font-editorial text-xl font-semibold">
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
                    style={{ animationDelay: `${Math.min(idx * 35, 320)}ms` }}
                    className={`animate-rise-in surface-card flex flex-col justify-between overflow-hidden rounded-2xl ${
                      isFullyBooked
                        ? 'opacity-80'
                        : 'surface-card-interactive group'
                    }`}
                  >
                    <div
                      className={`h-1 w-full bg-gradient-to-r ${CATEGORY_ACCENT[offer.category]}`}
                    />

                    <div className="relative z-10 flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-muted)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                            <CatIcon className="h-3 w-3 text-[var(--accent-primary)]" />
                            {offer.category}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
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

                        <h3 className="mt-3 text-base font-bold leading-snug text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-primary)]">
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
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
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
                            <span className="rounded-full bg-[var(--crimson-soft)] px-2.5 py-0.5 font-semibold text-[var(--crimson-err)]">
                              Fully Booked
                            </span>
                          ) : (
                            <span className="font-mono-num inline-flex items-center gap-1.5 rounded-full bg-[var(--emerald-soft)] px-2.5 py-0.5 font-semibold text-[var(--emerald-ok)]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[var(--emerald-ok)] animate-pulse" />
                              {openSlots.length} open slot
                              {openSlots.length > 1 ? 's' : ''}
                            </span>
                          )}
                        </div>

                        {isFullyBooked ? (
                          <button
                            type="button"
                            disabled
                            className="w-full cursor-not-allowed rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] py-2 text-xs font-bold text-[var(--text-secondary)]"
                          >
                            Fully Booked — Cannot Be Booked
                          </button>
                        ) : isSelfOffer ? (
                          <button
                            type="button"
                            onClick={() => onSelectOffer(offer)}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-muted)] py-2 text-xs font-bold text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <UserX className="h-3.5 w-3.5" />
                            Your Offer (Self-Booking Blocked)
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSelectOffer(offer)}
                            className="btn-shimmer w-full rounded-xl py-2.5 text-xs font-bold text-white shadow-md transition-all duration-200 hover:shadow-lg cursor-pointer"
                            style={{
                              background:
                                'linear-gradient(135deg, var(--accent-primary), #ec7446)',
                            }}
                          >
                            View Slots &amp; Book →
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

        {/* Right Rail: Top Mentors Leaderboard */}
        <aside className="space-y-4 lg:col-span-3">
          <SpotlightCard className="surface-card rounded-2xl p-4">
            <div className="relative z-10">
              <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
                <Trophy className="h-4 w-4 text-[var(--amber-warn)]" />
                <div>
                  <h2 className="text-sm font-bold">Top Mentors</h2>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Ranked by completed sessions
                  </p>
                </div>
              </div>

              <ol className="mt-3 space-y-2.5">
                {leaderboard.map((entry, idx) => (
                  <li
                    key={entry.member.id}
                    className={`flex items-center justify-between rounded-xl p-2.5 transition-all duration-200 hover:-translate-x-0.5 ${
                      entry.member.id === state.activeMemberId
                        ? 'bg-[var(--accent-soft)] border border-[var(--accent-primary)]/40 shadow-xs'
                        : 'bg-[var(--bg-muted)]/75 hover:bg-[var(--bg-muted)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                          idx === 0
                            ? 'bg-amber-400/25 text-amber-500 dark:text-amber-300'
                            : idx === 1
                              ? 'bg-slate-400/25 text-slate-600 dark:text-slate-300'
                              : idx === 2
                                ? 'bg-orange-400/20 text-orange-500 dark:text-orange-300'
                                : 'bg-[var(--bg-surface-solid)] text-[var(--text-primary)]'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-[var(--text-primary)]">
                          {entry.member.name}
                        </div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {entry.completedSessions} completed ·{' '}
                          {entry.averageRating !== null
                            ? `${entry.averageRating} ★`
                            : 'No ratings'}
                        </div>
                      </div>
                    </div>
                    <div className="font-mono-num shrink-0 text-right text-xs font-bold text-[var(--emerald-ok)]">
                      +{entry.creditsEarned} cr
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </SpotlightCard>

          <SpotlightCard className="surface-card rounded-2xl p-4 text-xs text-[var(--text-secondary)] space-y-2">
            <div className="relative z-10 space-y-2">
              <h3 className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Exchange Rules
              </h3>
              <ul className="space-y-1.5 leading-relaxed">
                <li>
                  • Max <strong>3 active bookings</strong> per learner.
                </li>
                <li>• Overlapping session times are blocked.</li>
                <li>
                  • Credits stay in escrow until mentor marks Completed after
                  start time.
                </li>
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
