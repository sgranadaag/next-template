export interface NavigationLink {
  label: string;
  href: string;
}

export interface NavigationSchema {
  brand: NavigationLink;
  links: NavigationLink[];
}
