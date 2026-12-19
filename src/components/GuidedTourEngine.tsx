import { useCallback, useEffect, useRef } from 'react';
import { driver, Driver, DriveStep } from 'driver.js';
import 'driver.js/dist/driver.css';
import {
  AppTabId,
  getFullWebsiteTourSteps,
  getMiniTours,
  MiniTourId,
  TourStepConfig,
  TUTORIAL_LIBRARY_MODULES,
} from '../data/tutorialData';

interface UseGuidedTourOptions {
  activeTab: AppTabId;
  demoDataEnabled?: boolean;
  onNavigateTab: (tab: AppTabId) => void;
  onOpenAiTutor: () => void;
  onCloseAiTutor: () => void;
  onStepVisited: (stepIndex: number, isFullTour: boolean, moduleId?: string) => void;
  onFullTourCompleted: (allModuleIds: string[]) => void;
  onMiniTourCompleted: (moduleId: string) => void;
}

async function waitForSelector(selector: string, timeoutMs = 900): Promise<Element | null> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const el = document.querySelector(selector);
    if (el) return el;
    await new Promise((r) => window.setTimeout(r, 60));
  }
  return document.querySelector(selector);
}

export function useGuidedTour({
  activeTab,
  demoDataEnabled = true,
  onNavigateTab,
  onOpenAiTutor,
  onCloseAiTutor,
  onStepVisited,
  onFullTourCompleted,
  onMiniTourCompleted,
}: UseGuidedTourOptions) {
  const driverRef = useRef<Driver | null>(null);
  const activeTabRef = useRef<AppTabId>(activeTab);
  const activeTourStepsRef = useRef<TourStepConfig[]>([]);
  const isFullTourRef = useRef<boolean>(false);
  const miniModuleIdRef = useRef<string | undefined>(undefined);
  const transitioningRef = useRef<boolean>(false);

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  useEffect(() => {
    return () => {
      if (driverRef.current?.isActive()) {
        driverRef.current.destroy();
      }
    };
  }, []);

  const prepareStepUI = useCallback(
    async (step: TourStepConfig) => {
      if (step.tab !== activeTabRef.current) {
        onNavigateTab(step.tab);
        activeTabRef.current = step.tab;
        // Allow Framer Motion AnimatePresence page swap to settle cleanly
        await new Promise((r) => window.setTimeout(r, 380));
      }
      if (step.prepareAction === 'open-tutor') {
        onOpenAiTutor();
        await new Promise((r) => window.setTimeout(r, 260));
      } else if (step.prepareAction === 'close-tutor') {
        onCloseAiTutor();
        await new Promise((r) => window.setTimeout(r, 240));
      }
      await waitForSelector(step.selector, 900);
      await new Promise((r) => window.setTimeout(r, 60));
    },
    [onCloseAiTutor, onNavigateTab, onOpenAiTutor]
  );

  const launchTourSteps = useCallback(
    async (
      stepsConfig: TourStepConfig[],
      options: { isFullTour: boolean; startIndex?: number; miniModuleId?: string }
    ) => {
      if (stepsConfig.length === 0) return;

      if (driverRef.current?.isActive()) {
        driverRef.current.destroy();
      }

      const startIndex = Math.max(
        0,
        Math.min(stepsConfig.length - 1, options.startIndex ?? 0)
      );
      activeTourStepsRef.current = stepsConfig;
      isFullTourRef.current = options.isFullTour;
      miniModuleIdRef.current = options.miniModuleId;

      await prepareStepUI(stepsConfig[startIndex]);

      const buildDriveSteps = (): DriveStep[] =>
        stepsConfig.map((cfg, idx) => ({
          element: () => {
            const found = document.querySelector(cfg.selector);
            if (found) return found;
            // Graceful missing-element fallback: highlight main workspace cleanly
            return document.querySelector('main') || document.body;
          },
          popover: {
            title: cfg.title,
            description: cfg.description,
            side: cfg.side || 'bottom',
            align: cfg.align || 'center',
            showProgress: true,
            progressText: `Step ${idx + 1} of ${stepsConfig.length}`,
            nextBtnText: idx === stepsConfig.length - 1 ? 'Finish Tour' : 'Next →',
            prevBtnText: '← Previous',
          },
        }));

      const drv = driver({
        animate: true,
        overlayColor: '#020617',
        overlayOpacity: 0.74,
        smoothScroll: true,
        scrollIntoView: { block: 'center', inline: 'nearest' },
        allowClose: true,
        allowKeyboardControl: true,
        stagePadding: 8,
        stageRadius: 16,
        popoverOffset: 12,
        popoverClass: 'studysprint-driver-popover',
        showButtons: ['previous', 'next', 'close'],
        steps: buildDriveSteps(),
        onPopoverRender: (popover, opts) => {
          const currentIdx = opts.state.activeIndex ?? 0;
          const total = stepsConfig.length;
          const stepCfg = stepsConfig[currentIdx];

          onStepVisited(currentIdx, isFullTourRef.current, stepCfg?.moduleId);

          // Update progress label clearly ("Step X of Y")
          if (popover.progress) {
            popover.progress.textContent = `Step ${currentIdx + 1} of ${total}`;
          }

          // Render interactive hint box without triggering driver.js step gating
          popover.wrapper
            .querySelectorAll('.ss-tour-instruction-box')
            .forEach((el) => el.remove());

          if (stepCfg?.instruction && popover.description) {
            const tipBox = document.createElement('div');
            tipBox.className = 'ss-tour-instruction-box driver-popover-instruction';
            tipBox.textContent = stepCfg.instruction;
            popover.description.insertAdjacentElement('afterend', tipBox);
          }

          // Remove previous custom auxiliary buttons if re-rendered
          popover.footer
            .querySelectorAll('.ss-tour-aux-row')
            .forEach((el) => el.remove());

          const auxRow = document.createElement('div');
          auxRow.className = 'ss-tour-aux-row flex items-center justify-between gap-2 w-full pt-1 border-t border-slate-200/50 dark:border-sky-400/15';

          const restartBtn = document.createElement('button');
          restartBtn.type = 'button';
          restartBtn.className = 'ss-tour-aux-btn';
          restartBtn.textContent = 'Restart Tutorial';
          restartBtn.setAttribute('aria-label', 'Restart tutorial from Step 1');
          restartBtn.onclick = async () => {
            if (transitioningRef.current) return;
            transitioningRef.current = true;
            try {
              await prepareStepUI(stepsConfig[0]);
              drv.moveTo(0);
            } finally {
              transitioningRef.current = false;
            }
          };

          const skipBtn = document.createElement('button');
          skipBtn.type = 'button';
          skipBtn.className = 'ss-tour-aux-btn';
          skipBtn.textContent = 'Skip Tutorial';
          skipBtn.setAttribute('aria-label', 'Skip and close tutorial');
          skipBtn.onclick = () => {
            drv.destroy();
          };

          auxRow.appendChild(restartBtn);
          auxRow.appendChild(skipBtn);
          popover.footer.appendChild(auxRow);
        },
        onNextClick: async (_el, _step, opts) => {
          if (transitioningRef.current) return;
          const currentIdx = opts.state.activeIndex ?? 0;
          if (currentIdx >= stepsConfig.length - 1) {
            if (isFullTourRef.current) {
              onFullTourCompleted(TUTORIAL_LIBRARY_MODULES.map((m) => m.id));
            } else if (miniModuleIdRef.current) {
              onMiniTourCompleted(miniModuleIdRef.current);
            }
            drv.destroy();
            return;
          }
          transitioningRef.current = true;
          try {
            const nextCfg = stepsConfig[currentIdx + 1];
            await prepareStepUI(nextCfg);
            drv.moveNext();
          } finally {
            transitioningRef.current = false;
          }
        },
        onPrevClick: async (_el, _step, opts) => {
          if (transitioningRef.current) return;
          const currentIdx = opts.state.activeIndex ?? 0;
          if (currentIdx <= 0) return;
          transitioningRef.current = true;
          try {
            const prevCfg = stepsConfig[currentIdx - 1];
            await prepareStepUI(prevCfg);
            drv.movePrevious();
          } finally {
            transitioningRef.current = false;
          }
        },
        onDoneClick: () => {
          if (isFullTourRef.current) {
            onFullTourCompleted(TUTORIAL_LIBRARY_MODULES.map((m) => m.id));
          } else if (miniModuleIdRef.current) {
            onMiniTourCompleted(miniModuleIdRef.current);
          }
          drv.destroy();
        },
      });

      driverRef.current = drv;
      drv.drive(startIndex);
    },
    [onFullTourCompleted, onMiniTourCompleted, onStepVisited, prepareStepUI]
  );

  const startFullTour = useCallback(
    (startIndex = 0) => {
      void launchTourSteps(getFullWebsiteTourSteps(demoDataEnabled), {
        isFullTour: true,
        startIndex,
      });
    },
    [demoDataEnabled, launchTourSteps]
  );

  const startMiniTour = useCallback(
    (tourId: MiniTourId) => {
      const tour = getMiniTours(demoDataEnabled)[tourId];
      if (!tour) return;
      void launchTourSteps(tour.steps, {
        isFullTour: false,
        startIndex: 0,
        miniModuleId: tour.moduleId,
      });
    },
    [demoDataEnabled, launchTourSteps]
  );

  return {
    startFullTour,
    startMiniTour,
  };
}
