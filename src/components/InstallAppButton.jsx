import { useEffect, useState } from 'react'
import { Download, X, Smartphone } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import './InstallAppButton.css'

const InstallAppButton = () => {
  const { t } = useTranslation()
  const [installPrompt, setInstallPrompt] = useState(null)
  const [showInstructions, setShowInstructions] = useState(false)
  const [installed, setInstalled] = useState(false)
  const [platform, setPlatform] = useState('other')

  useEffect(() => {
    const userAgent = navigator.userAgent || ''
    const ios = /iPhone|iPad|iPod/i.test(userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    setPlatform(ios ? 'ios' : /Android/i.test(userAgent) ? 'android' : 'other')

    const standalone = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true
    setInstalled(Boolean(standalone))

    const handleBeforeInstall = (event) => {
      event.preventDefault()
      setInstallPrompt(event)
    }
    const handleInstalled = () => {
      setInstalled(true)
      setInstallPrompt(null)
      setShowInstructions(false)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('appinstalled', handleInstalled)
    }
  }, [])

  const handleInstall = async () => {
    if (installPrompt) {
      await installPrompt.prompt()
      const choice = await installPrompt.userChoice
      if (choice?.outcome === 'accepted') setInstalled(true)
      setInstallPrompt(null)
      return
    }
    setShowInstructions(true)
  }

  if (installed) return null

  const instructionType = platform === 'ios' ? 'ios' : platform === 'android' ? 'android' : 'other'

  return (
    <>
      <button className="install-app-button" onClick={handleInstall} type="button">
        <Download size={18} />
        <span>{t('installApp.button')}</span>
      </button>

      {showInstructions && (
        <div className="install-app-backdrop" onClick={() => setShowInstructions(false)}>
          <section className="install-app-dialog" role="dialog" aria-modal="true" aria-labelledby="install-app-title" onClick={(event) => event.stopPropagation()}>
            <button className="install-app-close" type="button" onClick={() => setShowInstructions(false)} aria-label={t('installApp.close')}>
              <X size={20} />
            </button>
            <Smartphone className="install-app-device-icon" size={30} />
            <h2 id="install-app-title">{t(`installApp.${instructionType}Title`)}</h2>
            <ol>
              {t(`installApp.${instructionType}Steps`, { returnObjects: true }).map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
            <button className="install-app-done" type="button" onClick={() => setShowInstructions(false)}>{t('installApp.close')}</button>
          </section>
        </div>
      )}
    </>
  )
}

export default InstallAppButton
