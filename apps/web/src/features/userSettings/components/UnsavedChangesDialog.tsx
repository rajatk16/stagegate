import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui';

import type { Blocker } from 'react-router';

interface Props {
  blocker: Blocker;
}

export const UnsavedChangesDialog = ({ blocker }: Props) => (
  <AlertDialog
    open={blocker.state === 'blocked'}
    onOpenChange={(open) => {
      if (!open && blocker.state === 'blocked') {
        blocker.reset();
      }
    }}
  >
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
        <AlertDialogDescription>
          Your changes have not been saved. Leaving this page will discard your changes.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Continue Editing</AlertDialogCancel>
        <AlertDialogAction
          onClick={() => {
            if (blocker.state === 'blocked') {
              blocker.proceed();
            }
          }}
        >
          Discard Changes
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);
