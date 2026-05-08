'use server'

// Placeholder for email notifications - Resend integration comes later

export async function sendReviewResponseEmail(
  guestEmail: string,
  guestName: string,
  adminResponse: string,
) {
  // TODO: Implement with Resend
  console.log('[Email] Would send review response to', guestEmail)
}

export async function sendGuestCodeEmail(
  email: string,
  code: string,
  validFrom: Date,
  validUntil: Date,
) {
  // TODO: Implement with Resend
  console.log('[Email] Would send guest code to', email)
}

export async function sendNewReviewNotification(
  adminEmail: string,
  guestName: string,
  rating: number,
) {
  // TODO: Implement with Resend
  console.log('[Email] Would notify admin about new review from', guestName)
}

export async function sendContactReplyEmail(
  recipientEmail: string,
  recipientName: string,
  replyText: string,
  originalMessage: string,
) {
  // TODO: Implement with Resend
  // Will send from e.g. info@euredomain.de
  // Template should include original message for context
  console.log(`[Email] Would send contact reply to ${recipientEmail}:`, {
    to: recipientEmail,
    name: recipientName,
    reply: replyText,
    original: originalMessage,
  })
}
