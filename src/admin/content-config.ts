/** Content types edited in the dashboard: which fields each one has and how it is listed. */
type FieldType =
  | 'text'
  | 'textarea'
  | 'url'
  | 'date'
  | 'select'
  | 'checkbox'
  | 'image'
  | 'images'
  | 'list'
  | 'number'
  | 'objects'
  | 'email';
export type Field = {
  name: string;
  label: string;
  type: FieldType;
  options?: string[];
  help?: string;
  required?: boolean;
  placeholder?: string;
  sub?: Field[];
  wide?: boolean;
};
type CollectionDef = {
  key: 'products' | 'world_items' | 'workshops' | 'links';
  label: string;
  singular: string;
  admin: string;
  publicPath?: (x: any) => string;
  listMeta?: (x: any) => string;
  fields: Field[];
  featured?: boolean;
};

export const COLLECTIONS: Record<string, CollectionDef> = {
  products: {
    key: 'products',
    label: 'Products',
    singular: 'product',
    admin: 'products',
    featured: true,
    publicPath: (x) => `/products/item/?slug=${x.slug}`,
    listMeta: (x) => [x.stage, x.category, x.year].filter(Boolean).join(' · '),
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'slug', label: 'URL slug', type: 'text', help: 'Leave blank to create from the title.' },
      { name: 'tagline', label: 'Tagline', type: 'text', wide: true },
      { name: 'summary', label: 'Short summary', type: 'textarea', wide: true },
      {
        name: 'description',
        label: 'Full description',
        type: 'textarea',
        wide: true,
        help: 'Separate paragraphs with a blank line.',
      },
      { name: 'cover', label: 'Cover image', type: 'image' },
      { name: 'images', label: 'Screenshots', type: 'images' },
      { name: 'url', label: 'Live link', type: 'url' },
      {
        name: 'stage',
        label: 'Stage',
        type: 'select',
        options: ['Live', 'Beta', 'In development', 'Prototype', 'Team project', 'Open source', 'Concept', 'Retired'],
      },
      {
        name: 'category',
        label: 'Type (used by the filter)',
        type: 'select',
        options: [
          'Custom website',
          'Portfolio website',
          'AI automation',
          'AI agent & chatbot',
          'Full-stack web app',
          'Machine learning',
        ],
      },
      { name: 'role', label: 'My role', type: 'text' },
      { name: 'year', label: 'Year', type: 'text' },
      { name: 'features', label: 'Highlights (one per line)', type: 'list', wide: true },
      { name: 'tags', label: 'Tags (one per line)', type: 'list' },
      { name: 'sort_order', label: 'Display order', type: 'number' },
    ],
  },
  world_items: {
    key: 'world_items',
    label: 'My World',
    singular: 'entry',
    admin: 'my-world',
    featured: true,
    listMeta: (x) => [x.type, x.platform].filter(Boolean).join(' · '),
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'type', label: 'Type', type: 'select', options: ['Video', 'Post', 'Project', 'Social', 'Note'] },
      {
        name: 'platform',
        label: 'Platform',
        type: 'select',
        options: ['YouTube', 'Instagram', 'TikTok', 'LinkedIn', 'Website', 'Other'],
      },
      {
        name: 'video_url',
        label: 'YouTube video link',
        type: 'url',
        help: 'Paste a youtube.com/watch, youtu.be or Shorts link to embed the video.',
      },
      { name: 'url', label: 'Link', type: 'url' },
      { name: 'date', label: 'Date', type: 'date' },
      { name: 'summary', label: 'Summary', type: 'textarea', wide: true },
      { name: 'body', label: 'Content (optional)', type: 'textarea', wide: true },
      { name: 'cover', label: 'Cover image', type: 'image' },
      { name: 'sort_order', label: 'Display order', type: 'number' },
    ],
  },
  workshops: {
    key: 'workshops',
    label: 'Workshops',
    singular: 'workshop',
    admin: 'workshops',
    listMeta: (x) => [x.date || 'No date', x.mode, x.location].filter(Boolean).join(' · '),
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'date', label: 'Date', type: 'date' },
      { name: 'end_date', label: 'End date (optional)', type: 'date' },
      { name: 'time', label: 'Time', type: 'text', placeholder: '2:00 – 4:00 PM NPT' },
      { name: 'mode', label: 'Format', type: 'select', options: ['In person', 'Online', 'Hybrid'] },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'capacity', label: 'Seats', type: 'text' },
      { name: 'registration_url', label: 'Registration link', type: 'url' },
      { name: 'summary', label: 'Summary', type: 'textarea', wide: true },
      { name: 'description', label: 'Details', type: 'textarea', wide: true },
      { name: 'cover', label: 'Cover image', type: 'image' },
    ],
  },
  links: {
    key: 'links',
    label: 'Links',
    singular: 'link',
    admin: 'links',
    listMeta: (x) => [x.category, x.url].filter(Boolean).join(' · '),
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'url', label: 'URL', type: 'url', required: true, help: 'Use /contact/ to open the contact form.' },
      { name: 'category', label: 'Category', type: 'text', placeholder: 'Social, Projects, Contact…' },
      {
        name: 'platform',
        label: 'Icon',
        type: 'select',
        options: ['Website', 'Instagram', 'YouTube', 'TikTok', 'LinkedIn', 'GitHub', 'Email'],
      },
      { name: 'description', label: 'Description', type: 'text', wide: true },
      { name: 'sort_order', label: 'Display order', type: 'number' },
    ],
  },
};

const timelineSub: Field[] = [
  { name: 'title', label: 'Title', type: 'text' },
  { name: 'org', label: 'Organisation / detail', type: 'text' },
  { name: 'period', label: 'Period', type: 'text' },
  { name: 'detail', label: 'Note', type: 'text' },
];

const textSub: Field[] = [
  { name: 'title', label: 'Title', type: 'text' },
  { name: 'detail', label: 'Text', type: 'text' },
];

export const SETTINGS: Record<string, { label: string; admin: string; preview: string; fields: Field[] }> = {
  home: {
    label: 'Home Page',
    admin: 'home',
    preview: '/',
    fields: [
      { name: 'aboutTitle', label: 'About band title', type: 'text' },
      { name: 'aboutImage', label: 'About band photo', type: 'image' },
      { name: 'aboutText', label: 'About band text', type: 'textarea', wide: true },
      { name: 'topTech', label: 'Top technologies (one per line)', type: 'list', wide: true },
      { name: 'updatesTitle', label: 'Recent updates title', type: 'text', wide: true },
      { name: 'updates', label: 'Recent updates', type: 'objects', wide: true, sub: timelineSub },
      { name: 'workTitle', label: 'Selected work title', type: 'text' },
      { name: 'workIntro', label: 'Selected work intro', type: 'text' },
      { name: 'contentTitle', label: 'Content creation title', type: 'text' },
      { name: 'contentIntro', label: 'Content creation intro', type: 'text' },
      { name: 'contentItems', label: 'Content themes', type: 'objects', wide: true, sub: textSub },
      { name: 'worldTitle', label: 'Social section title', type: 'text' },
      { name: 'worldIntro', label: 'Social section intro', type: 'text' },
      { name: 'heroEyebrow', label: 'Hero label', type: 'text', wide: true },
      { name: 'heroTitle', label: 'Big title', type: 'text' },
      { name: 'heroSubtitle', label: 'Subtitle', type: 'text' },
      { name: 'heroIntro', label: 'Intro paragraph', type: 'textarea', wide: true },
      { name: 'heroNote', label: 'Sticky note', type: 'text' },
      { name: 'heroImage', label: 'Hero cut-out image', type: 'image', help: 'A transparent PNG cut-out works best.' },
      { name: 'marquee', label: 'Scrolling ribbon (comma separated)', type: 'text', wide: true },
      { name: 'exploreTitle', label: 'Explore section title', type: 'text' },
      {
        name: 'highlights',
        label: 'Highlights',
        type: 'objects',
        wide: true,
        sub: [
          { name: 'value', label: 'Big value', type: 'text' },
          { name: 'label', label: 'Label', type: 'text' },
        ],
      },
      {
        name: 'showMoments',
        label: 'Show "Moments Worth Remembering" (featured gallery entries)',
        type: 'checkbox',
        wide: true,
      },
      { name: 'momentsTitle', label: 'Moments title', type: 'text' },
      { name: 'momentsIntro', label: 'Moments intro', type: 'text' },
      { name: 'ctaTitle', label: 'Closing call-to-action title', type: 'text' },
      { name: 'ctaText', label: 'Closing call-to-action text', type: 'textarea' },
    ],
  },
  about: {
    label: 'About',
    admin: 'about',
    preview: '/about/',
    fields: [
      { name: 'headline', label: 'Headline', type: 'text' },
      { name: 'kicker', label: 'Small label', type: 'text' },
      { name: 'image', label: 'Portrait', type: 'image' },
      { name: 'bio', label: 'Bio', type: 'textarea', wide: true, help: 'Separate paragraphs with a blank line.' },
      { name: 'experience', label: 'Experience & roles', type: 'objects', wide: true, sub: timelineSub },
      { name: 'education', label: 'Education', type: 'objects', wide: true, sub: timelineSub },
      { name: 'achievements', label: 'Awards & recognition', type: 'objects', wide: true, sub: timelineSub },
      { name: 'certifications', label: 'Certifications (one per line)', type: 'list', wide: true },
      { name: 'strengths', label: 'What sets me apart', type: 'objects', wide: true, sub: textSub },
      { name: 'stack', label: 'Top tech (separate tools with commas)', type: 'objects', wide: true, sub: textSub },
    ],
  },
  services: {
    label: 'Services',
    admin: 'services',
    preview: '/services/',
    fields: [
      { name: 'headline', label: 'Headline', type: 'text' },
      { name: 'intro', label: 'Intro', type: 'textarea', wide: true },
      {
        name: 'items',
        label: 'Services',
        type: 'objects',
        wide: true,
        sub: [
          { name: 'title', label: 'Title', type: 'text' },
          { name: 'category', label: 'Matching product type', type: 'text' },
          { name: 'detail', label: 'Description', type: 'text' },
          { name: 'includes', label: 'Includes (separate with commas)', type: 'text' },
        ],
      },
    ],
  },
  contact: {
    label: 'Contact',
    admin: 'contact',
    preview: '/contact/',
    fields: [
      { name: 'headline', label: 'Headline', type: 'text' },
      { name: 'email', label: 'Public email', type: 'email' },
      { name: 'intro', label: 'Intro', type: 'textarea', wide: true },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'availability', label: 'Availability', type: 'text' },
      { name: 'inquiryTypes', label: 'Form topics (one per line)', type: 'list' },
    ],
  },
  site: {
    label: 'Settings',
    admin: 'settings',
    preview: '/',
    fields: [
      { name: 'name', label: 'Full name', type: 'text' },
      { name: 'descriptor', label: 'Site descriptor', type: 'text' },
      { name: 'tagline', label: 'Tagline', type: 'textarea', wide: true },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'location', label: 'Location', type: 'text' },
      { name: 'linkedin', label: 'LinkedIn', type: 'url' },
      { name: 'instagram', label: 'Instagram', type: 'url' },
      { name: 'youtube', label: 'YouTube', type: 'url' },
      { name: 'tiktok', label: 'TikTok', type: 'url' },
      { name: 'portfolio', label: 'Academic portfolio', type: 'url' },
    ],
  },
};
