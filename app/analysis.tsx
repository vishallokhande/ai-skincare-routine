import { View, ScrollView, StyleSheet } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { Text } from '@/components/ui/Text'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import {
    ACCENT, ACCENT_DIM, ACCENT_BORDER, ACCENT_LIGHT,
    BG, SURFACE, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY,
} from '@/lib/theme'
import { useSkin } from '@/contexts/SkinContext'
import { statusColor, statusLabel, skinTypeLabel, skinTypeDescription, type SkinCategory } from '@/lib/skincare'

export default function AnalysisScreen() {
    const insets = useSafeAreaInsets()
    const { latestScan } = useSkin()

    if (!latestScan) {
        return (
            <View style={[s.center, { paddingTop: insets.top }]}>
                <Text style={s.noScanText}>No scan data found.</Text>
                <Button label="Go Back" variant="secondary" size="sm" style={{ marginTop: 12 }} onPress={() => router.replace('/(tabs)')} />
            </View>
        )
    }

    const scan = latestScan

    return (
        <ScrollView
            style={{ flex: 1, backgroundColor: BG }}
            contentContainerStyle={[s.container, { paddingTop: insets.top + 16, paddingBottom: 48 }]}
            showsVerticalScrollIndicator={false}
        >
            {/* ── Header ── */}
            <View style={s.topRow}>
                <View>
                    <Text style={s.title}>Skin Analysis</Text>
                    <Text style={s.subtitle}>AI-powered skin health report</Text>
                </View>
                {scan.photoUri && (
                    <Image source={{ uri: scan.photoUri }} style={s.thumbPhoto} contentFit="cover" />
                )}
            </View>

            {/* ── Overall Score Hero ── */}
            <LinearGradient
                colors={['rgba(232,121,160,0.22)', 'rgba(192,38,168,0.10)']}
                style={s.heroCard}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
                <View style={s.heroScoreWrap}>
                    <LinearGradient
                        colors={[ACCENT, '#c026a8']}
                        style={StyleSheet.absoluteFillObject}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                    />
                    <Text style={s.heroScore}>{scan.overallScore}</Text>
                    <Text style={s.heroScoreSub}>/ 100</Text>
                </View>
                <View style={s.heroInfo}>
                    <Text style={s.heroTitle}>Overall Skin Score</Text>
                    <View style={s.skinTypeBadge}>
                        <Text style={s.skinTypeText}>{skinTypeLabel(scan.skinType)} Skin</Text>
                    </View>
                    <View style={s.glowRow}>
                        <Text style={s.glowLabel}>✨ Glow Score</Text>
                        <Text style={s.glowValue}>{scan.glowScore}</Text>
                    </View>
                    <Text style={s.heroRating}>{scoreToRating(scan.overallScore)}</Text>
                </View>
            </LinearGradient>

            {/* ── Skin Type Details ── */}
            <Card style={s.skinTypeCard}>
                <Text style={s.skinTypeCardTitle}>🧬  About Your Skin</Text>
                <Text style={s.skinTypeCardDesc}>{skinTypeDescription(scan.skinType)}</Text>
            </Card>

            {/* ── Category Breakdown ── */}
            <Text style={s.sectionTitle}>Detailed Breakdown</Text>
            {scan.categories.map((cat) => (
                <Card key={cat.id} style={s.catCard}>
                    <View style={s.catTop}>
                        <Text style={s.catEmoji}>{cat.emoji}</Text>
                        <View style={{ flex: 1 }}>
                            <Text style={s.catLabel}>{cat.label}</Text>
                            <Text style={s.catDesc}>{cat.description}</Text>
                        </View>
                        <View style={{ alignItems: 'flex-end', gap: 3 }}>
                            <Text style={[s.catScore, { color: statusColor(cat.status) }]}>{cat.score}</Text>
                            <View style={[s.catStatusBadge, { backgroundColor: statusColor(cat.status) + '22', borderColor: statusColor(cat.status) + '55' }]}>
                                <Text style={[s.catStatusText, { color: statusColor(cat.status) }]}>{statusLabel(cat.status)}</Text>
                            </View>
                        </View>
                    </View>
                    <View style={s.catBarTrack}>
                        <View style={[s.catBarFill, { width: `${cat.score}%`, backgroundColor: statusColor(cat.status) }]} />
                    </View>
                </Card>
            ))}

            {/* ── Recommendations ── */}
            <Text style={s.sectionTitle}>Key Recommendations</Text>
            <Card style={s.recsCard}>
                {buildRecommendations(scan.categories).map((rec, i) => (
                    <View key={i} style={[s.recRow, i < buildRecommendations(scan.categories).length - 1 && s.recDivider]}>
                        <Text style={s.recEmoji}>{rec.emoji}</Text>
                        <Text style={s.recText}>{rec.text}</Text>
                    </View>
                ))}
            </Card>

            {/* ── CTA ── */}
            <View style={s.ctaRow}>
                <Button
                    label="View Your Routine"
                    variant="primary"
                    size="lg"
                    style={{ flex: 1 }}
                    onPress={() => router.replace('/(tabs)/explore')}
                />
                <Button
                    label="Home"
                    variant="outline"
                    size="lg"
                    style={{ flex: 1 }}
                    onPress={() => router.replace('/(tabs)')}
                />
            </View>
        </ScrollView>
    )
}

function scoreToRating(score: number): string {
    if (score >= 80) return '🌟 Excellent skin health!'
    if (score >= 65) return '😊 Good skin — keep it up!'
    if (score >= 50) return '🤔 Room for improvement'
    return '💪 Let\'s build a routine!'
}

function buildRecommendations(categories: SkinCategory[]) {
    const recs = []
    for (const cat of categories) {
        if (cat.status === 'poor' || cat.status === 'fair') {
            if (cat.id === 'hydration') recs.push({ emoji: '💧', text: 'Add a hydrating serum (Hyaluronic Acid) to your morning routine' })
            if (cat.id === 'clarity')   recs.push({ emoji: '✨', text: 'Use a gentle BHA exfoliant 2-3× per week to clear breakouts' })
            if (cat.id === 'pores')     recs.push({ emoji: '🔬', text: 'Try Niacinamide 10% daily to minimize pore appearance' })
            if (cat.id === 'texture')   recs.push({ emoji: '🌊', text: 'Introduce a weekly AHA mask to smooth skin texture' })
            if (cat.id === 'elasticity') recs.push({ emoji: '⚡', text: 'Use a peptide serum at night to boost firmness' })
            if (cat.id === 'brightness') recs.push({ emoji: '🌟', text: 'Add Vitamin C serum in the morning for radiant glow' })
        }
    }
    if (recs.length === 0) {
        recs.push({ emoji: '✅', text: 'Your skin looks great! Maintain your routine consistently.' })
        recs.push({ emoji: '☀️', text: 'Never skip SPF — protect your progress every day.' })
    }
    recs.push({ emoji: '📸', text: 'Scan again in 7 days to track your progress' })
    return recs
}

const s = StyleSheet.create({
    container: { paddingHorizontal: 20, gap: 14 },
    center: { flex: 1, backgroundColor: BG, alignItems: 'center', justifyContent: 'center' },
    noScanText: { fontSize: 16, color: TEXT_SECONDARY },

    topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    title: { fontSize: 26, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.5 },
    subtitle: { fontSize: 13, color: TEXT_SECONDARY, marginTop: 2 },
    thumbPhoto: { width: 52, height: 52, borderRadius: 12, backgroundColor: SURFACE },

    heroCard: {
        borderRadius: 20, borderWidth: 1, borderColor: ACCENT_BORDER,
        flexDirection: 'row', gap: 16, padding: 18, alignItems: 'center',
    },
    heroScoreWrap: {
        width: 90, height: 90, borderRadius: 45,
        alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden',
    },
    heroScore: { fontSize: 32, fontWeight: '800', color: '#fff', letterSpacing: -1 },
    heroScoreSub: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: -4 },
    heroInfo: { flex: 1, gap: 6 },
    heroTitle: { fontSize: 16, fontWeight: '700', color: TEXT_PRIMARY },
    skinTypeBadge: {
        alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3,
        backgroundColor: ACCENT_DIM, borderRadius: 8,
        borderWidth: 1, borderColor: ACCENT_BORDER,
    },
    skinTypeText: { fontSize: 12, color: ACCENT_LIGHT, fontWeight: '600' },
    glowRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    glowLabel: { fontSize: 13, color: TEXT_SECONDARY },
    glowValue: { fontSize: 15, fontWeight: '800', color: ACCENT_LIGHT },
    heroRating: { fontSize: 13, color: TEXT_SECONDARY },

    skinTypeCard: { padding: 14, gap: 6 },
    skinTypeCardTitle: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY },
    skinTypeCardDesc: { fontSize: 13, color: TEXT_SECONDARY, lineHeight: 19 },

    sectionTitle: {
        fontSize: 11, fontWeight: '700', color: TEXT_TERTIARY,
        letterSpacing: 0.8, textTransform: 'uppercase', marginTop: 4,
    },

    catCard: { padding: 14, gap: 10 },
    catTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
    catEmoji: { fontSize: 22, marginTop: 2 },
    catLabel: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY },
    catDesc: { fontSize: 12, color: TEXT_SECONDARY, marginTop: 2, lineHeight: 17 },
    catScore: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
    catStatusBadge: {
        paddingHorizontal: 8, paddingVertical: 2,
        borderRadius: 6, borderWidth: 1,
    },
    catStatusText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },
    catBarTrack: {
        height: 5, backgroundColor: 'rgba(255,255,255,0.08)',
        borderRadius: 3, overflow: 'hidden',
    },
    catBarFill: { height: '100%', borderRadius: 3 },

    recsCard: { padding: 14, gap: 0 },
    recRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 10 },
    recDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(255,255,255,0.07)' },
    recEmoji: { fontSize: 18, width: 24, textAlign: 'center', marginTop: 1 },
    recText: { flex: 1, fontSize: 13, color: TEXT_SECONDARY, lineHeight: 19 },

    ctaRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
})
