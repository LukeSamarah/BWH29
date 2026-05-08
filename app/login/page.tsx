'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useToast } from '@/hooks/use-toast'
import { useTranslation } from '@/lib/i18n'
import { adminLogin, guestLogin } from '@/lib/auth-actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { guestLoginSchema, adminLoginSchema, type GuestLoginInput, type AdminLoginInput } from '@/lib/validations'
import { Eye, EyeOff, Home, Lock, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const { t } = useTranslation()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [loginMode, setLoginMode] = useState<'guest' | 'admin'>('guest')
  const [showPassword, setShowPassword] = useState(false)

  // Guest login form
  const guestForm = useForm<GuestLoginInput>({
    resolver: zodResolver(guestLoginSchema),
    defaultValues: {
      email: '',
      code: '',
    },
  })

  // Admin login form
  const adminForm = useForm<AdminLoginInput>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  })

  const onGuestSubmit = async (data: GuestLoginInput) => {
    setIsLoading(true)
    try {
      const result = await guestLogin(data.email, data.code)

      if (!result.success) {
        toast({
          title: t('login.guest.errorTitle'),
          description: result.message,
          variant: 'destructive',
        })
        setIsLoading(false)
        return
      }

      toast({ title: t('login.guest.welcomeTitle'), description: t('login.guest.welcomeDescription') })

      // Navigate immediately with hard reload
      window.location.href = '/guest'
    } catch (error) {
      toast({
        title: t('login.guest.errorTitle'),
        description: t('login.guest.errorGeneric'),
        variant: 'destructive',
      })
      setIsLoading(false)
    }
  }

  const onAdminSubmit = async (data: AdminLoginInput) => {
    setIsLoading(true)
    try {
      const result = await adminLogin(data.email, data.password)

      if (!result.success) {
        toast({
          title: t('login.admin.errorTitle'),
          description: result.message,
          variant: 'destructive',
        })
        setIsLoading(false)
        return
      }

      toast({
        title: t('login.admin.welcomeTitle'),
        description: t('login.admin.welcomeDescription'),
      })

      // Navigate immediately with hard reload
      window.location.href = '/admin'
    } catch (error) {
      toast({
        title: t('login.admin.errorTitle'),
        description: t('login.admin.errorGeneric'),
        variant: 'destructive',
      })
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F2F0EF]">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-[#661822] mx-auto" />
          <p className="text-lg font-light text-gray-800" style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}>
            {loginMode === 'guest' ? t('login.guest.loadingMessage') : t('login.admin.loadingMessage')}
          </p>
          <p className="text-sm text-gray-500 font-light">{t('login.loadingWait')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex">
      {/* Left side - hero image (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        <Image
          src="/images/c-christian-horn-alps-resorts-2503-43-1yjmsh8p47vdk6d.webp"
          alt="BWH29"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30" />
        <div className="relative z-10 flex flex-col justify-end px-16 pb-20 text-white">
          <h1
            className="text-6xl font-light tracking-tight mb-6"
            style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
          >
            BWH29
          </h1>
          <div className="w-12 h-px bg-white/40 mb-6" />
          <p className="text-base text-gray-600 max-w-md leading-relaxed font-light">
            {t('login.hero.tagline')}
          </p>
        </div>
      </div>

      {/* Right side - login form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 bg-[#F2F0EF]">
        <div className="w-full max-w-md">
          {/* Development Warning - only visible in dev */}
          {loginMode === 'admin' && process.env.NODE_ENV === 'development' && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-none">
              <p className="text-xs text-yellow-800 font-semibold">DEV MODE</p>
              <p className="text-xs text-yellow-700 mt-1">Username: <code className="font-mono">admin</code></p>
              <p className="text-xs text-yellow-700">Password: <code className="font-mono">admin123</code></p>
            </div>
          )}

          {/* Guest Login Form */}
          {loginMode === 'guest' && (
            <div className="space-y-8">
              <div className="space-y-3">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2.5 border border-[#661822]/20">
                    <Home className="w-6 h-6 text-[#661822]" />
                  </div>
                </div>
                <h1
                  className="text-4xl font-light text-[#0a0a0a]"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  {t('login.guest.title')}
                </h1>
                <p className="text-gray-500 text-sm font-light">{t('login.guest.subtitle')}</p>
              </div>

              <form onSubmit={guestForm.handleSubmit(onGuestSubmit, (errors) => {
                console.log('[v0] Guest form validation errors:', errors)
                setIsLoading(false)
              })} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="guest-email" className="text-[11px] tracking-[0.25em] uppercase text-gray-500">{t('login.guest.emailLabel')}</Label>
                  <Input
                    id="guest-email"
                    type="email"
                    placeholder={t('login.guest.emailPlaceholder')}
                    disabled={isLoading}
                    className="h-12 bg-transparent border-0 border-b border-gray-200 rounded-none px-0 text-gray-700 placeholder:text-gray-300 focus-visible:ring-0 focus-visible:border-[#661822]"
                    {...guestForm.register('email')}
                  />
                  {guestForm.formState.errors.email && (
                    <p className="text-sm text-red-500">{guestForm.formState.errors.email.message}</p>
                  )}
                  <p className="text-[11px] text-gray-500">{t('login.guest.emailHint')}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="guest-code" className="text-[11px] tracking-[0.25em] uppercase text-gray-500">{t('login.guest.codeLabel')}</Label>
                  <Input
                    id="guest-code"
                    type="text"
                    placeholder={t('login.guest.codePlaceholder')}
                    disabled={isLoading}
                    maxLength={6}
                    className="h-12 bg-transparent border-0 border-b border-gray-200 rounded-none px-0 tracking-widest font-mono text-lg text-gray-700 placeholder:text-gray-300 focus-visible:ring-0 focus-visible:border-[#661822]"
                    {...guestForm.register('code', {
                      onChange: (e) => {
                        e.target.value = e.target.value.toUpperCase()
                      }
                    })}
                  />
                  {guestForm.formState.errors.code && (
                    <p className="text-sm text-red-500">{guestForm.formState.errors.code.message}</p>
                  )}
                  <p className="text-[11px] text-gray-500">{t('login.guest.codeHint')}</p>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 bg-[#661822] hover:bg-[#803137] text-white rounded-none text-[11px] tracking-[0.2em] uppercase cursor-pointer"
                  disabled={isLoading}
                >
                  {t('login.guest.submitButton')}
                </Button>
              </form>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMode('admin')
                    adminForm.reset()
                  }}
                  className="text-[11px] tracking-wider uppercase text-gray-500 hover:text-gray-700 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Lock className="w-3 h-3" />
                  {t('login.guest.adminToggle')}
                </button>
              </div>
            </div>
          )}

          {/* Admin Login Form */}
          {loginMode === 'admin' && (
            <div className="space-y-8">
              <div className="space-y-3">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2.5 border border-gray-200">
                    <Lock className="w-6 h-6 text-gray-600" />
                  </div>
                </div>
                <h1
                  className="text-4xl font-light text-[#0a0a0a]"
                  style={{ fontFamily: 'var(--font-cormorant), Georgia, serif' }}
                >
                  {t('login.admin.title')}
                </h1>
                <p className="text-gray-500 text-sm font-light">{t('login.admin.subtitle')}</p>
              </div>

              <form onSubmit={adminForm.handleSubmit(onAdminSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="admin-email" className="text-[11px] tracking-[0.25em] uppercase text-gray-500">{t('login.admin.emailLabel')}</Label>
                  <Input
                    id="admin-email"
                    type="email"
                    placeholder={t('login.admin.emailPlaceholder')}
                    disabled={isLoading}
                    className="h-12 bg-transparent border-0 border-b border-gray-200 rounded-none px-0 text-gray-700 placeholder:text-gray-300 focus-visible:ring-0 focus-visible:border-[#661822]"
                    {...adminForm.register('email')}
                  />
                  {adminForm.formState.errors.email && (
                    <p className="text-sm text-red-500">{adminForm.formState.errors.email.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="admin-password" className="text-[11px] tracking-[0.25em] uppercase text-gray-500">{t('login.admin.passwordLabel')}</Label>
                  <div className="relative">
                    <Input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="********"
                      disabled={isLoading}
                      className="h-12 bg-transparent border-0 border-b border-gray-200 rounded-none px-0 pr-10 text-gray-700 placeholder:text-gray-300 focus-visible:ring-0 focus-visible:border-[#661822]"
                      {...adminForm.register('password')}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {adminForm.formState.errors.password && (
                    <p className="text-sm text-red-500">{adminForm.formState.errors.password.message}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="remember"
                    checked={adminForm.watch('rememberMe')}
                    onCheckedChange={(checked) => adminForm.setValue('rememberMe', checked as boolean)}
                    disabled={isLoading}
                  />
                  <label htmlFor="remember" className="text-[11px] text-gray-500 cursor-pointer">
                    {t('login.admin.rememberMe')}
                  </label>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 bg-[#b4b0a8] hover:bg-[#1a1a1a] text-white rounded-none text-[11px] tracking-[0.2em] uppercase cursor-pointer"
                  disabled={isLoading}
                >
                  {t('login.admin.submitButton')}
                </Button>
              </form>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMode('guest')
                    guestForm.reset()
                  }}
                  className="text-[11px] tracking-wider uppercase text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
                >
                  {t('login.admin.guestToggle')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
