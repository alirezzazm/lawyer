import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from './components/Icon.jsx'
import { fetchContent, login, saveContent, resetContent, getToken, clearToken } from './api.js'

const ICON_OPTIONS = ['gavel', 'doc', 'briefcase', 'heart', 'globe', 'scale', 'shield', 'user', 'check']

/* ---------- small inputs ---------- */
function Field({ label, value, onChange, type = 'text', textarea, rows = 3 }) {
  return (
    <label className="adm-field">
      <span>{label}</span>
      {textarea ? (
        <textarea rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  )
}

/* ---------- login screen ---------- */
function LoginScreen({ onDone }) {
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setErr('')
    try { await login(pw); onDone() }
    catch { setErr('رمز عبور اشتباه است') }
    finally { setBusy(false) }
  }
  return (
    <div className="adm-login">
      <form onSubmit={submit} className="adm-login__card">
        <span className="adm-login__mark"><Icon name="scale" size={30} /></span>
        <h1>ورود به پنل مدیریت</h1>
        <p>برای ویرایش محتوای سایت وارد شوید.</p>
        <input type="password" placeholder="رمز عبور" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
        {err && <span className="adm-login__err">{err}</span>}
        <button className="btn btn--gold btn--block" disabled={busy}>{busy ? '...' : 'ورود'}</button>
        <Link to="/" className="adm-login__back">بازگشت به سایت →</Link>
        <small className="adm-login__hint">رمز پیش‌فرض: admin123</small>
      </form>
    </div>
  )
}

/* ---------- generic array section ---------- */
function ArrayEditor({ title, items, fields, onChange, blank }) {
  const setItem = (i, key, val) => {
    const next = items.map((it, idx) => (idx === i ? { ...it, [key]: val } : it))
    onChange(next)
  }
  const add = () => onChange([...items, { ...blank }])
  const remove = (i) => onChange(items.filter((_, idx) => idx !== i))
  const move = (i, dir) => {
    const j = i + dir
    if (j < 0 || j >= items.length) return
    const next = [...items]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  return (
    <div className="adm-card">
      <div className="adm-card__head"><h3>{title}</h3><button className="adm-add" onClick={add}>+ افزودن</button></div>
      {items.map((it, i) => (
        <div className="adm-item" key={i}>
          <div className="adm-item__bar">
            <span>#{i + 1}</span>
            <div className="adm-item__tools">
              <button onClick={() => move(i, -1)} title="بالا">↑</button>
              <button onClick={() => move(i, 1)} title="پایین">↓</button>
              <button onClick={() => remove(i)} className="adm-del" title="حذف">حذف</button>
            </div>
          </div>
          {fields.map((f) => (
            f.type === 'icon' ? (
              <label className="adm-field" key={f.key}>
                <span>{f.label}</span>
                <select value={it[f.key]} onChange={(e) => setItem(i, f.key, e.target.value)}>
                  {ICON_OPTIONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                </select>
              </label>
            ) : (
              <Field key={f.key} label={f.label} value={it[f.key] ?? ''} textarea={f.textarea} rows={f.rows}
                onChange={(v) => setItem(i, f.key, v)} />
            )
          ))}
        </div>
      ))}
      {items.length === 0 && <p className="adm-empty">موردی وجود ندارد.</p>}
    </div>
  )
}

/* ---------- string-list editor (trustbar, about points) ---------- */
function ListEditor({ title, items, onChange, placeholder }) {
  return (
    <div className="adm-card">
      <div className="adm-card__head"><h3>{title}</h3><button className="adm-add" onClick={() => onChange([...items, ''])}>+ افزودن</button></div>
      {items.map((v, i) => (
        <div className="adm-row" key={i}>
          <input value={v} placeholder={placeholder} onChange={(e) => onChange(items.map((x, idx) => idx === i ? e.target.value : x))} />
          <button className="adm-del" onClick={() => onChange(items.filter((_, idx) => idx !== i))}>حذف</button>
        </div>
      ))}
    </div>
  )
}

const TABS = [
  ['general', 'عمومی'],
  ['hero', 'سربرگ و آمار'],
  ['about', 'درباره من'],
  ['expertise', 'تخصص‌ها'],
  ['timeline', 'سوابق'],
  ['cases', 'پرونده‌ها'],
  ['quotes', 'نظرات'],
  ['contact', 'تماس'],
]

export default function Admin() {
  const [authed, setAuthed] = useState(!!getToken())
  const [content, setContent] = useState(null)
  const [tab, setTab] = useState('general')
  const [toast, setToast] = useState('')

  useEffect(() => { fetchContent().then(setContent) }, [])

  if (!authed) return <LoginScreen onDone={() => setAuthed(true)} />
  if (!content) return <div className="page-loader"><Icon name="scale" size={48} /></div>

  const set = (key, val) => setContent({ ...content, [key]: val })
  const setNested = (key, sub, val) => setContent({ ...content, [key]: { ...content[key], [sub]: val } })

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500) }

  const save = async () => {
    try { await saveContent(content); flash('✅ تغییرات ذخیره شد') }
    catch (e) {
      if (e.message === 'unauthorized') { clearToken(); setAuthed(false) }
      else flash('❌ خطا در ذخیره‌سازی')
    }
  }
  const doReset = async () => {
    if (!confirm('همه‌ی محتوا به حالت پیش‌فرض برگردد؟')) return
    try { const d = await resetContent(); setContent(d); flash('↺ به حالت اولیه بازگشت') }
    catch { flash('❌ خطا') }
  }
  const onPhoto = (file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setNested('about', 'photo', reader.result)
    reader.readAsDataURL(file)
  }

  return (
    <div className="adm">
      {/* topbar */}
      <header className="adm-top">
        <div className="adm-top__brand"><span className="brand__mark"><Icon name="scale" size={18} /></span> پنل مدیریت محتوا</div>
        <div className="adm-top__actions">
          <Link to="/" target="_blank" className="adm-ghost">مشاهده سایت ↗</Link>
          <button className="adm-ghost" onClick={doReset}>بازنشانی</button>
          <button className="adm-ghost" onClick={() => { clearToken(); setAuthed(false) }}>خروج</button>
          <button className="btn btn--gold" onClick={save}>ذخیره تغییرات</button>
        </div>
      </header>

      <div className="adm-body">
        {/* tabs */}
        <nav className="adm-tabs">
          {TABS.map(([k, label]) => (
            <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{label}</button>
          ))}
        </nav>

        {/* panels */}
        <main className="adm-main">
          {tab === 'general' && (
            <div className="adm-card">
              <h3>اطلاعات کلی</h3>
              <Field label="نام برند (نوار بالا)" value={content.brand} onChange={(v) => set('brand', v)} />
              <Field label="نام دفتر (فوتر)" value={content.footerBrand} onChange={(v) => set('footerBrand', v)} />
              <Field label="متن کپی‌رایت" value={content.footerCopy} onChange={(v) => set('footerCopy', v)} />
              <ListEditor title="نوار اعتماد (بالای صفحه)" items={content.trustbar} onChange={(v) => set('trustbar', v)} placeholder="مثلاً: مدرس دانشگاه" />
            </div>
          )}

          {tab === 'hero' && (
            <div className="adm-card">
              <h3>سربرگ اصلی</h3>
              <Field label="عنوان بالای اسم" value={content.hero.eyebrow} onChange={(v) => setNested('hero', 'eyebrow', v)} />
              <Field label="نام و عنوان" value={content.hero.name} onChange={(v) => setNested('hero', 'name', v)} />
              <Field label="متن معرفی" textarea rows={4} value={content.hero.lead} onChange={(v) => setNested('hero', 'lead', v)} />
              <h4 className="adm-sub">آمارها</h4>
              <ArrayEditor
                title="" items={content.hero.stats}
                blank={{ value: 0, label: '' }}
                fields={[{ key: 'value', label: 'عدد', type: 'text' }, { key: 'label', label: 'برچسب' }]}
                onChange={(v) => setNested('hero', 'stats', v)}
              />
            </div>
          )}

          {tab === 'about' && (
            <div className="adm-card">
              <h3>درباره من</h3>
              <Field label="عنوان" value={content.about.title} onChange={(v) => setNested('about', 'title', v)} />
              <label className="adm-field">
                <span>تصویر وکیل</span>
                <input type="file" accept="image/*" onChange={(e) => onPhoto(e.target.files[0])} />
              </label>
              {content.about.photo && (
                <div className="adm-photo">
                  <img src={content.about.photo} alt="" />
                  <button className="adm-del" onClick={() => setNested('about', 'photo', '')}>حذف تصویر</button>
                </div>
              )}
              <ListEditor title="پاراگراف‌ها" items={content.about.paragraphs} onChange={(v) => setNested('about', 'paragraphs', v)} placeholder="متن پاراگراف" />
              <ListEditor title="نکات کلیدی (با تیک)" items={content.about.points} onChange={(v) => setNested('about', 'points', v)} placeholder="یک نکته" />
            </div>
          )}

          {tab === 'expertise' && (
            <ArrayEditor
              title="حوزه‌های تخصصی" items={content.expertise}
              blank={{ icon: 'scale', title: '', text: '' }}
              fields={[{ key: 'icon', label: 'آیکون', type: 'icon' }, { key: 'title', label: 'عنوان' }, { key: 'text', label: 'توضیح', textarea: true }]}
              onChange={(v) => set('expertise', v)}
            />
          )}

          {tab === 'timeline' && (
            <ArrayEditor
              title="سوابق حرفه‌ای و تحصیلی" items={content.timeline}
              blank={{ year: '', title: '', text: '' }}
              fields={[{ key: 'year', label: 'سال' }, { key: 'title', label: 'عنوان' }, { key: 'text', label: 'توضیح', textarea: true }]}
              onChange={(v) => set('timeline', v)}
            />
          )}

          {tab === 'cases' && (
            <ArrayEditor
              title="نمونه پرونده‌ها" items={content.cases}
              blank={{ tag: '', title: '', text: '' }}
              fields={[{ key: 'tag', label: 'برچسب' }, { key: 'title', label: 'عنوان' }, { key: 'text', label: 'توضیح', textarea: true }]}
              onChange={(v) => set('cases', v)}
            />
          )}

          {tab === 'quotes' && (
            <ArrayEditor
              title="نظرات موکلان" items={content.quotes}
              blank={{ text: '', who: '' }}
              fields={[{ key: 'text', label: 'متن نظر', textarea: true }, { key: 'who', label: 'گوینده' }]}
              onChange={(v) => set('quotes', v)}
            />
          )}

          {tab === 'contact' && (
            <div className="adm-card">
              <h3>اطلاعات تماس</h3>
              <Field label="عنوان" value={content.contact.title} onChange={(v) => setNested('contact', 'title', v)} />
              <Field label="متن مقدمه" textarea value={content.contact.intro} onChange={(v) => setNested('contact', 'intro', v)} />
              <Field label="تلفن" value={content.contact.phone} onChange={(v) => setNested('contact', 'phone', v)} />
              <Field label="ایمیل" value={content.contact.email} onChange={(v) => setNested('contact', 'email', v)} />
              <Field label="آدرس" value={content.contact.address} onChange={(v) => setNested('contact', 'address', v)} />
              <Field label="ساعات کاری" value={content.contact.hours} onChange={(v) => setNested('contact', 'hours', v)} />
            </div>
          )}
        </main>
      </div>

      {toast && <div className="adm-toast">{toast}</div>}
      <button className="adm-fab" onClick={save}>ذخیره</button>
    </div>
  )
}
