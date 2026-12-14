import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui';
import { normalizeAuthError } from '@/features/auth';

import { useUpdateUserAvatar } from '../hooks';
import { avatarSchema } from '../schemas';

import { UserAvatar } from './UserAvatar';

import type { UserProfile } from '@stagegate/contracts';

interface Props {
  profile: UserProfile;
  disabled?: boolean;
  onPendingChange: (pending: boolean) => void;
  onDirtyChange: (dirty: boolean) => void;
}

export const AvatarEditor = ({ profile, onPendingChange, onDirtyChange, disabled }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>();
  const [error, setError] = useState<string>();

  const mutation = useUpdateUserAvatar(profile.userId);

  useEffect(() => {
    onPendingChange(mutation.isPending);
  }, [mutation.isPending, onPendingChange]);

  useEffect(() => {
    onDirtyChange(Boolean(file));
  }, [file, onDirtyChange]);

  useEffect(() => {
    if (!file) {
      setPreview(undefined);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const upload = async () => {
    if (!file) return;

    setError(undefined);

    try {
      await mutation.mutateAsync({
        action: 'upload',
        file,
        expectedVersion: profile.version,
      });

      setFile(null);
    } catch (error) {
      setError(normalizeAuthError(error).message);
    }
  };

  const remove = async () => {
    setError(undefined);

    try {
      await mutation.mutateAsync({
        action: 'remove',
        expectedVersion: profile.version,
      });

      setFile(null);
    } catch (error) {
      setError(normalizeAuthError(error).message);
    }
  };

  const busy = disabled ?? mutation.isPending;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-5">
        {preview ? (
          <img
            src={preview}
            alt="Selected avatar preview"
            className="size-24 rounded-full object-cover"
          />
        ) : (
          <UserAvatar
            key={`${profile.userId}:${profile.avatarUrl ?? ''}`}
            userId={profile.userId}
            displayName={profile.displayName}
            avatarUrl={profile.avatarUrl}
            className="size-24"
          />
        )}
        <div className="space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={(event) => {
              const selected = event.target.files?.[0];
              event.target.value = '';
              if (!selected) return;

              const result = avatarSchema.safeParse(selected);

              if (!result.success) {
                setError(result.error.issues[0]?.message);
                return;
              }
              setError(undefined);
              setFile(result.data);
            }}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
            >
              Choose image
            </Button>
            {profile.avatarUrl && !file && (
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() => {
                  void remove();
                }}
              >
                Remove
              </Button>
            )}
          </div>
          <p className="text-sm text-muted-foreground">JPEG, PNG, or WebP. Maximum 5 MiB.</p>
        </div>
      </div>

      {file && (
        <div className="flex gap-2">
          <Button disabled={busy} onClick={() => void upload()}>
            {mutation.isPending ? 'Uploading...' : 'Save avatar'}
          </Button>
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => {
              setFile(null);
              setError(undefined);
            }}
          >
            Cancel
          </Button>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  );
};
