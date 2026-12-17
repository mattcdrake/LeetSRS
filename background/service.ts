import { z } from 'zod';
import {
  cancelGithubSignInRequest,
  dismissGithubSetupPrompt,
  getGithubAuthStatus,
  startGithubSignIn,
} from '@/background/github-auth';
import {
  addCard,
  delayCard,
  getCardStatus,
  importData,
  previewRatings,
  rateCard,
  removeCard,
  resetAllData,
  saveNote,
  saveProblem,
  setActiveRoadmap,
  setCardMasteryLevel,
  completeCustomCardRevision,
  setPauseStatus,
  setRoadmapProblemSkipped,
  undoSave,
  updateSettings,
} from '@/background/learning';
import { getNextReview, getNextRoadmapProblem } from '@/background/next-problems';
import { acknowledgePopupDialog, markAutoOpenHintShown, shouldShowAutoOpenHint } from '@/background/popup-dialogs';
import {
  getGistSyncStatus,
  listGistDestinations,
  setGistSyncEnabled,
  setupGistSync,
  signOutGithub,
} from '@/background/sync';
import { catalogProblemSchema, getProblemBySlug, getProblemsByFrontendIds } from '@/shared/catalog';
import { gistSetupSchema } from '@/shared/gist-sync';
import {
  noteTextSchema,
  problemReferenceSchema,
  rateCardInputSchema,
  saveProblemInputSchema,
} from '@/shared/learning-document';
import { ratingCtaResolutionSchema, writeRatingCtaResolution } from '@/shared/rating-cta';
import { roadmapIdSchema } from '@/shared/roadmap';
import { settingsUpdateSchema } from '@/shared/settings';
import { masteryLevelSchema } from '@/shared/learning-document';

export function createBackgroundService(ready: Promise<void>) {
  function command<Args extends unknown[], Result>(
    schema: z.ZodType<Args>,
    run: (...args: Args) => Result | Promise<Result>
  ): (...args: Args) => Promise<Result> {
    return async (...args) => {
      await ready;
      return await run(...schema.parse(args));
    };
  }

  const frontendId = problemReferenceSchema.shape.frontendId;
  return {
    getNextReview: command(z.tuple([problemReferenceSchema]), getNextReview),
    getNextRoadmapProblem: command(z.tuple([problemReferenceSchema]), getNextRoadmapProblem),
    acknowledgePopupDialog: command(z.tuple([z.string().min(1)]), acknowledgePopupDialog),
    resolveRatingCta: command(z.tuple([ratingCtaResolutionSchema]), writeRatingCtaResolution),
    shouldShowAutoOpenHint: command(z.tuple([]), shouldShowAutoOpenHint),
    markAutoOpenHintShown: command(z.tuple([]), markAutoOpenHintShown),
    dismissGithubSetupPrompt: command(z.tuple([]), dismissGithubSetupPrompt),
    cancelGithubSignInRequest: command(z.tuple([]), cancelGithubSignInRequest),
    startGithubSignIn: command(z.tuple([]), startGithubSignIn),
    signOutGithub: command(z.tuple([]), signOutGithub),
    getGithubAuthStatus: command(z.tuple([]), getGithubAuthStatus),
    listGistDestinations: command(z.tuple([]), listGistDestinations),
    waitForInitialization: command(z.tuple([]), async () => {}),
    getProblem: command(
      z.tuple([
        z.union([catalogProblemSchema.shape.slug, z.object({ frontendId })]),
        problemReferenceSchema.shape.domain,
      ]),
      async (key, domain) => {
        const problem =
          typeof key === 'string'
            ? await getProblemBySlug(key, domain)
            : (await getProblemsByFrontendIds([{ frontendId: key.frontendId, domain }]))[0];
        if (!problem)
          throw new Error(`Unknown problem: ${typeof key === 'string' ? key : key.frontendId} on ${domain}`);
        return problem;
      }
    ),
    previewRatings: command(z.tuple([problemReferenceSchema]), previewRatings),
    addCard: command(z.tuple([problemReferenceSchema]), addCard),
    removeCard: command(z.tuple([frontendId]), removeCard),
    setCardMasteryLevel: command(z.tuple([frontendId, masteryLevelSchema]), setCardMasteryLevel),
    completeCustomCardRevision: command(z.tuple([frontendId]), completeCustomCardRevision),
    delayCard: command(z.tuple([frontendId, z.int().nonnegative()]), delayCard),
    setPauseStatus: command(z.tuple([frontendId, z.boolean()]), setPauseStatus),
    rateCard: command(z.tuple([rateCardInputSchema]), rateCard),
    getCardStatus: command(z.tuple([frontendId]), getCardStatus),
    saveProblem: command(z.tuple([saveProblemInputSchema]), saveProblem),
    undoSave: command(z.tuple([z.string()]), undoSave),
    saveNote: command(z.tuple([frontendId, noteTextSchema]), saveNote),
    updateSettings: command(z.tuple([settingsUpdateSchema]), updateSettings),
    setActiveRoadmap: command(z.tuple([roadmapIdSchema.nullable()]), setActiveRoadmap),
    setRoadmapProblemSkipped: command(z.tuple([roadmapIdSchema, frontendId, z.boolean()]), setRoadmapProblemSkipped),
    importData: command(z.tuple([z.string()]), importData),
    resetAllData: command(z.tuple([]), resetAllData),
    setupGistSync: command(z.tuple([gistSetupSchema]), setupGistSync),
    setGistSyncEnabled: command(z.tuple([z.boolean()]), setGistSyncEnabled),
    getGistSyncStatus: command(z.tuple([]), getGistSyncStatus),
  };
}
