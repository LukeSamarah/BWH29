'use client'

import { useState, useEffect, useCallback } from 'react'
import { getContactSubmissions, markContactRead, replyToContact, deleteContactSubmission } from '@/lib/contact-actions'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { Mail, Check, Loader2, ArrowLeft, MessageSquare, Send, Trash2 } from 'lucide-react'
import Link from 'next/link'

interface ContactSubmission {
  id: string
  name: string
  email: string
  message: string
  read: boolean
  admin_reply: string | null
  admin_reply_at: string | null
  created_at: string
}

export default function AdminContactsPage() {
  const { toast } = useToast()
  const [pageLoading, setPageLoading] = useState(true)
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([])
  const [markingRead, setMarkingRead] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [isSending, setIsSending] = useState(false)

  const loadSubmissions = useCallback(async () => {
    const data = await getContactSubmissions()
    setSubmissions(data)
    setPageLoading(false)
  }, [])

  useEffect(() => {
    loadSubmissions()
  }, [loadSubmissions])

  const handleMarkRead = async (id: string) => {
    setMarkingRead(id)
    const result = await markContactRead(id)
    if (result.success) {
      setSubmissions(
        submissions.map((s) => (s.id === id ? { ...s, read: true } : s))
      )
      toast({ title: 'Gelesen', description: 'Nachricht als gelesen markiert' })
    } else {
      toast({ title: 'Fehler', description: result.message, variant: 'destructive' })
    }
    setMarkingRead(null)
  }

  const openReplyForm = (submission: ContactSubmission) => {
    setReplyingTo(submission.id)
    setReplyText(submission.admin_reply || '')
  }

  const handleSendReply = async (submission: ContactSubmission) => {
    if (!replyText.trim()) return

    setIsSending(true)
    try {
      const result = await replyToContact(
        submission.id,
        replyText,
        submission.email,
        submission.name,
        submission.message,
      )

      if (result.success) {
        setSubmissions(
          submissions.map((s) =>
            s.id === submission.id
              ? { ...s, admin_reply: replyText.trim(), admin_reply_at: new Date().toISOString(), read: true }
              : s
          )
        )
        setReplyingTo(null)
        setReplyText('')
        toast({ title: 'Antwort gespeichert', description: 'E-Mail wird gesendet sobald Resend eingerichtet ist' })
      } else {
        toast({ title: 'Fehler', description: result.message, variant: 'destructive' })
      }
    } catch {
      toast({ title: 'Fehler', description: 'Verbindungsfehler', variant: 'destructive' })
    } finally {
      setIsSending(false)
    }
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    const result = await deleteContactSubmission(id)
    if (result.success) {
      setSubmissions(submissions.filter((s) => s.id !== id))
      toast({ title: 'Gelöscht', description: 'Nachricht wurde gelöscht' })
    } else {
      toast({ title: 'Fehler', description: result.message, variant: 'destructive' })
    }
    setDeletingId(null)
    setConfirmDeleteId(null)
  }

  const unreadCount = submissions.filter((s) => !s.read).length

  if (pageLoading) {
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
              <div className="flex items-center gap-3">
                <h1 className="text-4xl font-bold">Nachrichten</h1>
                {unreadCount > 0 && (
                  <Badge className="bg-[#661822] text-white">
                    {unreadCount} ungelesen
                  </Badge>
                )}
              </div>
              <p className="text-gray-600">Kontaktanfragen ansehen und beantworten</p>
            </div>
          </div>

          {/* Messages List */}
          <div className="space-y-4">
            {submissions.length === 0 ? (
              <Card>
                <CardContent className="py-16 text-center text-gray-500">
                  <Mail className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg font-medium">Keine Nachrichten</p>
                  <p className="text-sm">Kontaktformular-Anfragen erscheinen hier.</p>
                </CardContent>
              </Card>
            ) : (
              submissions.map((submission) => (
                <Card
                  key={submission.id}
                  className={
                    !submission.read
                      ? 'border-[#661822]/30 bg-[#661822]/5'
                      : ''
                  }
                >
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{submission.name}</h3>
                          {!submission.read ? (
                            <Badge className="bg-[#661822] text-white">Neu</Badge>
                          ) : submission.admin_reply ? (
                            <span className="text-xs text-green-600 flex items-center gap-1">
                              <Check size={12} />
                              Beantwortet
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <Check size={12} />
                              Gelesen
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500">{submission.email}</p>
                      </div>
                      <p className="text-xs text-gray-500 whitespace-nowrap">
                        {new Date(submission.created_at).toLocaleDateString('de-DE')}
                      </p>
                    </div>

                    <p className="text-sm text-gray-700 mt-3 whitespace-pre-wrap">
                      {submission.message}
                    </p>

                    {/* Existing reply */}
                    {submission.admin_reply && replyingTo !== submission.id && (
                      <div className="mt-4 border-l-2 border-[#661822]/30 pl-4 bg-[#661822]/5 py-3 pr-3">
                        <div className="flex items-center justify-between mb-1.5">
                          <p className="text-[11px] tracking-[0.2em] uppercase text-[#661822] font-medium">
                            Ihre Antwort
                          </p>
                          {submission.admin_reply_at && (
                            <p className="text-[11px] text-gray-400">
                              {new Date(submission.admin_reply_at).toLocaleDateString('de-DE')}
                            </p>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 font-light leading-relaxed">
                          {submission.admin_reply}
                        </p>
                      </div>
                    )}

                    {/* Reply form */}
                    {replyingTo === submission.id && (
                      <div className="mt-4 border border-[#661822]/20 p-4 space-y-3">
                        <p className="text-[11px] tracking-[0.2em] uppercase text-[#661822] font-medium">
                          {submission.admin_reply ? 'Antwort bearbeiten' : 'Antwort verfassen'}
                        </p>
                        <Textarea
                          placeholder={`Antwort an ${submission.name}...`}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          rows={4}
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleSendReply(submission)}
                            disabled={!replyText.trim() || isSending}
                            className="bg-[#661822] hover:bg-[#661822]/90 text-white"
                          >
                            {isSending ? (
                              <>
                                <Loader2 size={14} className="mr-1.5 animate-spin" />
                                Wird gesendet...
                              </>
                            ) : (
                              <>
                                <Send size={14} className="mr-1.5" />
                                Antwort senden
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => { setReplyingTo(null); setReplyText('') }}
                            disabled={isSending}
                          >
                            Abbrechen
                          </Button>
                        </div>
                        <p className="text-[11px] text-gray-400">
                          E-Mail-Versand wird aktiv sobald Resend eingerichtet ist. Bis dahin wird die Antwort nur gespeichert.
                        </p>
                      </div>
                    )}

                    {/* Action buttons */}
                    {replyingTo !== submission.id && (
                      <div className="flex gap-2 mt-4 flex-wrap">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openReplyForm(submission)}
                          className="text-[#661822] border-[#661822]/20 hover:bg-[#661822]/5"
                        >
                          <MessageSquare size={14} className="mr-1.5" />
                          {submission.admin_reply ? 'Antwort bearbeiten' : 'Antworten'}
                        </Button>

                        {!submission.read && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleMarkRead(submission.id)}
                            disabled={markingRead === submission.id}
                          >
                            {markingRead === submission.id ? (
                              <Loader2 size={14} className="mr-1 animate-spin" />
                            ) : (
                              <Check size={14} className="mr-1" />
                            )}
                            Als gelesen markieren
                          </Button>
                        )}

                        {confirmDeleteId === submission.id ? (
                          <div className="flex items-center gap-2 ml-auto">
                            <span className="text-sm text-red-600 font-medium">Wirklich löschen?</span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDelete(submission.id)}
                              disabled={deletingId === submission.id}
                              className="text-red-600 border-red-300 hover:bg-red-50"
                            >
                              {deletingId === submission.id ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                'Ja, löschen'
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setConfirmDeleteId(null)}
                              disabled={deletingId === submission.id}
                            >
                              Abbrechen
                            </Button>
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setConfirmDeleteId(submission.id)}
                            className="text-red-600 border-red-200 hover:bg-red-50 ml-auto"
                          >
                            <Trash2 size={14} className="mr-1.5" />
                            Löschen
                          </Button>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
    </div>
  )
}
