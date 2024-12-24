import { Permission } from '../enums/permissions.enum';
import { RoleName } from '../enums/role-name.enum';

export const organizationSeedData = {
  roles: [
    {
      name: RoleName.SUPER_ADMIN,
      permissions: Object.values(Permission),
    },
    {
      name: RoleName.ADMIN,
      // permissions: [
      //   Permission.CHAT,
      //   Permission.FILE,
      //   Permission.CALL,
      //   Permission.NEW_LEADS,
      //   Permission.REVIEW,
      // ],
    },
    {
      name: RoleName.EMPLOYEE,
      // permissions: [Permission.CHAT, Permission.FILE, Permission.CALL],
    },
    {
      name: RoleName.ANALYTICS,
      // permissions: [Permission.CHAT, Permission.FILE, Permission.REVIEW],
    },
    {
      name: RoleName.PARTNERS,
      // permissions: [Permission.CHAT, Permission.FILE, Permission.NEW_LEADS],
    },
  ],

  designations: [
    // Super Admin - Rank 1
    { name: 'Country Head', grade: 1 },

    // Admin - Rank 2,3,4
    { name: 'Regional Manager', grade: 2 },
    { name: 'Area Manager', grade: 3 },
    { name: 'Branch Manager', grade: 4 },

    // Employee - Rank 5,6
    { name: 'Team Lead', grade: 5 },
    { name: 'Sales Executive', grade: 6 },

    // Analytics - Rank 7
    { name: 'Data Analyst', grade: 7 },

    // Partners - Rank 8
    { name: 'Channel Partner', grade: 8 },
  ],

  superAdmin: {
    name: 'Super Admin',
    email: 'superadmin@fincorp.com',
    password: 'superadmin@123',
    country: 'India',
    state: 'Maharashtra',
    location: 'Mumbai',
    phone: '+91-9999999999',
  },
};
