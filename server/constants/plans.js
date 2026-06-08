// server/constants/plans.js

export const PLAN_CONFIG = {
  trial: {
    name: "Trial",
    price: 0,
    maxFacilities: 2,
    maxStaff: 3,
    analyticsAccess: false,
    customDomain: false,
  },
  starter: {
    name: "Starter",
    price: 3000,
    maxFacilities: 3,
    maxStaff: 5,
    analyticsAccess: false,
    customDomain: false,
  },
  pro: {
    name: "Pro",
    price: 7000,
    maxFacilities: 10,
    maxStaff: 15,
    analyticsAccess: true,
    customDomain: true,
  },
  enterprise: {
    name: "Enterprise",
    price: 15000,
    maxFacilities: 999,
    maxStaff: 999,
    analyticsAccess: true,
    customDomain: true,
  },
};