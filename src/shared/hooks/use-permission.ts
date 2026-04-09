import { hasPermission } from '@/constants/permissions';
import { useAuthStore } from '@/store';
import { type Permission, Role } from '@/types';
import { useMemo } from 'react';

export const usePermission = () => {
  const { user } = useAuthStore();

  const checkPermission = useMemo(() => {
    return (permission: Permission): boolean => {
      if (!user) return false;
      return hasPermission(user.role, permission);
    };
  }, [user]);

  const checkRole = useMemo(() => {
    return (role: Role): boolean => {
      if (!user) return false;
      return user.role === role;
    };
  }, [user]);

  const checkAnyRole = useMemo(() => {
    return (roles: Role[]): boolean => {
      if (!user) return false;
      return roles.includes(user.role);
    };
  }, [user]);

  const isAdmin = useMemo(() => {
    return checkRole(Role.ADMIN);
  }, [checkRole]);

  const isSeller = useMemo(() => {
    return checkRole(Role.SELLER);
  }, [checkRole]);

  const isUser = useMemo(() => {
    return checkRole(Role.USER);
  }, [checkRole]);

  return {
    checkPermission,
    checkRole,
    checkAnyRole,
    isAdmin,
    isSeller,
    isUser,
    user,
  };
};
