import { GoogleGenerativeAI } from '@google/generative-ai'

const MODEL = 'gemini-3.5-flash-lite'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed.' })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return res.status(503).json({ error: 'Gemini AI is not configured. Add GEMINI_API_KEY in Vercel Environment Variables, then redeploy.' })
  }

  try {
    const contents = req.body?.contents
    if (!contents || (typeof contents !== 'string' && !Array.isArray(contents))) {
      return res.status(400).json({ error: 'A valid Gemini prompt is required.' })
    }

    const client = new GoogleGenerativeAI(apiKey)
    const model = client.getGenerativeModel({ model: MODEL })
    const result = await model.generateContent(contents)
    return res.status(200).json({ text: result.response.text() })
  } catch (error) {
    console.error('Gemini API route error:', error)
    const status = error?.status === 403 || error?.status === 401 ? error.status : 502
    return res.status(status).json({ error: error?.message || 'Gemini request failed.' })
  }
}
