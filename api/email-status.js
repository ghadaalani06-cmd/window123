// Public, read-only status check. Never return the secret itself.
export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ configured: false, error: 'Method not allowed' })
  }

  return res.status(200).json({
    configured: Boolean(process.env.RESEND_API_KEY)
  })
}
