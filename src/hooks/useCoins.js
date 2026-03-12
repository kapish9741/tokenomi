import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import {
  getCoin,
  getExchangeRates,
  getGlobal,
  getMarketChart,
  getMarkets,
  getTrending,
  searchCoins,
} from '../api/coingecko.js'
import { useCurrency } from '../context/CurrencyContext.jsx'

const ONE_MINUTE = 60_000

export const MARKETS_PAGE_SIZE = 20
// Refreshing an infinite list re-fetches every loaded page, so auto-refresh
// stops once the list is longer than this (the free API is rate-limited).
const MAX_AUTO_REFRESH_PAGES = 5

export function useInfiniteMarkets() {
  const { currency } = useCurrency()
  return useInfiniteQuery({
    queryKey: ['markets', currency, 'infinite'],
    queryFn: ({ pageParam }) => getMarkets({ currency, page: pageParam, perPage: MARKETS_PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length < MARKETS_PAGE_SIZE ? undefined : allPages.length + 1,
    refetchInterval: (query) =>
      (query.state.data?.pages.length ?? 0) <= MAX_AUTO_REFRESH_PAGES ? ONE_MINUTE : false,
  })
}

export function useCoinsByIds(ids) {
  const { currency } = useCurrency()
  const sortedIds = [...new Set(ids)].sort()
  return useQuery({
    queryKey: ['markets', currency, 'ids', sortedIds],
    queryFn: () => getMarkets({ currency, ids: sortedIds, perPage: 250 }),
    enabled: sortedIds.length > 0,
    refetchInterval: ONE_MINUTE,
    // Keep showing the old rows while the id list changes (e.g. after un-starring).
    placeholderData: keepPreviousData,
  })
}

export function useCoin(id) {
  return useQuery({
    queryKey: ['coin', id],
    queryFn: () => getCoin(id),
  })
}

export function useMarketChart(id, days) {
  const { currency } = useCurrency()
  return useQuery({
    queryKey: ['chart', id, currency, days],
    queryFn: () => getMarketChart(id, { currency, days }),
    placeholderData: keepPreviousData,
  })
}

export function useSearch(query) {
  const trimmed = query.trim()
  return useQuery({
    queryKey: ['search', trimmed.toLowerCase()],
    queryFn: () => searchCoins(trimmed),
    enabled: trimmed.length >= 2,
    staleTime: 10 * ONE_MINUTE,
  })
}

export function useGlobalStats() {
  return useQuery({
    queryKey: ['global'],
    queryFn: getGlobal,
    refetchInterval: 5 * ONE_MINUTE,
  })
}

export function useExchangeRates({ enabled = true } = {}) {
  return useQuery({
    queryKey: ['exchange-rates'],
    queryFn: getExchangeRates,
    staleTime: 10 * ONE_MINUTE,
    enabled,
  })
}

export function useTrending() {
  return useQuery({
    queryKey: ['trending'],
    queryFn: getTrending,
    staleTime: 5 * ONE_MINUTE,
    refetchInterval: 5 * ONE_MINUTE,
  })
}

// The free API has no "top gainers" endpoint, so rank the top 250 coins by 24h change.
export function useTopGainers(count = 5) {
  const { currency } = useCurrency()
  return useQuery({
    queryKey: ['markets', currency, 'top-250'],
    queryFn: () => getMarkets({ currency, perPage: 250, sparkline: false }),
    staleTime: 5 * ONE_MINUTE,
    refetchInterval: 5 * ONE_MINUTE,
    select: (coins) =>
      coins
        .filter((coin) => coin.price_change_percentage_24h_in_currency != null)
        .sort(
          (a, b) =>
            b.price_change_percentage_24h_in_currency - a.price_change_percentage_24h_in_currency,
        )
        .slice(0, count),
  })
}
