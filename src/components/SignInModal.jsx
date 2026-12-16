import { useState } from 'react'
import { X, AlertCircle } from 'lucide-react'
import { signIn } from '../utils/firebaseAuth'
import { useTranslation } from 'react-i18next'
import './AuthModal.css'

const SignInModal = ({ onClose, onSuccess, onSwitchToSignUp, onSwitchToForgotPassword }) => {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Please enter both email and password')
      return
    }

    setIsLoading(true)

    try {
      const result = await signIn(email, password)

      if (result.success) {
        console.log('✅ Signed in as:', result.user.email)
        onSuccess()
      } else {
        setError(result.error)
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
      console.error('Sign in error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{t('auth.signIn.title')}</h2>
        <p className="modal-subtitle">{t('auth.signIn.subtitle')}</p>
        
        {error && (
          <div className="auth-error-message">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="signin-email">{t('auth.signIn.email')}</label>
            <input
              id="signin-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setError('')
              }}
              placeholder={t('auth.signIn.emailPlaceholder')}
              required
              disabled={isLoading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="signin-password">{t('auth.signIn.password')}</label>
            <input
              id="signin-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError('')
              }}
              placeholder={t('auth.signIn.passwordPlaceholder')}
              required
              disabled={isLoading}
            />
            {onSwitchToForgotPassword && (
              <button
                type="button"
                className="forgot-password-link"
                onClick={onSwitchToForgotPassword}
                disabled={isLoading}
              >
                {t('auth.signIn.forgotPassword')}
              </button>
            )}
          </div>
          <button 
            type="submit" 
            className="btn-auth-submit"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="spinner-small"></div>
                <span>{t('auth.signIn.signing')}</span>
              </>
            ) : (
              t('auth.signIn.button')
            )}
          </button>

          <p className="auth-switch">
            {t('auth.signIn.noAccount')}{' '}
            <button 
              type="button" 
              className="auth-link" 
              onClick={onSwitchToSignUp}
              disabled={isLoading}
            >
              {t('auth.signIn.signUpLink')}
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}

export default SignInModal