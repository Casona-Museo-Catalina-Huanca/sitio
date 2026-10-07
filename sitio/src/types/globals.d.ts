interface MenuItem {
    name: string;
    href: string;
}

interface HeaderProps {
  menuItems: MenuItem[];
};

interface CarouselImage {
  key: string;
  src: string;
  // CSS object-position: which part of the photo stays visible when it's cropped.
  position: string;
}

interface CarouselSlide {
  key: string;
  images: CarouselImage[];
  caption?: string;
}
