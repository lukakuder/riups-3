import { useId, useState, type SubmitEvent } from 'react';
import type { AuthUser, UpdateProfileData } from '@/api/types';
import { gameText } from './gameText';
import styles from './AuthDialog.module.css';

type EditProfileFormProps = {
  user: AuthUser;
  onSave: (data: UpdateProfileData) => Promise<void>;
};

function EditProfileForm({ user, onSave }: EditProfileFormProps) {
  const id = useId();
  const [username, setUsername] = useState(user.username);
  const [email, setEmail] = useState(user.email);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: SubmitEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    setMessage(null);
    try {
      await onSave({ username, email });
      setMessage(gameText.profile.savedMessage);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : gameText.errors.unknown);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={(event) => void submit(event)}>
      <div className={styles.field}>
        <label htmlFor={`${id}-username`}>{gameText.profile.usernameLabel}</label>
        <input
          id={`${id}-username`}
          className={styles.input}
          type="text"
          autoComplete="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-email`}>{gameText.profile.emailLabel}</label>
        <input
          id={`${id}-email`}
          className={styles.input}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      {error && (
        <p className={styles.formError} role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className={styles.hint} role="status">
          {message}
        </p>
      )}
      <button type="submit" className={styles.submit} disabled={isSaving}>
        {isSaving ? gameText.profile.savingLabel : gameText.profile.saveLabel}
      </button>
    </form>
  );
}

export default EditProfileForm;