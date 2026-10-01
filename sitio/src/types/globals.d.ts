interface MenuItem {
    name: string;
    href: string;
}

interface HeaderProps {
  menuItems: MenuItem[];
};

interface CarouselImage {
  src: string;
  position: string;
}

interface CarouselSlide {
  images: CarouselImage[];
  caption?: string;
}
