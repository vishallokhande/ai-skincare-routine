import { View, ScrollView, StyleSheet, Pressable } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Image } from 'expo-image'
import { router } from 'expo-router'
import { LinearGradient } from 'expo-linear-gradient'
import { Text } from '@/components/ui/Text'
import {
    ACCENT, ACCENT_DIM, ACCENT_BORDER, ACCENT_LIGHT,
    BG, SURFACE, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY,
} from '@/lib/theme'
import { TAB_BAR_CLEARANCE } from '@/components/TabBar'
import { useSkin } from '@/contexts/SkinContext'
import { formatScanDate, statusColor, skinTypeLabel } from '@/lib/skincare'

const STAT_CONFIGS = [
    { emoji: '🔥', label: 'Day Streak', color: '#fb923c', bg: 'rgba(251,146,60,0.12)', border: 'rgba(251,146,60,0.30)' },
    { emoji: '📸', label: 'Total Scans', color: ACCENT_LIGHT, bg: ACCENT_DIM, border: ACCENT_BORDER },
    { emoji: '✨', label: 'Avg Score', color: '#a78bfa', bg: 'rgba(167,139,250,0.12)', border: 'rgba(167,139,250,0.30)' },
]

export default function ProgressScreen() {
    const insets = useSafeAreaInsets()
    const { history, latestScan, clearHistory } = useSkin()

    const streak = computeStreak(history.map((h) => h.date))
    const avgScore = history.length > 0
        ? Math.round(history.reduce((sum, h) => sum + h.overallScore, 0) / history.length)
        : 0
    const best = history.length > 0
        ? history.reduce((max, h) => h.overallScore > max.overallScore ? h : max, history[0])
        : null
    const statValues = [streak, history.length, avgScore]

    return (
        <ScrollView
            style={{ flex: 1, backgroundColor: BG }}
            contentContainerStyle={{ paddingBottom: TAB_BAR_CLEARANCE + 32 }}
            showsVerticalScrollIndicator={false}
        >
            {/* ── Ambient glow ── */}
            <LinearGradient
                colors={['rgba(167,139,250,0.18)', 'transparent']}
                style={[s.topGlow, { height: insets.top + 200 }]}
                start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }}
                pointerEvents="none"
            />

            <View style={[s.container, { paddingTop: insets.top + 20 }]}>

                {/* ── Header ── */}
                <View style={s.header}>
                    <Text style={s.title}>Progress</Text>
                    <Text style={s.subtitle}>Track your glow journey 📈</Text>
                </View>

                {/* ── Empty state ── */}
                {history.length === 0 ? (
                    <View style={s.emptyCard}>
                        <LinearGradient
                            colors={['rgba(232,121,160,0.12)', 'transparent']}
                            style={StyleSheet.absoluteFillObject}
                        />
                        <Text style={s.emptyEmoji}>📊</Text>
                        <Text style={s.emptyTitle}>No scans yet</Text>
                        <Text style={s.emptySub}>Complete your first skin scan to start tracking your progress.</Text>
                        <Pressable onPress={() => router.push('/scan')} style={s.emptyBtn}>
                            <LinearGradient colors={[ACCENT, '#c026a8']} style={StyleSheet.absoluteFillObject} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} />
                            <Text style={s.emptyBtnText}>Start First Scan →</Text>
                        </Pressable>
                    </View>
                ) : (
                    <>
                        {/* ── Stats Row ── */}
                        <View style={s.statsRow}>
                            {STAT_CONFIGS.map((cfg, i) => (
                                <View key={cfg.label} style={[s.statCard, { borderColor: cfg.border, backgroundColor: cfg.bg }]}>
                                    <Text style={s.statEmoji}>{cfg.emoji}</Text>
                                    <Text style={[s.statValue, { color: cfg.color }]}>{statValues[i]}</Text>
                                    <Text style={s.statLabel}>{cfg.label}</Text>
                                </View>
                            ))}
                        </View>

                        {/* ── Trend Chart ── */}
                        <View style={s.sectionRow}>
                            <Text style={s.sectionTitle}>Score Trend</Text>
                            {best && <Text style={s.sectionBadge}>Best {best.overallScore} 🏆</Text>}
                        </View>
                        <View style={s.trendCard}>
                            <LinearGradient
                                colors={['rgba(167,139,250,0.08)', 'transparent']}
                                style={StyleSheet.absoluteFillObject}
                            />
                            <View style={s.trendBars}>
                                {history.slice(0, 8).reverse().map((scan, i, arr) => {
                                    const isLatest = i === arr.length - 1
                                    const barH = Math.max(12, Math.round((scan.overallScore / 100) * 96))
                                    return (
                                        <View key={scan.id} style={s.trendBarWrap}>
                                            {isLatest ? (
                                                <LinearGradient
                                                    colors={[ACCENT, '#c026a8']}
                                                    style={[s.trendBar, { height: barH }]}
                                                    start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}
                                                />
                                            ) : (
                                                <View style={[s.trendBar, { height: barH, backgroundColor: 'rgba(167,139,250,0.30)' }]} />
                                            )}
                                            <Text style={[s.trendBarLabel, isLatest && { color: ACCENT_LIGHT }]}>{scan.overallScore}</Text>
                                        </View>
                                    )
                                })}
                            </View>
                            <View style={s.trendFooter}>
                                <Text style={s.trendTrend}>
                                    {history.length >= 2
                                        ? history[0].overallScore > history[1].overallScore
                                            ? '📈  Improving from last scan'
                                            : '📉  Fluctuating — keep scanning'
                                        : '✨  Scan daily to see trends'}
                                </Text>
                            </View>
                        </View>

                        {/* ── Photo Grid ── */}
                        {history.some((s) => s.photoUri) && (
                            <>
                                <Text style={s.sectionTitle}>Photo Timeline</Text>
                                <View style={s.photoGrid}>
                                    {history.filter((s) => s.photoUri).map((scan) => (
                                        <Pressable key={scan.id} style={({ pressed }) => [s.photoCard, pressed && { opacity: 0.8 }]}>
                                            <Image source={{ uri: scan.photoUri! }} style={s.photo} contentFit="cover" />
                                            <LinearGradient
                                                colors={['transparent', 'rgba(0,0,0,0.7)']}
                                                style={s.photoOverlay}
                                            />
                                            <View style={s.photoInfo}>
                                                <Text style={s.photoScore}>{scan.overallScore}</Text>
                                                <Text style={s.photoDate}>{formatScanDate(scan.date)}</Text>
                                            </View>
                                            <View style={[s.photoBadge, { backgroundColor: statusColor(scan.categories[0].status) }]} />
                                        </Pressable>
                                    ))}
                                </View>
                            </>
                        )}

                        {/* ── History List ── */}
                        <Text style={s.sectionTitle}>Scan History</Text>
                        {history.map((scan, idx) => {
                            const color = statusColor(scan.categories[0].status)
                            const delta = idx > 0 ? scan.overallScore - history[idx - 1].overallScore : null
                            return (
                                <Pressable key={scan.id} onPress={() => router.push('/analysis')} style={({ pressed }) => [s.historyCard, pressed && { opacity: 0.88 }]}>
                                    <LinearGradient
                                        colors={[color + '12', 'transparent']}
                                        style={StyleSheet.absoluteFillObject}
                                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                    />
                                    {/* Score ring */}
                                    <View style={[s.scoreRing, { borderColor: color + '66' }]}>
                                        <Text style={[s.scoreRingNum, { color }]}>{scan.overallScore}</Text>
                                    </View>

                                    {/* Info */}
                                    <View style={{ flex: 1, gap: 3 }}>
                                        <View style={s.historyTitleRow}>
                                            <Text style={s.historyDate}>{formatScanDate(scan.date)}</Text>
                                            {idx === 0 && (
                                                <View style={s.latestPill}>
                                                    <Text style={s.latestText}>Latest</Text>
                                                </View>
                                            )}
                                        </View>
                                        <Text style={s.historySub}>{skinTypeLabel(scan.skinType)} Skin · Glow {scan.glowScore}</Text>
                                        {/* Mini category chips */}
                                        <View style={s.miniCats}>
                                            {scan.categories.slice(0, 4).map((cat) => (
                                                <View key={cat.id} style={[s.miniCatChip, { borderColor: statusColor(cat.status) + '44' }]}>
                                                    <Text style={s.miniCatEmoji}>{cat.emoji}</Text>
                                                    <Text style={[s.miniCatScore, { color: statusColor(cat.status) }]}>{cat.score}</Text>
                                                </View>
                                            ))}
                                        </View>
                                    </View>

                                    {/* Delta */}
                                    {delta !== null && delta !== 0 && (
                                        <View style={[s.deltaBadge, { backgroundColor: (delta > 0 ? '#4ade80' : '#f87171') + '20' }]}>
                                            <Text style={[s.deltaText, { color: delta > 0 ? '#4ade80' : '#f87171' }]}>
                                                {delta > 0 ? '+' : ''}{delta}
                                            </Text>
                                        </View>
                                    )}
                                </Pressable>
                            )
                        })}

                        <Pressable onPress={clearHistory} style={s.clearBtn}>
                            <Text style={s.clearBtnText}>Clear History</Text>
                        </Pressable>
                    </>
                )}
            </View>
        </ScrollView>
    )
}

function computeStreak(dates: string[]): number {
    if (dates.length === 0) return 0
    const sorted = [...dates].sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
    let streak = 1
    for (let i = 1; i < sorted.length; i++) {
        const diff = (new Date(sorted[i - 1]).getTime() - new Date(sorted[i]).getTime()) / 86400000
        if (diff <= 1.5) streak++
        else break
    }
    return streak
}

const s = StyleSheet.create({
    topGlow: { position: 'absolute', left: 0, right: 0, top: 0 },
    container: { paddingHorizontal: 20, gap: 18 },

    header: { gap: 3 },
    title: { fontSize: 28, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.6 },
    subtitle: { fontSize: 14, color: TEXT_SECONDARY },

    emptyCard: {
        borderRadius: 24, borderWidth: 1, borderColor: ACCENT_BORDER,
        backgroundColor: SURFACE, overflow: 'hidden',
        alignItems: 'center', padding: 36, gap: 10,
    },
    emptyEmoji: { fontSize: 56, marginBottom: 4 },
    emptyTitle: { fontSize: 20, fontWeight: '800', color: TEXT_PRIMARY },
    emptySub: { fontSize: 13, color: TEXT_SECONDARY, textAlign: 'center', lineHeight: 20 },
    emptyBtn: {
        overflow: 'hidden', borderRadius: 14, marginTop: 6,
        paddingVertical: 13, paddingHorizontal: 28,
    },
    emptyBtnText: { color: '#fff', fontWeight: '800', fontSize: 14 },

    statsRow: { flexDirection: 'row', gap: 10 },
    statCard: {
        flex: 1, borderRadius: 18, borderWidth: 1,
        alignItems: 'center', gap: 3, paddingVertical: 14,
    },
    statEmoji: { fontSize: 24, marginBottom: 2 },
    statValue: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
    statLabel: { fontSize: 9, fontWeight: '700', color: TEXT_TERTIARY, textTransform: 'uppercase', letterSpacing: 0.4 },

    sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    sectionTitle: { fontSize: 16, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.3 },
    sectionBadge: { fontSize: 12, color: '#fbbf24', fontWeight: '700' },

    trendCard: {
        borderRadius: 20, borderWidth: 1, borderColor: 'rgba(167,139,250,0.20)',
        backgroundColor: SURFACE, overflow: 'hidden', padding: 16, gap: 12,
    },
    trendBars: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 108 },
    trendBarWrap: { flex: 1, alignItems: 'center', gap: 5 },
    trendBar: { width: '100%', borderRadius: 6 },
    trendBarLabel: { fontSize: 9, color: TEXT_TERTIARY, fontWeight: '700' },
    trendFooter: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255,255,255,0.07)', paddingTop: 10 },
    trendTrend: { fontSize: 13, color: TEXT_SECONDARY },

    photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    photoCard: { width: '31%', flexGrow: 1, borderRadius: 14, overflow: 'hidden', aspectRatio: 1 },
    photo: { width: '100%', height: '100%', backgroundColor: SURFACE },
    photoOverlay: { ...StyleSheet.absoluteFillObject },
    photoInfo: { position: 'absolute', bottom: 6, left: 7 },
    photoScore: { fontSize: 16, fontWeight: '800', color: '#fff' },
    photoDate: { fontSize: 9, color: 'rgba(255,255,255,0.65)' },
    photoBadge: { position: 'absolute', top: 7, right: 7, width: 9, height: 9, borderRadius: 5 },

    historyCard: {
        borderRadius: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
        backgroundColor: SURFACE, overflow: 'hidden',
        flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14,
    },
    scoreRing: {
        width: 52, height: 52, borderRadius: 26,
        borderWidth: 2, backgroundColor: 'rgba(255,255,255,0.04)',
        alignItems: 'center', justifyContent: 'center',
    },
    scoreRingNum: { fontSize: 17, fontWeight: '800', letterSpacing: -0.5 },
    historyTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    historyDate: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY },
    latestPill: {
        paddingHorizontal: 8, paddingVertical: 2,
        backgroundColor: ACCENT_DIM, borderRadius: 20,
        borderWidth: 1, borderColor: ACCENT_BORDER,
    },
    latestText: { fontSize: 10, color: ACCENT_LIGHT, fontWeight: '700' },
    historySub: { fontSize: 12, color: TEXT_SECONDARY },
    miniCats: { flexDirection: 'row', gap: 6, marginTop: 2 },
    miniCatChip: {
        flexDirection: 'row', alignItems: 'center', gap: 3,
        paddingHorizontal: 6, paddingVertical: 2,
        backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 6, borderWidth: 1,
    },
    miniCatEmoji: { fontSize: 11 },
    miniCatScore: { fontSize: 11, fontWeight: '700' },
    deltaBadge: { borderRadius: 10, paddingHorizontal: 9, paddingVertical: 5 },
    deltaText: { fontSize: 14, fontWeight: '800', letterSpacing: -0.3 },

    clearBtn: { alignSelf: 'center', paddingVertical: 10, paddingHorizontal: 20 },
    clearBtnText: { fontSize: 13, color: TEXT_TERTIARY, fontWeight: '600' },
})
