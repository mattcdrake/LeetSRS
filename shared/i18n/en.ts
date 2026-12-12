import { Rating } from 'ts-fsrs';
import { getTopicLabel } from './topic-labels';

// English translations (base language - all other translations must match this structure)
const en = {
  youtubeSolution: 'Watch NeetCode solution on YouTube',
  topicLabel: (topic: string) => getTopicLabel(topic, 'en'),
  // App branding
  syncNotices: {
    missingBackup: 'The Gist contains no LeetSRS backup. Choose another Gist in Settings.',
    creationFailed: 'GitHub returned no ID for the created Gist. Check your Gists before trying again.',
    connectionSaveFailed: 'The connection could not be saved.',
    unavailable: 'You can continue learning. Sync will resume automatically when GitHub is available.',
    rateLimit: 'GitHub API rate limit exceeded. Please try again later. You can continue learning.',
    authentication: 'Sign in with GitHub again in Settings.',
    missingToken: 'Sign in with GitHub in Settings.',
    gistNotFound: 'Backup not found. Choose another backup.',
    unknown: 'Try again later.',
  },
  app: {
    name: 'LeetSRS',
    namePart1: 'Leet',
    namePart2: 'SRS',
  },

  releaseAnnouncement: {
    title: 'LeetSRS 1.0',
    eyebrow: 'What’s new',
    roadmapsTitle: 'A plan for your next problem',
    roadmapsDescription:
      'Follow Blind 75, NeetCode 150/250, or Grind 75. Find your next problem and keep it fresh with spaced repetition.',
    calendarTitle: 'See your reviews ahead',
    calendarDescription: 'Your new calendar puts upcoming reviews in one place.',
    syncTitle: 'Easier GitHub sync',
    syncDescription: 'Sign in with GitHub to sync across devices. No token setup.',
    upgradeTitle: 'Upgrading to 1.0?',
    upgradeSync: 'Already syncing? Sign in again in Settings and choose your existing backup to reconnect.',
    tryRoadmaps: 'Try Roadmaps',
    dismiss: 'Dismiss release notes',
  },

  ratingPrompt: {
    title: 'One week, no misses',
    body: 'Nice streak. LeetSRS is built by one developer, and a quick review really helps.',
    rateOn: (store: string) => `Rate on ${store}`,
    noThanks: 'No thanks',
    dismiss: 'Close',
  },

  // Navigation
  nav: {
    home: 'Home',
    calendar: 'Calendar',
    roadmaps: 'Roadmaps',
    cards: 'Cards',
    settings: 'Settings',
  },

  calendar: {
    previousPage: 'Previous 4 weeks',
    nextPage: 'Next 4 weeks',
    today: 'Today',
    tomorrow: 'Tomorrow',
    due: (count: number) => `${count} due`,
    dueUnit: 'due',
    overdue: (count: number) => `${count} overdue`,
    new: (count: number) => `${count} new`,
    overdueBy: (interval: string) => `Overdue ${interval}`,
    monthStart: (date: Date) => new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(date),
    empty: 'No problems due on this day.',
    nothingScheduled: 'Nothing scheduled yet',
    nothingScheduledDescription: 'Save a problem from Home or Roadmaps and its reviews appear here.',
    loading: 'Loading problems...',
    loadFailed: 'Could not load problems.',
    retry: 'Retry',
  },

  difficulty: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },

  roadmaps: {
    active: 'Active',
    stopUsing: 'Stop using',
    use: 'Use',
    otherRoadmaps: 'Other roadmaps',
    next: 'Next',
    searchLabel: 'Search roadmap problems',
    searchPlaceholder: 'Search by name or ID',
    clearSearch: 'Clear search',
    filterLabel: (filter: string) => `Filter: ${filter}`,
    clearFilter: 'Clear filter',
    all: 'All',
    filters: { notInSrs: 'Not in SRS', inSrs: 'In SRS', reviewed: 'Reviewed', skipped: 'Skipped' },
    noMatches: 'No matching problems',
    noMatchesHint: 'Try a different search or filter.',
    clearFilters: 'Clear filters',
    summaryPrefix: '',
    summarySuffix: (total: number) => `/ ${total} reviewed`,
    legend: {
      reviewed: (count: number) => `${count} reviewed`,
      new: (count: number) => `${count} new`,
      skipped: (count: number) => `${count} skipped`,
    },
    new: 'New',
    dueToday: 'Due today',
    dueIn: (interval: string) => `Due in ${interval}`,
    more: 'More actions',
    moreActions: (title: string) => `More actions for ${title}`,
    watchSolution: 'Watch solution',
    rateAgain: 'Rate again…',
    saveWithRating: 'Save with rating…',
    addToSrs: 'Add to SRS',
    addProblem: (title: string) => `Add ${title} to SRS`,
    added: (title: string) => `${title} · Added to SRS`,
    undo: 'Undo',
    undoProblem: (title: string) => `Undo adding ${title}`,
    addFailed: 'Could not update SRS. Try again.',
    detailLoadFailed: 'Could not load roadmap problems. Try again.',
    skipFailed: 'Could not save skipped problems. Try again.',
    skip: 'Skip',
    restore: 'Restore',
    skipProblem: (title: string) => `Skip ${title}`,
    restoreProblem: (title: string) => `Restore ${title}`,
    random: 'Random',
    randomProblem: 'Random problem',
    openRandomProblem: (name: string) => `Open a random problem from ${name}`,
    paidOnly: 'Paid-only problem',
    problem: (id: string) => `Problem ${id}`,
    unavailable: (domain: string) => `Unavailable on ${domain}`,
    open: (name: string) => `Open ${name}`,
    activationLabel: (name: string) => `Use ${name}`,
    reviewed: (count: number, total: number) => `${count} of ${total} reviewed`,
    back: 'Back to all roadmaps',
    loading: 'Loading roadmaps...',
    loadFailed: 'Failed to load roadmaps.',
    saveFailed: 'Could not save the active roadmap. Try again.',
    retry: 'Retry',
  },

  problemSave: {
    saveProblem: (title: string) => `Save ${title}`,
    close: 'Close save menu',
    previewFailed: 'Could not load review intervals.',
  },

  // Common actions
  actions: {
    save: 'Save',
    saving: 'Saving...',
    delete: 'Delete',
    deleting: 'Deleting...',
    confirm: 'Confirm?',
    confirmDelete: 'Confirm Delete?',
    pause: 'Pause',
    resume: 'Resume',
    reload: 'Reload extension',
  },

  // Common states
  states: {
    new: 'New',
    learning: 'Learning',
    review: 'Review',
    relearning: 'Relearning',
    unknown: 'Unknown',
  },

  // Rating buttons
  ratings: {
    [Rating.Again]: 'Again',
    [Rating.Hard]: 'Hard',
    [Rating.Good]: 'Good',
    [Rating.Easy]: 'Easy',
  },

  // Error boundary
  errors: {
    somethingWentWrong: 'Something went wrong',
    unexpectedError: 'An unexpected error occurred',
    errorDetails: 'Error details',
    failedToLoadReviewQueue: 'Failed to load review queue',
    failedToExportData: 'Failed to export data',
    failedToResetData: 'Failed to reset data',
    unknownError: 'Unknown error',
  },

  // Home view - Review queue
  home: {
    currentRoadmap: 'Current roadmap',
    nextProblem: 'Next in your roadmap',
    randomPick: 'Random pick',
    nextInOrder: 'Next in order',
    showRandomProblem: (name: string) => `Show a random problem from ${name}`,
    roadmapReviewed: (count: number, total: number) => `${count} / ${total} reviewed`,
    noNextProblem: (domain: string) => `No unadded, unskipped problems available on ${domain}.`,
    loadingReviewQueue: 'Loading review queue...',
    upNext: 'Up next',
    queuePosition: (position: number, total: number) => `${position} of ${total}`,
    caughtUp: 'All caught up',
    caughtUpDescription: 'New reviews appear here when they’re due.',
    freshTitle: 'Start your first review',
    freshDescription: 'Pick a roadmap and LeetSRS will hand you one problem at a time, then schedule reviews for you.',
    chooseRoadmap: 'Choose a roadmap',
    addProblemsInstructions: 'On LeetCode or NeetCode, use the',
    addProblemsButton: "button next to 'Submit'.",
    neetcodeAccess: 'Allow LeetSRS to run on neetcode.io in your browser, then reload this tab.',
    neetcodeReload: 'Reload this NeetCode tab to activate the rating button and submission detection.',
    neetcodeUnmapped: 'This NeetCode question isn’t in the LeetSRS catalog yet.',
    leetcodeCnBanner: {
      message: 'Using leetcode.cn? Enable support to add problems.',
      enable: 'Enable',
      dismiss: 'Dismiss',
    },
  },

  // Home view - Stats bar
  statsBar: {
    review: 'review',
    new: 'new',
  },

  // Home view - Actions section
  actionsSection: {
    postpone: 'Postpone review',
    postponeShort: 'Postpone',
    pauseCard: 'Pause card',
    delay1Day: '1 Day',
    delay5Days: '5 Days',
    deleteCard: 'Delete Card',
  },

  // Home view - Notes section
  notes: {
    saveFailed: 'Could not save your note. Your draft is kept. Try saving again.',
    title: 'Notes',
    ariaLabel: 'Note text',
    placeholderLoading: 'Loading...',
    placeholderEmpty: 'Add your notes here...',
    placeholderShort: 'Add a note…',
  },

  // Cards view
  cardsView: {
    title: 'Cards',
    searchLabel: 'Search cards',
    searchPlaceholder: 'Search by name or ID',
    clearSearch: 'Clear search',
    filters: { due: 'Due', new: 'New', paused: 'Paused' },
    sortLabel: (sort: string) => `Sort: ${sort}`,
    sorts: { due: 'Due date', id: 'Problem ID', added: 'Recently added' },
    count: (total: number) => `${total} ${total === 1 ? 'card' : 'cards'}`,
    filteredCount: (shown: number, total: number) => `${shown} of ${total}`,
    groups: { overdue: 'Overdue', today: 'Today', week: 'Next 7 days', later: 'Later', paused: 'Paused' },
    paused: 'Paused',
    hasNote: 'Has note',
    openProblem: (title: string, site: string) => `Open ${title} on ${site}`,
    solution: 'Solution',
    deleteCard: 'Delete card',
    loadingCards: 'Loading cards...',
    emptyTitle: 'No cards yet',
    emptyDescription: 'Problems you save from Home, Roadmaps, LeetCode or NeetCode appear here.',
    browseRoadmaps: 'Browse roadmaps',
    noMatches: 'No matching cards',
    noMatchesHint: 'Try a different search or filter.',
    clearFilters: 'Clear filters',
  },

  // Card stats labels
  cardStats: {
    nextReview: 'Next review',
    lastReview: 'Last review',
    reviews: 'Reviews',
    lapses: 'Lapses',
    stability: 'Stability',
    difficulty: 'Difficulty',
    added: 'Added',
    never: 'Never',
  },

  // Settings view
  settings: {
    groups: { sync: 'Sync', reviews: 'Reviews', general: 'General' },
    title: 'Settings',

    // Language section
    language: {
      label: 'Display language',
    },

    // Appearance section
    appearance: {
      theme: 'Theme',
      themeSystem: 'System',
      themeLight: 'Light',
      themeDark: 'Dark',
    },

    // Review settings section
    reviewSettings: {
      openRatingAfterSolving: 'Open rating panel after solving',
      openRatingHint: 'Rate right after an accepted submission',
      newCardsPerDay: 'New cards per day',
      newCardsHint: (min: number, max: number) => `Between ${min} and ${max}`,
      newCardsError: (min: number, max: number) => `Enter a whole number between ${min} and ${max}.`,
      decrease: 'Decrease',
      increase: 'Increase',
    },

    editorReset: {
      resetEditorOnReviewQueue: 'Reset code when due',
      hint: 'Replace saved code with starter code on LeetCode and NeetCode for due reviews.',
    },
    preferredLeetcodeSite: 'Preferred practice site',
    neetcodeHint: 'Unmatched problems open on LeetCode.',
    leetcodeCn: {
      label: 'leetcode.cn (力扣) support',
      hint: 'Needs an extra browser permission',
      enable: 'Enable',
    },

    // Data section
    data: {
      title: 'Data & backups',
      exportData: 'Export backup',
      exportHint: 'Download a JSON file',
      exporting: 'Exporting...',
      importData: 'Import backup',
      importHint: 'Replaces all current data',
      importing: 'Importing...',
      resetAllData: 'Reset all data',
      resetAction: 'Reset…',
      resetDescription: 'Permanently erase your saved data.',
      resetting: 'Resetting...',
      importConfirmMessage:
        'Are you sure you want to import this data?\n\nThis will replace ALL your current data including cards, review history, and notes.',
      importSuccess: 'Data imported successfully!',
      importFailed: 'Failed to import data:',
      resetConfirmMessage:
        'Are you absolutely sure you want to delete all data? This action cannot be undone.\n\nAll your cards, review history, statistics, and notes will be permanently deleted.',
      resetSuccess: 'All data has been reset',
    },

    // GitHub Gist Sync section
    gistSync: {
      permissionRequired: 'GitHub access was removed. Re-enable it to resume backup sync.',
      enableAccess: 'Enable GitHub access',
      permissionFailed:
        'GitHub access wasn’t granted. Retry sign-in or enable GitHub access; local practice is still available.',
      signIn: 'Sign in with GitHub',
      signingIn: 'Signing in…',
      signOut: 'Sign out',
      signInFailed: 'Couldn’t sign in. Please try again.',
      chooseBackup: 'Choose a backup',
      loadingBackups: 'Loading backups…',
      loadBackupsFailed: 'Could not load backups.',
      retry: 'Retry',
      connectAndSync: 'Connect and sync',
      noBackups: 'No backups yet',

      title: 'GitHub Gist sync',
      pitch: 'Back up your cards to a private Gist and keep every browser in step.',
      gistDescription: 'LeetSRS Backup - Spaced Repetition Data',
      // Gist selection
      createNewGist: 'Create New Gist',
      // Sync controls
      syncEnabled: 'Sync automatically',
      syncing: 'Syncing…',
      // Status
      syncedAt: (when: string) => `Synced ${when}`,
      lastSyncedAt: (when: string) => `Last synced ${when}`,
      backupDate: (date: Date) => new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(date),
      notSynced: 'Not synced yet',
      syncTime: (date: Date, isToday: boolean) =>
        isToday
          ? `today, ${new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(date)}`
          : new Intl.DateTimeFormat('en', {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            }).format(date),
      // Errors
      syncFailed: 'Sync failed',
      cancel: 'Cancel',
      syncDetails:
        'LeetSRS compares the edit time of each complete dataset and replaces the older one. It does not merge individual cards.',
      openGist: 'Open backup Gist',
      change: 'Change',
      destination: 'Backup Gist',
      syncInfo: 'How sync works',
      save: 'Save',
      saving: 'Saving…',
      saved: 'Connection saved',
      saveFailed: 'Connection could not be saved',
    },

    // About section
    about: {
      title: 'About',
      feedbackLink: 'Open an issue',
      rateTitle: 'Enjoying LeetSRS?',
      rateBody: 'A quick rating helps others find it.',
      rateCta: 'Rate',
      copyright: '© 2026 Matt Drake',
      github: 'Star on GitHub',
    },
  },

  // Content script (LeetCode page integration)
  contentScript: {
    review: 'Review',
    moreDue: (count: number) => `${count} more`,
    roadmapProgress: (reviewed: number, total: number) => `${reviewed}/${total}`,
    noOtherReviews: 'No other reviews due',
    noNextRoadmapProblem: (name: string) => `No new problems in ${name}`,
    loadingNextReview: 'Loading next review…',
    loadingNextRoadmap: 'Loading next roadmap problem…',
    nextReviewFailed: 'Could not load the next review.',
    nextRoadmapFailed: 'Could not load the next roadmap problem.',
    tooltip: 'Rate this problem',
    upNext: 'Up next',
    howDidItGo: 'How did it go?',
    descriptions: {
      1: 'Needed the solution',
      2: 'Solved with effort',
      3: 'Recalled the approach',
      4: 'Felt effortless',
    },
    saveWithoutRating: 'Save without rating',
    autoOpenHint: 'Opens after each accepted solve.',
    turnOff: 'Turn off',
    turnOffAutoOpen: 'Turn off auto-open',
    turnOffFailed: 'Could not turn off auto-open. Try again.',
    saved: 'Saved',
    savedAs: (rating: string) => `Saved as ${rating}`,
    reviewDate: (date: Date) => date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
    undo: 'Undo',
    undoFailed: 'Could not undo. The card changed after saving.',
    codeReset: 'Code reset for today’s review',
    retry: 'Try again',
    days: (days: number) => `${days} ${days === 1 ? 'day' : 'days'}`,
    reviewIn: (days: number) => `Review in ${days} ${days === 1 ? 'day' : 'days'}`,

    saveFailed: 'Could not save. Pick a rating to try again.',
  },

  // Formatting helpers (for interpolated strings)
  format: {
    leetcodeId: (id: string) => `#${id}`,
    stabilityDays: (days: string) => `${days}d`,
    intervalShort: (days: number) => {
      if (days < 100) return `${days}d`;
      if (days < 365) return `${Math.round(days / 30)}mo`;
      const years = days / 365;
      return `${years < 10 ? Number(years.toFixed(1)) : Math.round(years)}y`;
    },
    characterCount: (count: number, max: number) => `${count}/${max}`,
    version: (version: string) => `v${version}`,
  },
};

export default en;
