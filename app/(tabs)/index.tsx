import { View, ScrollView, StyleSheet, Pressable } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Text } from '@/components/ui/Text'
import {
    ACCENT, ACCENT_DIM, ACCENT_BORDER, ACCENT_LIGHT,
    BG, SURFACE, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY, SUCCESS,
} from '@/lib/theme'
import { TAB_BAR_CLEARANCE } from '@/components/TabBar'
import { useSkin } from '@/contexts/SkinContext'
import { statusColor, formatScanDate, skinTypeLabel } from '@/lib/skincare'

export default function HomeScreen() {
    const insets = useSafeAreaInsets()
    const { latestScan, morningRoutine, completedSteps, products } = useSkin()

    const hour = new Date().getHours()
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
    const greetingEmoji = hour < 12 ? '🌤' : hour < 17 ? '☀️' : '🌙'

    const morningDone = morningRoutine.filter((s) => completedSteps[s.id]).length
    const morningTotal = morningRoutine.length
    const routinePct = morningTotal > 0 ? morningDone / morningTotal : 0

    return (
        <ScrollView
            style={{ flex: 1, backgroundColor: BG }}
            contentContainerStyle={{ paddingBottom: TAB_BAR_CLEARANCE + 32 }}
            showsVerticalScrollIndicator={false}
        >
            {/* ── Top ambient glow ── */}
            <LinearGradient
                colors={['rgba(232,121,160,0.22)', 'transparent']}
                style={[s.topGlow, { height: insets.top + 220 }]}
                start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }}
                pointerEvents="none"
            />

            <View style={[s.container, { paddingTop: insets.top + 20 }]}>

                {/* ── Header ── */}
                <View style={s.header}>
                    <View style={s.headerLeft}>
                        <Text style={s.greeting}>{greeting} {greetingEmoji}</Text>
                        <Text style={s.subGreeting}>
                            {latestScan ? `Last scan · ${formatScanDate(latestScan.date)}` : 'Start your skin journey'}
                        </Text>
                    </View>
                    <Pressable onPress={() => router.push('/scan')} style={s.scanPill}>
                        <LinearGradient
                            colors={[ACCENT, '#c026a8']}
                            style={StyleSheet.absoluteFillObject}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                        />
                        <Text style={s.scanPillText}>+ Scan</Text>
                    </Pressable>
                </View>

                {/* ── Scan CTA (no scan yet) ── */}
                {!latestScan && (
                    <Pressable onPress={() => router.push('/scan')} style={({ pressed }) => [{ opacity: pressed ? 0.88 : 1 }]}>
                        <View style={s.ctaCard}>
                            <LinearGradient
                                colors={['rgba(232,121,160,0.20)', 'rgba(192,38,168,0.10)', 'transparent']}
                                style={StyleSheet.absoluteFillObject}
                                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                            />
                            <View style={s.ctaGlowOrb} />
                            <Text style={s.ctaEmoji}>🫧</Text>
                            <View style={{ gap: 6, alignItems: 'center' }}>
                                <Text style={s.ctaTitle}>Discover Your Skin Type</Text>
                                <Text style={s.ctaSub}>AI scans hydration, pores, texture & more</Text>
                            </View>
                            <View style={s.ctaBtn}>
                                <Text style={s.ctaBtnText}>Start Free Scan  →</Text>
                            </View>
                            <View style={s.ctaFeatures}>
                                {['Instant results', '6 metrics', 'Custom routine'].map((f) => (
                                    <View key={f} style={s.ctaFeaturePill}>
                                        <Text style={s.ctaFeatureText}>{f}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    </Pressable>
                )}

                {/* ── Score Hero Card (has scan) ── */}
                {latestScan && (
                    <View style={s.scoreCard}>
                        <LinearGradient
                            colors={['rgba(232,121,160,0.16)', 'rgba(192,38,168,0.08)', 'transparent']}
                            style={StyleSheet.absoluteFillObject}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                        />
                        <View style={s.scoreCardInner}>
                            {/* Left: gradient circle */}
                            <View style={s.scoreCircleWrap}>
                                <LinearGradient
                                    colors={[ACCENT, '#c026a8']}
                                    style={s.scoreCircle}
                                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                                >
                                    <Text style={s.scoreNum}>{latestScan.overallScore}</Text>
                                    <Text style={s.scoreDenom}>/100</Text>
                                </LinearGradient>
                                <View style={s.glowRing} />
                            </View>

                            {/* Right: info */}
                            <View style={s.scoreInfo}>
                                <Text style={s.scoreLabel}>Skin Health Score</Text>
                                <View style={s.skinTypePill}>
                                    <Text style={s.skinTypeText}>✦ {skinTypeLabel(latestScan.skinType)} Skin</Text>
                                </View>
                                <View style={s.glowScoreRow}>
                                    <Text style={s.glowScoreLabel}>Glow</Text>
                                    <Text style={s.glowScoreVal}>{latestScan.glowScore}</Text>
                                </View>
                                <Text style={s.scoreDate}>{formatScanDate(latestScan.date)}</Text>
                            </View>
                        </View>

                        {/* Mini category bar */}
                        <View style={s.scoreCatRow}>
                            {latestScan.categories.map((cat) => (
                                <View key={cat.id} style={s.scoreCat}>
                                    <Text style={s.scoreCatEmoji}>{cat.emoji}</Text>
                                    <View style={[s.scoreCatBar, { backgroundColor: statusColor(cat.status) + '33' }]}>
                                        <View style={[s.scoreCatFill, { width: `${cat.score}%`, backgroundColor: statusColor(cat.status) }]} />
                                    </View>
                                    <Text style={[s.scoreCatNum, { color: statusColor(cat.status) }]}>{cat.score}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {/* ── Quick actions ── */}
                {latestScan && (
                    <View style={s.quickRow}>
                        <Pressable onPress={() => router.push('/analysis')} style={({ pressed }) => [s.quickCard, pressed && { opacity: 0.8 }]}>
                            <LinearGradient colors={['rgba(232,121,160,0.18)', 'transparent']} style={StyleSheet.absoluteFillObject} />
                            <Text style={s.quickEmoji}>📋</Text>
                            <Text style={s.quickLabel}>Full Report</Text>
                        </Pressable>
                        <Pressable onPress={() => router.push('/scan')} style={({ pressed }) => [s.quickCard, pressed && { opacity: 0.8 }]}>
                            <LinearGradient colors={['rgba(192,38,168,0.18)', 'transparent']} style={StyleSheet.absoluteFillObject} />
                            <Text style={s.quickEmoji}>📸</Text>
                            <Text style={s.quickLabel}>New Scan</Text>
                        </Pressable>
                        <Pressable onPress={() => router.push('/(tabs)/explore')} style={({ pressed }) => [s.quickCard, pressed && { opacity: 0.8 }]}>
                            <LinearGradient colors={['rgba(74,222,128,0.15)', 'transparent']} style={StyleSheet.absoluteFillObject} />
                            <Text style={s.quickEmoji}>🌿</Text>
                            <Text style={s.quickLabel}>Routine</Text>
                        </Pressable>
                        <Pressable onPress={() => router.push('/(tabs)/activity')} style={({ pressed }) => [s.quickCard, pressed && { opacity: 0.8 }]}>
                            <LinearGradient colors={['rgba(251,191,36,0.15)', 'transparent']} style={StyleSheet.absoluteFillObject} />
                            <Text style={s.quickEmoji}>📈</Text>
                            <Text style={s.quickLabel}>Progress</Text>
                        </Pressable>
                    </View>
                )}

                {/* ── Today's Routine ── */}
                <View style={s.sectionHeader}>
                    <Text style={s.sectionTitle}>Today's Routine</Text>
                    <Pressable onPress={() => router.push('/(tabs)/explore')}>
                        <Text style={s.sectionLink}>See all →</Text>
                    </Pressable>
                </View>
                <View style={s.routineCard}>
                    {/* Header + progress */}
                    <View style={s.routineTopRow}>
                        <View style={s.routineIconWrap}>
                            <Text style={{ fontSize: 18 }}>☀️</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={s.routineTitle}>Morning Routine</Text>
                            <Text style={s.routineSubtitle}>{morningDone} of {morningTotal} steps done</Text>
                        </View>
                        <View style={s.routinePctBadge}>
                            <Text style={s.routinePctText}>{Math.round(routinePct * 100)}%</Text>
                        </View>
                    </View>

                    {/* Progress bar */}
                    <View style={s.progressTrack}>
                        <LinearGradient
                            colors={[ACCENT, '#c026a8']}
                            style={[s.progressFill, { width: `${routinePct * 100}%` }]}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                        />
                    </View>

                    {/* Steps */}
                    {morningRoutine.slice(0, 3).map((step, i) => {
                        const done = !!completedSteps[step.id]
                        return (
                            <View key={step.id} style={[s.stepRow, i > 0 && s.stepDivider]}>
                                <View style={[s.stepDot, done && s.stepDotDone]}>
                                    <Text style={s.stepDotText}>{done ? '✓' : i + 1}</Text>
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={[s.stepTitle, done && s.stepTitleDone]}>{step.title}</Text>
                                    <Text style={s.stepProduct} numberOfLines={1}>{step.product}</Text>
                                </View>
                                <Text style={s.stepEmoji}>{step.emoji}</Text>
                            </View>
                        )
                    })}
                </View>

                {/* ── Products ── */}
                {latestScan && products.length > 0 && (
                    <>
                        <View style={s.sectionHeader}>
                            <Text style={s.sectionTitle}>Picked For You</Text>
                            <Text style={s.sectionLink}>Based on your scan</Text>
                        </View>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={{ marginHorizontal: -20 }}
                            contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
                        >
                            {products.slice(0, 5).map((p) => (
                                <View key={p.id} style={s.productCard}>
                                    <LinearGradient
                                        colors={['rgba(255,255,255,0.07)', 'transparent']}
                                        style={StyleSheet.absoluteFillObject}
                                    />
                                    <View style={s.productIconBox}>
                                        <Text style={{ fontSize: 26 }}>{productEmoji(p.category)}</Text>
                                    </View>
                                    <View style={s.productCatBadge}>
                                        <Text style={s.productCatText}>{p.category}</Text>
                                    </View>
                                    <Text style={s.productName} numberOfLines={2}>{p.name}</Text>
                                    <Text style={s.productBrand} numberOfLines={1}>{p.brand}</Text>
                                    <View style={s.productFooter}>
                                        <Text style={s.productPrice}>{p.price}</Text>
                                        <View style={s.ratingPill}>
                                            <Text style={s.ratingText}>⭐ {p.rating}</Text>
                                        </View>
                                    </View>
                                </View>
                            ))}
                        </ScrollView>
                    </>
                )}
            </View>
        </ScrollView>
    )
}

function productEmoji(cat: string) {
    const map: Record<string, string> = {
        cleanser: '🧼', moisturizer: '🌿', serum: '💉',
        sunscreen: '☀️', toner: '💦', exfoliant: '🧫', mask: '🫧',
    }
    return map[cat] ?? '✨'
}

const s = StyleSheet.create({
    topGlow: {
        position: 'absolute', left: 0, right: 0, top: 0,
    },
    container: { paddingHorizontal: 20, gap: 18 },

    /* Header */
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    headerLeft: { gap: 3 },
    greeting: { fontSize: 24, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
    subGreeting: { fontSize: 13, color: TEXT_SECONDARY },
    scanPill: {
        overflow: 'hidden', borderRadius: 20,
        paddingHorizontal: 16, paddingVertical: 9,
    },
    scanPillText: { color: '#fff', fontWeight: '700', fontSize: 13 },

    /* Scan CTA */
    ctaCard: {
        borderRadius: 24, borderWidth: 1, borderColor: ACCENT_BORDER,
        overflow: 'hidden', padding: 28, alignItems: 'center', gap: 10,
        backgroundColor: SURFACE,
    },
    ctaGlowOrb: {
        position: 'absolute', width: 180, height: 180, borderRadius: 90,
        backgroundColor: 'rgba(232,121,160,0.18)', top: -50, alignSelf: 'center',
    },
    ctaEmoji: { fontSize: 60, marginBottom: 4 },
    ctaTitle: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.5, textAlign: 'center' },
    ctaSub: { fontSize: 14, color: TEXT_SECONDARY, textAlign: 'center', lineHeight: 20 },
    ctaBtn: {
        marginTop: 6, backgroundColor: ACCENT, borderRadius: 14,
        paddingVertical: 13, paddingHorizontal: 32,
    },
    ctaBtnText: { color: '#fff', fontWeight: '800', fontSize: 15, letterSpacing: -0.2 },
    ctaFeatures: { flexDirection: 'row', gap: 8, marginTop: 4 },
    ctaFeaturePill: {
        paddingHorizontal: 10, paddingVertical: 4,
        backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 20,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
    },
    ctaFeatureText: { fontSize: 11, color: TEXT_SECONDARY, fontWeight: '600' },

    /* Score card */
    scoreCard: {
        borderRadius: 24, borderWidth: 1, borderColor: ACCENT_BORDER,
        backgroundColor: SURFACE, overflow: 'hidden', padding: 16, gap: 14,
    },
    scoreCardInner: { flexDirection: 'row', gap: 16, alignItems: 'center' },
    scoreCircleWrap: { position: 'relative' },
    scoreCircle: {
        width: 96, height: 96, borderRadius: 48,
        alignItems: 'center', justifyContent: 'center',
    },
    glowRing: {
        position: 'absolute', width: 96, height: 96, borderRadius: 48,
        borderWidth: 1, borderColor: 'rgba(232,121,160,0.40)',
        top: 0, left: 0,
    },
    scoreNum: { fontSize: 34, fontWeight: '800', color: '#fff', letterSpacing: -1.5 },
    scoreDenom: { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: -4 },
    scoreInfo: { flex: 1, gap: 7 },
    scoreLabel: { fontSize: 15, fontWeight: '700', color: TEXT_PRIMARY },
    skinTypePill: {
        alignSelf: 'flex-start',
        paddingHorizontal: 10, paddingVertical: 4,
        backgroundColor: ACCENT_DIM, borderRadius: 20,
        borderWidth: 1, borderColor: ACCENT_BORDER,
    },
    skinTypeText: { fontSize: 12, color: ACCENT_LIGHT, fontWeight: '700' },
    glowScoreRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    glowScoreLabel: { fontSize: 12, color: TEXT_SECONDARY },
    glowScoreVal: { fontSize: 16, fontWeight: '800', color: ACCENT_LIGHT, letterSpacing: -0.5 },
    scoreDate: { fontSize: 11, color: TEXT_TERTIARY },
    scoreCatRow: { flexDirection: 'row', gap: 8 },
    scoreCat: { flex: 1, alignItems: 'center', gap: 4 },
    scoreCatEmoji: { fontSize: 14 },
    scoreCatBar: { width: '100%', height: 4, borderRadius: 2, overflow: 'hidden' },
    scoreCatFill: { height: '100%', borderRadius: 2 },
    scoreCatNum: { fontSize: 11, fontWeight: '700' },

    /* Quick actions */
    quickRow: { flexDirection: 'row', gap: 10 },
    quickCard: {
        flex: 1, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
        backgroundColor: SURFACE, overflow: 'hidden',
        alignItems: 'center', gap: 5, paddingVertical: 14,
    },
    quickEmoji: { fontSize: 22 },
    quickLabel: { fontSize: 11, fontWeight: '700', color: TEXT_SECONDARY },

    /* Section headers */
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: -4 },
    sectionTitle: { fontSize: 16, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.3 },
    sectionLink: { fontSize: 12, color: ACCENT_LIGHT, fontWeight: '600' },

    /* Routine card */
    routineCard: {
        borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
        backgroundColor: SURFACE, padding: 16, gap: 0, overflow: 'hidden',
    },
    routineTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
    routineIconWrap: {
        width: 38, height: 38, borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.07)',
        alignItems: 'center', justifyContent: 'center',
    },
    routineTitle: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY },
    routineSubtitle: { fontSize: 12, color: TEXT_SECONDARY, marginTop: 1 },
    routinePctBadge: {
        paddingHorizontal: 10, paddingVertical: 4,
        backgroundColor: ACCENT_DIM, borderRadius: 20, borderWidth: 1, borderColor: ACCENT_BORDER,
    },
    routinePctText: { fontSize: 13, color: ACCENT_LIGHT, fontWeight: '800' },
    progressTrack: {
        height: 5, backgroundColor: 'rgba(255,255,255,0.07)',
        borderRadius: 3, marginBottom: 14, overflow: 'hidden',
    },
    progressFill: { height: '100%', borderRadius: 3 },

    stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 },
    stepDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255,255,255,0.06)' },
    stepDot: {
        width: 26, height: 26, borderRadius: 8,
        backgroundColor: 'rgba(255,255,255,0.07)',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
        alignItems: 'center', justifyContent: 'center',
    },
    stepDotDone: { backgroundColor: SUCCESS, borderColor: SUCCESS },
    stepDotText: { fontSize: 11, fontWeight: '800', color: TEXT_SECONDARY },
    stepTitle: { fontSize: 13.5, fontWeight: '700', color: TEXT_PRIMARY },
    stepTitleDone: { color: TEXT_TERTIARY, textDecorationLine: 'line-through' },
    stepProduct: { fontSize: 11, color: TEXT_SECONDARY, marginTop: 1 },
    stepEmoji: { fontSize: 20 },

    /* Products */
    productCard: {
        width: 152, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)',
        backgroundColor: SURFACE, overflow: 'hidden', padding: 12, gap: 6,
    },
    productIconBox: {
        width: 52, height: 52, borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.07)',
        alignItems: 'center', justifyContent: 'center',
        marginBottom: 2,
    },
    productCatBadge: {
        alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2,
        backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 6,
    },
    productCatText: { fontSize: 9, fontWeight: '700', color: TEXT_TERTIARY, textTransform: 'uppercase', letterSpacing: 0.5 },
    productName: { fontSize: 12.5, fontWeight: '700', color: TEXT_PRIMARY, lineHeight: 17 },
    productBrand: { fontSize: 11, color: TEXT_SECONDARY },
    productFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 },
    productPrice: { fontSize: 14, color: ACCENT_LIGHT, fontWeight: '800' },
    ratingPill: {
        paddingHorizontal: 7, paddingVertical: 2,
        backgroundColor: 'rgba(251,191,36,0.12)', borderRadius: 6,
    },
    ratingText: { fontSize: 10, color: '#fbbf24', fontWeight: '700' },
})
