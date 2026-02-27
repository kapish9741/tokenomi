import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  getCoin,
  getExchangeRates,
  getGlobal,
  getMarketChart,
  getMarkets,
  searchCoins,
} from '../api/coingecko.js'
import { useCurrency } from '../context/CurrencyContext.jsx'

const ONE_MINUTE = 60_000

export function useMarkets(page) {
  const { currency } = useCurrency()
  return useQuery({
    queryKey: ['markets', currency, page],
    queryFn: () => getMarkets({ currency, page }),
    refetchInterval: ONE_MINUTE,
    placeholderData: keepPreviousData,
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
