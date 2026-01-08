export interface IActiveHours {
  open: string;
  close: string;
}

export interface IDaySchedule {
  day: string;
  activeHours: IActiveHours[];
  isClosed: boolean;
}

export interface IHours {
  day: string;
  open: string;
  close: string;
  isClosed: boolean;
  activeHours?: IActiveHours[];
}

export interface ICuisineType {
  cuisineId: string;
  cuisineName: string;
}

export interface ILocation {
  type: string;
  coordinates: [number, number];
}

export interface IBranch {
  _id: string;
  name: string;
  restaurantId: string;
  address: string;
  phone: string;
  email: string;
  timezone: string;
  taxRate: number;
  stripeKey: string;
  doorDashKey: string;
  cuisineType: {
    cuisineId: string;
    cuisineName: string;
  }[];
  hours: {
    storeHours: IHours[];
    pickupHours: IDaySchedule[]; // Use IDaySchedule here
    deliveryHours: IHours[];
  };
  preparationTimeInMins: number[];
  autoAcceptOrder: boolean;
  branchId: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  location: {
    type: string;
    coordinates: number[];
  };
  deliveryRadiusKm?: number;
}

export interface IBranchResponse {
  data: {
    totalItems: number;
    totalPages: number;
    skip: number;
    limit: number;
    items: IBranch[];
  };
}
