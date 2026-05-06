import { useState } from 'react'
import { View, ScrollView, StyleSheet, Pressable } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Text } from '@/components/ui/Text'
import {
    ACCENT, ACCENT_DIM, ACCENT_BORDER, ACCENT_LIGHT,
    BG, SURFACE, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_TERTIARY, SUCCESS,
} from '@/lib/theme'
import { TAB_BAR_CLEARANCE } from '@/components/TabBar'
import { useSkin } from '@/contexts/SkinContext'
import { skinTypeLabel, skinTypeDescription } from '@/lib/skincare'

type RoutineMode = 'morning' | 'night'

export default function RoutineScreen() {
    const insets = useSafeAreaInsets()
    const [mode, setMode] = useState<RoutineMode>('morning')
    const { latestScan, morningRoutine, nightRoutine, products, completedSteps, toggleStep } = useSkin()

    const steps = mode === 'morning' ? morningRoutine : nightRoutine
    const doneCount = steps.filter((s) => completedSteps[s.id]).length

    const modeColor = mode === 'morning' ? ACCENT : '#a78bfa'
    const modeGlow = mode === 'morning' ? 'rgba(232,121,160,0.18)' : 'rgba(167,139,250,0.18)'

    return (
        <ScrollView
            style={{ flex: 1, backgroundColor: BG }}
            contentContainerStyle={{ paddingBottom: TAB_BAR_CLEARANCE + 32 }}
            showsVerticalScrollIndicator={false}
        >
            <LinearGradient
                colors={[modeGlow, 'transparent']}
                style={[s.topGlow, { height: insets.top + 180 }]}
                start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }}
                pointerEvents="none"
            />

            <View style={[s.container, { paddingTop: insets.top + 20 }]}>
            {/* ── Header ── */}
            <View style={s.header}>
                <Text style={s.title}>Your Routine</Text>
                <Text style={s.subtitle}>
                    {latestScan
                        ? `Personalized for ${skinTypeLabel(latestScan.skinType).toLowerCase()} skin`
                        : 'Complete a skin scan for personalized steps'}
                </Text>
            </View>

            {/* ── Skin type info ── */}
            {latestScan && (
                <View style={s.skinTypeCard}>
                    <LinearGradient
                        colors={['rgba(232,121,160,0.12)', 'transparent']}
                        style={StyleSheet.absoluteFillObject}
                    />
                    <View style={s.skinTypeRow}>
                        <View style={s.skinTypeIconWrap}>
                            <Text style={{ fontSize: 22 }}>🧬</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={s.skinTypeTitle}>{skinTypeLabel(latestScan.skinType)} Skin Type</Text>
                            <Text style={s.skinTypeDesc}>{skinTypeDescription(latestScan.skinType)}</Text>
                        </View>
                    </View>
                </View>
            )}

            {/* ── Toggle ── */}
            <View style={s.toggle}>
                {(['morning', 'night'] as const).map((m) => {
                    const active = mode === m
                    const clr = m === 'morning' ? ACCENT : '#a78bfa'
                    return (
                        <Pressable key={m} style={[s.toggleBtn, active && { borderColor: clr + '55', backgroundColor: clr + '18' }]} onPress={() => setMode(m)}>
                            {active && <LinearGradient colors={[clr + '20', 'transparent']} style={StyleSheet.absoluteFillObject} />}
                            <Text style={[s.toggleText, active && { color: clr }]}>{m === 'morning' ? '☀️  Morning' : '🌙  Night'}</Text>
                        </Pressable>
                    )
                })}
            </View>

            {/* ── Progress ── */}
            <View style={s.progressRow}>
                <Text style={s.progressLabel}>{doneCount} of {steps.length} done</Text>
                <View style={s.progressTrack}>
                    <LinearGradient
                        colors={mode === 'morning' ? [ACCENT, '#c026a8'] : ['#a78bfa', '#7c3aed']}
                        style={[s.progressFill, { width: `${steps.length > 0 ? (doneCount / steps.length) * 100 : 0}%` }]}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    />
                </View>
                <Text style={[s.progressPct, { color: modeColor }]}>{Math.round(steps.length > 0 ? (doneCount / steps.length) * 100 : 0)}%</Text>
            </View>

            {/* ── Steps ── */}
            {steps.map((step, idx) => {
                const done = !!completedSteps[step.id]
                return (
                    <Pressable key={step.id} onPress={() => toggleStep(step.id)} style={({ pressed }) => [s.stepCard, done && s.stepCardDone, pressed && { opacity: 0.82 }]}>
                        {done && <LinearGradient colors={['rgba(74,222,128,0.08)', 'transparent']} style={StyleSheet.absoluteFillObject} />}
                        <View style={s.stepTop}>
                            <View style={[s.stepNum, done && s.stepNumDone, !done && { borderColor: modeColor + '44', backgroundColor: modeColor + '14' }]}>
                                <Text style={[s.stepNumText, !done && { color: modeColor }]}>{done ? '✓' : idx + 1}</Text>
                            </View>
                            <View style={{ flex: 1, gap: 2 }}>
                                <View style={s.stepTitleRow}>
                                    <Text style={s.stepEmoji}>{step.emoji}</Text>
                                    <Text style={[s.stepTitle, done && s.stepTitleDone]}>{step.title}</Text>
                                    <View style={[s.durationBadge, { backgroundColor: modeColor + '18', borderColor: modeColor + '30' }]}>
                                        <Text style={[s.durationText, { color: modeColor }]}>{step.duration}</Text>
                                    </View>
                                </View>
                                <Text style={s.stepProduct}>{step.product}</Text>
                            </View>
                        </View>
                        <Text style={s.stepInstruction}>{step.instruction}</Text>
                    </Pressable>
                )
            })}

            {/* ── Products Section ── */}
            <Text style={s.sectionTitle}>Recommended Products</Text>
            {products.map((p) => (
                <View key={p.id} style={s.productCard}>
                    <LinearGradient colors={['rgba(255,255,255,0.05)', 'transparent']} style={StyleSheet.absoluteFillObject} />
                    <View style={s.productTop}>
                        <View style={s.productIconWrap}>
                            <Text style={{ fontSize: 22 }}>{productEmoji(p.category)}</Text>
                        </View>
                        <View style={{ flex: 1, gap: 2 }}>
                            <Text style={s.productName}>{p.name}</Text>
                            <Text style={s.productBrand}>{p.brand}</Text>
                        </View>
                        <View style={s.productMeta}>
                            <Text style={s.productPrice}>{p.price}</Text>
                            <View style={s.ratingPill}><Text style={s.ratingText}>⭐ {p.rating}</Text></View>
                        </View>
                    </View>
                    <View style={s.catBadge}>
                        <Text style={s.catBadgeText}>{p.category}</Text>
                    </View>
                    <Text style={s.productDesc}>{p.description}</Text>
                </View>
            ))}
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
    topGlow: { position: 'absolute', left: 0, right: 0, top: 0 },
    container: { paddingHorizontal: 20, gap: 16 },
    header: { gap: 3 },
    title: { fontSize: 28, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.6 },
    subtitle: { fontSize: 13, color: TEXT_SECONDARY },

    skinTypeCard: {
        borderRadius: 18, borderWidth: 1, borderColor: ACCENT_BORDER,
        backgroundColor: SURFACE, overflow: 'hidden', padding: 14,
    },
    skinTypeRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
    skinTypeIconWrap: {
        width: 40, height: 40, borderRadius: 12,
        backgroundColor: ACCENT_DIM, alignItems: 'center', justifyContent: 'center',
    },
    skinTypeTitle: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY, marginBottom: 3 },
    skinTypeDesc: { fontSize: 12.5, color: TEXT_SECONDARY, lineHeight: 18 },

    toggle: {
        flexDirection: 'row', gap: 6,
        backgroundColor: 'rgba(255,255,255,0.04)',
        borderRadius: 14, padding: 4,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
    },
    toggleBtn: {
        flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10,
        overflow: 'hidden', borderWidth: 1, borderColor: 'transparent',
    },
    toggleText: { fontSize: 13.5, fontWeight: '700', color: TEXT_SECONDARY },

    progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    progressLabel: { fontSize: 12, color: TEXT_SECONDARY },
    progressTrack: {
        flex: 1, height: 5, backgroundColor: 'rgba(255,255,255,0.07)',
        borderRadius: 3, overflow: 'hidden',
    },
    progressFill: { height: '100%', borderRadius: 3 },
    progressPct: { fontSize: 13, fontWeight: '800', minWidth: 34, textAlign: 'right' },

    stepCard: {
        borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
        backgroundColor: SURFACE, overflow: 'hidden', padding: 14, gap: 10,
    },
    stepCardDone: { opacity: 0.6 },
    stepTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
    stepNum: {
        width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
        borderWidth: 1,
    },
    stepNumDone: { backgroundColor: SUCCESS + '22', borderColor: SUCCESS + '66' },
    stepNumText: { fontSize: 12, fontWeight: '800', color: SUCCESS },
    stepTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 },
    stepEmoji: { fontSize: 16 },
    stepTitle: { fontSize: 14, fontWeight: '700', color: TEXT_PRIMARY, flex: 1 },
    stepTitleDone: { textDecorationLine: 'line-through', color: TEXT_TERTIARY },
    durationBadge: {
        paddingHorizontal: 7, paddingVertical: 2,
        borderRadius: 6, borderWidth: 1,
    },
    durationText: { fontSize: 10, fontWeight: '700' },
    stepProduct: { fontSize: 12, color: TEXT_SECONDARY },
    stepInstruction: { fontSize: 12.5, color: TEXT_SECONDARY, lineHeight: 19 },

    sectionTitle: { fontSize: 16, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.3 },

    productCard: {
        borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
        backgroundColor: SURFACE, overflow: 'hidden', padding: 14, gap: 8,
    },
    productTop: { flexDirection: 'row', gap: 12, alignItems: 'center' },
    productIconWrap: {
        width: 44, height: 44, borderRadius: 13,
        backgroundColor: ACCENT_DIM, alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: ACCENT_BORDER,
    },
    productName: { fontSize: 13.5, fontWeight: '700', color: TEXT_PRIMARY },
    productBrand: { fontSize: 11.5, color: TEXT_SECONDARY },
    productMeta: { alignItems: 'flex-end', gap: 4 },
    productPrice: { fontSize: 15, fontWeight: '800', color: ACCENT_LIGHT },
    ratingPill: { paddingHorizontal: 7, paddingVertical: 2, backgroundColor: 'rgba(251,191,36,0.12)', borderRadius: 6 },
    ratingText: { fontSize: 10, color: '#fbbf24', fontWeight: '700' },
    catBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 8, paddingVertical: 3,
        backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 6,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)',
    },
    catBadgeText: { fontSize: 10, color: TEXT_TERTIARY, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.4 },
    productDesc: { fontSize: 12.5, color: TEXT_SECONDARY, lineHeight: 18 },
})
