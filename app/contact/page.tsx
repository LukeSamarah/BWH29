'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { useTranslation } from '@/lib/i18n'
import { submitContactForm } from '@/lib/contact-actions'
import { Send, MapPin, Phone, Mail, CheckCircle2, ArrowRight } from 'lucide-react'

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

type ContactFormData = z.infer<typeof contactSchema>

export default function ContactPage() {
  const { t } = useTranslation()
  const [submitted, setSubmitted] = useState(false)
  const { toast } = useToast()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  })

  const onSubmit = async (data: ContactFormData) => {
    try {
      const result = await submitContactForm(data.name, data.email, data.message)

      if (!result.success) {
        toast({
          title: t('contact.form.errorTitle'),
          description: result.message,
          variant: 'destructive',
        })
        return
      }

      setSubmitted(true)
      reset()

      toast({
        title: t('contact.form.successTitle'),
        description: t('contact.form.successDescription'),
      })

      setTimeout(() => setSubmitted(false), 5000)
    } catch (error) {
      toast({
        title: t('contact.form.errorTitle'),
        description: t('contact.form.errorGeneric'),
        variant: 'destructive',
      })
    }
  }

  return (
    <main className="min-h-screen">

      {/* ═══════════════════════ HERO ═══════════════════════ */}
      <section className="relative h-[50vh] min-h-[360px] flex items-end overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center scale-[1.03]"
          style={{ backgroundImage: 'url(/images/c-christian-horn-alps-resorts-2503-65-7t9e6qc7h0zzbcb.webp)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/20" />
        <div className="relative z-10 w-full max-w-5xl mx-auto px-6 pb-14 md:pb-20">
          <p className="text-gray-600 text-[11px] font-medium tracking-[0.4em] uppercase mb-5">BWH29</p>
          <h1
            className="text-5xl sm:text-6xl md:text-7xl font-light text-gray-900 mb-4 leading-tight"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            {t('contact.title')}
          </h1>
          <div className="flex items-center gap-3">
            <span className="w-8 h-px bg-[#661822]/60" />
            <p className="text-gray-500 text-sm font-light">
              {t('contact.subtitle')}
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════════════════ CONTENT ═══════════════════════ */}
      <section className="bg-white py-24 md:py-32">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-14 lg:gap-20">

            {/* ── Left — Contact Form ── */}
            <div className="lg:col-span-3">
              <p className="text-[#661822] text-[11px] font-medium tracking-[0.3em] uppercase mb-4">
                Nachricht
              </p>
              <h2
                className="text-3xl md:text-4xl font-light text-gray-900 mb-3"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
              >
                {t('contact.form.heading')}
              </h2>
              <div className="w-6 h-px bg-[#661822]/50 mb-10" />

              {submitted && (
                <div className="mb-8 p-5 border border-green-100 bg-green-50/50 flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                  <p className="text-green-800 text-sm">{t('contact.form.successBanner')}</p>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                <div className="space-y-2">
                  <Label htmlFor="contact-name" className="text-[11px] tracking-[0.25em] uppercase text-gray-500">
                    {t('contact.form.nameLabel')} *
                  </Label>
                  <Input
                    id="contact-name"
                    {...register('name')}
                    type="text"
                    placeholder={t('contact.form.namePlaceholder')}
                    disabled={isSubmitting}
                    className="h-12 bg-transparent border-0 border-b border-gray-200 rounded-none px-0 focus-visible:ring-0 focus-visible:border-[#661822] transition-colors text-gray-700 placeholder:text-gray-300"
                  />
                  {errors.name && (
                    <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact-email" className="text-[11px] tracking-[0.25em] uppercase text-gray-500">
                    {t('contact.form.emailLabel')} *
                  </Label>
                  <Input
                    id="contact-email"
                    {...register('email')}
                    type="email"
                    placeholder={t('contact.form.emailPlaceholder')}
                    disabled={isSubmitting}
                    className="h-12 bg-transparent border-0 border-b border-gray-200 rounded-none px-0 focus-visible:ring-0 focus-visible:border-[#661822] transition-colors text-gray-700 placeholder:text-gray-300"
                  />
                  {errors.email && (
                    <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contact-message" className="text-[11px] tracking-[0.25em] uppercase text-gray-500">
                    {t('contact.form.messageLabel')} *
                  </Label>
                  <Textarea
                    id="contact-message"
                    {...register('message')}
                    rows={6}
                    placeholder={t('contact.form.messagePlaceholder')}
                    disabled={isSubmitting}
                    className="bg-transparent border-0 border-b border-gray-200 rounded-none px-0 focus-visible:ring-0 focus-visible:border-[#661822] transition-colors resize-none text-gray-700 placeholder:text-gray-300"
                  />
                  {errors.message && (
                    <p className="text-xs text-red-500 mt-1">{errors.message.message}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="h-12 px-10 bg-[#661822] hover:bg-[#803137] text-white font-medium cursor-pointer inline-flex items-center gap-2.5 rounded-none text-[11px] tracking-[0.2em] uppercase transition-all hover:gap-4"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" />
                      {t('contact.form.submitting')}
                    </>
                  ) : (
                    <>
                      <Send className="w-3 h-3" />
                      {t('contact.form.submitButton')}
                    </>
                  )}
                </Button>
              </form>
            </div>

            {/* ── Right — Contact Info ── */}
            <div className="lg:col-span-2">
              <p className="text-[#661822] text-[11px] font-medium tracking-[0.3em] uppercase mb-4">
                Info
              </p>
              <h2
                className="text-3xl md:text-4xl font-light text-gray-900 mb-3"
                style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
              >
                {t('contact.info.heading')}
              </h2>
              <div className="w-6 h-px bg-[#661822]/50 mb-10" />

              <div className="space-y-8">
                <div className="flex items-start gap-5">
                  <MapPin className="w-4 h-4 text-[#661822] mt-0.5 shrink-0" />
                  <div>
                    <h3 className="text-[11px] font-medium text-gray-900 uppercase tracking-[0.2em] mb-2">
                      {t('contact.info.addressTitle')}
                    </h3>
                    <p className="text-sm text-gray-500 leading-relaxed whitespace-pre-line font-light">
                      {t('contact.info.address')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-5">
                  <Mail className="w-4 h-4 text-[#661822] mt-0.5 shrink-0" />
                  <div>
                    <h3 className="text-[11px] font-medium text-gray-900 uppercase tracking-[0.2em] mb-2">
                      {t('contact.info.emailTitle')}
                    </h3>
                    <p className="text-sm text-gray-500 font-light">
                      {t('contact.info.email')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-5">
                  <Phone className="w-4 h-4 text-[#661822] mt-0.5 shrink-0" />
                  <div>
                    <h3 className="text-[11px] font-medium text-gray-900 uppercase tracking-[0.2em] mb-2">
                      {t('contact.info.phoneTitle')}
                    </h3>
                    <p className="text-sm text-gray-500 font-light">
                      {t('contact.info.phone')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Map */}
              <div className="mt-10 overflow-hidden border border-gray-100">
                <iframe
                  src="https://www.openstreetmap.org/export/embed.html?bbox=10.7291%2C47.3978%2C10.7691%2C47.4278&layer=mapnik&marker=47.4112%2C10.7491"
                  className="w-full h-[220px]"
                  style={{ border: 0 }}
                  loading="lazy"
                  title="BWH29 Location"
                />
                <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-t border-gray-100">
                  <span className="text-[11px] text-gray-500 tracking-wide">Berwang 25, 6622 Berwang, Tirol</span>
                  <a
                    href="https://www.openstreetmap.org/?mlat=47.4112&mlon=10.7491#map=15/47.4112/10.7491"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-[#661822] hover:underline font-medium tracking-widest uppercase"
                  >
                    {t('contact.map.openLarge')}
                  </a>
                </div>
              </div>

              {/* Booking hint */}
              <div className="mt-6 p-6 bg-[#b4b0a8]">
                <h3
                  className="text-xl font-light text-gray-900 mb-3"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  {t('contact.info.bookingTitle')}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed font-light">
                  {t('contact.info.bookingNote')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

    </main>
  )
}
