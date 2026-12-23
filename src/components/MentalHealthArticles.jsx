import React, { useMemo, useState } from 'react'
import { ArrowLeft, BookOpen, Clock3, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import './MentalHealthArticles.css'

const articles = [
  {
    id: 'mental-health-basics',
    category: 'Foundations',
    minutes: 4,
    title: 'Mental health is part of everyday health',
    summary: 'Mental health is more than the absence of illness. It includes our emotional, psychological and social well-being, and can change throughout life.',
    sections: [
      ['A whole-person view', 'Mental well-being can influence how we handle stress, connect with others, learn, work and make decisions. It is shaped by personal, family, community and wider social circumstances.'],
      ['Small ways to support well-being', 'Make room for rest, meaningful activity and connection. Notice changes in how you feel, and reach out to someone you trust when things become difficult. There is no single routine that works for everyone.'],
      ['When to seek support', 'If changes in mood, thoughts or behaviour persist, feel overwhelming, or interfere with daily life, consider speaking with a qualified health professional. Asking for help is a positive step.']
    ],
    source: 'World Health Organization — Mental health',
    url: 'https://www.who.int/news-room/fact-sheets/detail/mental-health-strengthening-our-response'
  },
  {
    id: 'understanding-stress',
    category: 'Stress & anxiety',
    minutes: 5,
    title: 'Understanding stress and finding ways to cope',
    summary: 'Stress is a natural response to challenges. Learning to notice its signs can help you choose practical ways to respond.',
    sections: [
      ['How stress can show up', 'Stress may affect emotions, concentration, sleep and the body. People can experience it differently, and a stressful response does not mean you have failed.'],
      ['Try a few steadying habits', 'A regular daily rhythm, enough sleep, movement, balanced meals and time with supportive people can help. You might also try a short grounding exercise: notice your feet on the floor and name a few things you can see around you.'],
      ['Get extra help when needed', 'If stress feels unmanageable or is affecting everyday activities, speak with a trusted health-care provider or another trusted person.']
    ],
    source: 'World Health Organization — Stress: questions and answers',
    url: 'https://www.who.int/news-room/questions-and-answers/item/stress'
  },
  {
    id: 'anxiety-awareness',
    category: 'Stress & anxiety',
    minutes: 5,
    title: 'Anxiety: when worry needs attention',
    summary: 'Feeling anxious sometimes is part of life. Anxiety that is intense, persistent or disruptive deserves care and support.',
    sections: [
      ['Anxiety is not a character flaw', 'Anxiety can involve worry or fear alongside physical tension and changes in thoughts or behaviour. An anxiety disorder is more than occasional everyday worry and can interfere with daily life.'],
      ['Supportive steps', 'Gentle movement, regular sleep and meals, slow breathing and mindfulness may support well-being. These practices are not a substitute for treatment when symptoms are significant.'],
      ['Treatment is available', 'Psychological therapies can help people develop ways to respond to anxiety. A qualified professional can discuss options suited to an individual’s needs.']
    ],
    source: 'World Health Organization — Anxiety disorders',
    url: 'https://www.who.int/news-room/fact-sheets/detail/anxiety-disorders'
  },
  {
    id: 'depression-awareness',
    category: 'Mood & depression',
    minutes: 5,
    title: 'Depression is more than a bad day',
    summary: 'Depression is a common and treatable mental health condition. Understanding it can make it easier to seek support without shame.',
    sections: [
      ['Recognising the difference', 'Depression is different from ordinary mood changes. It can involve persistent low mood or loss of interest or pleasure, and may affect relationships, work, study and daily routines.'],
      ['You do not have to manage it alone', 'Treatments are available, including psychological therapies and, in some cases, medication prescribed by a health professional. The right care depends on the person and their circumstances.'],
      ['A first step', 'Consider telling someone you trust what has been happening and arranging a conversation with a health-care provider. Support from others can matter while you explore care.']
    ],
    source: 'World Health Organization — Depressive disorder (depression)',
    url: 'https://www.who.int/news-room/fact-sheets/detail/depression'
  },
  {
    id: 'self-care',
    category: 'Self-care',
    minutes: 4,
    title: 'Self-care that fits real life',
    summary: 'Self-care does not need to be expensive or perfect. Small, realistic actions can support well-being alongside professional care when needed.',
    sections: [
      ['Start with what is manageable', 'Choose one small action that feels realistic today: step outside, stretch, prepare a meal, take a screen break or make time for a calming activity.'],
      ['Stay connected', 'A message or conversation with a trusted person can help you feel less alone. Let people know what kind of support would be useful.'],
      ['Be flexible and kind to yourself', 'Needs change from day to day. If a routine is not working, adjust it rather than treating it as a failure. Self-care supports health; it is not a replacement for professional assessment or treatment.']
    ],
    source: 'World Health Organization — Mental well-being resources for the public',
    url: 'https://www.who.int/news-room/feature-stories/mental-well-being-resources-for-the-public'
  }
]

const categories = ['All', ...new Set(articles.map(article => article.category))]

export default function MentalHealthArticles() {
  const { i18n } = useTranslation()
  const isArabic = i18n.language?.startsWith('ar')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [selected, setSelected] = useState(null)
  const labels = isArabic
    ? { eyebrow: 'التثقيف بالصحة النفسية', title: 'مقالات الصحة النفسية', subtitle: 'معلومات موثوقة تساعدك على فهم صحتك النفسية والعناية بها.', search: 'ابحث في المقالات...', all: 'الكل', read: 'اقرأ المقال', back: 'العودة إلى المقالات', min: 'دقائق قراءة', source: 'المصدر الموثوق', note: 'هذه المقالات للتوعية فقط وليست تشخيصاً أو بديلاً عن الرعاية المهنية.', empty: 'لا توجد مقالات تطابق بحثك.' }
    : { eyebrow: 'MENTAL HEALTH AWARENESS', title: 'Learn, understand, feel supported', subtitle: 'Friendly, evidence-informed reading to help you understand mental health and find supportive next steps.', search: 'Search articles...', all: 'All', read: 'Read article', back: 'Back to articles', min: 'min read', source: 'Trusted source', note: 'These articles are for education, not diagnosis or a substitute for professional care.', empty: 'No articles match your search.' }

  const visibleArticles = useMemo(() => articles.filter(article => {
    const matchesCategory = category === 'All' || article.category === category
    const term = query.trim().toLowerCase()
    const matchesQuery = !term || [article.title, article.summary, article.category].join(' ').toLowerCase().includes(term)
    return matchesCategory && matchesQuery
  }), [category, query])

  return (
    <main className="mental-articles-page" dir={isArabic ? 'rtl' : 'ltr'}>
      <header className="mental-articles-hero">
        <div className="mental-articles-icon"><BookOpen size={25} /></div>
        <p className="mental-articles-eyebrow">{labels.eyebrow}</p>
        <h1>{selected ? selected.title : labels.title}</h1>
        <p className="mental-articles-subtitle">{selected ? selected.summary : labels.subtitle}</p>
      </header>

      {selected ? (
        <article className="mental-article-reader">
          <button className="mental-article-back" onClick={() => setSelected(null)}><ArrowLeft size={17} /> {labels.back}</button>
          <div className="mental-article-meta"><span>{selected.category}</span><span><Clock3 size={14} /> {selected.minutes} {labels.min}</span></div>
          {selected.sections.map(([heading, body]) => <section key={heading}><h2>{heading}</h2><p>{body}</p></section>)}
          <div className="mental-article-source"><strong>{labels.source}</strong><a href={selected.url} target="_blank" rel="noreferrer">{selected.source} ↗</a></div>
          <p className="mental-article-disclaimer">{labels.note}</p>
        </article>
      ) : (
        <>
          <div className="mental-articles-tools">
            <label className="mental-articles-search"><Search size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder={labels.search} /></label>
            <div className="mental-articles-categories">
              {categories.map(item => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item === 'All' ? labels.all : item}</button>)}
            </div>
          </div>
          <section className="mental-articles-grid" aria-live="polite">
            {visibleArticles.length ? visibleArticles.map(article => (
              <article className="mental-article-card" key={article.id}>
                <div className="mental-article-card-top"><span>{article.category}</span><span><Clock3 size={13} /> {article.minutes} {labels.min}</span></div>
                <h2>{article.title}</h2>
                <p>{article.summary}</p>
                <button onClick={() => setSelected(article)}>{labels.read} <span aria-hidden="true">→</span></button>
              </article>
            )) : <p className="mental-articles-empty">{labels.empty}</p>}
          </section>
          <p className="mental-article-disclaimer">{labels.note}</p>
        </>
      )}
    </main>
  )
}
