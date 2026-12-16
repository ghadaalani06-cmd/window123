// Vercel Serverless Function: send a notification email through Resend.
// RESEND_API_KEY is a server-only environment variable; never use a VITE_ prefix.
import { Resend } from 'resend'

const isValidEmail = (value) =>
  typeof value === 'string' &&
  value.length <= 254 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  if (!process.env.RESEND_API_KEY) {
    return res.status(503).json({
      success: false,
      error: 'Email service is not configured. Add RESEND_API_KEY to the Vercel project environment variables.'
    })
  }

  const { to, subject, text, html } = req.body || {}
  if (!isValidEmail(to) || typeof subject !== 'string' || !subject.trim() ||
      subject.length > 200 || (typeof text !== 'string' && typeof html !== 'string') ||
      (text && text.length > 20000) || (html && html.length > 50000)) {
    return res.status(400).json({ success: false, error: 'Please provide a valid recipient, subject, and email message.' })
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY)
    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
      to: [to],
      subject: subject.trim(),
      text: typeof text === 'string' ? text : '',
      html: typeof html === 'string' ? html : undefined
    })

    if (error) {
      console.error('Resend rejected notification email:', error)
      return res.status(502).json({ success: false, error: error.message || 'Email provider rejected the message.' })
    }

    return res.status(200).json({ success: true, id: data?.id, message: 'Email sent successfully' })
  } catch (error) {
    console.error('Notification email failed:', error)
    return res.status(502).json({ success: false, error: 'Unable to send email right now. Please try again later.' })
  }
}
