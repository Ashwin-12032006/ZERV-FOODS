export interface IHeroSection {
  _id: string;
  heroSectionId: string;
  imageUrl: string;
  primaryHeading: string;
  secondaryHeading: string;
  displayButton: boolean;
  buttonLabel: string;
  type?: string;
}

export interface IStorySection {
  imageUrl: string;
  heading: string;
  content: string;
}

export interface IThemeColors {
  logo?: string;
  logoUrl?: string;
  logoRadius?: string;
  primaryColor: string;
  secondaryColor: string;
  type?: string;
  lightPrimaryColor?: string;
  lightSecondaryColor?: string;
  lightLogoUrl?: string;
  lightLogo?: string;
}

export interface ISocialProfiles {
  facebook: string;
  twitter: string;
  instagram: string;
  youTube: string;
}

export interface IWebsiteConfig {
  restaurantId: string;
  section1: IHeroSection[];
  section2: IStorySection[];
  theme: IThemeColors;
  socialProfiles: ISocialProfiles;
  restaurantName: string;
  legalEntityName: string;
  contactInfo: {
    phone: string;
    email: string;
  };
  configId: string;
  isCateringEnabled: boolean;
  cateringAbout: ICateringAbout;
  cateringGallery: ICateringGalleryItem[];
  entranceModal?: IEntranceModal;
}

export interface IEntranceModal {
  enabled: boolean;
  title: string;
  body: string;
  imageName: string;
  startAt: string | null;
  endAt: string | null;
  imageUrl: string;
  ctaLabel: string;
  ctaLink: string;
}

export interface ICateringAbout {
  heading: string;
  content: string;
  imageName: string;
  cateringCtaButton: boolean;
  cateringCtaButtonLabel: string;
  cateringRedirectLink: string;
  imageUrl: string;
}

export interface ICateringGalleryItem {
  title: string;
  imageUrl: string;
}

export interface IWebsiteConfigContextType {
  config: {
    heroSections: IHeroSection[];
    storySections: IStorySection[];
    theme: {
      primary: string;
      secondary: string;
      logo?: string;
      logoUrl?: string;
      logoRadius?: string;
      type?: string;
      lightPrimary?: string;
      lightSecondary?: string;
      lightLogoUrl?: string;
      lightLogo?: string;
    };
    socialProfiles: ISocialProfiles;
    restaurantName: string;
    legalEntityName: string;
    isCateringEnabled: boolean;
    contactInfo: {
      phone: string;
      email: string;
    };
    cateringAbout: ICateringAbout;
    cateringGallery: ICateringGalleryItem[];
    entranceModal?: IEntranceModal;
    restaurantId: string;
    configId: string;
  };
  isConfigLoaded: boolean;
  isLoading: boolean;
  error: Error | null;
}
