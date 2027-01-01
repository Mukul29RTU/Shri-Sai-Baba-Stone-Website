import { useEffect, useState } from 'react'
import { infrastructureUnits, teamMembers as fallbackTeamMembers } from '../data/siteData.js'
import { getPublicTeam, optimizeCloudinaryUrl } from '../services/api.js'

export function BrandMark({ onClick }) {
  return (
    <a className="brand" href="/" onClick={onClick} aria-label="Shri Sai Baba Stone Industries home">
      <span className="brand-mark" aria-hidden="true"><img src="/logo.png" alt="" /></span>
      <span className="brand-copy"><strong>SHRI SAI BABA</strong><span>STONE INDUSTRIES</span></span>
    </a>
  )
}

export function PageHeading({ eyebrow, title, description, variant = 'default' }) {
  return (
    <section className={`content-page-heading content-page-heading--${variant} stone-grain`}>
      <p className="eyebrow"><span /> {eyebrow}</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  )
}

export function AboutContent({ compact = false }) {
  return (
    <section className={`story-section stone-grain${compact ? ' about-page-story' : ''}`} id="story">
      <div className="story-image">
        <img src="/images/sandstone-palace.jpg" alt="Traditional Indian sandstone architecture with carved arches and detailed stonework" loading="lazy" />
        <span className="story-image-caption">NATURAL DHOLPUR STONE — MADE FOR ARCHITECTURE</span>
      </div>
      <div className="story-copy">
        <p className="eyebrow"><span /> ABOUT US</p>
        <h2>Dholpur sandstone.<br /><em>Crafted for architecture.</em></h2>
        <p className="story-body">Shri Sai Baba Stone Industries is a Dholpur sandstone manufacturer and supplier in India. Since 1995, we have brought the natural warmth and character of Indian sandstone to residential, commercial and architectural projects. Our range includes Dholpur Beige, Dholpur Pink, Agra Red, Bansi Pink and White Mint, alongside stone jali, door mehrabs, 3D wall tile and made-to-order architectural details.</p>
        <div className="story-subcontractor"><span className="story-subcontractor-label">FOR BUILDERS &amp; SUBCONTRACTORS</span><p>We support contractors, builders and project teams with stone material supply, custom sizes and finishes, fabrication coordination and planned dispatches. Share your drawings, BOQ or site requirements to discuss a suitable supply or subcontract scope.</p></div>
      </div>
    </section>
  )
}

export function InfrastructureContent({ compact = false, units }) {
  const list = Array.isArray(units) && units.length > 0 ? units : infrastructureUnits
  return (
    <section className={`infrastructure-section ${compact ? 'infrastructure-home-section' : 'infrastructure-page-section'}`} id="infrastructure">
      <div className="infrastructure-inner">
        <div className="infrastructure-heading"><div><p className="eyebrow"><span /> OUR INFRASTRUCTURE</p><h2>Built for precision. <em>Powered by people.</em></h2></div></div>
        <div className="infrastructure-grid">
          {(compact ? list.slice(0, 4) : list).map((unit, index) => (
            <article className="infrastructure-card" key={`${unit.name}-${index}`}>
              <div className="infrastructure-image-wrap"><img src={optimizeCloudinaryUrl(unit.image, 900)} alt={unit.imageAlt || unit.name} loading="lazy" /></div>
              {!compact && <div className="infrastructure-card-copy"><h3>{unit.name}</h3><p>{unit.detail}</p></div>}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function TeamContent() {
  const [members, setMembers] = useState(fallbackTeamMembers)

useEffect(() => {
  let active = true;

  getPublicTeam()
    .then((data) => {
      if (active && Array.isArray(data?.members) && data.members.length > 0) {
        const getOrder = (item) => {
          const raw = item.sortOrder ?? item.sort_order;
          const parsed = Number(raw);
          return raw !== null && raw !== undefined && raw !== '' && Number.isFinite(parsed)
            ? parsed
            : Infinity; // Puts items without a sort_order at the end
        };

        const sortedMembers = [...data.members]
          .sort((first, second) => {
            const orderDiff = getOrder(first) - getOrder(second);
            if (orderDiff !== 0) return orderDiff;

            // Safely compares both numeric IDs (1, 2, 10) and string IDs (UUIDs)
            return String(first.id ?? first._id ?? '').localeCompare(
              String(second.id ?? second._id ?? ''),
              undefined,
              { numeric: true }
            );
          })
          .map((member) => ({
            ...member,
            image: optimizeCloudinaryUrl(member.image, 700),
          }));

        console.log('Sorted Members:', sortedMembers);
        setMembers(sortedMembers);
      }
    })
    .catch(() => {});

  return () => {
    active = false;
  };
}, []);


  return (
    <section className="infrastructure-section team-section" id="our-team">
      <div className="infrastructure-inner">
        <div className="team-grid">
          {members.map((member) => (
            <article className="team-card" key={member.id ?? member.name}>
              <img src={member.image ? member.image : '/images/user.jfif'} alt={`Portrait for ${member.name}`} loading="lazy" />
              <div className="team-card-copy"><h3>{member.name}</h3><p className="team-designation">{member.designation || 'Team member'}</p></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
