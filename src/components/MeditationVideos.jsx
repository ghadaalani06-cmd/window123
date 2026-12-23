import { useMemo, useState } from 'react'
import { PlayCircle, Search, Wind, Moon, Heart, Leaf, ExternalLink } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import './MeditationVideos.css'

// Videos are streamed from their original YouTube channels. They are not downloaded
// or re-hosted. Confirm each creator's current license before any separate reuse.
const videos = [
  {
    id: 'svVDEkBQxpU',
    title: '12-Minute Guided Mindfulness Meditation',
    creator: 'Dr Julie Smith',
    duration: '12 min',
    category: 'Mindfulness',
    description: 'A short guided practice to pause, notice the present moment, and settle your attention.',
    source: 'https://www.youtube.com/watch?v=svVDEkBQxpU'
  },
  {
    id: '1JFK10uxqkk',
    title: 'Finding Contentment and Inner Peace',
    creator: 'MindfulPeace',
    duration: 'Guided session',
    category: 'Stress relief',
    description: 'A gentle mindfulness session focused on acceptance, change, and inner stillness.',
    source: 'https://www.youtube.com/watch?v=1JFK10uxqkk'
  },
  {
    id: 'UGWR5Bu8A6Q',
    title: 'Guided Sleep Meditation — Pure Deep Relaxation',
    creator: 'The Honest Guys',
    duration: 'Guided sleep session',
    category: 'Sleep & relaxation',
    description: 'A gentle guided relaxation session designed for winding down before sleep.',
    source: 'https://www.youtube.com/watch?v=UGWR5Bu8A6Q'
  },
  {
    id: 'tCpG2VkOjW8',
    title: 'Guided Mindfulness Meditation for Joy',
    creator: 'MindfulPeace',
    duration: 'Guided session',
    category: 'Mindfulness',
    description: 'A guided practice centered on breathing, calm, and noticing moments of joy.',
    source: 'https://www.youtube.com/watch?v=tCpG2VkOjW8'
  }
]

const categories = [
  { name: 'All', icon: Leaf },
  { name: 'Mindfulness', icon: Heart },
  { name: 'Stress relief', icon: Wind },
  { name: 'Sleep & relaxation', icon: Moon }
]

export default function MeditationVideos() {
  const { i18n } = useTranslation()
  const isArabic = i18n.language?.startsWith('ar')
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [activeVideo, setActiveVideo] = useState(videos[0])

  const visibleVideos = useMemo(() => videos.filter(video => {
    const matchesCategory = category === 'All' || video.category === category
    const query = search.trim().toLowerCase()
    const matchesSearch = !query || `${video.title} ${video.creator} ${video.description}`.toLowerCase().includes(query)
    return matchesCategory && matchesSearch
  }), [category, search])

  const labels = isArabic ? {
    title: 'التأمل واليقظة الذهنية',
    subtitle: 'خذ لحظة لنفسك. اختر جلسة هادئة وشاهدها داخل التطبيق.',
    search: 'ابحث عن جلسة تأمل...',
    all: 'الكل',
    mindfulness: 'اليقظة الذهنية',
    stress: 'تخفيف التوتر',
    sleep: 'النوم والاسترخاء',
    now: 'جلسة التأمل المختارة',
    choose: 'اختر جلسة لبدء المشاهدة',
    watch: 'شاهد على يوتيوب',
    empty: 'لا توجد جلسات مطابقة لبحثك.',
    note: 'تُعرض الفيديوهات عبر مشغّل YouTube الرسمي ومن قنوات أصحابها. قد تظهر إعلانات YouTube. المشاهدة المجانية لا تعني السماح بتنزيل الفيديو أو إعادة نشره.',
    stop: 'إذا شعرت بعدم الارتياح، أوقف الجلسة وافتح عينيك. هذه الممارسات للتوعية والعافية وليست بديلاً عن الرعاية المهنية.'
  } : {
    title: 'Meditation & Mindfulness',
    subtitle: 'Take a moment for yourself. Choose a calming session and watch it right here.',
    search: 'Search meditation sessions...',
    all: 'All sessions',
    mindfulness: 'Mindfulness',
    stress: 'Stress relief',
    sleep: 'Sleep & relaxation',
    now: 'Now playing',
    choose: 'Choose a session to begin',
    watch: 'Watch on YouTube',
    empty: 'No sessions match your search.',
    note: 'Videos play through the official YouTube player and remain hosted by their creators. YouTube ads may appear. Free viewing does not grant permission to download or re-upload videos.',
    stop: 'If a practice feels uncomfortable, stop and open your eyes. These sessions support general wellbeing and do not replace professional care.'
  }

  const categoryLabel = name => ({
    'All': labels.all,
    'Mindfulness': labels.mindfulness,
    'Stress relief': labels.stress,
    'Sleep & relaxation': labels.sleep
  }[name])

  return (
    <div className="meditation-videos-page" dir={isArabic ? 'rtl' : 'ltr'}>
      <header className="meditation-hero">
        <span className="meditation-eyebrow">FIND YOUR INNER PEACE</span>
        <h1>{labels.title}</h1>
        <p>{labels.subtitle}</p>
      </header>

      <section className="meditation-player-section" aria-label={labels.now}>
        <div className="meditation-section-heading">
          <div>
            <span className="meditation-kicker">{labels.now}</span>
            <h2>{activeVideo.title}</h2>
            <p>{activeVideo.creator} · {activeVideo.duration}</p>
          </div>
          <a href={activeVideo.source} target="_blank" rel="noreferrer" className="meditation-youtube-link">
            <ExternalLink size={16} /> {labels.watch}
          </a>
        </div>
        <div className="meditation-video-frame">
          <iframe
            key={activeVideo.id}
            src={`https://www.youtube-nocookie.com/embed/${activeVideo.id}?rel=0`}
            title={activeVideo.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
        <p className="meditation-video-description">{activeVideo.description}</p>
      </section>

      <section className="meditation-library">
        <div className="meditation-library-heading">
          <div>
            <span className="meditation-kicker">YOUR QUIET SPACE</span>
            <h2>{isArabic ? 'استكشف الجلسات' : 'Explore sessions'}</h2>
          </div>
          <label className="meditation-search">
            <Search size={18} />
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder={labels.search} />
          </label>
        </div>

        <div className="meditation-filters" role="group" aria-label="Filter meditation sessions">
          {categories.map(item => {
            const Icon = item.icon
            return (
              <button
                key={item.name}
                type="button"
                className={category === item.name ? 'meditation-filter active' : 'meditation-filter'}
                onClick={() => setCategory(item.name)}
              >
                <Icon size={16} /> {categoryLabel(item.name)}
              </button>
            )
          })}
        </div>

        {visibleVideos.length ? (
          <div className="meditation-video-grid">
            {visibleVideos.map(video => (
              <button
                type="button"
                key={video.id}
                className={activeVideo.id === video.id ? 'meditation-video-card selected' : 'meditation-video-card'}
                onClick={() => {
                  setActiveVideo(video)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              >
                <span className="meditation-card-art"><PlayCircle size={42} /></span>
                <span className="meditation-card-meta">{video.category} · {video.duration}</span>
                <strong>{video.title}</strong>
                <span className="meditation-card-creator">{video.creator}</span>
              </button>
            ))}
          </div>
        ) : <p className="meditation-empty">{labels.empty}</p>}
      </section>

      <aside className="meditation-notice">
        <strong>{isArabic ? 'ملاحظة حول حقوق الفيديو' : 'About video access'}</strong>
        <p>{labels.note}</p>
      </aside>
      <p className="meditation-safety-note">{labels.stop}</p>
    </div>
  )
}
