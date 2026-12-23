import React, { useMemo, useState } from 'react'
import { Activity, Search, ExternalLink, PlayCircle, HeartPulse, Dumbbell, Footprints, StretchHorizontal } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import './PhysicalExerciseVideos.css'

const workouts = [
  { id:'DWen1FGLoxc', title:'10 Minute Low Impact Workout', creator:'Lucy Wyndham-Read', duration:'10 min', level:'Beginner', category:'Low impact', description:'Standing, no-jumping cardio with no equipment. Move at a comfortable pace and pause whenever needed.', source:'https://www.youtube.com/watch?v=DWen1FGLoxc' },
  { id:'UoC_O3HzsH0', title:'10 Min Bodyweight Workout', creator:'Fraser Wilson', duration:'10 min', level:'Beginner / intermediate', category:'Full body', description:'A no-equipment full-body bodyweight workout. Modify movements and take extra rests as needed.', source:'https://www.youtube.com/watch?v=UoC_O3HzsH0' },
  { id:'a44ayeoSfKM', title:'Aerobics for Beginners', creator:'NHS', duration:'45 min', level:'Beginner', category:'Cardio', description:'An introductory aerobic class listed in NHS fitness video resources. Start gently and take breaks.', source:'https://www.youtube.com/watch?v=a44ayeoSfKM' },
  { id:'KF6Z1udGnf4', title:'Wake Up Workout', creator:'NHS', duration:'Guided session', level:'Beginner', category:'Gentle movement', description:'A free wake-up workout linked from NHS fitness resources to help you get moving.', source:'https://www.youtube.com/watch?v=KF6Z1udGnf4' },
  { id:'O5YX5xg8Seg', title:'10 Minute Living Room Workout', creator:'British Heart Foundation', duration:'10 min', level:'Beginner', category:'Full body', description:'A short at-home workout from the British Heart Foundation. Adapt the movements to your comfort.', source:'https://www.youtube.com/watch?v=O5YX5xg8Seg' }
]

const filters = ['All','Low impact','Full body','Cardio','Gentle movement']

export default function PhysicalExerciseVideos() {
  const { i18n } = useTranslation()
  const ar = i18n.language?.startsWith('ar')
  const [search,setSearch] = useState('')
  const [filter,setFilter] = useState('All')
  const [active,setActive] = useState(workouts[0])
  const text = ar ? {
    eyebrow:'الحركة والنشاط البدني', title:'فيديوهات التمارين الرياضية', intro:'اختر تمريناً منزلياً واتبع الفيديو بالوتيرة التي تناسبك.',
    search:'ابحث عن تمرين...', all:'الكل', low:'حركة منخفضة التأثير', full:'تمارين الجسم بالكامل', cardio:'تمارين القلب', gentle:'حركة لطيفة',
    playing:'الفيديو المختار', watch:'شاهد على يوتيوب', level:'المستوى', empty:'لا توجد تمارين تطابق بحثك.',
    note:'تُعرض الفيديوهات عبر مشغّل YouTube الرسمي ومن قنوات أصحابها. قد تظهر إعلانات. المشاهدة المجانية لا تمنح حق تنزيل الفيديو أو إعادة نشره.',
    safety:'ابدأ بلطف، وأخلِ مساحة آمنة حولك. توقف إذا شعرت بألم أو دوخة أو ضيق نفس غير معتاد. إذا كنت تعاني من حالة صحية أو إصابة أو كنت حاملاً، فاستشر مختصاً صحياً حول التمارين المناسبة لك.'
  } : {
    eyebrow:'MOVE YOUR BODY', title:'Physical Exercise Videos', intro:'Choose a home workout and follow along at a pace that feels right for you.',
    search:'Search workouts...', all:'All', low:'Low impact', full:'Full body', cardio:'Cardio', gentle:'Gentle movement',
    playing:'Selected workout', watch:'Watch on YouTube', level:'Level', empty:'No workouts match your search.',
    note:'Videos play through the official YouTube player and remain hosted by their creators. YouTube ads may appear. Free viewing does not grant permission to download or re-upload videos.',
    safety:'Start gently and clear a safe space around you. Stop if you feel pain, dizziness or unusual shortness of breath. If you have a health condition, injury, or are pregnant, ask a health professional which activities are appropriate for you.'
  }
  const filterLabel = value => ({'All':text.all,'Low impact':text.low,'Full body':text.full,'Cardio':text.cardio,'Gentle movement':text.gentle}[value])
  const visible = useMemo(() => workouts.filter(w => (filter==='All'||w.category===filter) && (!search.trim() || [w.title,w.creator,w.description,w.category].join(' ').toLowerCase().includes(search.trim().toLowerCase()))),[filter,search])
  return <main className="physical-videos-page" dir={ar?'rtl':'ltr'}>
    <header className="physical-videos-hero">
      <span className="physical-videos-icon"><Activity size={26}/></span>
      <p>{text.eyebrow}</p><h1>{text.title}</h1><div>{text.intro}</div>
    </header>
    <section className="physical-featured">
      <div className="physical-featured-head"><div><small>{text.playing}</small><h2>{active.title}</h2><p>{active.creator} · {active.duration} · {text.level}: {active.level}</p></div>
        <a href={active.source} target="_blank" rel="noreferrer"><ExternalLink size={16}/>{text.watch}</a></div>
      <div className="physical-player"><iframe key={active.id} src={`https://www.youtube-nocookie.com/embed/${active.id}?rel=0`} title={active.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div>
      <p className="physical-description">{active.description}</p>
    </section>
    <section className="physical-library">
      <div className="physical-library-head"><div><small>{ar?'اختر تمرينك':'FIND YOUR WORKOUT'}</small><h2>{ar?'استكشف التمارين':'Explore workouts'}</h2></div>
        <label className="physical-search"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={text.search}/></label></div>
      <div className="physical-filters">{filters.map(f=><button type="button" key={f} className={filter===f?'active':''} onClick={()=>setFilter(f)}>{filterLabel(f)}</button>)}</div>
      {visible.length ? <div className="physical-grid">{visible.map(w=><button type="button" key={w.id} onClick={()=>{setActive(w);window.scrollTo({top:0,behavior:'smooth'})}} className={active.id===w.id?'physical-card selected':'physical-card'}>
        <span className="physical-card-art"><PlayCircle size={42}/></span><span className="physical-card-meta">{w.category} · {w.duration}</span><strong>{w.title}</strong><span className="physical-card-creator">{w.creator} · {w.level}</span></button>)}</div> : <p>{text.empty}</p>}
    </section>
    <aside className="physical-notice"><strong>{ar?'معلومات الفيديو':'About these videos'}</strong><p>{text.note}</p></aside>
    <p className="physical-safety">{text.safety}</p>
  </main>
}
