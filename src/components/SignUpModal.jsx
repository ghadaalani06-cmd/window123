import { useState } from 'react'
import { X, AlertCircle, CheckCircle } from 'lucide-react'
import { signUp } from '../utils/firebaseAuth'
import { useTranslation } from 'react-i18next'
import './AuthModal.css'

const SignUpModal = ({ onClose, onSuccess, onSwitchToSignIn }) => {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const validatePassword = (pwd) => {
    // At least 6 characters (Firebase requirement)
    return pwd.length >= 6
  }

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validation
    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all fields')
      return
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address')
      return
    }

    if (!validatePassword(password)) {
      setError('Password must be at least 6 characters long')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setIsLoading(true)

    try {
      const result = await signUp(email, password, name.trim())

      if (result.success) {
        console.log('✅ Account created:', result.user.email)
        console.log('✅ All features unlocked (free app)')
        onSuccess()
      } else {
        setError(result.error)
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
      console.error('Sign up error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{t('auth.signUp.title')}</h2>
        <p className="modal-subtitle">{t('auth.signUp.subtitle')}</p>
        
        {/* Free Forever Banner - All Features Free */}
        <div className="trial-banner" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
          <div className="trial-badge">
            <span className="trial-icon">🎁</span>
            <span className="trial-text">100% Free</span>
          </div>
          <p className="trial-description">
            All features are completely free. No credit card, no subscription, just wellness!
          </p>
        </div>
        
        {error && (
          <div className="auth-error-message">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="signup-name">{t('auth.signUp.name')}</label>
            <input
              id="signup-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError('')
              }}
              placeholder={t('auth.signUp.namePlaceholder')}
              required
              disabled={isLoading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="signup-email">{t('auth.signUp.email')}</label>
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setError('')
              }}
              placeholder={t('auth.signUp.emailPlaceholder')}
              required
              disabled={isLoading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="signup-password">{t('auth.signUp.password')}</label>
            <input
              id="signup-password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError('')
              }}
              placeholder={t('auth.signUp.passwordPlaceholder')}
              required
              disabled={isLoading}
            />
            {password && (
              <div className="password-hint">
                {validatePassword(password) ? (
                  <span className="password-valid">
                    <CheckCircle size={14} />
                    Password strength: Good
                  </span>
                ) : (
                  <span className="password-weak">
                    Password must be at least 6 characters
                  </span>
                )}
              </div>
            )}
          </div>
          <div className="form-group">
            <label htmlFor="signup-confirm">{t('auth.signUp.confirmPassword')}</label>
            <input
              id="signup-confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value)
                setError('')
              }}
              placeholder={t('auth.signUp.confirmPasswordPlaceholder')}
              required
              disabled={isLoading}
            />
            {confirmPassword && password === confirmPassword && (
              <div className="password-hint">
                <span className="password-valid">
                  <CheckCircle size={14} />
                  {t('auth.signUp.passwordMatch')}
                </span>
              </div>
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
                <span>{t('auth.signUp.creating')}</span>
              </>
            ) : (
              t('auth.signUp.button')
            )}
          </button>

          <p className="auth-switch">
            {t('auth.signUp.haveAccount')}{' '}
            <button 
              type="button" 
              className="auth-link" 
              onClick={onSwitchToSignIn}
              disabled={isLoading}
            >
              {t('auth.signUp.signInLink')}
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}

export default SignUpModal

