import { hasPermission } from '@/constants/permissions';
import { useAuthStore } from '@/store';
import { type Permission, Role } from '@/types';
import { useMemo } from 'react';

export const usePermission = () => {
  const { user } = useAuthStore();

  const checkPermission = useMemo(() => {
    return (permission: Permission): boolean => {
      if (!user || !user.role) return false;
      return hasPermission(user.role, permission);
    };
  }, [user]);

  const checkRole = useMemo(() => {
    return (role: Role): boolean => {
      if (!user || !user.role) return false;
      return user.role === role;
    };
  }, [user]);

  const checkAnyRole = useMemo(() => {
    return (roles: Role[]): boolean => {
      if (!user || !user.role) return false;
      return roles.includes(user.role);
    };
  }, [user]);

  const isBuyer = useMemo(() => {
    return checkRole(Role.BUYER);
  }, [checkRole]);

  const isSeller = useMemo(() => {
    return checkRole(Role.SELLER);
  }, [checkRole]);

  return {
    checkPermission,
    checkRole,
    checkAnyRole,
    isBuyer,
    isSeller,
    user,
  };
};
