import { Button, Heading } from 'react-aria-components';
import { LuArrowRight, LuSparkles, LuX } from 'react-icons/lu';
import { useI18n } from '@/popup/contexts/I18nContext';
import { primaryButton } from '@/popup/styles';
import type { PopupDialogContentProps } from './registry';

export function ReleaseAnnouncement({ onDismiss, onNavigate }: PopupDialogContentProps) {
  const t = useI18n().releaseAnnouncement;
  return (
    <>
      <header className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-brand"
        >
          <LuSparkles className="size-5" />
        </span>
        <div className="flex-1">
          <p className="text-caption font-semibold uppercase tracking-[0.16em] text-brand">{t.eyebrow}</p>
          <Heading slot="title" className="mt-0.5 text-hero font-semibold">
            {t.title}
          </Heading>
        </div>
        <Button
          aria-label={t.dismiss}
          className="-mt-1 -mr-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-secondary hover:bg-secondary focus-visible:outline-2"
          onPress={onDismiss}
        >
          <LuX aria-hidden="true" className="h-4 w-4" />
        </Button>
      </header>

      <p className="mt-4 rounded-xl bg-accent-soft p-3.5 text-xs leading-5 text-secondary">{t.description}</p>

      <Button className={`mt-4 w-full ${primaryButton}`} onPress={() => onNavigate('settings')}>
        {t.openSettings}
        <LuArrowRight aria-hidden="true" className="h-4 w-4" />
      </Button>
    </>
  );
}
