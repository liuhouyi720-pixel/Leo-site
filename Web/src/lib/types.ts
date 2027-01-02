export interface SiteLink {
  label: string;
  href: string;
}

export interface SiteConfig {
  brandName: string;
  resumePath: string;
  linkedinUrl: string;
  handshakeUrl: string;
  defaultEmail: string;
  contactEmail: string;
  navLinks: SiteLink[];
}

export interface HomeAction {
  label: string;
  href: string;
  variant: 'primary' | 'light';
}

export interface HomeContent {
  hero: {
    title: string;
    description: string;
    image: { src: string; alt: string };
    actions: HomeAction[];
  };
  currentFocus: {
    heading: string;
    cards: Array<{
      label: string;
      href: string;
      title: string;
      description: string;
      image: { src: string; alt: string };
    }>;
  };
  howIWork: {
    heading: string;
    caption: string;
    items: Array<{ title: string; description: string }>;
    actions: HomeAction[];
    image: { src: string; alt: string; width: number; height: number };
  };
  latestPerspectives: {
    heading: string;
    count: number;
  };
  ctaStrip: {
    heading: string;
    actions: HomeAction[];
  };
}

export interface AboutContent {
  title: string;
  introduction: string;
  sections: Array<{
    title: string;
    content: string;
  }>;
}

export interface ExperienceEntry {
  period: Array<{ datetime: string; label: string }>;
  periodSuffix?: string;
  location: string;
  organization: string;
  role: string;
  bullets?: string[];
  description?: string;
}

export interface ExperienceContent {
  eyebrow: string;
  title: string;
  intro: string;
  work: ExperienceEntry[];
  education: ExperienceEntry[];
}

export interface ProjectMetric {
  label: string;
  value: string;
  note: string;
}

export interface ProjectMethod {
  name: string;
  explain: string;
}

export interface ProjectGlossaryItem {
  term: string;
  explain: string;
}

export interface ProjectFigure {
  src: string;
  caption: string;
  source: string;
}

export interface ProjectDownload {
  label: string;
  path: string;
}

export interface ProjectItem {
  id: string;
  listingImage?: string;
  title: string;
  subtitle: string;
  date: string;
  dateLabel?: string;
  tags: string[];
  status: string;
  featuredCluster?: string | null;
  featured: boolean;
  demoUrl?: string;
  detailUrl?: string;
  detailLabel: string;
  video?: {
    src: string;
    poster: string;
    caption: string;
  };
  cover?: {
    src: string;
    alt: string;
    caption: string;
    href?: string;
  } | null;
  oneLiner: string;
  problem: string;
  approach: string;
  results: string;
  meaning: string;
  metrics: ProjectMetric[];
  methods: ProjectMethod[];
  glossary: ProjectGlossaryItem[];
  figures: ProjectFigure[];
  downloads: ProjectDownload[];
}

export interface ArticleTranslation {
  label: string;
  title: string;
  summary: string;
  imageAlt?: string;
  imageCaption?: string;
  markdownFile: string;
}

export interface ArticleGalleryImage {
  src: string;
  alt: string;
}

export interface ArticleItem {
  revision?: string;
  category?: string;
  id: string;
  title: string;
  date: string;
  summary: string;
  imageUrl: string;
  imageOrientation?: 'portrait' | 'landscape';
  imageAlt?: string;
  imageCaption?: string;
  markdownFile: string;
  defaultLanguage?: string;
  translations?: Record<string, ArticleTranslation>;
  galleryImages?: ArticleGalleryImage[];
}

export interface GallerySource {
  label: string;
  href: string;
  summary?: string;
}

export interface GalleryPhoto {
  src: string;
  title: string;
  caption?: string;
  alt?: string;
  wide?: boolean;
  clockwise?: boolean;
  sources?: GallerySource[];
}
