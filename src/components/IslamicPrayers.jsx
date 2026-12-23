import React, { useMemo, useState } from 'react'
import { BookHeart, Search, Copy, Check, Heart } from 'lucide-react'
import './IslamicPrayers.css'

const duas = [
  {
    id: 'ease',
    category: 'peace',
    title: 'For ease and calm',
    titleAr: 'للتيسير والطمأنينة',
    arabic: 'رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي',
    transliteration: 'Rabbi ishrah li sadri, wa yassir li amri.',
    meaning: 'My Lord, expand for me my breast and ease for me my task.',
    source: 'Qur’an 20:25–26'
  },
  {
    id: 'anxiety',
    category: 'peace',
    title: 'When feeling worried or sad',
    titleAr: 'عند الشعور بالهم أو الحزن',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',
    transliteration: 'Allahumma inni a‘udhu bika minal-hammi wal-hazan, wal-‘ajzi wal-kasal, wal-bukhli wal-jubn, wa dala‘id-dayni wa ghalabatir-rijal.',
    meaning: 'O Allah, I seek refuge in You from worry and grief, incapacity and laziness, miserliness and cowardice, the burden of debt and being overpowered by people.',
    source: 'Sahih al-Bukhari 6369'
  },
  {
    id: 'mercy',
    category: 'forgiveness',
    title: 'A prayer for mercy and forgiveness',
    titleAr: 'دعاء للرحمة والمغفرة',
    arabic: 'رَبَّنَا ظَلَمْنَا أَنْفُسَنَا وَإِنْ لَمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ',
    transliteration: 'Rabbana zalamna anfusana wa in lam taghfir lana wa tarhamna lanakunanna minal-khasirin.',
    meaning: 'Our Lord, we have wronged ourselves, and if You do not forgive us and have mercy upon us, we will surely be among the losers.',
    source: 'Qur’an 7:23'
  },
  {
    id: 'steadfast',
    category: 'guidance',
    title: 'For a steady heart',
    titleAr: 'لثبات القلب',
    arabic: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ الْوَهَّابُ',
    transliteration: 'Rabbana la tuzigh qulubana ba‘da idh hadaytana wa hab lana min ladunka rahmah, innaka antal-Wahhab.',
    meaning: 'Our Lord, let not our hearts deviate after You have guided us and grant us from Yourself mercy. Indeed, You are the Bestower.',
    source: 'Qur’an 3:8'
  },
  {
    id: 'distress',
    category: 'peace',
    title: 'The supplication of Prophet Yunus',
    titleAr: 'دعاء نبي الله يونس',
    arabic: 'لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
    transliteration: 'La ilaha illa Anta, subhanaka, inni kuntu minaz-zalimin.',
    meaning: 'There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.',
    source: 'Qur’an 21:87'
  },
  {
    id: 'good',
    category: 'guidance',
    title: 'For goodness in this life and the next',
    titleAr: 'لخير الدنيا والآخرة',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    transliteration: 'Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina ‘adhaban-nar.',
    meaning: 'Our Lord, give us good in this world and good in the Hereafter and protect us from the punishment of the Fire.',
    source: 'Qur’an 2:201'
  }
]

const labels = {
  en: {
    eyebrow: 'SPIRITUAL WELLBEING',
    title: 'Islamic prayers & duaa',
    intro: 'A quiet space to read, reflect, and make duaa. Turn to Allah in gratitude, hope, and times of difficulty.',
    search: 'Search prayers or meanings…',
    all: 'All duaa',
    peace: 'Peace & comfort',
    guidance: 'Guidance',
    forgiveness: 'Forgiveness',
    arabic: 'Arabic',
    transliteration: 'Transliteration',
    meaning: 'Meaning',
    copy: 'Copy duaa',
    copied: 'Copied',
    source: 'Reference',
    noteTitle: 'A gentle reminder',
    note: 'Duaa is personal. You can also speak to Allah in your own words and language. These selections are for reflection and are not a substitute for mental-health care or support.',
    empty: 'No duaa found. Try another search.'
  },
  ar: {
    eyebrow: 'العافية الروحية',
    title: 'الأدعية والأذكار',
    intro: 'مساحة هادئة للقراءة والتأمل والدعاء. توجّه إلى الله بالشكر والرجاء وفي أوقات الشدة.',
    search: 'ابحث في الأدعية أو المعاني…',
    all: 'كل الأدعية',
    peace: 'السكينة والراحة',
    guidance: 'الهداية',
    forgiveness: 'المغفرة',
    arabic: 'الدعاء',
    transliteration: 'النطق بالحروف اللاتينية',
    meaning: 'المعنى',
    copy: 'نسخ الدعاء',
    copied: 'تم النسخ',
    source: 'المصدر',
    noteTitle: 'تذكير لطيف',
    note: 'الدعاء صلة شخصية بالله. يمكنك مناجاة الله بكلماتك ولغتك. هذه الأدعية للتأمل ولا تغني عن الرعاية أو الدعم المتخصص للصحة النفسية.',
    empty: 'لم يتم العثور على دعاء. جرّب البحث بكلمات أخرى.'
  }
}

export default function IslamicPrayers() {
  const [language, setLanguage] = useState('en')
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [copied, setCopied] = useState('')
  const t = labels[language]
  const isArabic = language === 'ar'

  const filtered = useMemo(() => duas.filter((dua) => {
    const matchesCategory = category === 'all' || dua.category === category
    const haystack = [dua.title, dua.titleAr, dua.arabic, dua.transliteration, dua.meaning, dua.source].join(' ').toLowerCase()
    return matchesCategory && haystack.includes(query.toLowerCase())
  }), [category, query])

  const copyDua = async (dua) => {
    const text = [dua.arabic, dua.transliteration, dua.meaning, dua.source].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(dua.id)
      window.setTimeout(() => setCopied(''), 1800)
    } catch {
      setCopied('')
    }
  }

  return (
    <main className="islamic-page" dir={isArabic ? 'rtl' : 'ltr'}>
      <section className="islamic-hero">
        <div className="islamic-hero-icon"><BookHeart size={30} /></div>
        <p className="islamic-eyebrow">{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
        <div className="islamic-language">
          <button className={language === 'en' ? 'active' : ''} onClick={() => setLanguage('en')}>English</button>
          <button className={language === 'ar' ? 'active' : ''} onClick={() => setLanguage('ar')}>العربية</button>
        </div>
      </section>

      <section className="islamic-tools" aria-label="Search and filter duaa">
        <label className="islamic-search">
          <Search size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} />
        </label>
        <div className="islamic-filters">
          {['all', 'peace', 'guidance', 'forgiveness'].map((item) => (
            <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{t[item] || t.all}</button>
          ))}
        </div>
      </section>

      <section className="islamic-dua-list">
        {filtered.length ? filtered.map((dua) => (
          <article className="islamic-dua-card" key={dua.id}>
            <div className="islamic-dua-heading">
              <span className="islamic-heart"><Heart size={17} /></span>
              <h2>{isArabic ? dua.titleAr : dua.title}</h2>
            </div>
            <p className="islamic-arabic" lang="ar" dir="rtl">{dua.arabic}</p>
            <div className="islamic-detail">
              <h3>{t.transliteration}</h3>
              <p dir="ltr">{dua.transliteration}</p>
            </div>
            <div className="islamic-detail">
              <h3>{t.meaning}</h3>
              <p>{dua.meaning}</p>
            </div>
            <footer className="islamic-card-footer">
              <span>{t.source}: {dua.source}</span>
              <button onClick={() => copyDua(dua)}><span>{copied === dua.id ? <Check size={16} /> : <Copy size={16} />}</span>{copied === dua.id ? t.copied : t.copy}</button>
            </footer>
          </article>
        )) : <p className="islamic-empty">{t.empty}</p>}
      </section>

      <aside className="islamic-reminder">
        <h2>{t.noteTitle}</h2>
        <p>{t.note}</p>
      </aside>
    </main>
  )
}
