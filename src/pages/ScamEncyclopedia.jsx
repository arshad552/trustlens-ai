import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, Search } from 'lucide-react'
import { articleCategories, scamArticles } from '../data/articles.js'
import { PageIntro } from './PageChrome.jsx'

export default function ScamEncyclopedia() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [selectedId, setSelectedId] = useState(null)
  const selectedArticle = scamArticles.find((article) => article.id === selectedId)
  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase()
    return scamArticles.filter((article) => (category === 'All' || article.category === category)
      && (!needle || [article.title, article.description, article.category, ...article.signs].join(' ').toLocaleLowerCase().includes(needle)))
  }, [category, query])

  if (selectedArticle) {
    return (
      <div className="page-content">
        <button type="button" className="back-link" onClick={() => setSelectedId(null)}><ArrowLeft size={16} /> All awareness articles</button>
        <PageIntro eyebrow={`AWARENESS GUIDE / ${selectedArticle.category.toUpperCase()}`} title={selectedArticle.title} description={selectedArticle.description} />
        <article className="article-detail">
          <section><h2>Warning signs to notice</h2><ul>{selectedArticle.signs.map((sign) => <li key={sign}>{sign}</li>)}</ul></section>
          <blockquote><span>FICTIONAL EXAMPLE</span><p>{selectedArticle.example}</p></blockquote>
          <section><h2>How to reduce risk</h2><ul>{selectedArticle.prevention.map((item) => <li key={item}>{item}</li>)}</ul></section>
          <section className="affected-section"><h2>If you may be affected</h2><ul>{selectedArticle.affected.map((item) => <li key={item}>{item}</li>)}</ul></section>
          <div className="official-resource-box"><BookOpen size={18} /><div><strong>Official reporting resources</strong><p>For suspected financial cyber fraud in India, contact your bank and call 1930 promptly.</p><a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">cybercrime.gov.in <ExternalLink size={14} /></a></div></div>
          <p className="article-disclaimer">This guide is general education, not a finding about a particular person, message, or website. Verify requests through independently found official channels.</p>
        </article>
      </div>
    )
  }

  return (
    <div className="page-content">
      <PageIntro eyebrow="PRACTICAL DIGITAL SAFETY GUIDES" title="Scam Encyclopedia" description="Original awareness guides for common social-engineering patterns. Examples are fictional; no guide can verify a specific message or sender." />
      <div className="encyclopedia-tools">
        <label className="search-field" htmlFor="article-search"><Search size={17} /><input id="article-search" type="search" placeholder="Search guides or warning signs" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <div className="category-filters" aria-label="Filter by topic">{articleCategories.map((item) => <button key={item} type="button" className={category === item ? 'selected' : ''} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}</button>)}</div>
      </div>
      <p className="result-count">{filtered.length} {filtered.length === 1 ? 'guide' : 'guides'} {query || category !== 'All' ? 'match your filters' : 'available'}</p>
      {filtered.length ? (
        <div className="article-grid">{filtered.map((article, index) => (
          <button type="button" className="article-card" key={article.id} onClick={() => setSelectedId(article.id)}>
            <span className="article-card-top"><span>GUIDE / {String(index + 1).padStart(2, '0')}</span><ArrowRight size={16} /></span>
            <span className="article-category">{article.category}</span><strong>{article.title}</strong><span className="article-description">{article.description}</span>
            <span className="article-open">Read guide <ArrowRight size={14} /></span>
          </button>
        ))}</div>
      ) : <div className="empty-search"><Search size={20} /><strong>No matching guide</strong><span>Try a different search phrase or select “All”.</span></div>}
    </div>
  )
}
