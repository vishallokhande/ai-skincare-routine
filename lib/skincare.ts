export type SkinType = 'oily' | 'dry' | 'combination' | 'normal' | 'sensitive'

export type ScoreStatus = 'excellent' | 'good' | 'fair' | 'poor'

export type SkinCategory = {
  id: string
  label: string
  score: number
  status: ScoreStatus
  description: string
  emoji: string
}

export type RoutineStep = {
  id: string
  step: number
  title: string
  product: string
  instruction: string
  duration: string
  emoji: string
}

export type ProductRecommendation = {
  id: string
  name: string
  brand: string
  category: 'cleanser' | 'moisturizer' | 'serum' | 'sunscreen' | 'toner' | 'exfoliant' | 'mask'
  price: string
  rating: number
  description: string
  forSkinTypes: SkinType[]
}

export type ScanResult = {
  id: string
  date: string
  photoUri: string | null
  overallScore: number
  glowScore: number
  skinType: SkinType
  categories: SkinCategory[]
}

// ── Score helpers ─────────────────────────────────────────────────────────────

function getScoreStatus(score: number): ScoreStatus {
  if (score >= 80) return 'excellent'
  if (score >= 60) return 'good'
  if (score >= 40) return 'fair'
  return 'poor'
}

export function statusColor(status: ScoreStatus): string {
  switch (status) {
    case 'excellent': return '#4ade80'
    case 'good':      return '#a3e635'
    case 'fair':      return '#fbbf24'
    case 'poor':      return '#f87171'
  }
}

export function statusLabel(status: ScoreStatus): string {
  switch (status) {
    case 'excellent': return 'Excellent'
    case 'good':      return 'Good'
    case 'fair':      return 'Fair'
    case 'poor':      return 'Needs Care'
  }
}

export function skinTypeLabel(type: SkinType): string {
  switch (type) {
    case 'oily':        return 'Oily'
    case 'dry':         return 'Dry'
    case 'combination': return 'Combination'
    case 'normal':      return 'Normal'
    case 'sensitive':   return 'Sensitive'
  }
}

export function skinTypeDescription(type: SkinType): string {
  switch (type) {
    case 'oily':        return 'Your skin produces excess sebum. Focus on balancing oil and minimizing pores.'
    case 'dry':         return 'Your skin lacks moisture. Prioritize deep hydration and barrier repair.'
    case 'combination': return 'Oily T-zone with drier cheeks. Use targeted products for each zone.'
    case 'normal':      return 'Your skin is well-balanced. Maintain your routine and protect with SPF.'
    case 'sensitive':   return 'Your skin reacts easily. Stick to gentle, fragrance-free formulas.'
  }
}

// ── Mock AI analysis ──────────────────────────────────────────────────────────

export function generateSkinAnalysis(photoUri: string | null): ScanResult {
  const hydration   = Math.round(45 + Math.random() * 48)
  const clarity     = Math.round(42 + Math.random() * 52)
  const poreScore   = Math.round(38 + Math.random() * 52)
  const texture     = Math.round(50 + Math.random() * 44)
  const elasticity  = Math.round(55 + Math.random() * 40)
  const brightness  = Math.round(42 + Math.random() * 48)

  const overallScore = Math.round(
    (hydration + clarity + poreScore + texture + elasticity + brightness) / 6
  )
  const glowScore = Math.round(brightness * 0.5 + texture * 0.3 + elasticity * 0.2)

  const skinType = detectSkinType(hydration, clarity, poreScore)

  return {
    id:           `scan_${Date.now()}`,
    date:         new Date().toISOString(),
    photoUri,
    overallScore,
    glowScore,
    skinType,
    categories: [
      {
        id: 'hydration', label: 'Hydration', emoji: '💧',
        score: hydration, status: getScoreStatus(hydration),
        description: hydration >= 75
          ? 'Skin is well-hydrated and plump'
          : hydration >= 55
            ? 'Mildly dehydrated — drink more water'
            : 'Significantly dry — prioritize hydration',
      },
      {
        id: 'clarity', label: 'Acne & Clarity', emoji: '✨',
        score: clarity, status: getScoreStatus(clarity),
        description: clarity >= 75
          ? 'Clear, blemish-free complexion'
          : clarity >= 55
            ? 'Minor blemishes detected'
            : 'Active breakouts — gentle care needed',
      },
      {
        id: 'pores', label: 'Pore Visibility', emoji: '🔬',
        score: poreScore, status: getScoreStatus(poreScore),
        description: poreScore >= 75
          ? 'Pores are minimal and tight'
          : poreScore >= 55
            ? 'Slightly visible pores'
            : 'Enlarged pores — deep cleansing recommended',
      },
      {
        id: 'texture', label: 'Texture', emoji: '🌊',
        score: texture, status: getScoreStatus(texture),
        description: texture >= 75
          ? 'Smooth, even skin texture'
          : texture >= 55
            ? 'Some roughness detected'
            : 'Uneven texture — exfoliation may help',
      },
      {
        id: 'elasticity', label: 'Elasticity', emoji: '⚡',
        score: elasticity, status: getScoreStatus(elasticity),
        description: elasticity >= 75
          ? 'Firm and youthful skin elasticity'
          : elasticity >= 55
            ? 'Moderate firmness'
            : 'Reduced firmness — support with peptides',
      },
      {
        id: 'brightness', label: 'Glow & Brightness', emoji: '🌟',
        score: brightness, status: getScoreStatus(brightness),
        description: brightness >= 75
          ? 'Radiant, glowing complexion'
          : brightness >= 55
            ? 'Moderate brightness'
            : 'Dull tone — Vitamin C products can help',
      },
    ],
  }
}

function detectSkinType(hydration: number, clarity: number, pores: number): SkinType {
  if (hydration < 55 && pores > 60) return 'dry'
  if (clarity < 52 && pores < 52)   return 'oily'
  if (hydration > 72 && clarity > 72) return 'normal'
  if (Math.abs(hydration - clarity) > 20) return 'combination'
  return 'sensitive'
}

// ── Routines ──────────────────────────────────────────────────────────────────

export function getMorningRoutine(skinType: SkinType): RoutineStep[] {
  const cleanser  = skinType === 'oily' || skinType === 'combination'
    ? 'Foaming Gel Cleanser'
    : 'Gentle Cream Cleanser'
  const toner     = skinType === 'dry' || skinType === 'sensitive'
    ? 'Hydrating Toner (alcohol-free)'
    : 'Balancing Pore Toner'
  const serum     = skinType === 'oily' || skinType === 'combination'
    ? 'Niacinamide 10% + Zinc'
    : 'Hyaluronic Acid Serum 2%'
  const moisturizer = skinType === 'oily'
    ? 'Oil-Free Gel Moisturizer'
    : skinType === 'dry'
      ? 'Rich Ceramide Cream'
      : 'Lightweight Daily Moisturizer'
  const spf = skinType === 'sensitive'
    ? 'Mineral SPF 50 (Tinted)'
    : 'Broad Spectrum SPF 50+'

  return [
    { id: 'm1', step: 1, emoji: '🧼', title: 'Cleanse', product: cleanser,
      instruction: 'Wet face, massage in circular motions for 60 seconds, rinse with lukewarm water.', duration: '1 min' },
    { id: 'm2', step: 2, emoji: '💦', title: 'Tone', product: toner,
      instruction: 'Apply with a cotton pad or press gently into skin with clean palms.', duration: '30 sec' },
    { id: 'm3', step: 3, emoji: '💉', title: 'Serum', product: serum,
      instruction: 'Apply 3–4 drops and pat gently until absorbed. Do not rub — press in.', duration: '1 min' },
    { id: 'm4', step: 4, emoji: '🌿', title: 'Moisturize', product: moisturizer,
      instruction: 'Blend a pea-sized amount outward from the center of your face.', duration: '1 min' },
    { id: 'm5', step: 5, emoji: '☀️', title: 'Sunscreen', product: spf,
      instruction: 'Apply generously — last step every morning. Reapply every 2 hours outdoors.', duration: '30 sec' },
  ]
}

export function getNightRoutine(skinType: SkinType): RoutineStep[] {
  const exfoliant = skinType === 'sensitive'
    ? 'PHA Gentle Exfoliant (2-3×/week)'
    : 'AHA/BHA Exfoliant (2-3×/week)'
  const treatment = skinType === 'oily' || skinType === 'combination'
    ? 'Retinol 0.3% (start 2×/week)'
    : 'Peptide Complex Serum'
  const nightCream = skinType === 'dry'
    ? 'Overnight Barrier Repair Mask'
    : 'Regenerating Night Cream'

  return [
    { id: 'n1', step: 1, emoji: '🫧', title: 'Double Cleanse', product: 'Micellar Water → Gentle Cleanser',
      instruction: 'First remove makeup and SPF with micellar water, then follow with your gentle cleanser.', duration: '2 min' },
    { id: 'n2', step: 2, emoji: '🧫', title: 'Exfoliate', product: exfoliant,
      instruction: 'Apply thinly over face, leave 10-15 min. Skip if skin feels irritated.', duration: '15 min' },
    { id: 'n3', step: 3, emoji: '⚗️', title: 'Treatment', product: treatment,
      instruction: 'Apply 2-3 drops across full face. If new to retinol, start on alternate nights.', duration: '1 min' },
    { id: 'n4', step: 4, emoji: '👁️', title: 'Eye Cream', product: 'Collagen Eye Cream',
      instruction: 'Tap gently around the eye area with your ring finger — never pull or drag.', duration: '30 sec' },
    { id: 'n5', step: 5, emoji: '🌙', title: 'Night Moisturizer', product: nightCream,
      instruction: 'Apply generously. Allow to absorb overnight — no need to rinse off.', duration: '1 min' },
  ]
}

// ── Product recommendations ───────────────────────────────────────────────────

export function getProductRecommendations(skinType: SkinType): ProductRecommendation[] {
  const all: ProductRecommendation[] = [
    {
      id: 'p1', name: 'CeraVe Foaming Facial Cleanser', brand: 'CeraVe',
      category: 'cleanser', price: '$14', rating: 4.7,
      description: 'Removes excess oil and impurities without disrupting the skin barrier.',
      forSkinTypes: ['oily', 'combination'],
    },
    {
      id: 'p2', name: 'La Roche-Posay Toleriane Hydrating Cleanser', brand: 'La Roche-Posay',
      category: 'cleanser', price: '$16', rating: 4.8,
      description: 'Ultra-gentle non-foaming formula for delicate, dry or sensitive skin.',
      forSkinTypes: ['dry', 'sensitive', 'normal'],
    },
    {
      id: 'p3', name: 'The Ordinary Hyaluronic Acid 2% + B5', brand: 'The Ordinary',
      category: 'serum', price: '$8', rating: 4.6,
      description: 'Draws moisture deep into the skin for lasting, plumping hydration.',
      forSkinTypes: ['dry', 'normal', 'sensitive'],
    },
    {
      id: 'p4', name: 'The Ordinary Niacinamide 10% + Zinc 1%', brand: 'The Ordinary',
      category: 'serum', price: '$7', rating: 4.7,
      description: 'Visibly minimizes pores, controls shine, and evens skin tone.',
      forSkinTypes: ['oily', 'combination'],
    },
    {
      id: 'p5', name: 'Neutrogena Ultra Sheer SPF 50+', brand: 'Neutrogena',
      category: 'sunscreen', price: '$13', rating: 4.5,
      description: 'Lightweight, non-greasy broad-spectrum UV protection.',
      forSkinTypes: ['oily', 'combination', 'normal'],
    },
    {
      id: 'p6', name: 'EltaMD UV Daily Tinted SPF 40', brand: 'EltaMD',
      category: 'sunscreen', price: '$39', rating: 4.9,
      description: 'Mineral-tinted SPF that soothes sensitive and dry skin types.',
      forSkinTypes: ['dry', 'sensitive'],
    },
    {
      id: 'p7', name: "Paula's Choice 2% BHA Liquid Exfoliant", brand: "Paula's Choice",
      category: 'exfoliant', price: '$34', rating: 4.8,
      description: 'Unclogs pores and reduces blackheads with salicylic acid.',
      forSkinTypes: ['oily', 'combination'],
    },
    {
      id: 'p8', name: 'Laneige Water Sleeping Mask', brand: 'Laneige',
      category: 'mask', price: '$27', rating: 4.7,
      description: 'Overnight hydration treatment for plump, dewy, glass-skin effect.',
      forSkinTypes: ['dry', 'sensitive', 'normal'],
    },
    {
      id: 'p9', name: 'Tatcha The Water Cream', brand: 'Tatcha',
      category: 'moisturizer', price: '$68', rating: 4.7,
      description: 'Oil-free water gel that controls shine and tightens pores.',
      forSkinTypes: ['oily', 'combination'],
    },
    {
      id: 'p10', name: 'First Aid Beauty Ultra Repair Cream', brand: 'First Aid Beauty',
      category: 'moisturizer', price: '$36', rating: 4.8,
      description: 'Rich fast-absorbing cream for instant soothing and barrier repair.',
      forSkinTypes: ['dry', 'sensitive'],
    },
    {
      id: 'p11', name: 'Cetaphil Daily Hydrating Lotion', brand: 'Cetaphil',
      category: 'moisturizer', price: '$15', rating: 4.6,
      description: 'Lightweight daily moisturizer that hydrates without clogging pores.',
      forSkinTypes: ['normal', 'combination'],
    },
    {
      id: 'p12', name: 'Kiehl\'s Ultra Facial Toner', brand: 'Kiehl\'s',
      category: 'toner', price: '$22', rating: 4.5,
      description: 'Alcohol-free toner that balances and preps skin for the next steps.',
      forSkinTypes: ['normal', 'dry', 'sensitive'],
    },
  ]
  return all.filter((p) => p.forSkinTypes.includes(skinType))
}

// ── Formatting helpers ────────────────────────────────────────────────────────

export function formatScanDate(isoDate: string): string {
  const d = new Date(isoDate)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7)  return `${diffDays} days ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export const CATEGORY_ICON_MAP: Record<string, string> = {
  cleanser:     '🧼',
  moisturizer:  '🌿',
  serum:        '💉',
  sunscreen:    '☀️',
  toner:        '💦',
  exfoliant:    '🧫',
  mask:         '🫧',
}
