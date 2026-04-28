import { Permission, Role } from '@/types';

// Role-Permission mapping (dashboard: buyer vs seller)
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [Role.BUYER]: [Permission.ORDER_VIEW],
  [Role.SELLER]: [
    Permission.PRODUCT_CREATE,
    Permission.PRODUCT_UPDATE,
    Permission.PRODUCT_DELETE,
    Permission.PRODUCT_VIEW,
    Permission.ORDER_VIEW,
    Permission.ORDER_MANAGE,
  ],
};

export const getPermissionsForRole = (role: Role): Permission[] => {
  return ROLE_PERMISSIONS[role] || [];
};

export const hasPermission = (userRole: Role, permission: Permission): boolean => {
  const permissions = getPermissionsForRole(userRole);
  return permissions.includes(permission);
};
