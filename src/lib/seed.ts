/**
 * Starter content. Used when Supabase isn't connected yet, and imported into Supabase
 * from the dashboard ("Import starter content"). Facts come from Aishwarya's academic
 * portfolio (sahaishwarya.com.np), her LinkedIn profile, her GitHub and the live projects themselves. Gallery dates/locations are left
 * blank on purpose — add them in the dashboard rather than guessing.
 */
import type { GalleryCategory, GalleryEntry, GalleryMedia, Item } from './types';

const T = '2026-12-18T00:00:00.000Z';
let n = 0;
const id = () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`;

export const socials = {
  linkedin: 'https://www.linkedin.com/in/aishwarya-sah-16580b28b/',
  instagram: 'https://tr.ee/_k5Xlke2pQ',
  youtube: 'https://www.youtube.com/@aishwaryasah',
  tiktok: 'https://tr.ee/mbx-QQ81OM',
  portfolio: 'https://www.sahaishwarya.com.np',
};

export const settings: Record<string, any> = {
  site: {
    name: 'Aishwarya Sah',
    shortName: 'Aishwarya',
    descriptor: 'Portfolio',
    tagline: 'Computer science student and content creator, building websites, AI tools and data products.',
    email: 'sahaishwarya07@gmail.com',
    location: 'Nepal',
    ...socials,
  },
  home: {
    heroEyebrow: 'Hi, welcome to my little corner of the internet',
    heroTitle: 'AISHWARYA',
    heroSubtitle: 'Developer & Content Creator',
    heroImage: '/images/profile-cutout.webp',
    heroIntro:
      "Hi, I'm Aishwarya, a computer science student, developer and content creator from Nepal. I design and build websites, AI tools and machine learning projects that solve practical problems.\n\nI work across the whole process, from understanding the problem and designing the experience to writing the code and putting it online. Then I share what I learn through videos and social content.",
    heroNote: 'open to projects ✿',
    marquee:
      'Custom Websites, Portfolio Websites, AI Automation, AI Agents, Chatbots, Full-Stack Web Apps, Machine Learning, Data Analytics, Content Creation, Collaborations',
    exploreTitle: 'Explore my world',
    aboutTitle: 'I turn ideas into working software',
    aboutText:
      'I combine web development, artificial intelligence and data science, so one person can take your idea from first sketch to live product. I also create content that makes tech feel easier to approach.',
    topTech: ['Python', 'TypeScript', 'scikit-learn', 'TensorFlow', 'SQL', 'Gemini API', 'Supabase', 'AWS'],
    updatesTitle: 'What I have been up to',
    updates: [
      {
        period: 'Dec 2026',
        title: 'Design Coordinator',
        org: 'Women in Big Data Nepal',
        detail: 'Coordinating design for a community that supports women in data.',
      },
      {
        period: 'Nov 2026',
        title: 'Intern',
        org: 'HiTech Solutions & Services',
        detail: 'Gaining industry experience in Kathmandu.',
      },
      {
        period: 'Sep 2026',
        title: 'Organizing Team',
        org: 'EO Nepal',
        detail: 'Hosted a pre-event and helped grow the GSEA Nepal network of student entrepreneurs.',
      },
      {
        period: 'Jul 2026',
        title: 'Data Science Trainee',
        org: 'Leapfrog Connect',
        detail: 'Completed a three-month data science traineeship.',
      },
      {
        period: 'Jul 2026',
        title: 'Campus Ambassador',
        org: 'LOCUS',
        detail: 'Representing the technology festival on campus.',
      },
      {
        period: '2026',
        title: 'Winner, The Venture',
        org: 'ACEI 2026, Block Series Nepal Track',
        detail: 'Won with Team Aegis.',
      },
    ],
    workTitle: 'Selected work',
    workIntro: 'Live websites I have designed and built.',
    contentTitle: 'Content creation',
    contentIntro: 'I share the journey as well as the finished work, on YouTube, Instagram, TikTok and LinkedIn.',
    contentItems: [
      { title: 'Tech & AI', detail: 'What I am building and learning, explained in simple words.' },
      { title: 'Startups & events', detail: 'Hackathons, competitions and the people and ideas I meet there.' },
      {
        title: 'Self growth & mindset',
        detail: 'Building better habits, confidence and the motivation to keep going.',
      },
    ],
    worldTitle: 'My World',
    worldIntro: 'Follow along on social media for videos, events and behind-the-scenes moments.',
    aboutImage: '/images/about-formal.webp',
    showMoments: true,
    momentsTitle: 'Moments Worth Remembering',
    momentsIntro: 'A few favourite frames from events and everyday life.',
    highlights: [
      { value: '1st', label: 'ACEI 2026 — The Venture, Block Series Nepal Track (Team Aegis)' },
      { value: 'Runner-up', label: 'Hult Prize 2026 — campus round' },
      { value: 'Finalist', label: 'Harvard Health Hackathon 2026 — national finalist' },
      { value: '$1,000', label: 'Scholarship — Star Performer, Saint Louis University internship' },
    ],
    ctaTitle: 'Have a project in mind?',
    ctaText: 'Tell me what you need, or ask for a demo of anything you have seen here.',
  },
  services: {
    headline: 'Services',
    intro: 'Websites, AI and data work, plus content, collaborations and workshops.',
    items: [
      {
        title: 'Custom websites',
        category: 'Custom website',
        detail: 'A professional website for your business, clinic, firm or organisation.',
        includes: 'Mobile-friendly design, Enquiry and booking forms, Google Maps and WhatsApp links',
      },
      {
        title: 'Portfolio websites',
        category: 'Portfolio website',
        detail: 'A personal site that shows your work and gives people a clear way to contact you.',
        includes: 'Design around your style, Galleries and project stories, Contact links',
      },
      {
        title: 'AI automation',
        category: 'AI automation',
        detail: 'Less manual work, by using AI to read, check and organise information.',
        includes: 'Document data extraction, Form checks, Repetitive task automation',
      },
      {
        title: 'AI agents & chatbots',
        category: 'AI agent & chatbot',
        detail: 'Assistants that answer common questions and guide people to the right place.',
        includes: 'Website assistants, FAQ chatbots, Conversation design',
      },
      {
        title: 'Full-stack web apps',
        category: 'Full-stack web app',
        detail: 'Web applications with accounts, databases and dashboards.',
        includes: 'Interface and database design, Secure login, Admin dashboard',
      },
      {
        title: 'Machine learning',
        category: 'Machine learning',
        detail: 'Models that find patterns, forecast demand and support better decisions.',
        includes: 'Data cleaning and analysis, Prediction and classification, Clear reports and visuals',
      },
      {
        title: 'Content creation',
        category: 'Content creation',
        detail: 'Short videos and social posts that explain an idea, product or event clearly.',
        includes: 'Content ideas and scripts, Short-form video, Social media posts',
      },
      {
        title: 'Collaborations',
        category: 'Collaboration',
        detail: 'Working together with brands, communities, startups and other creators.',
        includes: 'Brand and creator partnerships, Community and event projects, Hackathon and startup teams',
      },
      {
        title: 'Workshops & talks',
        category: 'Workshop or speaking',
        detail: 'Friendly sessions on technology for students and communities.',
        includes: 'Online or in person, Beginner-friendly topics, Interactive activities',
      },
    ],
  },
  about: {
    headline: 'I turn ideas into working software',
    kicker: 'About me',
    image: '/images/about-formal.webp',
    bio: "I'm Aishwarya Sah, a computer science student, developer and content creator from Nepal. I'm studying BSc (Hons) Computing at The British College, Kathmandu, affiliated with Leeds Beckett University.\n\nMy work brings together three skills that usually sit in separate roles: building for the web, applying machine learning and explaining data clearly. That lets me take a project from the first conversation to a live product.\n\nOutside my own projects, I organise events, lead learning sessions and compete in hackathons and startup challenges.\n\nI'm also a content creator. I make videos and posts about tech, startups, self growth and the mindset it takes to keep going, so other people feel able to start too.",
    strengths: [
      {
        title: 'Idea to launch',
        detail:
          'I handle design, development, testing and deployment, and I have live websites in healthcare, finance and fashion.',
      },
      {
        title: 'AI with a purpose',
        detail: 'I start with the problem, then choose the simplest model or automation that solves it.',
      },
      {
        title: 'Clear communication',
        detail: 'I have led sessions for international learners and pitched to competition judges.',
      },
    ],
    stack: [
      {
        title: 'AI & machine learning',
        detail: 'Python, scikit-learn, TensorFlow, Pandas, NumPy, Gemini API, Streamlit',
      },
      { title: 'Web & full-stack', detail: 'TypeScript, JavaScript, HTML & CSS, PHP, Supabase, Figma' },
      { title: 'Data & cloud', detail: 'SQL, MySQL, Oracle, R, Tableau, Excel, AWS' },
    ],
    education: [
      {
        title: 'BSc (Hons) Computing',
        org: 'The British College · Leeds Beckett University',
        period: '2023 – 2027',
        detail: '',
      },
      { title: 'High School (Science)', org: 'Model Multiple College, Janakpur', period: '', detail: '' },
    ],
    experience: [
      { title: 'Design Coordinator', org: 'Women in Big Data Nepal', period: 'Dec 2026 – present', detail: '' },
      { title: 'Intern', org: 'HiTech Solutions & Services Pvt. Ltd.', period: 'Nov 2026 – present', detail: '' },
      {
        title: 'Organizing Team',
        org: 'EO Nepal',
        period: 'Sep 2026 – present',
        detail: 'Outreach, promotion and hosting for the GSEA Nepal student entrepreneur programme.',
      },
      { title: 'Campus Ambassador', org: 'LOCUS', period: 'Jul 2026 – present', detail: '' },
      {
        title: 'IEEE Member',
        org: 'Institute of Electrical and Electronics Engineers',
        period: 'Jul 2026 – present',
        detail: '',
      },
      { title: 'Data Science Trainee', org: 'Leapfrog Connect', period: 'Jul – Sep 2026', detail: '' },
      {
        title: 'Web Developer',
        org: 'Hi-Tech Pathology Lab, Janakpur',
        period: 'Jul 2025 – Aug 2026',
        detail: 'Managed the lab website from design to deployment, including online booking.',
      },
      {
        title: 'Data Visualization Associate (Intern)',
        org: 'Saint Louis University · Remote (US)',
        period: 'Jul – Sep 2025',
        detail: 'Recognised as a Star Performer with a $1,000 scholarship.',
      },
      { title: 'AWS Fellow', org: 'AWS Cloud Club, Tribhuvan University', period: 'Sep – Oct 2025', detail: '' },
      {
        title: 'HPAIR Delegate',
        org: 'Harvard Project for Asian & International Relations',
        period: 'May – Aug 2025',
        detail: '',
      },
      {
        title: 'Nobel Global Intern',
        org: 'Nobel Learning PBC',
        period: 'Apr – Aug 2025',
        detail: 'Led peer-learning sessions and workshops for international learners.',
      },
    ],
    achievements: [
      {
        title: 'Winner — ACEI 2026, The Venture',
        org: 'Block Series Nepal Track, with Team Aegis',
        period: '2026',
        detail: '',
      },
      { title: 'Campus Runner-Up — Hult Prize', org: '', period: '2026', detail: '' },
      { title: 'National Finalist — Harvard Health Hackathon', org: '', period: '2026', detail: '' },
      {
        title: 'Semifinalist — AIDA Hackathon',
        org: 'An AI concept that supports deaf and hearing people',
        period: '2025',
        detail: '',
      },
      {
        title: 'Star Performer',
        org: 'Saint Louis University internship · $1,000 scholarship',
        period: '2025',
        detail: '',
      },
    ],
    certifications: [
      'Introduction to Deep Learning with PyTorch',
      'Associate Data Engineer',
      'AWS Cloud Fundamentals',
      'Oracle OCI AI Foundations',
      'Deloitte Data Analytics Virtual Job Simulation',
      'Postman API Fundamentals Student Expert',
    ],
  },
  contact: {
    headline: 'Contact me',
    intro:
      "Tell me about your website, AI or data project, ask for a demo, or invite me to run a workshop. I'd love to hear from you.",
    email: 'sahaishwarya07@gmail.com',
    location: 'Nepal',
    availability: 'Open to collaborations, internships and community events.',
    inquiryTypes: [
      'Project demo',
      'Custom website',
      'Portfolio website',
      'AI automation',
      'AI agent & chatbot',
      'Full-stack web app',
      'Machine learning',
      'Content creation',
      'Collaboration',
      'Workshop or speaking',
      'Something else',
    ],
  },
};

const base = (o: Partial<Item> & { title: string; slug: string }, i: number): Item =>
  ({
    id: id(),
    status: 'published',
    featured: false,
    sort_order: i,
    published_at: T,
    created_at: T,
    updated_at: T,
    ...o,
  }) as Item;

export const products: Item[] = [
  base(
    {
      title: 'Hi-Tech Pathology Lab',
      slug: 'hi-tech-pathology-lab',
      featured: true,
      tagline: 'A diagnostic centre, easier to reach online.',
      summary:
        'A website for a diagnostic centre in Janakpur, with test information, health packages and online booking requests.',
      description:
        'Patients can look up tests, compare health packages and send a booking request without visiting the lab.\n\nI managed the project from design and development through testing and deployment, with a clean layout that works across devices.',
      cover: '/images/site-pathology-lab.webp',
      images: [],
      url: 'https://www.hitechpathologylab.com.np/',
      stage: 'Live',
      category: 'Custom website',
      role: 'Web developer',
      year: '2025',
      features: [
        'Booking requests through WhatsApp',
        'Test and health package pages',
        'Google Maps location',
        'Works on phones and desktops',
      ],
      tags: ['Healthcare', 'Booking', 'Responsive'],
    },
    0,
  ),
  base(
    {
      title: 'Nisha Soni Sah',
      slug: 'nisha-soni-sah',
      featured: true,
      tagline: 'Where fashion meets art.',
      summary: 'An editorial portfolio for a fashion designer and makeup artist, with two switchable visual styles.',
      description:
        'A portfolio that presents fashion, makeup and project stories like a magazine.\n\nVisitors can switch the whole site between a modern look and one inspired by Mithila art, then start an enquiry on WhatsApp.',
      cover: '/images/site-fashion-portfolio.webp',
      images: [],
      url: 'https://nishasoni.vercel.app/',
      stage: 'Live',
      category: 'Portfolio website',
      role: 'Designed & built',
      year: '2026',
      features: [
        'Two switchable visual styles',
        'Fashion and makeup galleries',
        'Project stories and video reels',
        'WhatsApp enquiries and a site assistant',
      ],
      tags: ['Fashion', 'Portfolio', 'Editorial design'],
    },
    1,
  ),
  base(
    {
      title: 'Amar & Company',
      slug: 'amar-and-company',
      featured: true,
      tagline: 'Clarity in finance, online.',
      summary:
        'A professional website for a registered auditor, covering services, industries and consultation requests.',
      description:
        'A clear, trustworthy website for an accounting and audit practice.\n\nIt explains each service in plain language, answers common questions and gives clients a simple way to ask for a consultation.',
      cover: '/images/site-audit-firm.webp',
      images: [],
      url: 'https://amar-and-co.vercel.app/',
      stage: 'Live',
      category: 'Custom website',
      role: 'Designed & built',
      year: '2026',
      features: [
        'Service and industry sections',
        'Consultation form that opens in WhatsApp',
        'Frequently asked questions',
        'Careers and insights sections',
      ],
      tags: ['Finance', 'Business website', 'Lead generation'],
    },
    2,
  ),
  base(
    {
      title: 'Little Wishbook',
      slug: 'little-wishbook',
      featured: false,
      tagline: 'Plan your goals visually.',
      summary: 'A web app for creating vision boards and planning goals through the year.',
      description:
        'People can start from a blank board or a template, then arrange photos, labels and stickers and download the result.\n\nIt also breaks yearly goals into monthly and weekly steps, with charts to track progress.',
      cover: '/images/little-wishbook-home.webp',
      images: [],
      url: 'https://little-wishbook.vercel.app/',
      stage: 'Live',
      category: 'Full-stack web app',
      role: 'Designed & built',
      year: '2026',
      features: [
        'Drag-and-drop editor',
        'Photo-collage templates',
        'Yearly planner with progress tracking',
        'Download as PNG or JPG',
      ],
      tags: ['Productivity', 'Planning', 'Web app'],
    },
    3,
  ),
  base(
    {
      title: 'CleckBasket',
      slug: 'cleckbasket',
      featured: false,
      tagline: 'Local food shops in one basket.',
      summary: 'An e-commerce platform where customers can buy from several local food shops in a single order.',
      description:
        'Built for independent food retailers. Customers browse products from different shops, use one shared basket and schedule their collection.',
      cover: '',
      images: [],
      url: 'https://github.com/Aishwaryagithubit/CleckBasket-Ecommerce-portal',
      stage: 'Team project',
      category: 'Full-stack web app',
      role: 'Team member',
      year: '2026',
      features: ['Products from multiple shops', 'One shared basket', 'Scheduled collection'],
      tags: ['PHP', 'SQL', 'E-commerce'],
    },
    4,
  ),
  base(
    {
      title: 'Smart KYC Onboarding',
      slug: 'smart-kyc-onboarding',
      featured: false,
      tagline: 'Fewer rejected applications.',
      summary: 'A hackathon prototype that checks identity documents and forms before they are submitted.',
      description:
        'The concept reads details from identity documents, checks photo quality and points out mismatches early, so applicants can fix problems before they submit.\n\nI worked on the frontend in a team of three.',
      cover: '',
      images: [],
      url: 'https://github.com/Aishwaryagithubit/AI-Assisted-KYC-Intelligence-Layer-for-Smart-Digital-Onboarding',
      stage: 'Prototype',
      category: 'AI automation',
      role: 'Frontend, team of three',
      year: '2026',
      features: [
        'Reads details from ID documents',
        'Checks image quality',
        'Flags mismatched information',
        'Shows application status',
      ],
      tags: ['OCR', 'React', 'Hackathon'],
    },
    5,
  ),
  base(
    {
      title: 'University Chatbot',
      slug: 'university-chatbot',
      featured: false,
      tagline: 'Quick answers for students.',
      summary: 'A Python chatbot that answers common university questions and can be taught new replies.',
      description:
        'A command-line assistant that recognises keywords in a question and replies from a knowledge base. Users can teach it new answers, and every conversation is logged for review.',
      cover: '',
      images: [],
      url: 'https://github.com/Aishwaryagithubit/Chatbot',
      stage: 'Open source',
      category: 'AI agent & chatbot',
      role: 'Built',
      year: '2026',
      features: ['Keyword recognition', 'Learns new replies from users', 'Conversation logs'],
      tags: ['Python', 'Chatbot', 'Education'],
    },
    6,
  ),
  base(
    {
      title: 'Drought Prediction & Crop Advisory',
      slug: 'drought-prediction',
      featured: false,
      tagline: 'Earlier warnings for farmers.',
      summary: 'A tool that estimates drought risk by district and gives crop suggestions.',
      description:
        'The app is designed for early warnings and resource planning. It combines district-level prediction, a risk map and AI-assisted suggestions.',
      cover: '/images/app-drought.webp',
      images: [],
      url: 'https://aishwaryagithubit.github.io/DroughtModel/',
      stage: 'Live',
      category: 'Machine learning',
      role: 'Built',
      year: '',
      features: ['District-level prediction', 'Drought risk map', 'AI-assisted suggestions'],
      tags: ['Python', 'Forecasting', 'Climate'],
    },
    7,
  ),
  base(
    {
      title: 'Healthcare Claims Risk Model',
      slug: 'healthcare-claims-risk',
      featured: false,
      tagline: 'Spotting unusual claims sooner.',
      summary: 'A machine learning system that flags healthcare providers whose claims need a closer look.',
      description:
        'An end-to-end project covering data preparation, feature engineering, classification models and a simple app for exploring the results.',
      cover: '',
      images: [],
      url: 'https://github.com/Aishwaryagithubit/Healthcare-Provider-Fraud-Detection',
      stage: 'Open source',
      category: 'Machine learning',
      role: 'Built',
      year: '2026',
      features: ['Claims data analysis', 'Feature engineering', 'Handles imbalanced data'],
      tags: ['Python', 'scikit-learn', 'Streamlit'],
    },
    8,
  ),
  base(
    {
      title: 'Customer Retention Engine',
      slug: 'customer-retention',
      featured: false,
      tagline: 'Know who may leave, and why.',
      summary: 'A model that identifies customers at risk of leaving and supports retention planning.',
      description:
        'The project predicts customer churn, then turns the findings into practical ideas for keeping customers.',
      cover: '',
      images: [],
      url: 'https://github.com/Aishwaryagithubit/Churn-Retention-Intelligence-Engine',
      stage: 'Open source',
      category: 'Machine learning',
      role: 'Built',
      year: '2026',
      features: ['Churn prediction', 'Customer analysis', 'Retention insights'],
      tags: ['Python', 'Predictive analytics', 'Business'],
    },
    9,
  ),
  base(
    {
      title: 'Demand Forecasting',
      slug: 'demand-forecasting',
      featured: false,
      tagline: 'Plan stock with confidence.',
      summary: 'A forecasting pipeline that uses past sales to predict future product demand.',
      description:
        'It covers the full process, from cleaning and exploring sales data to building and testing the forecasting model.',
      cover: '',
      images: [],
      url: 'https://github.com/Aishwaryagithubit/Demand-Forcasting-Using-Machine-Learning-',
      stage: 'Open source',
      category: 'Machine learning',
      role: 'Built',
      year: '2026',
      features: ['Sales trend analysis', 'End-to-end pipeline', 'Demand prediction'],
      tags: ['Python', 'Forecasting', 'Retail'],
    },
    10,
  ),
  base(
    {
      title: 'Chat Insights Dashboard',
      slug: 'chat-insights',
      featured: false,
      tagline: 'See the patterns in a conversation.',
      summary: 'An app that turns an exported WhatsApp chat into activity, sentiment and usage insights.',
      description:
        'Upload an exported chat to explore message activity, trends and sentiment through interactive charts.\n\nThe demo runs on a free server, so it can take a minute to start.',
      cover: '',
      images: [],
      url: 'https://whatsapp-conversation-analyzer.onrender.com/',
      stage: 'Live',
      category: 'Machine learning',
      role: 'Built',
      year: '2026',
      features: ['Activity trends', 'Sentiment analysis', 'Interactive charts'],
      tags: ['Python', 'NLP', 'Streamlit'],
    },
    11,
  ),
  base(
    {
      title: 'Carequill',
      slug: 'carequill',
      status: 'draft',
      published_at: null,
      tagline: 'Patient-owned health records.',
      summary:
        'A patient-owned health record platform that helps people keep and control their complete health information in one place.',
      description:
        'Carequill is a patient-owned health record idea: one place where people can keep and control their complete health information, with AI assistance.\n\n(Draft — please review the wording and your role before publishing.)',
      cover: '/images/carequill-booth.webp',
      images: [],
      url: '',
      stage: 'In development',
      category: 'Health tech',
      role: '',
      year: '2026',
      features: [],
      tags: ['Health tech', 'AI'],
    },
    12,
  ),
];

export const world_items: Item[] = [
  base(
    {
      title: 'My YouTube channel',
      slug: 'youtube-channel',
      type: 'Video',
      platform: 'YouTube',
      featured: true,
      summary: 'Videos about what I am learning, building and doing.',
      url: socials.youtube,
      video_url: '',
      cover: '/images/portrait-lily-2.webp',
      body: '',
      date: '',
    },
    0,
  ),
  base(
    {
      title: 'On Instagram',
      slug: 'instagram',
      type: 'Social',
      platform: 'Instagram',
      summary: 'Events, projects and behind-the-scenes moments.',
      url: socials.instagram,
      video_url: '',
      cover: '/images/flags-2.webp',
      body: '',
      date: '',
    },
    1,
  ),
  base(
    {
      title: 'On TikTok',
      slug: 'tiktok',
      type: 'Social',
      platform: 'TikTok',
      summary: 'Short videos from everyday life.',
      url: socials.tiktok,
      video_url: '',
      cover: '/images/portrait-lily-1.webp',
      body: '',
      date: '',
    },
    2,
  ),
  base(
    {
      title: 'On LinkedIn',
      slug: 'linkedin',
      type: 'Social',
      platform: 'LinkedIn',
      summary: 'Career news, achievements and community work.',
      url: socials.linkedin,
      video_url: '',
      cover: '/images/about-formal.webp',
      body: '',
      date: '',
    },
    3,
  ),
];

export const workshops: Item[] = [
  base(
    {
      title: 'Basics of Internet Troubleshooting',
      slug: 'internet-troubleshooting',
      summary: 'A live online session for international learners, led during my Nobel Global Internship.',
      description: 'An interactive session on the basics of finding and fixing everyday internet problems.',
      date: '',
      // The exact session date isn't known; the internship's last month keeps it under "Past".
      end_date: '2025-08-31',
      time: 'Apr – Aug 2025',
      location: 'Nobel Learning PBC',
      mode: 'Online',
      cover: '/images/workshop-internet-troubleshooting.webp',
      registration_url: '',
      capacity: '',
      audience: '',
    },
    0,
  ),
  base(
    {
      title: 'Example workshop (draft — edit or delete me)',
      slug: 'example-workshop',
      status: 'draft',
      published_at: null,
      summary: 'A template for your first workshop.',
      description: '',
      date: '',
      end_date: '',
      time: '',
      location: '',
      mode: 'In person',
      cover: '',
      registration_url: '',
      capacity: '',
      audience: '',
    },
    1,
  ),
];

const L = (title: string, url: string, category: string, platform: string, description: string, i: number) =>
  base({ title, url, category, platform, description, slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-') }, i);
export const links: Item[] = [
  L('LinkedIn', socials.linkedin, 'Social', 'LinkedIn', 'Career news and achievements', 0),
  L('Instagram', socials.instagram, 'Social', 'Instagram', 'Events and behind the scenes', 1),
  L('YouTube', socials.youtube, 'Social', 'YouTube', 'Videos', 2),
  L('TikTok', socials.tiktok, 'Social', 'TikTok', 'Short videos', 3),
  L('GitHub', 'https://github.com/Aishwaryagithubit', 'Work', 'GitHub', 'Code and open-source projects', 4),
  L('Academic portfolio', socials.portfolio, 'Work', 'Website', 'Data science and machine learning work', 5),
  L(
    'Request a project demo',
    '/contact/?topic=Project%20demo',
    'Contact',
    'Email',
    'Tell me what you would like to see',
    6,
  ),
  L('Email me', '/contact/', 'Contact', 'Email', 'sahaishwarya07@gmail.com', 7),
];

export const gallery_categories: GalleryCategory[] = [
  ['Events & Conferences', 'Conferences, summits, hackathons, seminars and special gatherings.'],
  ['People & Encounters', "Memorable people I've met — speakers, founders, innovators and inspiring individuals."],
  ['Awards & Recognition', 'Awards, competitions, ceremonies and achievements.'],
  ['Community & Experiences', 'Volunteering, leadership programmes, networking and community activities.'],
  ['Behind the Scenes', 'Product development, creative work, preparation and everyday moments.'],
  ['Travel & Places', 'Places visited and memorable experiences.'],
].map(([name, description], i) => ({
  id: id(),
  name,
  description,
  slug: name
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-'),
  display_order: i,
  created_at: T,
  updated_at: T,
}));
const cat = (name: string) => gallery_categories.find((c) => c.name === name)!.id;

export const gallery_entries: GalleryEntry[] = [];
export const gallery_media: GalleryMedia[] = [];
const E = (
  title: string,
  slug: string,
  category: string,
  description: string,
  featured: boolean,
  photos: [string, string, string, number, number][],
  event_role = '',
) => {
  const eid = id();
  gallery_entries.push({
    id: eid,
    title,
    slug,
    description,
    category_id: cat(category),
    event_name: '',
    event_role,
    location: '',
    event_date: null,
    external_url: '',
    memorable_moments: '',
    meaning: '',
    featured,
    status: 'published',
    published_at: T,
    created_at: T,
    updated_at: T,
  });
  photos.forEach(([f, alt, caption, width, height], i) =>
    gallery_media.push({
      id: id(),
      gallery_entry_id: eid,
      media_url: `/images/${f}`,
      storage_key: `static/${f}`,
      alt_text: alt,
      caption,
      display_order: i,
      width,
      height,
      created_at: T,
    }),
  );
};
E(
  'Showcasing a health-tech idea',
  'showcasing-carequill',
  'Events & Conferences',
  "Presenting a concept that brings a person's health information into one place, and talking it through with curious visitors.",
  true,
  [
    [
      'carequill-booth.webp',
      'Aishwarya standing at an exhibition booth beside a laptop',
      'At the exhibition booth',
      960,
      1280,
    ],
    [
      'carequill-team.webp',
      'A group of five smiling in front of an exhibition banner',
      'A group photo at the stand',
      1280,
      960,
    ],
  ],
  'At the exhibition booth',
);
E(
  'A moment at the mic',
  'a-moment-at-the-mic',
  'Community & Experiences',
  'Microphone in hand, sharing a few words with the room.',
  true,
  [
    [
      'at-the-mic.webp',
      'Aishwarya in a black polka-dot outfit holding a microphone and speaking, beside a colleague',
      'Sharing a few words',
      853,
      1280,
    ],
  ],
);
E(
  'Under a sky of flags',
  'under-a-sky-of-flags',
  'Community & Experiences',
  'A bright afternoon beneath a canopy of flags from around the world.',
  true,
  [
    [
      'flags-1.webp',
      'Selfie of Aishwarya in a black polka-dot top under a canopy of international flags',
      '',
      960,
      1280,
    ],
    ['flags-2.webp', 'Aishwarya smiling beneath colourful flags', '', 960, 1280],
  ],
);
E(
  'Evening portraits',
  'evening-portraits',
  'Behind the Scenes',
  'Soft evening light, a pink lily and a quiet moment.',
  true,
  [
    ['portrait-lily-1.webp', 'Portrait of Aishwarya in black with a pink lily in her hair', '', 719, 1280],
    ['portrait-lily-2.webp', 'Aishwarya looking at the camera, a lily tucked behind her ear', '', 719, 1280],
    ['portrait-lily-3.webp', 'Warm-toned portrait with a pink lily', '', 960, 1280],
  ],
);

export const seed = {
  settings,
  products,
  world_items,
  workshops,
  links,
  gallery_categories,
  gallery_entries,
  gallery_media,
};
