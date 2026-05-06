import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { ScanResult, generateSkinAnalysis, getMorningRoutine, getNightRoutine, getProductRecommendations, RoutineStep, ProductRecommendation } from '@/lib/skincare'

const STORAGE_KEY = '@glowscan:scan_history'

type SkinContextValue = {
  history:          ScanResult[]
  latestScan:       ScanResult | null
  loading:          boolean
  analyzing:        boolean
  addScan:          (photoUri: string | null) => Promise<ScanResult>
  clearHistory:     () => Promise<void>
  morningRoutine:   RoutineStep[]
  nightRoutine:     RoutineStep[]
  products:         ProductRecommendation[]
  completedSteps:   Record<string, boolean>
  toggleStep:       (stepId: string) => void
}

const SkinContext = createContext<SkinContextValue | null>(null)

export function SkinProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory]               = useState<ScanResult[]>([])
  const [loading, setLoading]               = useState(true)
  const [analyzing, setAnalyzing]           = useState(false)
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({})

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          try { setHistory(JSON.parse(raw)) } catch {}
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const addScan = useCallback(async (photoUri: string | null): Promise<ScanResult> => {
    setAnalyzing(true)
    await new Promise((r) => setTimeout(r, 2800))
    const result  = generateSkinAnalysis(photoUri)
    setAnalyzing(false)
    setHistory((prev) => {
      const updated = [result, ...prev].slice(0, 30)
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {})
      return updated
    })
    return result
  }, [])

  const clearHistory = useCallback(async () => {
    setHistory([])
    await AsyncStorage.removeItem(STORAGE_KEY)
  }, [])

  const toggleStep = useCallback((stepId: string) => {
    setCompletedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }))
  }, [])

  const latestScan = history[0] ?? null
  const skinType   = latestScan?.skinType ?? 'normal'

  const morningRoutine = getMorningRoutine(skinType)
  const nightRoutine   = getNightRoutine(skinType)
  const products       = getProductRecommendations(skinType)

  return (
    <SkinContext.Provider value={{
      history,
      latestScan,
      loading,
      analyzing,
      addScan,
      clearHistory,
      morningRoutine,
      nightRoutine,
      products,
      completedSteps,
      toggleStep,
    }}>
      {children}
    </SkinContext.Provider>
  )
}

export function useSkin() {
  const ctx = useContext(SkinContext)
  if (!ctx) throw new Error('useSkin must be used inside SkinProvider')
  return ctx
}
