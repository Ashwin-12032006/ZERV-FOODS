export interface IHeroSection {
  _id: string;
  heroSectionId: string;
  imageUrl: string;
  primaryHeading: string;
  secondaryHeading: string;
  displayButton: boolean;
  buttonLabel: string;
}

export interface IStorySection {
  imageUrl: string;
  heading: string;
  content: string;
}

export interface IThemeColors {
  logo?: string;
  logoUrl?: string;
  primaryColor: string;
  secondaryColor: string;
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
  section2: IStorySection;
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
}

export interface IWebsiteConfigContextType {
  config: {
    heroSections: IHeroSection[];
    storySection: IStorySection;
    theme: {
      primary: string;
      secondary: string;
      logo?: string;
      logoUrl?: string;
    };
    socialProfiles: ISocialProfiles;
    restaurantName: string;
    legalEntityName: string;
     isCateringEnabled: boolean;
    contactInfo: {
      phone: string;
      email: string;
    };
  };
  isConfigLoaded: boolean;
  isLoading: boolean;
  error: Error | null;
}
