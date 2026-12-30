import { optimizeCloudinaryUrl } from '../services/api.js'
import { ArrowIcon } from './Icons.jsx'

export function CataloguePage({
  selectedCategory,
  subcategories = [],
  products = [],
  activeSubcategoryName,
  setActiveSubcategoryName,
  setZoomImage,
  onBack,
  onEnquiry,
}) {
  const isStone = selectedCategory.kind === 'stone'

  if (isStone) {
    const stoneSubcategories = subcategories.filter((sub) => sub.scope === 'stone')
    const activeSub =
      stoneSubcategories.find((sub) => sub.name === activeSubcategoryName) ||
      stoneSubcategories[0] ||
      null

    const specEntries = Array.isArray(selectedCategory.specs) && selectedCategory.specs.length > 0
      ? selectedCategory.specs.filter((s) => s.label && s.value)
      : []

    const matchingProducts = activeSub
      ? products.filter(
          (p) =>
            (p.mainCategoryId === selectedCategory.id ||
              (p.mainCategoryName && p.mainCategoryName.toLowerCase() === selectedCategory.name.toLowerCase())) &&
            (p.subcategoryId === activeSub.id ||
              (p.subcategoryName && p.subcategoryName.toLowerCase() === activeSub.name.toLowerCase())),
        )
      : []

    const mainImageUrl = selectedCategory.image || '/images/agra-red-sandstone.jpg'

    return (
      <section className="catalogue-page stone-grain" aria-label={`${selectedCategory.name} details`}>
        <div className="catalogue-page-inner">
          <button className="catalogue-back" type="button" onClick={onBack}>← Back to all collections</button>
          <div className="catalogue-modal-heading">
            <p className="eyebrow"><span /> NATURAL SANDSTONE COLLECTION</p>
            <h2>{selectedCategory.name}</h2>
            <p>{selectedCategory.intro || 'Explore the natural character, material specifications, and finishes of this stone.'}</p>
          </div>

          <div className="stone-detail-layout">
            <button
              className="stone-detail-main-image"
              type="button"
              onClick={() => setZoomImage(optimizeCloudinaryUrl(mainImageUrl, 1600))}
            >
              <img src={optimizeCloudinaryUrl(mainImageUrl, 1200)} alt={`${selectedCategory.name} photograph`} />
              <span>Click to enlarge ↗</span>
            </button>
            <div className="stone-specifications">
              <h3>Specifications &amp; Material Features</h3>
              {specEntries.length > 0 ? (
                <dl>
                  {specEntries.map((spec, idx) => (
                    <div className="spec-row" key={`${spec.label}-${idx}`}>
                      <dt>{spec.label.toUpperCase()}</dt>
                      <dd>{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p style={{ color: '#6b655e', fontSize: '0.95rem' }}>
                  Specifications can be updated from the Admin Portal under Main Categories.
                </p>
              )}
            </div>
          </div>

          {stoneSubcategories.length > 0 && (
            <div className="finish-gallery">
              <div className="finish-heading">
                <h3>Finishes &amp; Formats</h3>
                <p>{activeSub?.intro || 'Choose a subcategory finish to view available stone images.'}</p>
              </div>
              <div className="finish-tabs">
                {stoneSubcategories.map((sub) => (
                  <button
                    type="button"
                    className={activeSub?.id === sub.id ? 'active' : ''}
                    key={sub.id ?? sub.name}
                    onClick={() => setActiveSubcategoryName(sub.name)}
                  >
                    {sub.name}
                  </button>
                ))}
              </div>
              {matchingProducts.length > 0 ? (
                <div className="craft-gallery-grid">
                  {matchingProducts.map((product) => (
                    <article key={product.id ?? product.name}>
                      <button
                        type="button"
                        onClick={() => setZoomImage(optimizeCloudinaryUrl(product.image || mainImageUrl, 1600))}
                      >
                        <img
                          src={optimizeCloudinaryUrl(product.image || mainImageUrl, 800)}
                          alt={product.imageAlt || `${product.name} ${activeSub?.name || ''}`}
                        />
                        <span>View larger ↗</span>
                      </button>
                      <h3>{product.name}</h3>
                      {product.detail && <p>{product.detail}</p>}
                    </article>
                  ))}
                </div>
              ) : (
                <div className="finish-image-grid">
                  <button
                    type="button"
                    onClick={() => setZoomImage(optimizeCloudinaryUrl(activeSub?.image || mainImageUrl, 1600))}
                  >
                    <img
                      src={optimizeCloudinaryUrl(activeSub?.image || mainImageUrl, 800)}
                      alt={`${selectedCategory.name} ${activeSub?.name || ''}`}
                    />
                    <span>{`${selectedCategory.name} · ${activeSub?.name || ''} ↗`}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="catalogue-modal-actions">
            <button className="button button-gold" type="button" onClick={() => onEnquiry(selectedCategory)}>
              Enquire about {selectedCategory.name} <ArrowIcon />
            </button>
          </div>
        </div>
      </section>
    )
  }

  // Carving Work (or any carving-kind main category)
  const carvingSubcategories = subcategories.filter(
    (sub) => sub.scope === 'carving' && (!sub.mainCategoryId || sub.mainCategoryId === selectedCategory.id),
  )
  const activeSub =
    carvingSubcategories.find((sub) => sub.name === activeSubcategoryName) ||
    carvingSubcategories[0] ||
    null

  const subProducts = activeSub
    ? products.filter(
        (p) =>
          p.subcategoryId === activeSub.id ||
          (p.subcategoryName && p.subcategoryName.toLowerCase() === activeSub.name.toLowerCase()),
      )
    : []

  return (
    <section className="catalogue-page stone-grain" aria-label={`${selectedCategory.name} details`}>
      <div className="catalogue-page-inner">
        <button className="catalogue-back" type="button" onClick={onBack}>← Back to all collections</button>
        <div className="catalogue-modal-heading">
          <p className="eyebrow"><span /> HANDCRAFTED ARCHITECTURAL DETAILS</p>
          <h2>{selectedCategory.name}</h2>
          <p>{selectedCategory.intro || 'Choose a subcategory below to explore our carved stonework.'}</p>
        </div>

        {carvingSubcategories.length > 0 && (
          <div className="finish-gallery" style={{ marginTop: '24px' }}>
            <div className="finish-tabs" role="tablist" aria-label={`${selectedCategory.name} subcategories`}>
              {carvingSubcategories.map((sub) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSub?.id === sub.id}
                  className={activeSub?.id === sub.id ? 'active' : ''}
                  key={sub.id ?? sub.name}
                  onClick={() => setActiveSubcategoryName(sub.name)}
                >
                  {sub.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeSub && (
          <div style={{ marginTop: '28px' }}>
            <div className="finish-heading" style={{ marginBottom: '20px' }}>
              <h3>{activeSub.name}</h3>
              <p>{activeSub.intro || `Explore our handcrafted ${activeSub.name} collection.`}</p>
            </div>
            {subProducts.length > 0 ? (
              <div className="craft-gallery-grid">
                {subProducts.map((item) => (
                  <article key={item.id ?? item.name}>
                    <button
                      type="button"
                      onClick={() => setZoomImage(optimizeCloudinaryUrl(item.image || activeSub.image || selectedCategory.image, 1600))}
                    >
                      <img
                        src={optimizeCloudinaryUrl(item.image || activeSub.image || selectedCategory.image, 800)}
                        alt={item.imageAlt || `${item.name} photograph`}
                      />
                      <span>Click to zoom ↗</span>
                    </button>
                    <h3>{item.name}</h3>
                    {item.detail && <p>{item.detail}</p>}
                  </article>
                ))}
              </div>
            ) : (
              <div className="craft-gallery-grid">
                <article>
                  <button
                    type="button"
                    onClick={() => setZoomImage(optimizeCloudinaryUrl(activeSub.image || selectedCategory.image, 1600))}
                  >
                    <img
                      src={optimizeCloudinaryUrl(activeSub.image || selectedCategory.image, 800)}
                      alt={`${activeSub.name} photograph`}
                    />
                    <span>Click to zoom ↗</span>
                  </button>
                  <h3>{activeSub.name}</h3>
                  {activeSub.intro && <p>{activeSub.intro}</p>}
                </article>
              </div>
            )}
          </div>
        )}

        <div className="catalogue-modal-actions">
          <button
            className="button button-gold"
            type="button"
            onClick={() => onEnquiry({ name: activeSub ? `${selectedCategory.name} - ${activeSub.name}` : selectedCategory.name, enquiryCategory: selectedCategory.name })}
          >
            Enquire about {activeSub ? activeSub.name : selectedCategory.name} <ArrowIcon />
          </button>
        </div>
      </div>
    </section>
  )
}
