'use client';
import { useTheme } from 'next-themes';
import { updatePreferences } from '@/api/preferences';
import type { Preferences, AuthUser } from '@/api/types';
import { gameText } from './gameText';
import styles from './ThemeSelect.module.css';

const THEMES: Preferences['theme'][] = ['system', 'light', 'dark'];

export default function ThemeSelect({ user }: { user: AuthUser }) {
  const { theme, setTheme } = useTheme();

  const change = async (value: Preferences['theme']) => {
    setTheme(value);
    try {
      await updatePreferences(user.id, { theme: value });
    } catch (error) {
      console.error('Teme ni bilo mogoče shraniti', error);
    }
  };

  return (
    <div role="group" aria-label={gameText.theme.label} className={styles.group}>
      {THEMES.map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          className={styles.button}
          onClick={() => void change(value)}
        >
          {gameText.theme[value]}
        </button>
      ))}
    </div>
  );
}