'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/store/auth';

interface AuthGuardProps {
  children: React.ReactNode;
  roles?: ('admin' | 'doctor' | 'patient')[];
}

export default function AuthGuard({ children, roles }: AuthGuardProps) {
  const { user, loading, loadProfile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
    if (!loading && user && roles && !roles.includes(user.role)) {
      // Redirigir al dashboard correcto según rol
      const redirectMap = {
        admin: '/admin',
        doctor: '/doctor/prescriptions',
        patient: '/patient/prescriptions',
      };
      router.push(redirectMap[user.role]);
    }
  }, [user, loading, roles, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) return null;
  if (roles && !roles.includes(user.role)) return null;

  return <>{children}</>;
}
