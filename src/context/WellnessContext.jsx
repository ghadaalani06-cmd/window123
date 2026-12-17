import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { getJSON, setJSON } from '../utils/storage'
import { onAuthChange } from '../utils/firebaseAuth'
import { db } from '../utils/firebase'
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore'
import { createNotification } from '../utils/cloudNotifications'

const notify = (title, message, type = 'success') => {
  createNotification({ title, message, type }).catch(error => console.warn('Notification could not be saved:', error))
}

const WellnessContext = createContext()

export const useWellness = () => {
  const context = useContext(WellnessContext)
  if (!context) {
    throw new Error('useWellness must be used within WellnessProvider')
  }
  return context
}

export const WellnessProvider = ({ children }) => {
  const [cloudUid, setCloudUid] = useState(null)
  const [cloudReady, setCloudReady] = useState(false)

  const [waterIntake, setWaterIntake] = useState(() => {
    return getJSON('waterIntake', { glasses: 0, goal: 8, entries: [] })
  })

  const [activities, setActivities] = useState(() => {
    return getJSON('activities', [])
  })

  const [sleepLogs, setSleepLogs] = useState(() => {
    return getJSON('sleepLogs', [])
  })

  const [moodLogs, setMoodLogs] = useState(() => {
    return getJSON('moodLogs', [])
  })

  const [journalEntries, setJournalEntries] = useState(() => {
    return getJSON('journalEntries', [])
  })

  const [nutrition, setNutrition] = useState(() => {
    return getJSON('nutrition', {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sugar: 0,
      entries: []
    })
  })

  const [habits, setHabits] = useState(() => {
    return getJSON('habits', [])
  })

  const [hobbies, setHobbies] = useState(() => {
    return getJSON('hobbies', [])
  })

  const [affirmations, setAffirmations] = useState(() => {
    return getJSON('affirmations', [])
  })

  const [gratitudeEntries, setGratitudeEntries] = useState(() => {
    return getJSON('gratitudeEntries', [])
  })

  const [selfCareActivities, setSelfCareActivities] = useState(() => {
    return getJSON('selfCareActivities', [])
  })

  // Listen to the signed-in user's cloud profile so updates appear on every device.
  const lastCloudData = useRef(null)

  useEffect(() => {
    let unsubscribeWellness = null

    const unsubscribeAuth = onAuthChange((user) => {
      if (unsubscribeWellness) {
        unsubscribeWellness()
        unsubscribeWellness = null
      }

      setCloudReady(false)
      setCloudUid(user?.uid || null)
      lastCloudData.current = null

      if (!user) {
        setCloudReady(true)
        return
      }

      const ref = doc(db, 'users', user.uid, 'appData', 'wellness')
      unsubscribeWellness = onSnapshot(ref, (snapshot) => {
        if (!snapshot.exists()) {
          setCloudReady(true)
          return
        }

        const data = snapshot.data()
        const cloudData = {
          waterIntake: data.waterIntake,
          activities: data.activities,
          sleepLogs: data.sleepLogs,
          moodLogs: data.moodLogs,
          journalEntries: data.journalEntries,
          nutrition: data.nutrition,
          habits: data.habits,
          hobbies: data.hobbies,
          affirmations: data.affirmations,
          gratitudeEntries: data.gratitudeEntries,
          selfCareActivities: data.selfCareActivities
        }
        const serialized = JSON.stringify(cloudData)

        // Ignore our own write acknowledgements and unchanged snapshots.
        if (serialized !== lastCloudData.current) {
          lastCloudData.current = serialized
          if (data.waterIntake !== undefined) setWaterIntake(data.waterIntake)
          if (data.activities !== undefined) setActivities(data.activities)
          if (data.sleepLogs !== undefined) setSleepLogs(data.sleepLogs)
          if (data.moodLogs !== undefined) setMoodLogs(data.moodLogs)
          if (data.journalEntries !== undefined) setJournalEntries(data.journalEntries)
          if (data.nutrition !== undefined) setNutrition(data.nutrition)
          if (data.habits !== undefined) setHabits(data.habits)
          if (data.hobbies !== undefined) setHobbies(data.hobbies)
          if (data.affirmations !== undefined) setAffirmations(data.affirmations)
          if (data.gratitudeEntries !== undefined) setGratitudeEntries(data.gratitudeEntries)
          if (data.selfCareActivities !== undefined) setSelfCareActivities(data.selfCareActivities)
        }

        setCloudReady(true)
      }, (error) => {
        console.error('Could not listen to wellness data in Firestore:', error)
        setCloudReady(false)
      })
    })

    return () => {
      if (unsubscribeWellness) unsubscribeWellness()
      unsubscribeAuth()
    }
  }, [])

  useEffect(() => {
    if (!cloudUid || !cloudReady) return

    const cloudData = {
      waterIntake, activities, sleepLogs, moodLogs, journalEntries, nutrition,
      habits, hobbies, affirmations, gratitudeEntries, selfCareActivities
    }
    lastCloudData.current = JSON.stringify(cloudData)

    // Merge so other sections (such as personalInformation) in this shared
    // document are preserved when wellness data changes.
    setDoc(doc(db, 'users', cloudUid, 'appData', 'wellness'), {
      ...cloudData,
      updatedAt: serverTimestamp()
    }, { merge: true }).catch(error => console.error('Could not sync wellness data to cloud:', error))
  }, [cloudUid, cloudReady, waterIntake, activities, sleepLogs, moodLogs, journalEntries, nutrition, habits, hobbies, affirmations, gratitudeEntries, selfCareActivities])

  // Save to storage whenever state changes
  useEffect(() => {
    setJSON('waterIntake', waterIntake)
  }, [waterIntake])

  useEffect(() => {
    const saved = setJSON('activities', activities)
    if (saved) {
      console.log(`✅ Saved ${activities.length} activities to storage`)
    } else {
      console.warn('⚠️ Failed to save activities to storage')
    }
  }, [activities])

  useEffect(() => {
    setJSON('sleepLogs', sleepLogs)
  }, [sleepLogs])

  useEffect(() => {
    setJSON('moodLogs', moodLogs)
  }, [moodLogs])

  useEffect(() => {
    setJSON('journalEntries', journalEntries)
  }, [journalEntries])

  useEffect(() => {
    setJSON('nutrition', nutrition)
  }, [nutrition])

  useEffect(() => {
    setJSON('habits', habits)
  }, [habits])

  useEffect(() => {
    setJSON('hobbies', hobbies)
  }, [hobbies])

  useEffect(() => {
    setJSON('affirmations', affirmations)
  }, [affirmations])

  useEffect(() => {
    setJSON('gratitudeEntries', gratitudeEntries)
  }, [gratitudeEntries])

  useEffect(() => {
    setJSON('selfCareActivities', selfCareActivities)
  }, [selfCareActivities])

  const addWater = (glasses) => {
    setWaterIntake(prev => ({
      ...prev,
      glasses: Math.min(prev.glasses + glasses, prev.goal)
    }))
  }

  const setWaterGoal = (goal) => {
    setWaterIntake(prev => ({ ...prev, goal }))
  }

  const addWaterEntry = (entry) => {
    notify('Water logged', 'Your water intake has been recorded.')
    setWaterIntake(prev => ({
      ...prev,
      entries: [entry, ...prev.entries],
      glasses: prev.glasses + entry.glasses
    }))
  }

  const addActivity = (activity) => {
    notify('Activity logged', 'Your activity has been saved.')
    console.log('➕ Adding activity:', activity)
    setActivities(prev => {
      const updated = [activity, ...prev]
      console.log(`📊 Activities count: ${updated.length}`)
      return updated
    })
  }

  const updateActivity = (activityId, updates) => {
    setActivities(prev => prev.map(activity => 
      activity.id === activityId ? { ...activity, ...updates } : activity
    ))
  }

  const deleteActivity = (activityId) => {
    setActivities(prev => prev.filter(activity => activity.id !== activityId))
  }

  const addSleepLog = (log) => {
    notify('Sleep logged', 'Your sleep entry has been saved.')
    setSleepLogs(prev => [log, ...prev])
  }

  const updateSleepLog = (logId, updates) => {
    setSleepLogs(prev => prev.map(log => 
      log.id === logId ? { ...log, ...updates } : log
    ))
  }

  const deleteSleepLog = (logId) => {
    setSleepLogs(prev => prev.filter(log => log.id !== logId))
  }

  const addMoodLog = (mood) => {
    notify('Mood check-in saved', 'Your mood entry has been recorded.', 'info')
    setMoodLogs(prev => [mood, ...prev])
  }

  const updateMoodLog = (moodId, updates) => {
    setMoodLogs(prev => prev.map(mood => 
      mood.id === moodId ? { ...mood, ...updates } : mood
    ))
  }

  const deleteMoodLog = (moodId) => {
    setMoodLogs(prev => prev.filter(mood => mood.id !== moodId))
  }

  const addJournalEntry = (entry) => {
    notify('Journal entry saved', 'Your new journal entry is ready whenever you need it.')
    setJournalEntries(prev => [entry, ...prev])
  }

  const updateJournalEntry = (entryId, updates) => {
    setJournalEntries(prev => prev.map(entry => 
      entry.id === entryId ? { ...entry, ...updates } : entry
    ))
  }

  const deleteJournalEntry = (entryId) => {
    setJournalEntries(prev => prev.filter(entry => entry.id !== entryId))
  }

  const addNutritionEntry = (entry) => {
    notify('Nutrition logged', 'Your food entry has been recorded.')
    setNutrition(prev => ({
      ...prev,
      calories: prev.calories + (entry.calories || 0),
      protein: prev.protein + (entry.protein || 0),
      carbs: prev.carbs + (entry.carbs || 0),
      fat: prev.fat + (entry.fat || 0),
      fiber: prev.fiber + (entry.fiber || 0),
      sugar: prev.sugar + (entry.sugar || 0),
      entries: [entry, ...prev.entries]
    }))
  }

  const updateNutritionEntry = (entryId, updates) => {
    setNutrition(prev => {
      const oldEntry = prev.entries.find(e => e.id === entryId) || {}
      const updatedEntries = prev.entries.map(entry => 
        entry.id === entryId ? { ...entry, ...updates } : entry
      )
      
      return {
        ...prev,
        calories: prev.calories - (oldEntry.calories || 0) + (updates.calories || oldEntry.calories || 0),
        protein: prev.protein - (oldEntry.protein || 0) + (updates.protein || oldEntry.protein || 0),
        carbs: prev.carbs - (oldEntry.carbs || 0) + (updates.carbs || oldEntry.carbs || 0),
        fat: prev.fat - (oldEntry.fat || 0) + (updates.fat || oldEntry.fat || 0),
        fiber: prev.fiber - (oldEntry.fiber || 0) + (updates.fiber || oldEntry.fiber || 0),
        sugar: prev.sugar - (oldEntry.sugar || 0) + (updates.sugar || oldEntry.sugar || 0),
        entries: updatedEntries
      }
    })
  }

  const deleteNutritionEntry = (entryId) => {
    setNutrition(prev => {
      const entryToDelete = prev.entries.find(e => e.id === entryId) || {}
      return {
        ...prev,
        calories: Math.max(0, prev.calories - (entryToDelete.calories || 0)),
        protein: Math.max(0, prev.protein - (entryToDelete.protein || 0)),
        carbs: Math.max(0, prev.carbs - (entryToDelete.carbs || 0)),
        fat: Math.max(0, prev.fat - (entryToDelete.fat || 0)),
        fiber: Math.max(0, prev.fiber - (entryToDelete.fiber || 0)),
        sugar: Math.max(0, prev.sugar - (entryToDelete.sugar || 0)),
        entries: prev.entries.filter(entry => entry.id !== entryId)
      }
    })
  }

  const resetDailyNutrition = () => {
    setNutrition(prev => ({
      ...prev,
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sugar: 0
    }))
  }

  const deleteWaterEntry = (entryId) => {
    setWaterIntake(prev => {
      const entryToDelete = prev.entries.find(e => e.id === entryId) || {}
      return {
        ...prev,
        glasses: Math.max(0, prev.glasses - (entryToDelete.glasses || 0)),
        entries: prev.entries.filter(entry => entry.id !== entryId)
      }
    })
  }

  const addHabit = (habit) => {
    setHabits(prev => [habit, ...prev])
  }

  const updateHabit = (habitId, updates) => {
    setHabits(prev => prev.map(habit => 
      habit.id === habitId ? { ...habit, ...updates } : habit
    ))
  }

  const deleteHabit = (habitId) => {
    setHabits(prev => prev.filter(habit => habit.id !== habitId))
  }

  const completeHabit = (habitId) => {
    const today = new Date().toISOString()
    const todayDateString = new Date().toDateString()
    
    setHabits(prev => prev.map(habit => {
      if (habit.id !== habitId) return habit
      
      // Check if already completed today
      const alreadyCompleted = habit.completedDays.some(date => 
        new Date(date).toDateString() === todayDateString
      )
      
      if (alreadyCompleted) return habit
      
      const newCompletedDays = [...habit.completedDays, today]
      
      // Calculate streak
      let streak = habit.streak || 0
      const sortedDays = newCompletedDays
        .map(d => new Date(d).getTime())
        .sort((a, b) => b - a)
      
      // Calculate consecutive days
      let currentStreak = 1
      for (let i = 1; i < sortedDays.length; i++) {
        const daysDiff = (sortedDays[i - 1] - sortedDays[i]) / (1000 * 60 * 60 * 24)
        if (daysDiff === 1) {
          currentStreak++
        } else {
          break
        }
      }
      
      streak = currentStreak
      const bestStreak = Math.max(habit.bestStreak || 0, streak)
      
      return {
        ...habit,
        completedDays: newCompletedDays,
        streak,
        bestStreak,
        lastCompleted: today,
        totalCompletions: (habit.totalCompletions || habit.completedDays.length) + 1
      }
    }))
  }

  // Hobbies
  const addHobby = (hobby) => {
    setHobbies(prev => [hobby, ...prev])
  }

  const updateHobby = (hobbyId, updates) => {
    setHobbies(prev => prev.map(hobby => 
      hobby.id === hobbyId ? { ...hobby, ...updates } : hobby
    ))
  }

  const deleteHobby = (hobbyId) => {
    setHobbies(prev => prev.filter(hobby => hobby.id !== hobbyId))
  }

  // Affirmations
  const addAffirmation = (affirmation) => {
    setAffirmations(prev => [affirmation, ...prev])
  }

  const updateAffirmation = (affirmationId, updates) => {
    setAffirmations(prev => prev.map(affirmation => 
      affirmation.id === affirmationId ? { ...affirmation, ...updates } : affirmation
    ))
  }

  const deleteAffirmation = (affirmationId) => {
    setAffirmations(prev => prev.filter(affirmation => affirmation.id !== affirmationId))
  }

  const toggleAffirmationFavorite = (affirmationId) => {
    setAffirmations(prev => prev.map(affirmation => 
      affirmation.id === affirmationId 
        ? { ...affirmation, isFavorite: !affirmation.isFavorite } 
        : affirmation
    ))
  }

  // Gratitude
  const addGratitudeEntry = (entry) => {
    setGratitudeEntries(prev => [entry, ...prev])
  }

  const deleteGratitudeEntry = (entryId) => {
    setGratitudeEntries(prev => prev.filter(entry => entry.id !== entryId))
  }

  // Self-Care Activities
  const completeSelfCareActivity = (activityId) => {
    const today = new Date().toISOString()
    const todayDateString = new Date().toDateString()
    
    setSelfCareActivities(prev => {
      const existingActivity = prev.find(a => a.id === activityId)
      
      if (existingActivity) {
        const completedToday = existingActivity.completedDays?.some(date => 
          new Date(date).toDateString() === todayDateString
        )
        
        if (completedToday) return prev
        
        return prev.map(activity => 
          activity.id === activityId
            ? { ...activity, completedDays: [...(activity.completedDays || []), today] }
            : activity
        )
      } else {
        // Create new activity entry
        return [...prev, {
          id: activityId,
          completedDays: [today]
        }]
      }
    })
  }

  // Calculate daily stats for dashboard
  const getDailyStats = () => {
    const today = new Date().toDateString()
    
    const todayActivities = activities.filter(a => {
      const activityDate = new Date(a.date || Date.now()).toDateString()
      return activityDate === today
    })
    
    const todaySleep = sleepLogs.find(s => {
      const sleepDate = new Date(s.date || Date.now()).toDateString()
      return sleepDate === today
    })

    const todayMood = moodLogs.find(m => {
      const moodDate = new Date(m.date || Date.now()).toDateString()
      return moodDate === today
    })

    const totalActivityMinutes = todayActivities.reduce((sum, a) => sum + (a.duration || 0), 0)

    return {
      sleep: todaySleep ? todaySleep.duration : null,
      activity: totalActivityMinutes > 0 ? `${totalActivityMinutes} min` : null,
      calories: nutrition.calories,
      mood: todayMood ? todayMood.mood : null
    }
  }

  return (
    <WellnessContext.Provider
      value={{
        waterIntake,
        setWaterGoal,
        addWater,
        addWaterEntry,
        deleteWaterEntry,
        activities,
        addActivity,
        updateActivity,
        deleteActivity,
        sleepLogs,
        addSleepLog,
        updateSleepLog,
        deleteSleepLog,
        moodLogs,
        addMoodLog,
        updateMoodLog,
        deleteMoodLog,
        journalEntries,
        addJournalEntry,
        updateJournalEntry,
        deleteJournalEntry,
        nutrition,
        addNutritionEntry,
        updateNutritionEntry,
        deleteNutritionEntry,
        resetDailyNutrition,
        getDailyStats,
        habits,
        addHabit,
        updateHabit,
        deleteHabit,
        completeHabit,
        hobbies,
        addHobby,
        updateHobby,
        deleteHobby,
        affirmations,
        addAffirmation,
        updateAffirmation,
        deleteAffirmation,
        toggleAffirmationFavorite,
        gratitudeEntries,
        addGratitudeEntry,
        deleteGratitudeEntry,
        selfCareActivities,
        completeSelfCareActivity
      }}
    >
      {children}
    </WellnessContext.Provider>
  )
}

