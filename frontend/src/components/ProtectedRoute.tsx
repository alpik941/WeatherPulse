import React from 'react';
import { Route, Redirect, RouteProps } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps extends RouteProps {
  redirectTo?: string;
}

// React Router v5 стиль (сохранён согласно архитектурным указаниям).
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ redirectTo = '/login', ...rest }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: 16 }}>Загрузка...</div>;
  return user ? <Route {...rest} /> : <Redirect to={redirectTo} />;
};
