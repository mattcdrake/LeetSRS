import { useSuspenseQuery } from '@tanstack/react-query';
import { background } from '@/shared/background-service';
import type { Settings } from '@/shared/settings';
import { resolveLearningDocumentSettings } from '@/shared/settings';
import { learningDocumentQueryOptions, useDocumentMutation } from './learning-document';

export function useSettingsQuery() {
  return useSuspenseQuery({
    ...learningDocumentQueryOptions,
    select: resolveLearningDocumentSettings,
  });
}

export function useUpdateSettingsMutation() {
  return useDocumentMutation((changes: Partial<Settings>) => {
    const reset = changes.resetEditorWhenDue;
    if (reset === undefined) return background.updateSettings(changes);

    // An unpacked extension can load the new popup while the previous worker is still running.
    // Send both old keys in the same request. The current worker stores only resetEditorWhenDue.
    const update = { ...changes, resetEditorOnReviewQueue: reset, resetNeetcodeEditorOnReviewQueue: reset };
    return background.updateSettings(update);
  });
}
