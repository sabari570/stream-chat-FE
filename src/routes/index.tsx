import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import Spinner from '../components/common/Spinner';
import { PublicRoute } from './PublicRoute';
import ChatRoomPage from '../pages/chat/ChatRoomPage';
import NotFoundPage from '../pages/NotFoundPage';

const Login = lazy(() => import('../pages/auth/LoginPage'));
const Signup = lazy(() => import('../pages/auth/SignupPage'));
const ChatHomePage = lazy(() => import('../pages/chat/ChatHomePage'));

const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="/auth/login" element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        } />
        <Route path="/auth/signup" element={
          <PublicRoute>
            <Signup />
          </PublicRoute>
        } />
        <Route
          path="/dashboard/*"
          element={
            <ProtectedRoute>
              <ChatHomePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat/:conversation_id"
          element={
            <ProtectedRoute>
              <ChatRoomPage />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to="/auth/login" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
