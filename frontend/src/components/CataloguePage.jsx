import { cncStoneDesigns, craftGalleries, stoneProducts } from '../data/siteData.js'
import { ArrowIcon } from './Icons.jsx'

export function CataloguePage({ selectedCollection, activeFinish, setActiveFinish, activeCncDesign, setActiveCncDesign, setZoomImage, onBack, onEnquiry }) {
  const activeCncCategory = cncStoneDesigns.find((item) => item.name === activeCncDesign) || cncStoneDesigns[0]

  return (
    <section className="catalogue-page stone-grain" aria-label={`${selectedCollection.name} details`}>
      <div className="catalogue-page-inner">
        <button className="catalogue-back" type="button" onClick={onBack}>← Back to all collections</button>
        {selectedCollection.type === 'Stone' ? (() => {
          const fallbackStone = stoneProducts.find((item) => item.name === selectedCollection.name) || stoneProducts[0]
          const stone = {
            ...fallbackStone,
            name: selectedCollection.name,
            image: selectedCollection.image || fallbackStone.image,
            colour: selectedCollection.colour || fallbackStone.colour,
            availability: selectedCollection.availability || fallbackStone.availability,
            edges: selectedCollection.edges || fallbackStone.edges,
            tileSize: selectedCollection.tileSize || fallbackStone.tileSize,
            thickness: selectedCollection.thickness || fallbackStone.thickness,
            slabSize: selectedCollection.slabSize || fallbackStone.slabSize,
            finishes: selectedCollection.finishes?.length ? selectedCollection.finishes : fallbackStone.finishes,
          }
          return (
            <>
              <div className="catalogue-modal-heading"><p className="eyebrow"><span /> NATURAL SANDSTONE COLLECTION</p><h2>{stone.name}</h2><p>Explore the natural character, available finishes and specifications of this stone.</p></div>
              <div className="stone-detail-layout">
                <button className="stone-detail-main-image" type="button" onClick={() => setZoomImage(stone.image)}><img src={stone.image} alt={`${stone.name} placeholder photograph`} /><span>Click to enlarge ↗</span></button>
                <div className="stone-specifications"><h3>Specifications</h3><dl>{[['COLOUR', stone.colour], ['AVAILABILITY', stone.availability], ['EDGES', stone.edges], ['TILE SIZE (cms)', stone.tileSize], ['THICKNESS', stone.thickness], ['SLAB SIZE (cms)', stone.slabSize]].map(([label, value]) => <div className="spec-row" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div>
              </div>
              <div className="finish-gallery">
                <div className="finish-heading"><h3>Surfaces & formats</h3><p>Choose a finish to explore the available look.</p></div>
                <div className="finish-tabs">{stone.finishes.map((finish) => <button type="button" className={activeFinish === finish ? 'active' : ''} key={finish} onClick={() => setActiveFinish(finish)}>{finish}</button>)}</div>
                <div className="finish-image-grid">{[0, 1, 2].map((n) => <button type="button" key={n} onClick={() => setZoomImage(`https://images.unsplash.com/photo-${['1600607687939-ce8a6c25118c', '1600566753086-00f18fb6b3ea', '1600607687920-4e2a09cf159d'][n]}?w=1600&q=90`)}><img src={`https://images.unsplash.com/photo-${['1600607687939-ce8a6c25118c', '1600566753086-00f18fb6b3ea', '1600607687920-4e2a09cf159d'][n]}?w=700&q=80`} alt={`${stone.name} ${activeFinish} placeholder ${n + 1}`} /><span>{activeFinish} · View larger</span></button>)}</div>
              </div>
              <div className="finish-gallery cnc-design-gallery">
                <div className="finish-heading"><h3>CNC carved designs</h3><p>Choose a design category available in {stone.name}.</p></div>
                <div className="finish-tabs">{cncStoneDesigns.map((design) => <button type="button" className={activeCncDesign === design.name ? 'active' : ''} key={design.name} onClick={() => setActiveCncDesign(design.name)}>{design.name}</button>)}</div>
                <div className="craft-gallery-grid cnc-product-grid">{activeCncCategory.products.map((product) => <article key={product.name}><button type="button" onClick={() => setZoomImage(product.image)}><img src={product.image} alt={`${product.name} design inspiration in ${stone.name}`} /><span>View design ↗</span></button><h3>{product.name}</h3><p>{product.detail}</p></article>)}</div>
              </div>
            </>
          )
        })() : (
          <>
            <div className="catalogue-modal-heading"><p className="eyebrow"><span /> HANDCRAFTED ARCHITECTURAL DETAILS</p><h2>{selectedCollection.name}</h2><p>{selectedCollection.detail}</p></div>
            <div className="craft-gallery-grid">{(craftGalleries[selectedCollection.type] || [{ name: selectedCollection.name, detail: selectedCollection.detail, image: selectedCollection.image }]).map((craft) => <article key={craft.name}><button type="button" onClick={() => setZoomImage(craft.image)}><img src={craft.image} alt={`${craft.name} placeholder photograph`} /><span>Click to zoom ↗</span></button><h3>{craft.name}</h3><p>{craft.detail}</p></article>)}</div>
          </>
        )}
        <div className="catalogue-modal-actions"><button className="button button-gold" type="button" onClick={() => onEnquiry(selectedCollection)}>Enquire about this product <ArrowIcon /></button></div>
      </div>
    </section>
  )
}
