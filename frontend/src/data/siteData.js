export const dummyStoneImages = [
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=85',
  'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1200&q=85',
  'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=85',
  'https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=1200&q=85',
]

export const collections = [
  ...[
    ['Agra Red Sandstone', 'Shades of warm Agra red, suited to timeless architectural spaces.', 'Natural red tones'],
    ['Dholpur Beige Sandstone', 'Soft beige hues that bring a calm, understated warmth.', 'Warm beige tones'],
    ['Bansi Pink Sandstone', 'Gentle pink shades with a distinctive natural character.', 'Soft pink tones'],
    ['Dholpur Pink Sandstone', 'A classic Dholpur pink palette for expressive indoor and outdoor spaces.', 'Dholpur pink'],
  ].map(([name, detail, tag], index) => ({
    name,
    type: 'Stone',
    enquiryCategory: name,
    detail,
    image: dummyStoneImages[index],
    imageAlt: `${name} placeholder stone photograph`,
    tag,
  })),
  { name: 'Stone Jali', type: 'Jali', enquiryCategory: 'Stone jali', detail: 'Carved screens that bring light, pattern and privacy together.', image: '/images/jali-screen-pavilion.jpg', imageAlt: 'Carved stone jali screen in a sandstone pavilion', tag: 'Light & shadow' },
  { name: 'Door Mehrabs', type: 'Mehrab', enquiryCategory: 'Door mehrabs', detail: 'An expressive entrance, shaped by timeless arches.', image: '/images/carved-archway.jpg', imageAlt: 'Carved stone archway framed by ornate columns', tag: 'Made to welcome' },
  { name: 'Artisan Creations', type: 'Details', enquiryCategory: 'Decorative stonework', detail: 'Finishing touches, panels and accents with a handcrafted feel.', image: '/images/carved-stone-ceiling.jpg', imageAlt: 'Intricately carved sandstone ceiling and pillar', tag: 'The finer details' },
  { name: 'Embossed Wall Tile', type: 'CNC Products', enquiryCategory: 'CNC Products - Embossed Wall Tile', detail: 'CNC-carved embossed sandstone tiles with raised patterns and dimensional detail for feature walls.', image: dummyStoneImages[0], imageAlt: 'Embossed decorative wall tile placeholder photograph', tag: 'CNC carved detail' },
]

export const filters = ['All collections', 'Stone', 'Jali', 'Mehrab', 'Details', 'CNC Products']

export const stoneProducts = [
  { name: 'Agra Red Sandstone', colour: 'Shades of Agra red', availability: 'Tiles, Slabs, Blocks, Cobbles', edges: 'Both hand chiseled and machine cut (sawn)', tileSize: '27×27, 56×42, 56×27.5, 56×56, 56×84, 29×29, 29×60, 60×60, 60×45, 60×90; cut-to-size tiles', thickness: '15–22 mm (natural); 18, 20, 22 mm (calibrated)', slabSize: 'Cut-to-size slabs up to 200 cm length and 60 cm width', image: dummyStoneImages[0], finishes: ['Natural', 'Honed', 'Shot Blast', 'Slabs', 'Cut Sizes'] },
  { name: 'Dholpur Beige Sandstone', colour: 'Warm beige and soft earthy tones', availability: 'Tiles, Slabs, Blocks, Cobbles', edges: 'Hand chiseled and machine cut (sawn)', tileSize: 'Standard and custom sizes available', thickness: 'Natural and calibrated thickness options', slabSize: 'Cut-to-size slabs available on request', image: dummyStoneImages[1], finishes: ['Natural', 'Honed', 'Shot Blast', 'Slabs', 'Cut Sizes'] },
  { name: 'Bansi Pink Sandstone', colour: 'Soft, warm shades of pink', availability: 'Tiles, Slabs, Blocks, Cobbles', edges: 'Hand chiseled and machine cut (sawn)', tileSize: 'Standard and custom sizes available', thickness: 'Natural and calibrated thickness options', slabSize: 'Cut-to-size slabs available on request', image: dummyStoneImages[2], finishes: ['Natural', 'Honed', 'Shot Blast', 'Slabs', 'Cut Sizes'] },
  { name: 'Dholpur Pink Sandstone', colour: 'Natural shades of Dholpur pink', availability: 'Tiles, Slabs, Blocks, Cobbles', edges: 'Hand chiseled and machine cut (sawn)', tileSize: 'Standard and custom sizes available', thickness: 'Natural and calibrated thickness options', slabSize: 'Cut-to-size slabs available on request', image: dummyStoneImages[3], finishes: ['Natural', 'Honed', 'Shot Blast', 'Slabs', 'Cut Sizes'] },
]

export const cncStoneDesigns = [
  { name: 'Jali Screens', products: [
    { name: 'Geometric Stone Jali', detail: 'Clean geometric patterns for screens, facades and partitions.', image: '/images/jali-screen-pavilion.jpg' },
    { name: 'Floral Motif Jali', detail: 'Decorative floral carving that brings texture and filtered light to a space.', image: '/images/stone-details-collage.jpg' },
    { name: 'Custom CNC Jali Panel', detail: 'Made-to-measure patterns and dimensions for your project.', image: '/images/carved-stone-ceiling.jpg' },
  ] },
  { name: 'Mehrabs', products: [
    { name: 'Carved Door Mehrab', detail: 'A distinctive stone surround with a graceful carved arch.', image: '/images/carved-archway.jpg' },
    { name: 'Floral Arch Mehrab', detail: 'An ornamental arch with detailed stonework for entrances and interiors.', image: '/images/sandstone-palace.jpg' },
    { name: 'Custom Entrance Mehrab', detail: 'Custom dimensions and CNC-carved details for a considered entrance.', image: '/images/carved-sandstone-courtyard.jpg' },
  ] },
  { name: 'Pillars & Columns', products: [
    { name: 'Carved Sandstone Pillar', detail: 'A shaped pillar with carved details for traditional and contemporary spaces.', image: '/images/carved-sandstone-courtyard.jpg' },
    { name: 'Decorative Stone Column', detail: 'A custom column profile for verandas, halls and architectural features.', image: '/images/carved-stone-ceiling.jpg' },
    { name: 'Custom CNC Column', detail: 'Made-to-order dimensions and patterns to complement your design.', image: '/images/stone-pavilion.jpg' },
  ] },
  { name: 'Stone Fountains', products: [
    { name: 'Courtyard Stone Fountain', detail: 'A natural stone feature designed for courtyards and garden spaces.', image: '/images/red-stone-waterfront.jpg' },
    { name: 'Tiered Garden Fountain', detail: 'A tiered focal point with custom stone profiles and detailing.', image: '/images/stone-pavilion.jpg' },
    { name: 'Custom Stone Water Feature', detail: 'Made-to-order forms and dimensions for your landscape project.', image: '/images/sandstone-palace.jpg' },
  ] },
  { name: 'Lamps & Lanterns', products: [
    { name: 'Carved Stone Lamp', detail: 'Decorative stonework designed to bring warmth and pattern to a space.', image: '/images/stone-details-collage.jpg' },
    { name: 'Jali Stone Lantern', detail: 'A patterned stone form that creates a soft play of light and shadow.', image: '/images/jali-screen-pavilion.jpg' },
    { name: 'Custom Stone Light', detail: 'A custom carved lighting feature tailored to your project.', image: '/images/carved-stone-ceiling.jpg' },
  ] },
]

export const teamMembers = [
  { name: 'Team Member 1', designation: 'Designation to be added', email: 'Email to be added', contact: 'Contact to be added', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=700&q=85' },
  { name: 'Team Member 2', designation: 'Designation to be added', email: 'Email to be added', contact: 'Contact to be added', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=700&q=85' },
  { name: 'Team Member 3', designation: 'Designation to be added', email: 'Email to be added', contact: 'Contact to be added', image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=700&q=85' },
  { name: 'Team Member 4', designation: 'Designation to be added', email: 'Email to be added', contact: 'Contact to be added', image: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=700&q=85' },
]

export const craftGalleries = {
  Jali: [
    { name: 'Stone Jali Screens', detail: 'Decorative carved screens that filter daylight while adding privacy and traditional character.', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=85' },
    { name: 'Geometric Jali', detail: 'Pattern-led stone screens for facades, courtyards and interior partitions.', image: dummyStoneImages[0] },
    { name: 'Custom Carved Jali', detail: 'Made-to-order patterns, dimensions and detailing for architectural projects.', image: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1200&q=85' },
  ],
  'CNC Products': [
    { name: 'Embossed Wall Tile', detail: 'Raised CNC-carved patterns bring depth, texture and a distinctive architectural finish to feature walls.', image: dummyStoneImages[0] },
    { name: 'Geometric Embossed Tile', detail: 'Precision-cut geometric relief patterns for contemporary and traditional wall applications.', image: dummyStoneImages[1] },
    { name: 'Custom CNC Wall Panel', detail: 'Custom patterns and dimensions crafted to complement your project and design vision.', image: dummyStoneImages[2] },
  ],
  Mehrab: [
    { name: 'Carved Door Mehrab', detail: 'Distinctive stone door surrounds with graceful arches and handcrafted details.', image: dummyStoneImages[2] },
    { name: 'Architectural Arch', detail: 'A timeless entrance feature designed to complement traditional and contemporary spaces.', image: dummyStoneImages[1] },
    { name: 'Custom Door Frame', detail: 'Made-to-measure stone frames with optional carved motifs and detailing.', image: dummyStoneImages[3] },
  ],
}

export const stoneApplications = [
  { title: 'Cladding', detail: 'Bring the natural color and texture of Dholpur stone to interior or exterior walls.', image: '/images/application-cladding.jpg', imageAlt: 'Warm Dholpur sandstone cladding on a contemporary building' },
  { title: 'Paving', detail: 'Create a grounded finish for courtyards, pathways and outdoor spaces.', image: '/images/application-paving.jpg', imageAlt: 'Natural stone paving across a landscaped courtyard' },
  { title: 'Flooring', detail: 'Use natural stone to add warmth and character to floors and verandas.', image: '/images/application-flooring.jpg', imageAlt: 'Polished natural stone flooring in a bright interior' },
  { title: 'Windows', detail: 'Frame views with elegant stone surrounds and light-filtering details.', image: '/images/application-windows.jpg', imageAlt: 'Large windows framed by natural stone architecture' },
  { title: 'Doorways', detail: 'Make an inviting entrance with distinctive stone frames and carved details.', image: '/images/application-doorways.jpg', imageAlt: 'Ornate sandstone doorway with carved architectural details' },
]

export const infrastructureUnits = [
  { name: 'Gangsaw Unit', detail: 'Large-format stone cutting and slab processing.', image: '/images/stone-pavilion.jpg', imageAlt: 'Stone pavilion with detailed stone construction' },
  { name: 'CNC Unit', detail: 'Precision shaping and detailed stone craftsmanship.', image: '/images/stone-details-collage.jpg', imageAlt: 'Close-up collage of carved stone details' },
  { name: 'Labour Unit', detail: 'A skilled team bringing care and experience to every stage.', image: '/images/carved-sandstone-courtyard.jpg', imageAlt: 'Handcrafted sandstone courtyard architecture' },
  { name: 'Material Unit', detail: 'Stone selection, storage and material handling.', image: '/images/heritage-roofline.jpg', imageAlt: 'Heritage sandstone architecture and roofline' },
]
