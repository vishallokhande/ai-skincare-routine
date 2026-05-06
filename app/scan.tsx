import { useState } from 'react'
import { View, ScrollView, StyleSheet, Pressable, ActivityIndicator, Alert } from 'react-native'
import { router } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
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

const LIGHTING_TIPS = [
    { emoji: '💡', title: 'Natural Light', desc: 'Face a window for the best, most accurate scan' },
    { emoji: '🚫', title: 'No Flash', desc: 'Avoid flash — it washes out skin details' },
    { emoji: '👓', title: 'Remove Glasses', desc: 'Take off glasses and tie back your hair' },
    { emoji: '🧴', title: 'Clean Face', desc: 'Scan with clean, makeup-free skin for accuracy' },
]

export default function ScanScreen() {
    const insets = useSafeAreaInsets()
    const { analyzing, addScan } = useSkin()
    const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null)

    async function takeSelfie() {
        const { status } = await ImagePicker.requestCameraPermissionsAsync()
        if (status !== 'granted') {
            Alert.alert('Camera access required', 'Enable camera access in Settings to take a selfie.')
            return
        }
        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.75,
            cameraType: ImagePicker.CameraType.front,
        })
        if (!result.canceled && result.assets[0]) {
            setSelectedPhoto(result.assets[0].uri)
        }
    }

    async function chooseFromGallery() {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.75,
        })
        if (!result.canceled && result.assets[0]) {
            setSelectedPhoto(result.assets[0].uri)
        }
    }

    async function runAnalysis() {
        const scan = await addScan(selectedPhoto)
        router.replace({
            pathname: '/analysis',
            params: { scanId: scan.id },
        })
    }

    if (analyzing) {
        return (
            <View style={[s.analyzingContainer, { paddingTop: insets.top }]}>
                <LinearGradient
                    colors={['rgba(232,121,160,0.15)', 'transparent']}
                    style={StyleSheet.absoluteFillObject}
                />
                <View style={s.analyzingContent}>
                    <Text style={s.analyzingEmoji}>🔬</Text>
                    <Text style={s.analyzingTitle}>Analyzing Your Skin</Text>
                    <Text style={s.analyzingSubtitle}>AI is scanning for hydration, pores, texture and more…</Text>
                    <ActivityIndicator color={ACCENT} size="large" style={{ marginTop: 24 }} />
                    <View style={s.analyzeSteps}>
                        {['Detecting skin tone', 'Mapping pore pattern', 'Measuring hydration', 'Generating routine'].map((step, i) => (
                            <View key={i} style={s.analyzeStep}>
                                <View style={s.analyzeStepDot} />
                                <Text style={s.analyzeStepText}>{step}</Text>
                            </View>
                        ))}
                    </View>
                </View>
            </View>
        )
    }

    return (
        <ScrollView
            style={{ flex: 1, backgroundColor: BG }}
            contentContainerStyle={[s.container, { paddingTop: insets.top + 16, paddingBottom: 48 }]}
            showsVerticalScrollIndicator={false}
        >
            {/* ── Back ── */}
            <Pressable onPress={() => router.back()} style={s.backBtn}>
                <Text style={s.backText}>← Back</Text>
            </Pressable>

            {/* ── Header ── */}
            <View style={s.header}>
                <Text style={s.title}>Skin Scan</Text>
                <Text style={s.subtitle}>Take a clear selfie for AI analysis</Text>
            </View>

            {/* ── Photo preview / placeholder ── */}
            {selectedPhoto ? (
                <View style={s.photoWrap}>
                    <Image source={{ uri: selectedPhoto }} style={s.photo} contentFit="cover" />
                    <Pressable onPress={() => setSelectedPhoto(null)} style={s.clearPhoto}>
                        <Text style={s.clearPhotoText}>✕</Text>
                    </Pressable>
                    <View style={s.photoReady}>
                        <Text style={s.photoReadyText}>✓ Photo ready</Text>
                    </View>
                </View>
            ) : (
                <LinearGradient
                    colors={['rgba(232,121,160,0.12)', 'rgba(232,121,160,0.04)']}
                    style={s.photoPlaceholder}
                >
                    <Text style={s.photoPlaceholderEmoji}>🧖</Text>
                    <Text style={s.photoPlaceholderText}>No photo selected</Text>
                    <Text style={s.photoPlaceholderSub}>Take a selfie or choose from gallery</Text>
                </LinearGradient>
            )}

            {/* ── Lighting Tips ── */}
            <Text style={s.sectionTitle}>Lighting Tips</Text>
            <View style={s.tipsGrid}>
                {LIGHTING_TIPS.map((tip) => (
                    <Card key={tip.title} compact style={s.tipCard}>
                        <Text style={s.tipEmoji}>{tip.emoji}</Text>
                        <Text style={s.tipTitle}>{tip.title}</Text>
                        <Text style={s.tipDesc}>{tip.desc}</Text>
                    </Card>
                ))}
            </View>

            {/* ── Actions ── */}
            <View style={s.actions}>
                <Button
                    label="📷  Take Selfie"
                    variant="primary"
                    size="lg"
                    fullWidth
                    onPress={takeSelfie}
                />
                <Button
                    label="🖼️  Choose from Gallery"
                    variant="secondary"
                    size="lg"
                    fullWidth
                    onPress={chooseFromGallery}
                />

                {selectedPhoto && (
                    <Button
                        label="✨  Analyze Skin"
                        variant="primary"
                        size="lg"
                        fullWidth
                        onPress={runAnalysis}
                    />
                )}
            </View>

            {/* ── Privacy note ── */}
            <Text style={s.privacyNote}>🔒  Photos are processed on-device and never uploaded</Text>
        </ScrollView>
    )
}

const s = StyleSheet.create({
    container: { paddingHorizontal: 20, gap: 16 },
    backBtn: { alignSelf: 'flex-start', paddingVertical: 4 },
    backText: { fontSize: 15, color: ACCENT_LIGHT, fontWeight: '600' },

    header: { gap: 4 },
    title: { fontSize: 28, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.6 },
    subtitle: { fontSize: 14, color: TEXT_SECONDARY },

    photoWrap: { position: 'relative', borderRadius: 20, overflow: 'hidden' },
    photo: { width: '100%', aspectRatio: 1, borderRadius: 20 },
    clearPhoto: {
        position: 'absolute', top: 10, right: 10,
        width: 30, height: 30, borderRadius: 15,
        backgroundColor: 'rgba(0,0,0,0.55)',
        alignItems: 'center', justifyContent: 'center',
    },
    clearPhotoText: { color: '#fff', fontSize: 14, fontWeight: '700' },
    photoReady: {
        position: 'absolute', bottom: 12, left: 0, right: 0,
        alignItems: 'center',
    },
    photoReadyText: {
        paddingHorizontal: 14, paddingVertical: 6,
        backgroundColor: 'rgba(74,222,128,0.85)', borderRadius: 20,
        color: '#fff', fontWeight: '700', fontSize: 13,
    },

    photoPlaceholder: {
        borderRadius: 20, borderWidth: 1.5, borderColor: ACCENT_BORDER, borderStyle: 'dashed',
        alignItems: 'center', justifyContent: 'center', gap: 6,
        paddingVertical: 52,
    },
    photoPlaceholderEmoji: { fontSize: 52 },
    photoPlaceholderText: { fontSize: 16, fontWeight: '700', color: TEXT_PRIMARY },
    photoPlaceholderSub: { fontSize: 13, color: TEXT_SECONDARY },

    sectionTitle: {
        fontSize: 11, fontWeight: '700', color: TEXT_TERTIARY,
        letterSpacing: 0.8, textTransform: 'uppercase',
    },

    tipsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    tipCard: { width: '46%', flexGrow: 1, gap: 4, paddingVertical: 12 },
    tipEmoji: { fontSize: 22, marginBottom: 2 },
    tipTitle: { fontSize: 12, fontWeight: '700', color: TEXT_PRIMARY },
    tipDesc: { fontSize: 11, color: TEXT_SECONDARY, lineHeight: 16 },

    actions: { gap: 10, marginTop: 4 },

    privacyNote: { textAlign: 'center', fontSize: 12, color: TEXT_TERTIARY, paddingBottom: 8 },

    analyzingContainer: { flex: 1, backgroundColor: BG, alignItems: 'center', justifyContent: 'center' },
    analyzingContent: { alignItems: 'center', paddingHorizontal: 32, gap: 8 },
    analyzingEmoji: { fontSize: 64, marginBottom: 8 },
    analyzingTitle: { fontSize: 24, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.5, textAlign: 'center' },
    analyzingSubtitle: { fontSize: 14, color: TEXT_SECONDARY, textAlign: 'center', lineHeight: 20 },
    analyzeSteps: { gap: 10, marginTop: 16, alignSelf: 'stretch' },
    analyzeStep: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    analyzeStepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: ACCENT },
    analyzeStepText: { fontSize: 13, color: TEXT_SECONDARY },
})
