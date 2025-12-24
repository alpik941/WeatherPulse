import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { ProfileSettings } from './ProfileSettings';

const updateUserProfileMock = vi.fn();

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { uid: 'u1', displayName: 'User', email: null, photoURL: null, isAnonymous: false, emailVerified: true },
    loading: false,
    error: null,
    signInGoogle: vi.fn(),
    signInEmail: vi.fn(),
    signUpEmail: vi.fn(),
    signOut: vi.fn(),
    signInAnon: vi.fn(),
    clearError: vi.fn(),
    updateUserProfile: updateUserProfileMock,
  })
}));

vi.mock('../hooks/useAvatar', () => ({
  useAvatar: () => ({ data: null, isLoading: false, upload: vi.fn(), remove: vi.fn() })
}));

vi.mock('../hooks/useUserSettings', () => ({
  useUserSettings: () => ({ isLoading: false })
}));

vi.mock('../i18n', () => ({
  useI18n: () => ({ t: (k: string) => k })
}));

describe('ProfileSettings', () => {
  it('отображает плейсхолдер аватара', () => {
    render(<ProfileSettings />);
    const img = screen.getByAltText('avatar');
    expect(img).toBeTruthy();
  });

  it('сохраняет имя пользователя', () => {
    render(<ProfileSettings />);
    const input = screen.getByDisplayValue('User');
    fireEvent.input(input, { target: { value: 'Новое имя' } });
    const saveBtn = screen.getByText('profile.save');
    fireEvent.click(saveBtn);
    expect(updateUserProfileMock).toHaveBeenCalled();
  });
});
