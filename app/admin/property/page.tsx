'use client'

import { useState, useEffect } from 'react'
import { fetchPropertySettings, updatePropertySettings } from '@/lib/property-actions'
import Link from 'next/link'
import { Copy, Home, AlertCircle, Check, Loader2, ArrowLeft } from 'lucide-react'
import { propertySettingsSchema } from '@/lib/validations'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useToast } from '@/hooks/use-toast'
import type { PropertySettings } from '@/types'

export default function PropertySettingsPage() {
  const [pageLoading, setPageLoading] = useState(true)
  const [settings, setSettings] = useState<PropertySettings | null>(null)
  const [originalSettings, setOriginalSettings] = useState<PropertySettings | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { toast } = useToast()
  const [showPasswordCode, setShowPasswordCode] = useState(false)

  // Fetch property settings
  useEffect(() => {
    const loadSettings = async () => {
      const result = await fetchPropertySettings()
      if (result.success && result.data) {
        const mapped: PropertySettings = {
          id: result.data.id,
          guestAccessCode: result.data.guest_access_code || '',
          wifiName: result.data.wifi_name || '',
          wifiPassword: result.data.wifi_password || '',
          smartTvCode: result.data.smart_tv_code || '',
          heatingCode: result.data.heating_code || '',
          doorLockCode: result.data.door_lock_code || '',
          propertyName: result.data.property_name || '',
          propertyAddress: result.data.property_address || '',
          checkInTime: result.data.check_in_time || '15:00',
          checkOutTime: result.data.check_out_time || '11:00',
          lastUpdated: new Date(result.data.last_updated || Date.now()),
        }
        setSettings(mapped)
        setOriginalSettings(mapped)
      } else {
        toast({
          title: 'Error',
          description: 'Could not load settings from database.',
          variant: 'destructive',
        })
      }
      setPageLoading(false)
    }

    loadSettings()
  }, [toast])

  const handleCopyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    setCopiedField(label)
    toast({ title: 'Copied to clipboard', description: `${label} copied successfully` })
    setTimeout(() => setCopiedField(null), 2000)
  }

  const handleChange = (field: keyof PropertySettings, value: string) => {
    if (!settings) return
    setSettings({ ...settings, [field]: value })
    if (errors[field]) {
      const newErrors = { ...errors }
      delete newErrors[field]
      setErrors(newErrors)
    }
  }

  const handleSave = async () => {
    if (!settings) return

    setIsSaving(true)
    try {
      const result = await updatePropertySettings({
        guest_access_code: settings.guestAccessCode,
        wifi_name: settings.wifiName,
        wifi_password: settings.wifiPassword,
        smart_tv_code: settings.smartTvCode,
        heating_code: settings.heatingCode,
        door_lock_code: settings.doorLockCode,
        property_name: settings.propertyName,
        property_address: settings.propertyAddress,
        check_in_time: settings.checkInTime,
        check_out_time: settings.checkOutTime,
      })

      if (result.success) {
        toast({
          title: 'Success',
          description: 'Property settings saved successfully',
        })
      } else {
        toast({
          title: 'Error',
          description: result.message,
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.log('[v0] Save error:', error)
      toast({
        title: 'Error',
        description: 'An error occurred while saving',
        variant: 'destructive',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    if (originalSettings) {
      setSettings({ ...originalSettings })
    }
    setErrors({})
  }

  // Show loading spinner until settings is loaded
  if (pageLoading || !settings) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#661822]" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
          {/* Header */}
          <div className="flex items-center gap-4">
            <Link href="/admin">
              <Button variant="outline" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-4xl font-bold">Property Settings</h1>
              <p className="text-gray-600">Manage guest access codes and property information</p>
            </div>
          </div>

          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Home size={32} className="text-[#661822]" />
              <h1 className="text-4xl font-bold">Property Settings</h1>
            </div>
            <Button onClick={handleSave} disabled={isSaving} size="lg" className="bg-[#661822] hover:bg-[#661822]/90 text-white">
              {isSaving ? (
                <>
                  <Loader2 size={16} className="mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check size={16} className="mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </div>

          {/* Security Warning */}
          <Alert className="mb-8 bg-[#661822]/10 border-[#661822]/30">
            <AlertCircle className="h-4 w-4 text-[#661822]" />
            <AlertDescription className="text-[#661822]">
              Security: Only administrators can access and modify these settings
            </AlertDescription>
          </Alert>

          {/* Section 1: Guest Access Code */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Guest Access Code</CardTitle>
              <CardDescription>The code displayed in your apartment for guest access</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium block mb-2">Access Code</label>
                <div className="flex gap-2">
                  <Input
                    value={settings.guestAccessCode}
                    onChange={(e) => handleChange('guestAccessCode', e.target.value.toUpperCase())}
                    placeholder="GH2024"
                    maxLength={6}
                    className="font-mono font-bold text-lg tracking-widest"
                  />
                  <Button
                    variant="outline"
                    onClick={() => handleCopyToClipboard(settings.guestAccessCode, 'Guest Code')}
                  >
                    {copiedField === 'Guest Code' ? <Check size={16} /> : <Copy size={16} />}
                  </Button>
                </div>
                {errors.guestAccessCode && (
                  <p className="text-sm text-red-600 mt-1">{errors.guestAccessCode}</p>
                )}
                <p className="text-xs text-gray-500 mt-2">
                  Exactly 6 characters (uppercase letters and numbers only)
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-600">
                  Last updated: {new Date(settings.lastUpdated).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                </p>
              </div>

              <Alert className="bg-yellow-50 border-yellow-200">
                <AlertCircle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-900">
                  Changing this code will require updating the physical code display in your apartment
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          {/* Section 2: WiFi Credentials */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>WiFi & Internet Access</CardTitle>
              <CardDescription>WiFi credentials for guest access</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="text-sm font-medium block mb-2">WiFi Network Name</label>
                <div className="flex gap-2">
                  <Input
                    value={settings.wifiName}
                    onChange={(e) => handleChange('wifiName', e.target.value)}
                    placeholder="MyApartment_WiFi"
                  />
                  <Button
                    variant="outline"
                    onClick={() => handleCopyToClipboard(settings.wifiName, 'WiFi Name')}
                  >
                    {copiedField === 'WiFi Name' ? <Check size={16} /> : <Copy size={16} />}
                  </Button>
                </div>
                {errors.wifiName && <p className="text-sm text-red-600 mt-1">{errors.wifiName}</p>}
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">WiFi Password</label>
                <div className="flex gap-2">
                  <Input
                    type={showPasswordCode ? 'text' : 'password'}
                    value={settings.wifiPassword}
                    onChange={(e) => handleChange('wifiPassword', e.target.value)}
                    placeholder="Password"
                  />
                  <Button
                    variant="outline"
                    onClick={() => setShowPasswordCode(!showPasswordCode)}
                    title={showPasswordCode ? 'Hide' : 'Show'}
                  >
                    {showPasswordCode ? '\u2715' : '\u2713'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleCopyToClipboard(settings.wifiPassword, 'WiFi Password')}
                  >
                    {copiedField === 'WiFi Password' ? <Check size={16} /> : <Copy size={16} />}
                  </Button>
                </div>
                {errors.wifiPassword && <p className="text-sm text-red-600 mt-1">{errors.wifiPassword}</p>}
              </div>

              <div className="p-4 bg-gray-100 rounded border text-center">
                <p className="text-sm text-gray-600 mb-2">QR Code Generation - Coming Soon</p>
                <Button variant="outline" disabled>
                  Generate WiFi QR Code
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Section 3: Device Access Codes */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Device & Appliance Codes</CardTitle>
              <CardDescription>Access codes for smart devices and appliances</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="text-sm font-medium block mb-2">Smart TV Code</label>
                <div className="flex gap-2">
                  <Input
                    value={settings.smartTvCode || ''}
                    onChange={(e) => handleChange('smartTvCode', e.target.value)}
                    placeholder="TV1234"
                  />
                  <Button
                    variant="outline"
                    onClick={() => handleCopyToClipboard(settings.smartTvCode || '', 'TV Code')}
                    disabled={!settings.smartTvCode}
                  >
                    {copiedField === 'TV Code' ? <Check size={16} /> : <Copy size={16} />}
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-1">Netflix/Prime Video PIN</p>
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Heating/AC Control Code</label>
                <div className="flex gap-2">
                  <Input
                    value={settings.heatingCode || ''}
                    onChange={(e) => handleChange('heatingCode', e.target.value)}
                    placeholder="HEAT5678"
                  />
                  <Button
                    variant="outline"
                    onClick={() => handleCopyToClipboard(settings.heatingCode || '', 'Heating Code')}
                    disabled={!settings.heatingCode}
                  >
                    {copiedField === 'Heating Code' ? <Check size={16} /> : <Copy size={16} />}
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-1">Thermostat access code</p>
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Door Lock Code (Optional)</label>
                <div className="flex gap-2">
                  <Input
                    value={settings.doorLockCode || ''}
                    onChange={(e) => handleChange('doorLockCode', e.target.value)}
                    placeholder="Lock code"
                  />
                  <Button
                    variant="outline"
                    onClick={() => handleCopyToClipboard(settings.doorLockCode || '', 'Lock Code')}
                    disabled={!settings.doorLockCode}
                  >
                    {copiedField === 'Lock Code' ? <Check size={16} /> : <Copy size={16} />}
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-1">Smart lock code (if applicable)</p>
              </div>
            </CardContent>
          </Card>

          {/* Section 4: Property Information */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Property Details</CardTitle>
              <CardDescription>Basic property information and check-in/out times</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="text-sm font-medium block mb-2">Property Name</label>
                <Input
                  value={settings.propertyName}
                  onChange={(e) => handleChange('propertyName', e.target.value)}
                  placeholder="Cozy City Apartment"
                />
                {errors.propertyName && <p className="text-sm text-red-600 mt-1">{errors.propertyName}</p>}
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Property Address</label>
                <Textarea
                  value={settings.propertyAddress}
                  onChange={(e) => handleChange('propertyAddress', e.target.value)}
                  placeholder="123 Main Street\nApartment 4B\n12345 Berlin"
                  rows={3}
                />
                {errors.propertyAddress && <p className="text-sm text-red-600 mt-1">{errors.propertyAddress}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-2">Check-in Time</label>
                  <Input
                    type="time"
                    value={settings.checkInTime}
                    onChange={(e) => handleChange('checkInTime', e.target.value)}
                  />
                  {errors.checkInTime && <p className="text-sm text-red-600 mt-1">{errors.checkInTime}</p>}
                </div>

                <div>
                  <label className="text-sm font-medium block mb-2">Check-out Time</label>
                  <Input
                    type="time"
                    value={settings.checkOutTime}
                    onChange={(e) => handleChange('checkOutTime', e.target.value)}
                  />
                  {errors.checkOutTime && <p className="text-sm text-red-600 mt-1">{errors.checkOutTime}</p>}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-end">
            <Button variant="outline" onClick={handleCancel} disabled={isSaving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving} size="lg" className="bg-[#661822] hover:bg-[#661822]/90 text-white">
              {isSaving ? (
                <>
                  <Loader2 size={16} className="mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check size={16} className="mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </div>
  )
}
