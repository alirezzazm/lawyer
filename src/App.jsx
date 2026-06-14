import { useEffect, useState } from 'react'
import Icon from './components/Icon.jsx'
import { Reveal, Counter, motion } from './components/motion.jsx'
import { fetchContent } from './api.js'

const NAV = [
  ['#about', 'درباره من'],
  ['#expertise', 'حوزه‌های تخصصی'],
  ['#experience', 'سوابق'],
  ['#cases', 'پرونده‌ها'],
  ['#contact', 'تماس'],
]

function Navbar({ brand }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <header className={`nav${scrolled ? ' scrolled' : ''}`}>
      <div className="container nav__inner">
        <a href="#hero" className="brand">
          <span className="brand__mark"><Icon name="scale" size={22} /></span>
          <span>{brand}</span>
        </a>
        <nav className={`nav__links${open ? ' open' : ''}`} onClick={() => setOpen(false)}>
          {NAV.map(([href, label]) => (
            <a key={href} href={href}>{label}</a>
          ))}
        </nav>
        <a href="#contact" className="btn btn--gold nav__cta">رزرو مشاوره</a>
        <button className="nav__toggle" aria-label="منو" onClick={() => setOpen((o) => !o)}>
          <span /><span /><span />
        </button>
      </div>
    </header>
  )
}

function Hero({ hero }) {
  return (
    <section className="hero" id="hero">
      <div className="hero__bg" aria-hidden="true" />
      <div className="container hero__inner">
        <motion.div
          className="hero__content"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <span className="eyebrow">{hero.eyebrow}</span>
          <h1 className="hero__title">{hero.name}</h1>
          <p className="hero__lead">{hero.lead}</p>
          <div className="hero__actions">
            <a href="#contact" className="btn btn--gold">دریافت وقت مشاوره</a>
            <a href="#cases" className="btn btn--ghost">مشاهده‌ی پرونده‌ها</a>
          </div>
          <ul className="hero__stats">
            {hero.stats.map((s, i) => (
              <li key={i}><Counter to={Number(s.value)} /><span>{s.label}</span></li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          className="hero__emblem"
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2, ease: 'easeOut' }}
        >
          <div className="emblem">
            <motion.div className="emblem__ring" animate={{ rotate: 360 }} transition={{ duration: 26, repeat: Infinity, ease: 'linear' }} />
            <motion.div className="emblem__ring emblem__ring--2" animate={{ rotate: -360 }} transition={{ duration: 18, repeat: Infinity, ease: 'linear' }} />
            <Icon name="scale" size={120} className="emblem__scale" />
          </div>
        </motion.div>
      </div>
      <a href="#about" className="hero__scroll" aria-label="ادامه"><span /></a>
    </section>
  )
}

function SectionHead({ eyebrow, title, sub, light }) {
  return (
    <Reveal className={`section__head${light ? ' section__head--light' : ''}`}>
      <span className="section__eyebrow">{eyebrow}</span>
      <h2 className="section__title">{title}</h2>
      {sub && <p className="section__sub">{sub}</p>}
    </Reveal>
  )
}

export default function App() {
  const [content, setContent] = useState(null)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    fetchContent().then(setContent)
  }, [])

  if (!content) {
    return <div className="page-loader"><Icon name="scale" size={48} /></div>
  }

  const { hero, about, expertise, timeline, cases, quotes, contact } = content

  return (
    <>
      <Navbar brand={content.brand} />
      <Hero hero={hero} />

      {/* Trust bar */}
      <div className="trustbar">
        <div className="container trustbar__inner">
          {content.trustbar.map((t, i) => (
            <span key={i} className="trustbar__item">
              {t}
              {i < content.trustbar.length - 1 && <span className="trustbar__sep">·</span>}
            </span>
          ))}
        </div>
      </div>

      {/* About */}
      <section className="section" id="about">
        <div className="container about">
          <Reveal className="about__photo">
            <div className="photo-frame">
              {about.photo ? (
                <img src={about.photo} alt="وکیل" className="photo-frame__img" />
              ) : (
                <div className="photo-frame__inner">
                  <Icon name="user" size={90} stroke={1.4} />
                  <span className="photo-frame__hint">تصویر وکیل</span>
                </div>
              )}
              <span className="photo-frame__badge"><Icon name="shield" size={18} /></span>
            </div>
          </Reveal>
          <Reveal className="about__text" delay={0.1}>
            <span className="section__eyebrow">درباره من</span>
            <h2 className="section__title">{about.title}</h2>
            {about.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
            <ul className="about__points">
              {about.points.map((t) => (
                <li key={t}><Icon name="check" size={20} stroke={2} /> {t}</li>
              ))}
            </ul>
            <a href="#contact" className="btn btn--dark">گفت‌وگوی اولیه</a>
          </Reveal>
        </div>
      </section>

      {/* Expertise */}
      <section className="section section--soft" id="expertise">
        <div className="container">
          <SectionHead eyebrow="حوزه‌های تخصصی" title="خدمات حقوقی تخصصی" sub="در هر یک از حوزه‌های زیر، با تسلط کامل بر قوانین روز در کنار شما هستم." />
          <div className="cards">
            {expertise.map((c, i) => (
              <Reveal key={i} className="card" delay={(i % 3) * 0.1}>
                <span className="card__icon"><Icon name={c.icon} size={26} /></span>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Experience */}
      <section className="section" id="experience">
        <div className="container">
          <SectionHead eyebrow="سوابق حرفه‌ای و تحصیلی" title="مسیری از تجربه و دانش" />
          <div className="timeline">
            {timeline.map((t, i) => (
              <Reveal key={i} className="tl-item" delay={i * 0.08}>
                <span className="tl-dot" />
                <span className="tl-year">{t.year}</span>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Cases */}
      <section className="section section--dark" id="cases">
        <div className="container">
          <SectionHead light eyebrow="نمونه دستاوردها" title="نتایجی که برای موکلان رقم خورد" />
          <div className="cases">
            {cases.map((c, i) => (
              <Reveal key={i} className="case" delay={(i % 3) * 0.1}>
                <span className="case__tag">{c.tag}</span>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section section--soft" id="testimonials">
        <div className="container">
          <SectionHead eyebrow="نظر موکلان" title="اعتمادی که ساخته‌ایم" />
          <div className="quotes">
            {quotes.map((q, i) => (
              <Reveal key={i} as="figure" className="quote" delay={(i % 3) * 0.1}>
                <Icon name="quote" size={30} className="quote__mark" />
                <blockquote>{q.text}</blockquote>
                <figcaption>{q.who}</figcaption>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="section" id="contact">
        <div className="container contact">
          <Reveal className="contact__info">
            <span className="section__eyebrow">تماس و مشاوره</span>
            <h2 className="section__title">{contact.title}</h2>
            <p>{contact.intro}</p>
            <ul className="contact__list">
              <li><span className="contact__ic"><Icon name="phone" size={20} /></span> {contact.phone}</li>
              <li><span className="contact__ic"><Icon name="mail" size={20} /></span> {contact.email}</li>
              <li><span className="contact__ic"><Icon name="pin" size={20} /></span> {contact.address}</li>
              <li><span className="contact__ic"><Icon name="clock" size={20} /></span> {contact.hours}</li>
            </ul>
          </Reveal>
          <Reveal as="form" className="contact__form" delay={0.1} onSubmit={(e) => { e.preventDefault(); setSent(true); e.target.reset() }}>
            <div className="field">
              <label htmlFor="name">نام و نام خانوادگی</label>
              <input id="name" type="text" placeholder="نام شما" required />
            </div>
            <div className="field">
              <label htmlFor="phone">شماره تماس</label>
              <input id="phone" type="tel" placeholder="۰۹۱۲ ..." required />
            </div>
            <div className="field">
              <label htmlFor="subject">موضوع پرونده</label>
              <select id="subject">
                <option>کیفری</option><option>حقوقی و ملکی</option><option>تجاری و شرکت‌ها</option><option>خانواده</option><option>سایر</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="message">شرح مختصر</label>
              <textarea id="message" rows={4} placeholder="به‌اختصار درباره‌ی موضوع بنویسید..." />
            </div>
            <button type="submit" className="btn btn--gold btn--block">{sent ? 'ارسال شد ✓' : 'ارسال درخواست مشاوره'}</button>
            {sent && <p className="form-note">درخواست شما ثبت شد. به‌زودی با شما تماس می‌گیریم. ✅</p>}
          </Reveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer__inner">
          <div className="footer__brand">
            <span className="brand__mark"><Icon name="scale" size={20} /></span>
            {content.footerBrand}
          </div>
          <p className="footer__copy">{content.footerCopy}</p>
        </div>
      </footer>
    </>
  )
}
