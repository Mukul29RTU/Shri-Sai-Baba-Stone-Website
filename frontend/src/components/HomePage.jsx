import { useMemo, useState } from 'react'
import { defaultMainCategories, defaultSubcategories, stoneApplications as fallbackStoneApplications } from '../data/siteData.js'
import { optimizeCloudinaryUrl } from '../services/api.js'
import { ArrowIcon } from './Icons.jsx'
import { AboutContent, InfrastructureContent } from './SharedSections.jsx'

const HOME_COLLECTION_LIMIT = 8

export function HomePage({
  mainCategories = defaultMainCategories,
  subcategories = defaultSubcategories,
  products = [],
  heroContent,
  journeyStats,
  spaceApplications,
  infrastructureUnits,
  activeFilter,
  setActiveFilter,
  openCategory,
  navigatePage,
}) {

  const [compact, setCompact] = useState(true)
  const [showAllCollections, setShowAllCollections] = useState(false)
  const stats = Array.isArray(journeyStats) && journeyStats.length > 0 ? journeyStats : [
    { value: '15', suffix: '+', label: 'Years of experience', detail: 'Established in 2010' },
    { value: 'XX', suffix: '+', label: 'Clients served', detail: 'Across projects and locations' },
    { value: 'XX', suffix: '%', label: 'Client satisfaction', detail: 'Replace with verified rate' },
    { value: 'XX', suffix: '+', label: 'Production', detail: 'Add capacity and unit' },
    { value: 'XX', suffix: '+', label: 'Skilled workforce', detail: 'Craftsmanship in every detail' },
  ]

  const availableFilters = useMemo(() => {
    const seen = new Set(['All'])
    const list = ['All']
    for (const sub of subcategories) {
      if (sub.name && !seen.has(sub.name)) {
        seen.add(sub.name)
        list.push(sub.name)
      }
    }
    return list
  }, [subcategories])

  // Build homepage cards representing all subcategories (plus products when filtered or added)
  const homeCards = useMemo(() => {
    const cards = []
    const defaultStoneCat = mainCategories.find((c) => c.kind === 'stone') || mainCategories[0]
    const defaultCarvingCat = mainCategories.find((c) => c.kind === 'carving') || mainCategories[0]

    for (const sub of subcategories) {
      const matchingProducts = products.filter(
        (p) => p.subcategoryId === sub.id || (p.subcategoryName && p.subcategoryName.toLowerCase() === sub.name.toLowerCase()),
      )
      const parentCategory = sub.mainCategoryId
        ? mainCategories.find((c) => c.id === sub.mainCategoryId) || defaultCarvingCat
        : defaultStoneCat

      if (matchingProducts.length > 0) {
        for (const prod of matchingProducts) {
          const prodCategory = mainCategories.find((c) => c.id === prod.mainCategoryId) || parentCategory
          cards.push({
            key: `prod-${prod.id}`,
            title: prod.name,
            tag: `${sub.name}${prodCategory ? ` · ${prodCategory.name}` : ''}`,
            detail: prod.detail || sub.intro || `Explore ${prod.name} in ${sub.name}.`,
            image: optimizeCloudinaryUrl(prod.image || sub.image, 900),
            imageAlt: prod.imageAlt || `${prod.name} photograph`,
            subcategoryName: sub.name,
            mainCategory: prodCategory,
          })
        }
      } else {
        cards.push({
          key: `sub-${sub.id ?? sub.slug}`,
          title: sub.name,
          tag: sub.scope === 'stone' ? 'Natural Stone Finish' : (parentCategory?.name || 'Carving Work'),
          detail: sub.intro || `Explore ${sub.name} stonework and architectural options.`,
          image: optimizeCloudinaryUrl(sub.image || parentCategory?.image || '/images/stone-details-collage.jpg', 900),
          imageAlt: `${sub.name} photograph`,
          subcategoryName: sub.name,
          mainCategory: parentCategory,
        })
      }
    }
    return cards
  }, [subcategories, products, mainCategories])

  const filteredCards = activeFilter === 'All'
    ? homeCards
    : homeCards.filter((item) => item.subcategoryName === activeFilter)

  const hasMoreCollections = filteredCards.length > HOME_COLLECTION_LIMIT
  const visibleCollections = showAllCollections ? filteredCards : filteredCards.slice(0, HOME_COLLECTION_LIMIT)
  const remainingCount = filteredCards.length - HOME_COLLECTION_LIMIT

  const headline = heroContent?.headline || 'Grounded in heritage. Made to endure.'
  const intro = heroContent?.intro || 'Dholpur stone and architectural details, shaped with care for spaces that feel like they have always belonged.'
  const headlineParts = headline.split('.')
  const firstPart = headlineParts.length > 1 ? `${headlineParts[0].trim()}.` : headline
  const secondPart = headlineParts.length > 1 ? headlineParts.slice(1).join('.').trim() : ''

  return (
    <>
      <section className="hero-section" id="home">
        <div className="hero-copy">
          <p className="eyebrow"><span /> THE SOUL OF STONE</p>
          <h1>{firstPart}{secondPart && <><br /><em>{secondPart}</em></>}</h1>
          <p className="hero-description">{intro}</p>
          <div className="hero-actions"><a className="button button-dark" href="#collections">Explore our collections <ArrowIcon /></a><a className="text-link" href="/about-us" onClick={(event) => navigatePage(event, 'about')}>A little about us <span>↓</span></a></div>
        </div>
        <div className="hero-visual"><div className="hero-image-wrap"><img src="/images/carved-sandstone-courtyard.jpg" alt="Carved sandstone courtyard with arches and detailed stone columns" fetchPriority="high" /></div><span className="hero-caption">A PLACE OF QUIET BEAUTY</span></div>
      </section>

      <section className="collections-band stone-grain" id="collections">
        <div className="collections-section section-shell">
          <div className="section-heading"><div><p className="eyebrow"><span /> THE COLLECTION</p><h2>Stone, in all <em>its expressions.</em></h2></div></div>
          <div className="collection-toolbar">
            <div className="filter-list" role="group" aria-label="Filter by subcategory">
              {availableFilters.map((filter) => (
                <button
                  className={activeFilter === filter ? 'filter-button active' : 'filter-button'}
                  key={filter}
                  type="button"
                  aria-pressed={activeFilter === filter}
                  onClick={() => { setActiveFilter(filter); setShowAllCollections(false) }}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
          <div className="collection-grid">
            {visibleCollections.map((item) => (
              <article className="collection-card" key={item.key}>
                <a
                  className="collection-image"
                  href="#collections"
                  aria-label={`Explore ${item.title}`}
                  onClick={(event) => {
                    event.preventDefault()
                    if (item.mainCategory) openCategory(item.mainCategory, item.subcategoryName)
                  }}
                >
                  <img src={item.image} alt={item.imageAlt} loading="lazy" />
                  <span className="card-arrow"><ArrowIcon diagonal /></span>
                </a>
                <div className="collection-card-copy">
                  <div>
                    <span className="card-tag">{item.tag}</span>
                    <h3>{item.title}</h3>
                    <p>{item.detail}</p>
                  </div>
                  <a
                    href="#collections"
                    className="card-link"
                    aria-label={`Explore ${item.title}`}
                    onClick={(event) => {
                      event.preventDefault()
                      if (item.mainCategory) openCategory(item.mainCategory, item.subcategoryName)
                    }}
                  >
                    <ArrowIcon diagonal />
                  </a>
                </div>
              </article>
            ))}
          </div>
          {hasMoreCollections && (
            <div className="collection-more-row" style={{ display: 'flex', justifyContent: 'center', marginTop: '36px' }}>
              <button
                className="button button-dark"
                type="button"
                aria-expanded={showAllCollections}
                onClick={() => setShowAllCollections((prev) => !prev)}
              >
                {showAllCollections ? 'Show less' : `See more (${remainingCount} more)`}
              </button>
            </div>
          )}
        </div>
      </section>

      <AboutContent />

      <section className="craft-section stone-grain" id="applications">
        <div className="craft-top"><div><p className="eyebrow"><span /> STONE FOR YOUR SPACE </p><h2>A natural fit for <em>every space.</em></h2></div></div>
        <div className="stone-use-grid">
          {(Array.isArray(spaceApplications) && spaceApplications.length > 0 ? spaceApplications : fallbackStoneApplications).map((application, index) => (
            <article className="stone-use-card" key={`${application.title}-${index}`}>
              <div className="stone-use-image-wrap"><img src={optimizeCloudinaryUrl(application.image, 900)} alt={application.imageAlt || application.title} loading="lazy" /></div>
              <div className="stone-use-copy"><h3>{application.title}</h3><p>{application.detail}</p></div>
            </article>
          ))}
        </div>
      </section>

      <InfrastructureContent compact={true} units={infrastructureUnits}/>

      <section className="stats-section" id="testimonials">
        <div className="stats-inner">
          <div className="stats-heading"><p className="eyebrow"><span /> OUR JOURNEY IN NUMBERS</p><h2>Experience you can trust.<br /><em>Strength you can count on.</em></h2></div>
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <article className={`stat-card${index === 0 ? ' stat-card-featured' : ''}`} key={`${stat.label}-${index}`}>
                <span className="stat-number">{stat.value}<span>{stat.suffix}</span></span>
                <span className="stat-label">{stat.label}</span>
                <span className="stat-detail">{stat.detail}</span>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
