export const SITE_SETTINGS_STORAGE_KEY = 'ssb-public-site-settings'

export const defaultSiteSettings = {
  contactEmail: 'info.saibabastone@gmail.com',
  primaryPhone: '+91 93090 46886',
  secondaryPhone: '+91 89058 02640',
  locations: [
    {
      type: 'HEAD OFFICE',
      name: 'Shri Sai Baba Stone Industries',
      address: 'Nadanpur Mod, Baseri, Dholpur, Rajasthan - 328022, India',
      mapUrl: 'https://www.google.com/maps/place/Shri+Sai+Baba+Stone+Industries/@26.7209298,77.5475214,17z/',
    },
    {
      type: 'MANUFACTURING UNIT',
      name: 'Ambika Stone Industries',
      address: 'Rundh ka pura, Sarmathura Road, Bari, Dholpur, Rajasthan - 328021, India',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ambika+Stone+Industries+Rundh+ka+pura+Bari+Dholpur+Rajasthan+328021',
    },
  ],
}

function cloneDefaultSettings() {
  return {
    ...defaultSiteSettings,
    locations: defaultSiteSettings.locations.map((location) => ({ ...location })),
  }
}

export function readSiteSettings() {
  const serialized = window.localStorage.getItem(SITE_SETTINGS_STORAGE_KEY)
  if (!serialized) return cloneDefaultSettings()

  const stored = JSON.parse(serialized)
  const locations = Array.isArray(stored.locations) ? stored.locations : []

  return {
    ...cloneDefaultSettings(),
    ...stored,
    locations: defaultSiteSettings.locations.map((location, index) => ({
      ...location,
      ...(locations[index] && typeof locations[index] === 'object' ? locations[index] : {}),
    })),
  }
}

export function getTelephoneHref(phone) {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}
