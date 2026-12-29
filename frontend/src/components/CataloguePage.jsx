import { cncStoneDesigns as fallbackCncDesigns, craftGalleries, stoneProducts } from '../data/siteData.js'
import { optimizeCloudinaryUrl } from '../services/api.js'
import { ArrowIcon } from './Icons.jsx'

const FALLBACK_FINISH_IMAGES = [
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=700&q=80',
  'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=700&q=80',
  'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=700&q=80',
]

export function CataloguePage({ selectedCollection, activeFinish, setActiveFinish, activeCncDesign, setActiveCncDesign, setZoomImage, onBack, onEnquiry }) {
  const isStone = selectedCollection.type === 'Stone'

  if (isStone) {
    const fallbackStone = stoneProducts.find((item) => item.name === selectedCollection.name) || stoneProducts[0]
    const hasCustomSpecs = Boolean(
      selectedCollection.colour ||
      selectedCollection.availability ||
      selectedCollection.edges ||
      selectedCollection.tileSize ||
      selectedCollection.thickness ||
      selectedCollection.slabSize,
    )

    const specEntries = hasCustomSpecs
      ? [
          ['COLOUR', selectedCollection.colour],
          ['AVAILABILITY', selectedCollection.availability],
          ['EDGES', selectedCollection.edges],
          ['TILE SIZE (cms)', selectedCollection.tileSize],
          ['THICKNESS', selectedCollection.thickness],
          ['SLAB SIZE (cms)', selectedCollection.slabSize],
        ].filter(([, value]) => Boolean(value))
      : [
          ['COLOUR', fallbackStone.colour],
          ['AVAILABILITY', fallbackStone.availability],
          ['EDGES', fallbackStone.edges],
          ['TILE SIZE (cms)', fallbackStone.tileSize],
          ['THICKNESS', fallbackStone.thickness],
          ['SLAB SIZE (cms)', fallbackStone.slabSize],
        ]

    const customSurfaces = Array.isArray(selectedCollection.surfaces) && selectedCollection.surfaces.length > 0
      ? selectedCollection.surfaces
      : null
    const finishNames = customSurfaces
      ? customSurfaces.map((s) => s.name)
      : (selectedCollection.finishes?.length ? selectedCollection.finishes : fallbackStone.finishes)
    const effectiveFinish = finishNames.includes(activeFinish) ? activeFinish : finishNames[0]
    const activeSurfaceObj = customSurfaces?.find((s) => s.name === effectiveFinish)
    const surfaceImages = activeSurfaceObj?.images?.length
      ? activeSurfaceObj.images.map((img, idx) => ({
          url: optimizeCloudinaryUrl(img.url, 700),
          fullUrl: optimizeCloudinaryUrl(img.url, 1600),
          label: img.caption || `${effectiveFinish} · View larger`,
          key: `${effectiveFinish}-${idx}`,
        }))
      : FALLBACK_FINISH_IMAGES.map((url, idx) => ({
          url,
          fullUrl: url.replace('w=700&q=80', 'w=1600&q=90'),
          label: `${effectiveFinish} · View larger`,
          key: `${effectiveFinish}-fallback-${idx}`,
        }))

    const cncCategories = Array.isArray(selectedCollection.cncDesigns) && selectedCollection.cncDesigns.length > 0
      ? selectedCollection.cncDesigns
      : fallbackCncDesigns
    const activeCncCategory = cncCategories.find((item) => item.name === activeCncDesign) || cncCategories[0]

    return (
      <section className="catalogue-page stone-grain" aria-label={`${selectedCollection.name} details`}>
        <div className="catalogue-page-inner">
          <button className="catalogue-back" type="button" onClick={onBack}>← Back to all collections</button>
          <div className="catalogue-modal-heading"><p className="eyebrow"><span /> NATURAL SANDSTONE COLLECTION</p><h2>{selectedCollection.name}</h2><p>{selectedCollection.detail || 'Explore the natural character, available finishes and specifications of this stone.'}</p></div>
          <div className="stone-detail-layout">
            <button className="stone-detail-main-image" type="button" onClick={() => setZoomImage(optimizeCloudinaryUrl(selectedCollection.image || fallbackStone.image, 1600))}><img src={optimizeCloudinaryUrl(selectedCollection.image || fallbackStone.image, 1200)} alt={`${selectedCollection.name} photograph`} /><span>Click to enlarge ↗</span></button>
            <div className="stone-specifications"><h3>Specifications</h3><dl>{specEntries.map(([label, value]) => <div className="spec-row" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div>
          </div>
          {finishNames.length > 0 && (
            <div className="finish-gallery">
              <div className="finish-heading"><h3>Surfaces & formats</h3><p>Choose a finish to explore the available look.</p></div>
              <div className="finish-tabs">{finishNames.map((finish) => <button type="button" className={effectiveFinish === finish ? 'active' : ''} key={finish} onClick={() => setActiveFinish(finish)}>{finish}</button>)}</div>
              <div className="finish-image-grid">{surfaceImages.map((img) => <button type="button" key={img.key} onClick={() => setZoomImage(img.fullUrl)}><img src={img.url} alt={`${selectedCollection.name} ${effectiveFinish}`} /><span>{img.label}</span></button>)}</div>
            </div>
          )}
          {cncCategories.length > 0 && activeCncCategory && (
            <div className="finish-gallery cnc-design-gallery">
              <div className="finish-heading"><h3>CNC carved designs</h3><p>Choose a design category available in {selectedCollection.name}.</p></div>
              <div className="finish-tabs">{cncCategories.map((design) => <button type="button" className={activeCncCategory.name === design.name ? 'active' : ''} key={design.name} onClick={() => setActiveCncDesign(design.name)}>{design.name}</button>)}</div>
              <div className="craft-gallery-grid cnc-product-grid">{(activeCncCategory.products || []).map((product, index) => <article key={`${product.name}-${index}`}><button type="button" onClick={() => setZoomImage(optimizeCloudinaryUrl(product.image || selectedCollection.image, 1600))}><img src={optimizeCloudinaryUrl(product.image || selectedCollection.image, 800)} alt={`${product.name} design in ${selectedCollection.name}`} /><span>View design ↗</span></button><h3>{product.name}</h3><p>{product.detail}</p></article>)}</div>
            </div>
          )}
          <div className="catalogue-modal-actions"><button className="button button-gold" type="button" onClick={() => onEnquiry(selectedCollection)}>Enquire about this product <ArrowIcon /></button></div>
        </div>
      </section>
    )
  }

  const galleryItems = Array.isArray(selectedCollection.galleryItems) && selectedCollection.galleryItems.length > 0
    ? selectedCollection.galleryItems
    : (craftGalleries[selectedCollection.type] || [{ name: selectedCollection.name, detail: selectedCollection.detail, image: selectedCollection.image }])

  return (
    <section className="catalogue-page stone-grain" aria-label={`${selectedCollection.name} details`}>
      <div className="catalogue-page-inner">
        <button className="catalogue-back" type="button" onClick={onBack}>← Back to all collections</button>
        <div className="catalogue-modal-heading"><p className="eyebrow"><span /> HANDCRAFTED ARCHITECTURAL DETAILS</p><h2>{selectedCollection.name}</h2><p>{selectedCollection.detail}</p></div>
        <div className="craft-gallery-grid">{galleryItems.map((craft, index) => <article key={`${craft.name}-${index}`}><button type="button" onClick={() => setZoomImage(optimizeCloudinaryUrl(craft.image || selectedCollection.image, 1600))}><img src={optimizeCloudinaryUrl(craft.image || selectedCollection.image, 800)} alt={`${craft.name} photograph`} /><span>Click to zoom ↗</span></button><h3>{craft.name}</h3><p>{craft.detail}</p></article>)}</div>
        <div className="catalogue-modal-actions"><button className="button button-gold" type="button" onClick={() => onEnquiry(selectedCollection)}>Enquire about this product <ArrowIcon /></button></div>
      </div>
    </section>
  )
}
