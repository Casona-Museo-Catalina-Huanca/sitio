interface MenuItem {
    name: string;
    href: string;
}

interface HeaderProps {
  menuItems: MenuItem[];
};

interface LanguageSwitcherProps {
  className?: string;
  // Called when a language is picked, e.g. to close the mobile menu.
  onSelect?: () => void;
}

interface CarouselImage {
  key: string;
  src: string;
  // CSS object-position: which part of the photo stays visible when it's cropped.
  position: string;
  // Tiny blurred preview from Sanity, shown while the full photo loads.
  blurDataURL?: string;
}

interface CarouselSlide {
  key: string;
  images: CarouselImage[];
  caption?: string;
}

// Ambient declarations: types from packages are referenced with import("...") so this file stays global
// (a top-level import would turn it into a module and hide these types from the rest of the code).

// --- Component props ---

interface PhotoCarouselProps {
  slides: CarouselSlide[];
  alt: string;
  // Called once for each photo on the first slide when it finishes loading.
  onFirstSlideImageLoad?: () => void;
}

interface HomePageContentProps {
  slides: CarouselSlide[];
  alt: string;
  children: import("react").ReactNode;
}

interface FileLinksProps {
  url: string;
  downloadLabel: string;
  openLabel: string;
}

interface SectionHeadingProps {
  children: import("react").ReactNode;
}

interface InfoBlockProps {
  icon?: string;
  header: import("react").ReactNode;
  children?: import("react").ReactNode;
}

interface LabeledLineProps {
  icon?: string;
  label: string;
  children: import("react").ReactNode;
}

interface ExternalLinkProps {
  href: string;
  children: import("react").ReactNode;
}

// --- Sanity query results ---

type SanityCarouselImage = import("@sanity/image-url").SanityImageSource & {
  _key: string;
  asset?: unknown;
  hotspot?: { x: number; y: number };
  lqip?: string;
};

// A page document's "carousel" field, as projected by CAROUSEL_PROJECTION.
type SanityCarousel = { _key: string; caption?: string; images?: SanityCarouselImage[] }[];

// The home page's fixed text sections (welcome, mission, vision, about) each have a heading and text,
// resolved to the active locale; a section the client hasn't filled in comes back null.
interface HomePage {
  carousel?: SanityCarousel;
  welcome?: { heading?: string; body?: import("next-sanity").PortableTextBlock[] } | null;
  mission?: { heading?: string; body?: import("next-sanity").PortableTextBlock[] } | null;
  vision?: { heading?: string; body?: import("next-sanity").PortableTextBlock[] } | null;
  about?: { heading?: string; body?: import("next-sanity").PortableTextBlock[] } | null;
  legendUrl?: string | null;
}

interface ResourcesPage {
  carousel?: SanityCarousel;
  intro?: string;
}

interface ResourceFile {
  _key: string;
  url: string;
  filename: string;
}

interface VisitPage {
  email?: string;
  educationEmail?: string;
  phone?: string;
  facebookUrl?: string;
  restaurantName?: string;
  restaurantDescription?: string;
  restaurantUrl?: string;
  restaurantPhone?: string;
  shopName?: string;
  shopPhone?: string;
  lodgingLabel?: string;
  lodgingUrl?: string;
  hours?: { _key: string; place: string; schedule: string }[];
  admissionPrices?: { _key: string; category: string; price?: number }[];
  groupVisits?: string;
  freeEntry?: string;
  team?: { _key: string; role: string; name?: string }[];
  address?: string;
  mapLocation?: { lat: number; lng: number };
  directions?: import("next-sanity").PortableTextBlock[];
  directionsMap?: import("@sanity/image-url").SanityImageSource & { asset?: unknown };
  directionsMapDimensions?: { width: number; height: number };
}

interface SiteSettings {
  description?: string;
}

// The visitPage fields the footer shows.
interface FooterContact {
  address?: string;
  email?: string;
}

// A month of noticias on the noticias page.
interface MonthGroup {
  key: string;
  date: string;
  items: import("next-sanity").SanityDocument[];
}
