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
  hours: {
    storeHours: IDaySchedule[];
    pickupHours: IDaySchedule[];
    deliveryHours: IDaySchedule[];
  };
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
  location: ILocation;
  phone: string;
  email: string;
  timezone: string;
  taxRate: number;
  stripeKey: string;
  doorDashKey: string;
  cuisineType: ICuisineType[];
  hours: {
    storeHours: IDaySchedule[];
    pickupHours: IDaySchedule[];
    deliveryHours: IDaySchedule[];
  };
  preparationTimeInMins: number[];
  branchId: string;
  createdAt: string;
  updatedAt: string;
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
