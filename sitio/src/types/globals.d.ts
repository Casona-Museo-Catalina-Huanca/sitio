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
