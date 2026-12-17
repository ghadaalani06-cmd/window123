import { useState, useEffect, lazy, Suspense } from 'react'
import { Bell, Check, X, Info, AlertCircle, CheckCircle, Clock, Mail, Send, Smartphone } from 'lucide-react'
import { sendNotificationEmail, getEmailPreferences, getUserEmail, isEmailJSConfigured } from '../utils/emailNotifications'
import { sendWellnessNotification, checkResendConfigured } from '../utils/resendNotifications'
import { subscribeToNotifications, markNotificationRead, removeNotification } from '../utils/cloudNotifications'
const NotificationSettings = lazy(() => import('./NotificationSettings/NotificationSettings'))
import { useTranslation } from 'react-i18next'
import './Notifications.css'

const Notifications = () => {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState('list')
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [cloudError, setCloudError] = useState('')
  const [sendingEmails, setSendingEmails] = useState({})
  const [resendConfigured, setResendConfigured] = useState(false)
  const emailPrefs = getEmailPreferences()
  const userEmail = getUserEmail()
  const emailjsConfigured = isEmailJSConfigured()

  useEffect(() => {
    const unsubscribe = subscribeToNotifications(
      items => { setNotifications(items); setLoading(false); setCloudError('') },
      error => { console.error('Notification sync failed:', error); setCloudError('Cloud sync is unavailable. Check your Firebase Firestore security rules and connection.'); setLoading(false) }
    )
    return unsubscribe
  }, [])

  useEffect(() => { checkResendConfigured().then(setResendConfigured) }, [])

  const getNotificationIcon = type => type === 'success' ? CheckCircle : type === 'warning' ? AlertCircle : Info
  const getNotificationColor = type => type === 'success' ? '#10b981' : type === 'warning' ? '#f59e0b' : 'var(--primary-color)'
  const getDisplayTime = notification => {
    const date = notification.createdAt?.toDate?.()
    return date ? date.toLocaleString() : t('notifications.time.justNow', 'Just now')
  }

  const handleMarkRead = async id => {
    try { await markNotificationRead(id) } catch (error) { console.error(error); alert('Could not update this notification. Please try again.') }
  }
  const handleDelete = async id => {
    try { await removeNotification(id) } catch (error) { console.error(error); alert('Could not delete this notification. Please try again.') }
  }

  const handleSendEmail = async notification => {
    const email = getUserEmail()
    if (!email || !email.includes('@')) { alert(t('notifications.alerts.setEmail')); return }
    setSendingEmails(prev => ({ ...prev, [notification.id]: true }))
    try {
      let result
      if (resendConfigured) result = await sendWellnessNotification(notification, email)
      else if (emailjsConfigured) result = await sendNotificationEmail(notification, email)
      else { alert(t('notifications.alerts.noServiceConfigured')); return }
      if (result.success) {
        const service = resendConfigured ? ' via Resend' : ' via EmailJS'
        alert(t('notifications.alerts.emailSentSuccess', { email, service }))
      } else alert(`❌ Failed to send email: ${result.reason || result.error}`)
    } catch (error) { alert(`❌ Error: ${error.message}`) }
    finally { setSendingEmails(prev => ({ ...prev, [notification.id]: false })) }
  }

  const handleSendAllEmails = async () => {
    const email = emailPrefs.email || getUserEmail()
    if (!email || !email.includes('@')) { alert(t('notifications.alerts.setEmail')); return }
    if (!confirm(t('notifications.alerts.confirmSendAll', { email }))) return
    const unread = notifications.filter(item => !item.read)
    let success = 0, failed = 0
    for (const notification of unread) {
      try {
        const result = resendConfigured
          ? await sendWellnessNotification(notification, email)
          : emailjsConfigured ? await sendNotificationEmail(notification, email) : null
        if (!result) { alert(t('notifications.alerts.noServiceConfigured')); return }
        if (result.success) success++; else failed++
        await new Promise(resolve => setTimeout(resolve, 500))
      } catch { failed++ }
    }
    alert(failed ? `Sent ${success}; failed ${failed}.` : `Sent ${success} notifications to ${email}.`)
  }

  return (
    <div className="notifications-page">
      <header className="page-header">
        <div>
          <h1><Bell size={32} /> {t('notifications.title')}</h1>
          <p>{t('notifications.subtitle')}</p>
          <div className="notification-tabs" style={{ display: 'flex', gap: 12, marginTop: 20, borderBottom: '2px solid #e5e7eb' }}>
            {[
              ['list', <Bell size={18} />, t('notifications.tabs.list')],
              ['email', <Mail size={18} />, t('notifications.tabs.email')],
              ['push', <Smartphone size={18} />, t('notifications.tabs.push')]
            ].map(([tab, icon, label]) => (
              <button key={tab} className={`tab-button ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}
                style={{ padding: '12px 20px', background: activeTab === tab ? '#667eea' : 'transparent', color: activeTab === tab ? 'white' : '#666', border: 'none', borderRadius: '8px 8px 0 0', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                {icon}{label}
              </button>
            ))}
          </div>
        </div>
        {activeTab === 'list' && notifications.some(n => !n.read) && (resendConfigured || emailjsConfigured) && (
          <button className="send-all-emails-btn" onClick={handleSendAllEmails} title={`Send all notifications to ${userEmail || 'your email'}`}>
            <Send size={18} /><span>{t('notifications.sendAllEmail')}</span>
          </button>
        )}
      </header>

      {activeTab === 'push' && <Suspense fallback={<div role="status" style={{ padding: 24, textAlign: 'center' }}>Loading push settings...</div>}><NotificationSettings /></Suspense>}

      {activeTab === 'email' && (
        <div style={{ padding: 20, background: 'white', borderRadius: 12, marginBottom: 20 }}>
          <h2 style={{ fontSize: 20, marginBottom: 16, color: '#1a1a1a' }}><Mail size={24} style={{ verticalAlign: 'middle', marginRight: 8 }} />{t('notifications.emailSettings.title')}</h2>
          <p style={{ color: '#666', marginBottom: 20 }}>{t('notifications.emailSettings.configureIn')} <a href="/profile" style={{ color: '#667eea', textDecoration: 'underline' }}>{t('notifications.emailSettings.profileLink')}</a> {t('notifications.emailSettings.section')}</p>
          <div style={{ padding: 16, background: '#f8f9fa', borderRadius: 8, border: '1px solid #e5e7eb' }}>
            <h3 style={{ fontSize: 16, marginBottom: 12, color: '#333' }}>{t('notifications.emailSettings.serviceStatus')}</h3>
            <p style={{ display: 'flex', alignItems: 'center', gap: 8, color: emailjsConfigured || resendConfigured ? '#059669' : '#dc2626' }}>
              {emailjsConfigured || resendConfigured ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
              {resendConfigured ? t('notifications.emailSettings.resendConfigured') : emailjsConfigured ? t('notifications.emailSettings.emailjsConfigured') : t('notifications.emailSettings.notConfigured')}
            </p>
          </div>
        </div>
      )}

      {activeTab === 'list' && (
        <>
          {cloudError && <div role="alert" style={{ padding: 14, marginBottom: 16, borderRadius: 10, background: '#fef2f2', color: '#991b1b' }}>{cloudError}</div>}
          {!emailjsConfigured && !resendConfigured && <div style={{ marginBottom: 20, padding: 16, background: '#fef3c7', border: '1px solid #f59e0b', borderRadius: 12, fontSize: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
            <AlertCircle size={20} color="#f59e0b" /><span style={{ color: '#92400e' }}>{t('notifications.emailSettings.notConfiguredWarning')} <a href="/profile" style={{ color: '#d97706', textDecoration: 'underline' }}>{t('notifications.emailSettings.configureLink')}</a></span>
          </div>}
          <div className="notifications-list">
            {loading ? <div className="no-notifications"><p>Loading your synced notifications...</p></div> : notifications.length === 0 ? (
              <div className="no-notifications"><Bell size={48} /><p>{t('notifications.noNotifications')}</p><small>New notifications will appear here and sync to your other signed-in devices.</small></div>
            ) : notifications.map(notification => {
              const Icon = getNotificationIcon(notification.type)
              return <div key={notification.id} className={`notification-item ${notification.read ? 'read' : 'unread'}`}>
                <div className="notification-icon" style={{ color: getNotificationColor(notification.type) }}><Icon size={24} /></div>
                <div className="notification-content">
                  <h3 className="notification-title">{notification.title}</h3>
                  <p className="notification-message">{notification.message}</p>
                  <span className="notification-time"><Clock size={14} />{getDisplayTime(notification)}</span>
                </div>
                <div className="notification-actions">
                  <button className="send-email-btn" onClick={() => handleSendEmail(notification)} disabled={sendingEmails[notification.id]} title={`Send to ${userEmail || 'your email'}`}>
                    {sendingEmails[notification.id] ? <div className="spinner-small" /> : <Mail size={18} />}
                  </button>
                  {!notification.read && <button className="mark-read-btn" onClick={() => handleMarkRead(notification.id)} title={t('notifications.markAsRead')}><Check size={18} /></button>}
                  <button className="delete-btn" onClick={() => handleDelete(notification.id)} title={t('notifications.delete')}><X size={18} /></button>
                </div>
              </div>
            })}
          </div>
        </>
      )}
    </div>
  )
}
export default Notifications
