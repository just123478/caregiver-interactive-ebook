import { useEffect, useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import './App.css'
import { chapters } from './content'
import type { Chapter, ContentGroup } from './content'

type View = 'home' | 'toc' | 'chapter' | 'search'

interface SearchResult {
  chapter: Chapter
  group: ContentGroup
  excerpt: string
}

type IconName = 'search' | 'book' | 'home' | 'minus' | 'plus' | 'arrow' | 'menu' | 'check'

function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5z" /></>,
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v11h14V10M9 21v-7h6v7" /></>,
    minus: <path d="M5 12h14" />,
    plus: <><path d="M5 12h14" /><path d="M12 5v14" /></>,
    arrow: <><path d="M5 12h14" /><path d="m14 7 5 5-5 5" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    check: <path d="m5 12 4 4L19 6" />,
  }

  return (
    <svg aria-hidden="true" className="icon" fill="none" height={size} viewBox="0 0 24 24" width={size}>
      {paths[name]}
    </svg>
  )
}

function getGroupText(group: ContentGroup) {
  return [
    group.title,
    ...(group.paragraphs ?? []),
    ...(group.points ?? []),
    ...(group.table?.columns ?? []),
    ...(group.table?.rows.flat() ?? []),
  ].join(' ')
}

function HighlightText({ text, query }: { text: string; query: string }) {
  const keyword = query.trim()
  if (!keyword) return <>{text}</>

  const lowerText = text.toLocaleLowerCase('zh-TW')
  const lowerKeyword = keyword.toLocaleLowerCase('zh-TW')
  const parts: ReactNode[] = []
  let cursor = 0
  let match = lowerText.indexOf(lowerKeyword)

  while (match !== -1) {
    parts.push(text.slice(cursor, match))
    parts.push(<mark key={`${match}-${keyword}`}>{text.slice(match, match + keyword.length)}</mark>)
    cursor = match + keyword.length
    match = lowerText.indexOf(lowerKeyword, cursor)
  }
  parts.push(text.slice(cursor))
  return <>{parts}</>
}

function App() {
  const [view, setView] = useState<View>('home')
  const [selectedChapterId, setSelectedChapterId] = useState(chapters[0].id)
  const [query, setQuery] = useState('')
  const [fontScale, setFontScale] = useState(() => {
    const saved = Number(localStorage.getItem('ebook-font-scale'))
    return saved >= 0.9 && saved <= 1.3 ? saved : 1
  })

  const selectedChapter = chapters.find((chapter) => chapter.id === selectedChapterId) ?? chapters[0]

  useEffect(() => {
    document.documentElement.style.setProperty('--reader-scale', String(fontScale))
    localStorage.setItem('ebook-font-scale', String(fontScale))
  }, [fontScale])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [view, selectedChapterId])

  const searchResults = useMemo<SearchResult[]>(() => {
    const keyword = query.trim().toLocaleLowerCase('zh-TW')
    if (!keyword) return []

    return chapters.flatMap((chapter) =>
      chapter.groups
        .filter((group) => getGroupText(group).toLocaleLowerCase('zh-TW').includes(keyword))
        .map((group) => {
          const sourceText = getGroupText(group)
          const matchIndex = sourceText.toLocaleLowerCase('zh-TW').indexOf(keyword)
          const start = Math.max(0, matchIndex - 34)
          const end = Math.min(sourceText.length, matchIndex + query.trim().length + 70)
          return {
            chapter,
            group,
            excerpt: `${start > 0 ? '…' : ''}${sourceText.slice(start, end)}${end < sourceText.length ? '…' : ''}`,
          }
        }),
    )
  }, [query])

  const navigate = (nextView: View) => setView(nextView)

  const openChapter = (chapterId: string, groupId?: string) => {
    setSelectedChapterId(chapterId)
    setView('chapter')
    if (groupId) {
      window.setTimeout(() => {
        document.getElementById(groupId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 80)
    }
  }

  const submitSearch = (event: FormEvent) => {
    event.preventDefault()
    if (query.trim()) setView('search')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => navigate('home')} type="button" aria-label="回到首頁">
          <span className="brand-mark"><Icon name="book" size={22} /></span>
          <span>全程照護互動手冊</span>
        </button>

        <form className="header-search" onSubmit={submitSearch} role="search">
          <Icon name="search" size={20} />
          <input
            aria-label="搜尋全書關鍵字"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜尋關鍵字，例如：腹水、療程"
            value={query}
          />
          <button type="submit">搜尋</button>
        </form>

        <nav className="header-actions" aria-label="主要功能">
          <button onClick={() => navigate('home')} title="回到首頁" type="button">
            <Icon name="home" size={20} /><span>首頁</span>
          </button>
          <button onClick={() => navigate('toc')} title="開啟目錄" type="button">
            <Icon name="menu" size={20} /><span>目錄</span>
          </button>
          <div className="font-controls" aria-label="字體大小控制">
            <button
              aria-label="縮小字體"
              disabled={fontScale <= 0.9}
              onClick={() => setFontScale((size) => Math.max(0.9, Number((size - 0.1).toFixed(1))))}
              title="縮小字體"
              type="button"
            >
              <Icon name="minus" size={18} /><span className="font-a">A</span>
            </button>
            <span className="font-value" aria-live="polite">{Math.round(fontScale * 100)}%</span>
            <button
              aria-label="放大字體"
              disabled={fontScale >= 1.3}
              onClick={() => setFontScale((size) => Math.min(1.3, Number((size + 0.1).toFixed(1))))}
              title="放大字體"
              type="button"
            >
              <Icon name="plus" size={18} /><span className="font-a large">A</span>
            </button>
          </div>
        </nav>
      </header>

      <main>
        {view === 'home' && (
          <>
            <section className="hero-section">
              <div className="hero-copy">
                <p className="eyebrow"><span></span> 給照顧者的快速照護指南</p>
                <h1>需要的照護資訊，<br /><em>現在就能找到。</em></h1>
                <p className="hero-description">
                  不確定該從哪裡開始？輸入關鍵字快速查找，或從目錄依照目前的照護階段閱讀。
                </p>
                <form className="hero-search" onSubmit={submitSearch} role="search">
                  <Icon name="search" size={24} />
                  <input
                    aria-label="搜尋照護關鍵字"
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="輸入想了解的關鍵字"
                    value={query}
                  />
                  <button type="submit">開始搜尋 <Icon name="arrow" size={19} /></button>
                </form>
                <div className="source-note">
                  <Icon name="check" size={18} />
                  內容僅整理自「全程照護手冊」與「飲食照護建議」
                </div>
              </div>

              <div className="hero-guide" aria-label="使用方式">
                <div className="guide-decoration guide-decoration-one"></div>
                <div className="guide-decoration guide-decoration-two"></div>
                <p className="guide-label">HOW TO USE</p>
                <h2>這本互動手冊<br />可以怎麼使用？</h2>
                <button className="guide-option" onClick={() => document.querySelector<HTMLInputElement>('.hero-search input')?.focus()} type="button">
                  <span className="guide-icon search"><Icon name="search" size={27} /></span>
                  <span><strong>搜尋關鍵字</strong><small>直接輸入症狀、治療或照護詞彙</small></span>
                  <Icon name="arrow" size={22} />
                </button>
                <button className="guide-option" onClick={() => navigate('toc')} type="button">
                  <span className="guide-icon book"><Icon name="book" size={27} /></span>
                  <span><strong>進入完整目錄</strong><small>從九大主題找到目前需要的內容</small></span>
                  <Icon name="arrow" size={22} />
                </button>
                <p className="guide-tip">右上角的 <b>A− / A+</b> 可以隨時調整字體大小</p>
              </div>
            </section>

            <section className="home-topics">
              <div className="section-heading">
                <div>
                  <p className="eyebrow"><span></span> QUICK ACCESS</p>
                  <h2>九大照護主題</h2>
                </div>
                <button className="text-button" onClick={() => navigate('toc')} type="button">查看完整目錄 <Icon name="arrow" size={19} /></button>
              </div>
              <div className="topic-preview-grid">
                {chapters.slice(0, 6).map((chapter) => (
                  <button className="topic-preview" key={chapter.id} onClick={() => openChapter(chapter.id)} type="button">
                    <span className="topic-number">{chapter.number}</span>
                    <span><strong>{chapter.title}</strong><small>{chapter.subtitle}</small></span>
                    <Icon name="arrow" size={21} />
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

        {view === 'toc' && (
          <section className="page-container toc-page">
            <div className="page-intro">
              <p className="eyebrow"><span></span> CONTENTS</p>
              <h1>照護目錄</h1>
              <p>選擇主題後，可以再從子目錄快速前往需要的段落。</p>
            </div>
            <div className="chapter-grid">
              {chapters.map((chapter) => (
                <article className={`chapter-card chapter-${chapter.number}`} key={chapter.id}>
                  <button className="chapter-card-main" onClick={() => openChapter(chapter.id)} type="button">
                    <span className="chapter-number">{chapter.number}</span>
                    <span className="chapter-title-wrap">
                      <strong>{chapter.title}</strong><small>{chapter.subtitle}</small>
                    </span>
                    <span className="round-arrow"><Icon name="arrow" size={21} /></span>
                  </button>
                  <div className="subtopic-list">
                    {chapter.groups.map((group) => (
                      <button key={group.id} onClick={() => openChapter(chapter.id, group.id)} type="button">
                        <span>{group.title}</span><Icon name="arrow" size={17} />
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {view === 'search' && (
          <section className="page-container search-page">
            <div className="page-intro search-intro">
              <p className="eyebrow"><span></span> SEARCH</p>
              <h1>搜尋結果</h1>
              <p>
                {query.trim()
                  ? <>「<strong>{query.trim()}</strong>」共找到 {searchResults.length} 個相關段落</>
                  : '請在上方搜尋欄輸入關鍵字。'}
              </p>
            </div>
            {searchResults.length > 0 ? (
              <div className="search-results">
                {searchResults.map((result) => (
                  <button
                    className="search-result"
                    key={`${result.chapter.id}-${result.group.id}`}
                    onClick={() => openChapter(result.chapter.id, result.group.id)}
                    type="button"
                  >
                    <span className="result-chapter">{result.chapter.number} · {result.chapter.title}</span>
                    <strong><HighlightText query={query} text={result.group.title} /></strong>
                    <p><HighlightText query={query} text={result.excerpt} /></p>
                    <span className="result-link">閱讀這一段 <Icon name="arrow" size={18} /></span>
                  </button>
                ))}
              </div>
            ) : query.trim() ? (
              <div className="empty-state">
                <span><Icon name="search" size={34} /></span>
                <h2>找不到符合的內容</h2>
                <p>可以換一個較短的關鍵字，或前往目錄逐項查看。</p>
                <button onClick={() => navigate('toc')} type="button">前往目錄</button>
              </div>
            ) : null}
          </section>
        )}

        {view === 'chapter' && (
          <section className="reader-page">
            <div className="reader-hero">
              <div className="breadcrumbs">
                <button onClick={() => navigate('home')} type="button">首頁</button><span>/</span>
                <button onClick={() => navigate('toc')} type="button">目錄</button><span>/</span>
                <strong>{selectedChapter.title}</strong>
              </div>
              <span className="reader-number">CHAPTER {selectedChapter.number}</span>
              <h1>{selectedChapter.title}</h1>
              <p>{selectedChapter.subtitle}</p>
            </div>

            <div className="reader-layout">
              <aside className="chapter-nav">
                <p>本章子目錄</p>
                {selectedChapter.groups.map((group, index) => (
                  <a href={`#${group.id}`} key={group.id}>
                    <span>{String(index + 1).padStart(2, '0')}</span>{group.title}
                  </a>
                ))}
                <button onClick={() => navigate('toc')} type="button"><Icon name="menu" size={18} /> 回到完整目錄</button>
              </aside>

              <article className="reader-content">
                {selectedChapter.groups.map((group) => (
                  <section className="content-group" id={group.id} key={group.id}>
                    <h2>{group.title}</h2>
                    {group.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                    {group.points && <ul>{group.points.map((point, index) => <li key={index}>{point}</li>)}</ul>}
                    {group.table && (
                      <div className="table-scroll" tabIndex={0} aria-label={`${group.title}表格，可左右捲動`}>
                        <table>
                          <thead><tr>{group.table.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
                          <tbody>
                            {group.table.rows.map((row, rowIndex) => (
                              <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                ))}
                <footer className="content-source">本章內容來源：{selectedChapter.source}</footer>
              </article>
            </div>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <div><Icon name="book" size={20} /> 全程照護互動手冊</div>
        <p>內容僅整理自使用者提供的兩份照護文件</p>
      </footer>
    </div>
  )
}

export default App
