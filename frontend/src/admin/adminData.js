export const initialInquiries = [
  { id: 'ENQ-0248', name: 'Aarav Mehta', company: 'Studio A Architects', product: 'Dholpur Beige Sandstone', date: 'Today, 10:42 AM', status: 'New', initials: 'AM', color: 'peach' },
  { id: 'ENQ-0247', name: 'Priya Kapoor', company: 'Kapoor & Co.', product: 'Carved Door Mehrab', date: 'Today, 9:18 AM', status: 'In progress', initials: 'PK', color: 'lavender' },
  { id: 'ENQ-0246', name: 'Rohan Shah', company: 'Shah Buildworks', product: 'Agra Red Sandstone', date: 'Yesterday', status: 'New', initials: 'RS', color: 'blue' },
  { id: 'ENQ-0245', name: 'Ananya Rao', company: 'Independent', product: 'Stone Jali', date: 'Yesterday', status: 'Replied', initials: 'AR', color: 'green' },
]

export const initialProducts = [
  { name: 'Agra Red Sandstone', category: 'Natural stone', status: 'Published', inquiries: 18, image: '/images/heritage-facade-evening.jpg' },
  { name: 'Dholpur Beige Sandstone', category: 'Natural stone', status: 'Published', inquiries: 24, image: '/images/sandstone-palace.jpg' },
  { name: 'Stone Jali', category: 'Architectural details', status: 'Published', inquiries: 12, image: '/images/jali-screen-pavilion.jpg' },
  { name: 'Carved Door Mehrab', category: 'Architectural details', status: 'Draft', inquiries: 7, image: '/images/carved-archway.jpg' },
]

export const navItems = [
  { id: 'overview', label: 'Overview', icon: 'grid' },
  { id: 'inquiries', label: 'Inquiries', icon: 'inbox', count: '8' },
  { id: 'products', label: 'Products', icon: 'box' },
  { id: 'content', label: 'Website content', icon: 'layout' },
]
