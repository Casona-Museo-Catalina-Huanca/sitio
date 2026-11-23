// Ambient declarations: types from packages are referenced with import("...") so this file stays global
// (a top-level import would turn it into a module and hide these types from the rest of the code).

// --- Component props ---

interface MenuItem {
  name: string;
  href: string;
}

interface HeaderProps {
  menuItems: MenuItem[];
  showHiddenLocales?: boolean;
}

interface LanguageSwitcherProps {
  className?: string;
  // e.g. to close the mobile menu.
  onSelect?: () => void;
  // True in draft mode, so translators can reach locales hidden from visitors.
  showHiddenLocales?: boolean;
}

interface CarouselImage {
  key: string;
  src: string;
  // CSS object-position from the Studio hotspot.
  position: string;
  blurDataURL?: string;
}

interface CarouselSlide {
  key: string;
  images: CarouselImage[];
  caption?: string;
}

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

interface YoutubeVideoProps {
  videoId: string;
  // The iframe's accessible name.
  title: string;
}

interface SectionHeadingProps {
  id?: string;
  children: import("react").ReactNode;
}

interface SubsectionHeadingProps {
  children: import("react").ReactNode;
}

interface JumpLinksProps {
  // Each id is an element id on the page.
  links: { id: string; label: string }[];
  // In the content column below xl, instead of the sticky sidebar from xl.
  inline?: boolean;
}

interface BoxImage {
  src: string;
  width: number;
  height: number;
  blurDataURL?: string;
}

interface ImageTextBoxProps {
  // Still used as the photos' alt text and the audio player's label when hidden.
  title: string;
  hideTitle?: boolean;
  description?: string;
  images?: BoxImage[];
  audioUrl?: string;
}

interface BoxImageCarouselProps {
  images: BoxImage[];
  alt: string;
}

interface AudioPlayerProps {
  src: string;
  // Read out by screen readers on the play button and timeline.
  label: string;
}

interface WorkshopBoxProps {
  number: number;
  title: string;
  // color is a theme color name, e.g. "success".
  tag?: { label: string; color: string };
  sections: { label: string; text: string }[];
  defaultOpen?: boolean;
}

interface InfoBlockProps {
  icon: string;
  header?: import("react").ReactNode;
  children: import("react").ReactNode;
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

type SanityCarousel = { _key: string; caption?: string; images?: SanityCarouselImage[] }[];

// A section the client hasn't filled in comes back null.
interface HomePage {
  carousel?: SanityCarousel;
  welcome?: { heading?: string; body?: import("next-sanity").PortableTextBlock[] } | null;
  mission?: { heading?: string; body?: import("next-sanity").PortableTextBlock[] } | null;
  vision?: { heading?: string; body?: import("next-sanity").PortableTextBlock[] } | null;
  about?: { heading?: string; body?: import("next-sanity").PortableTextBlock[] } | null;
  legendUrl?: string | null;
  video?: { heading?: string; body?: import("next-sanity").PortableTextBlock[]; url?: string } | null;
}

interface ResourcesPage {
  carousel?: SanityCarousel;
  workshopsIntro?: string;
  floriachaVideo?: string;
  floriachaDescription?: string;
  intro?: string;
}

interface Workshop {
  _id: string;
  title: string;
  category?: string;
  // In minutes.
  duration?: number;
  audience?: string;
  mediation?: string;
  activity?: string;
  result?: string;
}

interface ResourceFile {
  _key: string;
  url: string;
  filename: string;
}

interface EducationalMaterial {
  _id: string;
  name: string;
  description?: string;
  level: "inicial" | "primaria" | "secundaria";
  files?: ResourceFile[] | null;
}

interface Noticia {
  _id: string;
  title: string;
  publishedAt: string;
  eventDate?: string | null;
  // eventDate if set, otherwise publishedAt.
  feedDate: string;
  description?: import("next-sanity").PortableTextBlock[] | null;
  image?: import("@sanity/image-url").SanityImageSource | null;
  imageDimensions?: { width: number; height: number } | null;
}

interface MonthGroup {
  key: string;
  date: string;
  items: Noticia[];
}

interface VisitPage {
  email?: string;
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
}

// As projected by BOX_IMAGE_PROJECTION; null when the field is empty.
interface SanityBoxImage {
  asset?: import("@sanity/image-url").SanityImageSource;
  dimensions?: { width: number; height: number };
  lqip?: string;
}

interface ExhibitionListItem {
  _id: string;
  title: string;
  // The exhibition's URL is built from it.
  spanishTitle: string;
  // Only used for sorting.
  artifactCount: number;
  coverImage?: SanityBoxImage | null;
  artifactImage?: SanityBoxImage | null;
}

interface ExhibitionArtifact {
  _id: string;
  title: string;
  description?: string;
  images?: SanityBoxImage[] | null;
  audioUrl?: string | null;
  hideTitle?: boolean | null;
  // At most one subsection _key per exhibition the artifact is in.
  subsectionKeys?: string[] | null;
}

interface ExhibitionDetail {
  title: string;
  description?: string;
  // Meant only for the Guillermo Guzmán Manzaneda exhibition.
  worksPdf?: { name?: string | null; url?: string | null } | null;
  subsections?: { _key: string; title: string; description?: string | null }[] | null;
  artifacts?: ExhibitionArtifact[] | null;
}

interface SiteSettings {
  description?: string;
  shareImage?: ShareImage | null;
}

// A Sanity image field as stored, so its crop and hotspot reach the URL builder.
type ShareImage = import("@sanity/image-url").SanityImageSource & { asset?: unknown };

interface FooterContact {
  address?: string;
  email?: string;
}
