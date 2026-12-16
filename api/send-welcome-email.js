// Vercel Serverless Function: send a welcome email through Resend.
import { Resend } from 'resend'

const isValidEmail = (value) =>
  typeof value === 'string' &&
  value.length <= 254 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]))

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

  const { email, name } = req.body || {}
  if (!isValidEmail(email) || typeof name !== 'string' || !name.trim() || name.length > 100) {
    return res.status(400).json({ success: false, error: 'Please provide a valid email address and name.' })
  }

  try {
    const safeName = escapeHtml(name.trim())
    const resend = new Resend(process.env.RESEND_API_KEY)
    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
      to: [email],
      subject: 'Welcome to Find Your Inner Peace!',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:32px;color:#263238">
          <h1 style="color:#667eea">Welcome to Find Your Inner Peace!</h1>
          <p>Hi <strong>${safeName}</strong>,</p>
          <p>We're happy to have you join us on your wellness journey.</p>
          <p>Explore your dashboard to track nutrition, mindfulness, mood, sleep, and personal goals.</p>
          <p>Wishing you calm and wellbeing,<br/>The Find Your Inner Peace Team</p>
        </div>
      `
    })

    if (error) {
      console.error('Resend rejected welcome email:', error)
      return res.status(502).json({ success: false, error: error.message || 'Email provider rejected the message.' })
    }

    return res.status(200).json({ success: true, id: data?.id, message: 'Welcome email sent successfully' })
  } catch (error) {
    console.error('Welcome email failed:', error)
    return res.status(502).json({ success: false, error: 'Unable to send welcome email right now.' })
  }
}
