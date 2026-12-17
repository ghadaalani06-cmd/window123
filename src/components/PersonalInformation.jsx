import { useState, useEffect } from 'react'
import { User, Save, Calendar, Activity, Target } from 'lucide-react'
import { getJSON, setJSON } from '../utils/storage'
import { onAuthChange, getCurrentUser } from '../utils/firebaseAuth'
import { db } from '../utils/firebase'
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore'
import { useTranslation } from 'react-i18next'
import './PersonalInformation.css'

const PersonalInformation = () => {
  const { t } = useTranslation()
  const [formData, setFormData] = useState(() => {
    return getJSON('personalInformation', {
      age: 30,
      gender: '',
      height: 175,
      weight: 70,
      activityLevel: '',
      goal: ''
    })
  })

  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  useEffect(() => {
    let unsubscribeProfile = null
    const unsubscribeAuth = onAuthChange((user) => {
      if (unsubscribeProfile) {
        unsubscribeProfile()
        unsubscribeProfile = null
      }
      if (!user) return

      const profileRef = doc(db, 'users', user.uid, 'appData', 'wellness')
      unsubscribeProfile = onSnapshot(profileRef, (snapshot) => {
        const cloudProfile = snapshot.data()?.personalInformation
        if (cloudProfile) {
          setFormData(cloudProfile)
          setJSON('personalInformation', cloudProfile)
        }
      }, (error) => {
        console.error('Could not load personal information from cloud:', error)
      })
    })

    return () => {
      if (unsubscribeProfile) unsubscribeProfile()
      unsubscribeAuth()
    }
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setIsSaving(true)
    setSaveSuccess(false)

    try {
      // Save locally for offline access and to the signed-in user's shared cloud profile.
      setJSON('personalInformation', formData)
      const user = getCurrentUser()
      if (!user) throw new Error('Your session has expired. Please sign in again.')

      // Bound the wait, but clear the timer as soon as Firestore responds.
      await new Promise((resolve, reject) => {
        const timeoutId = setTimeout(() => {
          reject(new Error('Firestore did not confirm the save within 15 seconds. Check your connection and confirm that the deployed Firestore rules allow this signed-in user to write to users/{uid}/appData/wellness.'))
        }, 15000)

        setDoc(doc(db, 'users', user.uid, 'appData', 'wellness'), {
          personalInformation: formData,
          updatedAt: serverTimestamp()
        }, { merge: true }).then((result) => {
          clearTimeout(timeoutId)
          resolve(result)
        }).catch((error) => {
          clearTimeout(timeoutId)
          reject(error)
        })
      })

      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    } catch (error) {
      console.error('Failed to save personal information:', error)
      alert([error.code, error.message].filter(Boolean).join(': ') || 'Failed to save. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const genders = [
    { value: 'Male', label: t('personalInfo.genders.male') },
    { value: 'Female', label: t('personalInfo.genders.female') },
    { value: 'Non-binary', label: t('personalInfo.genders.nonBinary') },
    { value: 'Prefer not to say', label: t('personalInfo.genders.preferNot') }
  ]
  
  const activityLevels = [
    { value: 'Sedentary', label: t('personalInfo.activityLevels.sedentary') },
    { value: 'Lightly Active', label: t('personalInfo.activityLevels.lightlyActive') },
    { value: 'Moderately Active', label: t('personalInfo.activityLevels.moderatelyActive') },
    { value: 'Very Active', label: t('personalInfo.activityLevels.veryActive') },
    { value: 'Extremely Active', label: t('personalInfo.activityLevels.extremelyActive') }
  ]
  
  const goals = [
    { value: 'Weight Loss', label: t('personalInfo.goals.weightLoss') },
    { value: 'Weight Gain', label: t('personalInfo.goals.weightGain') },
    { value: 'Muscle Building', label: t('personalInfo.goals.muscleBuilding') },
    { value: 'Maintain Weight', label: t('personalInfo.goals.maintainWeight') },
    { value: 'Improve Fitness', label: t('personalInfo.goals.improveFitness') },
    { value: 'General Health', label: t('personalInfo.goals.generalHealth') }
  ]

  return (
    <div className="personal-information-page">
      <header className="page-header">
        <div className="header-content">
          <User size={32} />
          <div>
            <h1>{t('personalInfo.title')}</h1>
            <p>{t('personalInfo.subtitle')}</p>
          </div>
        </div>
      </header>

      <div className="personal-info-content">
        <div className="info-section-card">
          <div className="section-header">
            <h2>{t('personalInfo.sectionTitle')}</h2>
            <p>{t('personalInfo.sectionSubtitle')}</p>
          </div>

          <form onSubmit={handleSave} className="personal-info-form">
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="age">
                  <Calendar size={18} />
                  {t('personalInfo.age')}
                </label>
                <input
                  type="number"
                  id="age"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  min="1"
                  max="120"
                  placeholder="30"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="gender">{t('personalInfo.gender')}</label>
                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="select-input"
                >
                  <option value="">{t('personalInfo.select')}</option>
                  {genders.map(gender => (
                    <option key={gender.value} value={gender.value}>{gender.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="height">
                  {t('personalInfo.height')}
                </label>
                <input
                  type="number"
                  id="height"
                  name="height"
                  value={formData.height}
                  onChange={handleChange}
                  min="50"
                  max="250"
                  placeholder="175"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="weight">
                  {t('personalInfo.weight')}
                </label>
                <input
                  type="number"
                  id="weight"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  min="20"
                  max="300"
                  step="0.1"
                  placeholder="70"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="activityLevel">
                  <Activity size={18} />
                  {t('personalInfo.activityLevel')}
                </label>
                <select
                  id="activityLevel"
                  name="activityLevel"
                  value={formData.activityLevel}
                  onChange={handleChange}
                  className="select-input"
                >
                  <option value="">{t('personalInfo.select')}</option>
                  {activityLevels.map(level => (
                    <option key={level.value} value={level.value}>{level.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="goal">
                  <Target size={18} />
                  {t('personalInfo.goal')}
                </label>
                <select
                  id="goal"
                  name="goal"
                  value={formData.goal}
                  onChange={handleChange}
                  className="select-input"
                >
                  <option value="">{t('personalInfo.select')}</option>
                  {goals.map(goal => (
                    <option key={goal.value} value={goal.value}>{goal.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button 
                type="submit" 
                className="save-btn"
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <div className="spinner-small"></div>
                    <span>{t('personalInfo.saving')}</span>
                  </>
                ) : (
                  <>
                    <Save size={20} />
                    <span>{t('personalInfo.saveButton')}</span>
                  </>
                )}
              </button>
              {saveSuccess && (
                <div className="save-success-message">
                  {t('personalInfo.saveSuccess')}
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default PersonalInformation


