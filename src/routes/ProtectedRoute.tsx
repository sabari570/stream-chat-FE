import React from 'react';
import { useRecoilValue } from 'recoil';
import { Navigate, useLocation } from 'react-router-dom';
import { authAtom } from '../recoil/atoms/authAtom';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = useRecoilValue(authAtom);
  const location = useLocation();

  if (auth.isLoading) return <div>Loading...</div>;
  if (!auth.isAuthenticated) return <Navigate to="/auth/login" state={{ from: location }} replace />;
  return <>{children}</>;
};

export default ProtectedRoute;
