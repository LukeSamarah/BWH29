'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth, useSupabase } from '@/lib/auth-context'
import { useTranslation } from '@/lib/i18n'
import { fetchPropertySettings } from '@/lib/property-actions'
import { fetchPublishedLocalTips } from '@/lib/local-tip-actions'
import { submitReview, fetchPublishedReviews } from '@/lib/review-actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Copy, LogOut, Star, Upload, X, Loader2, Wifi, Tv, Thermometer, Clock, MapPin, ShoppingBag, Mountain, DoorOpen, Phone, ShieldAlert, BookOpen, KeyRound } from 'lucide-react'
import { PageContentSkeleton } from '@/components/LoadingSkeleton'
import { reviewSubmitSchema, type ReviewSubmitInput } from '@/lib/validations'
import { useToast } from '@/components/ui/use-toast'
import type { LocalTip, Review } from '@/types'

const MAX_PHOTO_SIZE = 5 * 1024 * 1024 // 5MB
const MAX_PHOTOS = 5
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

const tabs = [
  { id: 'welcome', labelKey: 'guest.tab.welcome', icon: BookOpen },
  { id: 'codes', label: 'Zugangsdaten', icon: KeyRound },
  { id: 'local', labelKey: 'guest.tab.tips', icon: MapPin },
  { id: 'house', labelKey: 'guest.tab.house', icon: DoorOpen },
  { id: 'review', labelKey: 'guest.tab.review', icon: Star },
] as const

type TabId = typeof tabs[number]['id']

/* ─── Credential Row ─── */
function CredentialRow({ icon: Icon, label, value, onCopy }: {
  icon: any; label: string; value: string; onCopy: () => void
}) {
  return (
    <div className="flex items-center gap-5 py-5 border-b border-gray-100 last:border-0">
      <Icon size={18} className="text-[#661822] shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-[11px] tracking-[0.2em] uppercase text-gray-500 mb-1">{label}</p>
        <p className="text-base font-mono text-gray-900 truncate">{value || '—'}</p>
      </div>
      {value && (
        <button
          onClick={onCopy}
          className="shrink-0 p-2 text-gray-400 hover:text-[#661822] hover:bg-[#661822]/5 transition-colors"
        >
          <Copy size={15} />
        </button>
      )}
    </div>
  )
}

/* ─── Tip Card ─── */
function TipCard({ tip }: { tip: LocalTip }) {
  return (
    <div className="border border-gray-100 p-6 hover:border-[#661822]/20 transition-colors">
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3
          className="text-lg font-light text-gray-900"
          style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
        >
          {tip.title}
        </h3>
        {tip.distance && (
          <span className="shrink-0 text-[11px] tracking-wider text-[#661822] border border-[#661822]/20 px-2.5 py-1">
            {tip.distance}
          </span>
        )}
      </div>
      {tip.hours && (
        <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-2">
          <Clock size={11} />
          <span>{tip.hours}</span>
        </div>
      )}
      <p className="text-sm text-gray-500 leading-relaxed font-light">{tip.description}</p>
    </div>
  )
}

export default function GuestPage() {
  const router = useRouter()
  const { t } = useTranslation()
  const { isLoggedIn, userEmail, userId, logout, isLoading: authLoading } = useAuth()
  const supabase = useSupabase()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [dataLoading, setDataLoading] = useState(true)
  const [photoFiles, setPhotoFiles] = useState<File[]>([])
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([])
  const [uploadingPhotos, setUploadingPhotos] = useState(false)
  const [reviews, setReviews] = useState<Review[]>([])
  const [localTips, setLocalTips] = useState<LocalTip[]>([])
  const [propertySettings, setPropertySettings] = useState<Record<string, any> | null>(null)
  const [rating, setRating] = useState(0)
  const [activeTab, setActiveTab] = useState<TabId>('welcome')
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const form = useForm<ReviewSubmitInput>({
    resolver: zodResolver(reviewSubmitSchema),
    defaultValues: { rating: 0, text: '', guestName: '' },
  })

  useEffect(() => {
    const loadData = async () => {
      setDataLoading(true)
      try {
        const [settingsResult, tipsResult, reviewsResult] = await Promise.all([
          fetchPropertySettings(),
          fetchPublishedLocalTips(),
          fetchPublishedReviews(),
        ])
        if (settingsResult.success && settingsResult.data) {
          setPropertySettings(settingsResult.data)
        }
        setLocalTips(tipsResult)
        setReviews(reviewsResult)
      } catch (error) {
        console.log('[v0] Error loading guest page data:', error)
      } finally {
        setDataLoading(false)
      }
    }
    loadData()
  }, [])

  useEffect(() => {
    if (authLoading) return
    if (!isLoggedIn) { router.push('/login'); return }
    setLoading(false)
  }, [authLoading, isLoggedIn, router])

  const handleLogout = async () => { await logout() }

  const copyToClipboard = (value: string, label: string) => {
    navigator.clipboard.writeText(value)
    toast({ title: `${label} ${t('guest.copied')}`, description: `${label} ${t('guest.copiedDesc')}` })
  }

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    const remainingSlots = MAX_PHOTOS - photoFiles.length
    if (remainingSlots <= 0) {
      toast({ title: 'Photo limit reached', description: `Maximum ${MAX_PHOTOS} photos allowed.`, variant: 'destructive' })
      return
    }
    const validFiles: File[] = []
    for (const file of files.slice(0, remainingSlots)) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        toast({ title: 'Invalid file type', description: `${file.name} is not a supported image format.`, variant: 'destructive' })
        continue
      }
      if (file.size > MAX_PHOTO_SIZE) {
        toast({ title: 'File too large', description: `${file.name} exceeds the 5MB limit.`, variant: 'destructive' })
        continue
      }
      validFiles.push(file)
    }
    if (validFiles.length > 0) {
      const newPreviews = validFiles.map((file) => URL.createObjectURL(file))
      setPhotoFiles((prev) => [...prev, ...validFiles])
      setPhotoPreviews((prev) => [...prev, ...newPreviews])
    }
    if (e.target) e.target.value = ''
  }

  const handleRemovePhoto = (index: number) => {
    URL.revokeObjectURL(photoPreviews[index])
    setPhotoFiles((prev) => prev.filter((_, i) => i !== index))
    setPhotoPreviews((prev) => prev.filter((_, i) => i !== index))
  }

  const uploadPhotosToStorage = async (files: File[]): Promise<string[]> => {
    if (files.length === 0) return []
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) throw new Error('Not authenticated')
    const sessionUserId = session.user.id
    const uploadId = `${sessionUserId}/${Date.now()}`
    const urls: string[] = []
    for (const file of files) {
      const ext = file.name.split('.').pop() || 'jpg'
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${ext}`
      const filePath = `${uploadId}/${fileName}`
      const { data, error } = await supabase.storage.from('Bilder').upload(filePath, file, { cacheControl: '3600', upsert: false })
      if (error) throw new Error(`Failed to upload ${file.name}: ${error.message}`)
      const { data: publicUrlData } = supabase.storage.from('Bilder').getPublicUrl(data.path)
      urls.push(publicUrlData.publicUrl)
    }
    return urls
  }

  const handleReviewSubmit = async (data: ReviewSubmitInput) => {
    try {
      let photoUrls: string[] = []
      if (photoFiles.length > 0) {
        setUploadingPhotos(true)
        try {
          photoUrls = await uploadPhotosToStorage(photoFiles)
        } catch {
          toast({ title: 'Photo Upload Failed', description: 'Could not upload photos. Your review will be submitted without them.', variant: 'destructive' })
          photoUrls = []
        } finally {
          setUploadingPhotos(false)
        }
      }
      const result = await submitReview(data.guestName, userEmail || '', data.rating, data.text, photoUrls)
      if (result.success) {
        toast({ title: 'Review Submitted!', description: 'Thank you for your feedback. It will be reviewed before publication.' })
        photoPreviews.forEach((url) => URL.revokeObjectURL(url))
        form.reset()
        setPhotoFiles([])
        setPhotoPreviews([])
        setRating(0)
      } else {
        toast({ title: 'Submission Failed', description: result.message, variant: 'destructive' })
      }
    } catch {
      toast({ title: 'Error', description: 'An error occurred while submitting your review.', variant: 'destructive' })
    }
  }

  if (loading || dataLoading) {
    return (
      <div className="min-h-screen py-8 px-4">
        <div className="max-w-5xl mx-auto"><PageContentSkeleton /></div>
      </div>
    )
  }

  if (!isLoggedIn) return null

  const restaurants = localTips.filter(tip => tip.category === 'restaurant')
  const shopping = localTips.filter(tip => tip.category === 'shopping')
  const activities = localTips.filter(tip => tip.category === 'activity')

  return (
    <main className="min-h-screen bg-[#F2F0EF] overflow-x-hidden">

      {/* ═══════════════════════ HEADER ═══════════════════════ */}
      <div className="bg-[#661822] pt-28 pb-12 md:pt-32 md:pb-16">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-white/50 text-[11px] font-medium tracking-[0.4em] uppercase mb-4">
                BWH29 · {t('common.guestInfo')}
              </p>
              <h1
                className="text-4xl sm:text-5xl font-light text-white leading-tight"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
              >
                {t('guest.title')}
              </h1>
              <p className="mt-3 text-white/60 text-sm font-light">{t('guest.subtitle')}</p>
            </div>
            <button
              onClick={handleLogout}
              className="hidden sm:flex items-center gap-2 text-[11px] tracking-wider uppercase text-white/60 hover:text-white transition-colors shrink-0 pb-1"
            >
              <LogOut size={14} />
              {t('nav.logout')}
            </button>
          </div>
        </div>
      </div>

      {/* ═══════════════════════ TAB NAVIGATION ═══════════════════════ */}
      <div className="bg-white border-b border-gray-100 sticky top-20 md:top-24 z-40">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex gap-0 overflow-x-auto scrollbar-none">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-4 text-[11px] font-medium tracking-[0.15em] uppercase border-b-2 transition-colors ${activeTab === tab.id
                      ? 'border-[#661822] text-[#661822]'
                      : 'border-transparent text-gray-400 hover:text-gray-600'
                    }`}
                >
                  <Icon size={14} />
                  {'label' in tab ? tab.label : t(tab.labelKey)}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* ═══════════════════════ CONTENT ═══════════════════════ */}
      <div className="max-w-5xl mx-auto px-6 py-12 md:py-16">

        {/* ─── TAB: WELCOME ─── */}
        {activeTab === 'welcome' && (
          <div className="space-y-10">

            {/* ── Familie Klein Vorstellung ── */}
            <div className="bg-white border border-gray-100 overflow-hidden">
              {/* Bild: oben auf Mobile, rechts auf Desktop */}
              <div className="w-full h-64 sm:h-80 lg:hidden overflow-hidden">
                <img
                  src="/images/Familien%20Foto.jpeg"
                  alt="Familie Klein"
                  className="w-full h-full object-cover object-[center_60%]"
                />
              </div>
              <div className="flex flex-col lg:flex-row">
                {/* Text */}
                <div className="flex-1 p-8 md:p-12">
                  <p className="text-[#661822] text-[11px] font-medium tracking-[0.3em] uppercase mb-4">
                    Ihre Gastgeber
                  </p>
                  <h2
                    className="text-3xl md:text-4xl font-light text-gray-900 mb-3 leading-snug"
                    style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                  >
                    Wir möchten uns kurz vorstellen
                  </h2>
                  <div className="w-8 h-px bg-[#661822]/50 mb-8" />
                  <div className="space-y-4 text-sm text-gray-600 leading-relaxed font-light">
                    <p className="text-base text-gray-800 font-light italic">
                      Liebe Gäste,<br />Herzlich Willkommen in Ihrer Ferienwohnung im Berwanger Hof.
                    </p>
                    <p>
                      Wir sind die Familie Klein aus Mönchengladbach. Zu unserer Familie gehören außerdem auch noch ein Hund namens Loki und ein Pferd namens Dumba. Schon seit Jahrzehnten machen wir jedes Jahr Urlaub in den Bergen. Im Januar 2025 bot sich uns die Gelegenheit eine Wohnung in Tirol zu erwerben. Mit diesem Ferienappartement haben wir uns einen Traum erfüllt.
                    </p>
                    <p>
                      Wir haben diese Wohnung mit viel Liebe zum Detail eingerichtet, da auch wir hier regelmäßig Urlaub machen. Uns liegt viel daran, dass sich unsere Gäste in der Wohnung ebenfalls wohlfühlen und die Urlaubstage für sie zu einem unvergesslichen Erlebnis werden.
                    </p>
                    <p>
                      Wir möchten Sie herzlich bitten, unsere Wohnung pfleglich zu behandeln, damit sie auch weiterhin ein Ort der Erholung und Freude für alle bleibt.
                    </p>
                    <p>
                      Apropos Erholung & Freude: auch der schönste Urlaub geht einmal zuende. Wir würden uns sehr freuen, wenn Sie Ihre Eindrücke und Urlaubserlebnisse auf dieser Homepage teilen und unsere Ferienwohnung bewerten. Ihr Feedback ist uns sehr wichtig!
                    </p>
                  </div>
                  <div className="mt-8 pt-6 border-t border-gray-100">
                    <p className="text-sm text-gray-500 font-light">Herzliche Grüße</p>
                    <p
                      className="text-2xl font-light text-gray-900 mt-1"
                      style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                    >
                      Familie Klein
                    </p>
                  </div>
                </div>
                {/* Bild: rechts auf Desktop, oben versteckt */}
                <div className="hidden lg:block w-80 xl:w-96 shrink-0 relative">
                  <img
                    src="/images/Familien%20Foto.jpeg"
                    alt="Familie Klein"
                    className="absolute inset-0 w-full h-full object-cover object-[center_60%]"
                  />
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ─── TAB: ZUGANGSDATEN ─── */}
        {activeTab === 'codes' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* WLAN & Codes */}
            <div className="bg-white border border-gray-100 p-8">
              <h3 className="text-[11px] font-medium tracking-[0.25em] uppercase text-gray-900 mb-6">
                {t('guest.credentials')}
              </h3>
              <div>
                <CredentialRow
                  icon={Wifi}
                  label={t('guest.wifi.network')}
                  value={propertySettings?.wifi_name || ''}
                  onCopy={() => copyToClipboard(propertySettings?.wifi_name || '', t('guest.wifi.network'))}
                />
                <CredentialRow
                  icon={Wifi}
                  label={t('guest.wifi.password')}
                  value={propertySettings?.wifi_password || ''}
                  onCopy={() => copyToClipboard(propertySettings?.wifi_password || '', t('guest.wifi.password'))}
                />
                {propertySettings?.smart_tv_code && (
                  <CredentialRow
                    icon={Tv}
                    label={t('guest.tv.title')}
                    value={propertySettings.smart_tv_code}
                    onCopy={() => copyToClipboard(propertySettings.smart_tv_code, t('guest.tv.title'))}
                  />
                )}
                {propertySettings?.heating_code && (
                  <CredentialRow
                    icon={Thermometer}
                    label={t('guest.heating.title')}
                    value={propertySettings.heating_code}
                    onCopy={() => copyToClipboard(propertySettings.heating_code, t('guest.heating.title'))}
                  />
                )}
                {propertySettings?.door_lock_code && (
                  <CredentialRow
                    icon={DoorOpen}
                    label={t('guest.door.title')}
                    value={propertySettings.door_lock_code}
                    onCopy={() => copyToClipboard(propertySettings.door_lock_code, t('guest.door.title'))}
                  />
                )}
              </div>
            </div>

            {/* Check-in / Check-out */}
            <div className="space-y-8">
              <div className="bg-white border border-gray-100 p-8">
                <h3 className="text-[11px] font-medium tracking-[0.25em] uppercase text-gray-900 mb-6">
                  {t('guest.checkin.title')}
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#F2F0EF] p-5 text-center">
                    <p className="text-[11px] tracking-[0.2em] uppercase text-gray-500 mb-2">
                      {t('guest.checkin.in')}
                    </p>
                    <p
                      className="text-3xl font-light text-[#661822]"
                      style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                    >
                      {propertySettings?.check_in_time || '--:--'}
                    </p>
                  </div>
                  <div className="bg-[#F2F0EF] p-5 text-center">
                    <p className="text-[11px] tracking-[0.2em] uppercase text-gray-500 mb-2">
                      {t('guest.checkin.out')}
                    </p>
                    <p
                      className="text-3xl font-light text-[#661822]"
                      style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                    >
                      {propertySettings?.check_out_time || '--:--'}
                    </p>
                  </div>
                </div>
                {propertySettings?.last_updated && (
                  <p className="text-[11px] text-gray-500 mt-4 tracking-wider">
                    {t('guest.lastUpdated')}: {new Date(propertySettings.last_updated).toLocaleDateString()}
                  </p>
                )}
              </div>

              {/* Mobile logout */}
              <button
                onClick={handleLogout}
                className="sm:hidden flex items-center gap-2 text-[11px] tracking-wider uppercase text-gray-500 hover:text-[#661822] transition-colors"
              >
                <LogOut size={14} />
                {t('nav.logout')}
              </button>
            </div>
          </div>
        )}

        {/* ─── TAB: LOCAL TIPS ─── */}
        {activeTab === 'local' && (
          <div className="space-y-14">
            {/* Restaurants */}
            <section>
              <div className="flex items-center gap-4 mb-6">
                <MapPin size={18} className="text-[#661822]" />
                <h2
                  className="text-2xl font-light text-gray-900"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  {t('guest.restaurants')}
                </h2>
                <span className="flex-1 h-px bg-gray-200" />
              </div>
              {restaurants.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {restaurants.map((r, idx) => <TipCard key={r.id || idx} tip={r} />)}
                </div>
              ) : (
                <p className="text-sm text-gray-500 font-light py-6">{t('guest.noTips')}</p>
              )}
            </section>

            {/* Shopping */}
            <section>
              <div className="flex items-center gap-4 mb-6">
                <ShoppingBag size={18} className="text-[#661822]" />
                <h2
                  className="text-2xl font-light text-gray-900"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  {t('guest.shopping')}
                </h2>
                <span className="flex-1 h-px bg-gray-200" />
              </div>
              {shopping.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {shopping.map((s, idx) => <TipCard key={s.id || idx} tip={s} />)}
                </div>
              ) : (
                <p className="text-sm text-gray-500 font-light py-6">{t('guest.noTips')}</p>
              )}
            </section>

            {/* Activities */}
            <section>
              <div className="flex items-center gap-4 mb-6">
                <Mountain size={18} className="text-[#661822]" />
                <h2
                  className="text-2xl font-light text-gray-900"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  {t('guest.activities')}
                </h2>
                <span className="flex-1 h-px bg-gray-200" />
              </div>
              {activities.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activities.map((a, idx) => <TipCard key={a.id || idx} tip={a} />)}
                </div>
              ) : (
                <p className="text-sm text-gray-500 font-light py-6">{t('guest.noTips')}</p>
              )}
            </section>
          </div>
        )}

        {/* ─── TAB: HOUSE INFO ─── */}
        {activeTab === 'house' && (
          <div className="space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Check-in */}
              <div className="bg-white border border-gray-100 p-8">
                <div className="flex items-center gap-3 mb-6">
                  <DoorOpen size={18} className="text-[#661822]" />
                  <h3 className="text-[11px] font-medium tracking-[0.25em] uppercase text-gray-900">
                    {t('guest.house.checkin')}
                  </h3>
                </div>
                <ol className="space-y-4">
                  {[1, 2, 3, 4].map((n) => (
                    <li key={n} className="flex items-start gap-4">
                      <span
                        className="text-2xl font-light text-gray-200 leading-none shrink-0 w-6 text-right"
                        style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                      >
                        {n}
                      </span>
                      <span className="text-sm text-gray-600 leading-relaxed font-light pt-0.5">{t(`guest.house.checkin.${n}`)}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Check-out */}
              <div className="bg-white border border-gray-100 p-8">
                <div className="flex items-center gap-3 mb-6">
                  <Clock size={18} className="text-[#661822]" />
                  <h3 className="text-[11px] font-medium tracking-[0.25em] uppercase text-gray-900">
                    {t('guest.house.checkout')}
                  </h3>
                </div>
                <ol className="space-y-4">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <li key={n} className="flex items-start gap-4">
                      <span
                        className="text-2xl font-light text-gray-200 leading-none shrink-0 w-6 text-right"
                        style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                      >
                        {n}
                      </span>
                      <span className="text-sm text-gray-600 leading-relaxed font-light pt-0.5">{t(`guest.house.checkout.${n}`)}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* House Rules */}
            <div className="bg-white border border-gray-100 p-8">
              <div className="flex items-center gap-3 mb-6">
                <BookOpen size={18} className="text-[#661822]" />
                <h3 className="text-[11px] font-medium tracking-[0.25em] uppercase text-gray-900">
                  {t('guest.house.rules')}
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-4">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="flex items-center gap-3 py-2 border-b border-gray-50">
                    <span className="w-4 h-px bg-[#661822]/40 shrink-0" />
                    <span className="text-sm text-gray-600 font-light">{t(`guest.house.rule.${n}`)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Emergency */}
            <div className="bg-[#b4b0a8] p-8">
              <div className="flex items-center gap-3 mb-6">
                <ShieldAlert size={18} className="text-gray-600" />
                <h3 className="text-[11px] font-medium tracking-[0.25em] uppercase text-gray-600">
                  {t('guest.house.emergency')}
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="border border-gray-300 p-5">
                  <p className="text-gray-900 text-sm font-medium mb-2">{t('guest.house.emergency.manager')}</p>
                  <div className="flex items-center gap-2 text-gray-600 text-sm">
                    <Phone size={12} />
                    <span>+1 555-0123</span>
                  </div>
                </div>
                <div className="border border-gray-300 p-5">
                  <p className="text-gray-900 text-sm font-medium mb-2">{t('guest.house.emergency.maintenance')}</p>
                  <div className="flex items-center gap-2 text-gray-600 text-sm">
                    <Phone size={12} />
                    <span>+1 555-0124</span>
                  </div>
                </div>
                <div className="bg-red-600/15 border border-red-500/20 p-5">
                  <p className="text-red-400 text-sm font-medium mb-2">{t('guest.house.emergency.emergency')}</p>
                  <div className="flex items-center gap-2 text-red-300 text-sm font-semibold">
                    <Phone size={12} />
                    <span>112</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB: REVIEW ─── */}
        {activeTab === 'review' && (
          <div className="max-w-2xl">
            <p className="text-[#661822] text-[11px] font-medium tracking-[0.3em] uppercase mb-4">Feedback</p>
            <h2
              className="text-3xl font-light text-gray-900 mb-3"
              style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
            >
              {t('guest.review.title')}
            </h2>
            <div className="w-8 h-px bg-[#661822]/50 mb-3" />
            <p className="text-gray-500 text-sm font-light mb-10">{t('guest.review.subtitle')}</p>

            {/* Validation errors */}
            {Object.keys(form.formState.errors).length > 0 && (
              <div className="mb-8 p-5 border border-red-200 bg-red-50/50">
                <p className="text-sm font-medium text-red-800 mb-2">Please fix the following errors:</p>
                <ul className="space-y-1 text-sm text-red-700">
                  {form.formState.errors.text && <li>— Review must be at least 20 characters long</li>}
                  {form.formState.errors.guestName && <li>— {form.formState.errors.guestName.message}</li>}
                  {form.formState.errors.rating && <li>— Please select a star rating</li>}
                </ul>
              </div>
            )}

            <form onSubmit={(e) => {
              e.preventDefault()
              form.handleSubmit(
                handleReviewSubmit,
                (errors) => {
                  if (errors.text) {
                    toast({ title: 'Review Too Short', description: 'Your review must be at least 20 characters long.', variant: 'destructive' })
                  } else if (errors.guestName) {
                    toast({ title: 'Name Required', description: errors.guestName.message || 'Please enter your name.', variant: 'destructive' })
                  } else if (errors.rating) {
                    toast({ title: 'Rating Required', description: 'Please select a star rating.', variant: 'destructive' })
                  }
                }
              )(e)
            }} className="space-y-8">

              {/* Name */}
              <div className="space-y-2">
                <label className="text-[11px] tracking-[0.25em] uppercase text-gray-500">
                  {t('guest.review.name')} *
                </label>
                <Input
                  placeholder="First name or nickname"
                  className="h-12 bg-transparent border-0 border-b border-gray-200 rounded-none px-0 focus-visible:ring-0 focus-visible:border-[#661822] transition-colors text-gray-700 placeholder:text-gray-300"
                  {...form.register('guestName')}
                />
                {form.formState.errors.guestName && (
                  <p className="text-xs text-red-500">{form.formState.errors.guestName.message}</p>
                )}
              </div>

              {/* Star Rating */}
              <div className="space-y-3">
                <label className="text-[11px] tracking-[0.25em] uppercase text-gray-500">
                  {t('guest.review.rating')} *
                </label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => { form.setValue('rating', star as 1 | 2 | 3 | 4 | 5); setRating(star) }}
                      className="p-1 hover:scale-110 transition-all focus:outline-none"
                    >
                      <Star
                        size={28}
                        className={`transition-colors ${star <= rating
                            ? 'fill-[#661822] text-[#661822]'
                            : 'text-gray-300 hover:text-[#661822]/40'
                          }`}
                      />
                    </button>
                  ))}
                  {rating > 0 && (
                    <span className="ml-3 text-sm text-gray-500">{rating}/5</span>
                  )}
                </div>
                {form.formState.errors.rating && (
                  <p className="text-xs text-red-500">{form.formState.errors.rating.message}</p>
                )}
              </div>

              {/* Review Text */}
              <div className="space-y-2">
                <label className="text-[11px] tracking-[0.25em] uppercase text-gray-500">
                  {t('guest.review.text')} *
                </label>
                <Textarea
                  placeholder="Tell us about your experience... (minimum 20 characters)"
                  rows={6}
                  className="bg-transparent border-0 border-b border-gray-200 rounded-none px-0 focus-visible:ring-0 focus-visible:border-[#661822] transition-colors resize-none text-gray-700 placeholder:text-gray-300"
                  {...form.register('text')}
                />
                {form.formState.errors.text && (
                  <p className="text-xs text-red-500">{form.formState.errors.text.message}</p>
                )}
              </div>

              {/* Photo Upload */}
              <div className="space-y-3">
                <label className="text-[11px] tracking-[0.25em] uppercase text-gray-500">
                  {t('guest.review.photos')} ({photoFiles.length}/{MAX_PHOTOS})
                </label>
                <div
                  className="group border border-dashed border-gray-300 p-8 text-center cursor-pointer hover:border-[#661822] hover:bg-[#661822]/5 transition-all"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={20} className="mx-auto text-gray-400 group-hover:text-[#661822] transition-colors mb-3" />
                  <p className="text-sm text-gray-500 group-hover:text-[#661822] transition-colors font-light">
                    Click to select photos
                  </p>
                  <p className="text-[11px] text-gray-400 mt-1">JPEG, PNG, WebP or GIF, max 5MB</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={handlePhotoSelect}
                  />
                </div>

                {photoPreviews.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-3">
                    {photoPreviews.map((preview, idx) => (
                      <div key={idx} className="relative group/photo overflow-hidden">
                        <img src={preview} alt={`Preview ${idx + 1}`} className="w-full h-24 object-cover" />
                        <div className="absolute inset-0 bg-black/0 group-hover/photo:bg-black/20 transition-colors" />
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(idx)}
                          className="absolute top-1.5 right-1.5 bg-red-500 hover:bg-red-600 text-white p-1 transition-colors"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit */}
              <Button
                type="submit"
                className="h-12 px-10 bg-[#661822] hover:bg-[#803137] text-white rounded-none text-[11px] tracking-[0.2em] uppercase cursor-pointer"
                disabled={form.formState.isSubmitting || uploadingPhotos}
              >
                {uploadingPhotos ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t('guest.review.uploading')}</>
                ) : form.formState.isSubmitting ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t('guest.review.submitting')}</>
                ) : (
                  t('guest.review.submit')
                )}
              </Button>
            </form>
          </div>
        )}

      </div>
    </main>
  )
}
