import { useEffect, useMemo, useRef } from 'react';
import { controller } from './engine/controller';
import { ensureWasm, listScenarios, loadScenario, validate } from './engine/wasmMain';
import { CanvasView } from './render/CanvasView';
import { Inspector } from './components/Inspector';
import { ComponentTour } from './components/ComponentTour';
import { LessonPanel } from './components/LessonPanel';
import { LessonPicker } from './components/LessonPicker';
import { ScenarioModal } from './components/ScenarioModal';
import { Timeline } from './components/Timeline';
import { Tooltip } from './components/Tooltip';
import { TopBar } from './components/TopBar';
import { useReducedMotion } from './hooks/useReducedMotion';
import { lessonRunner } from './lessons/runner';
import { protocolsFor, useStore, type LabState } from './store/useStore';
import { pageTitle } from './util/pageTitle';
import { decompressScenario, parseUrlState } from './url/state';

/** Keys a focused control owns: pressing them must act on the control, not scrub the clock. */
const ACTIVATION_KEYS = new Set([' ', 'Spacebar', 'Enter']);
const ARROW_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);

function ownsKey(target: EventTarget | null, key: string): boolean {
  const el = target as HTMLElement | null;
  if (!el || typeof el.closest !== 'function') return false;
  if (el.closest('input, textarea, select, [contenteditable="true"]')) return true;
  if (ACTIVATION_KEYS.has(key) && el.closest('button, a[href], summary, [role="button"], [role="tab"], [role="radio"], [role="menuitem"], [role="switch"]')) return true;
  if (ARROW_KEYS.has(key) && el.closest('[role="tablist"], [role="radiogroup"], [role="slider"], [role="listbox"], .modal-backdrop')) return true;
  return false;
}

export function App() {
  const wasmReady = useStore((s) => s.wasmReady);
  const mode = useStore((s) => s.mode);
  const scenarioJson = useStore((s) => s.scenarioJson);
  const scenarioName = useStore((s) => s.scenarioName);
  const isCustom = useStore((s) => s.isCustom);
  const seed = useStore((s) => s.seed);
  const fatal = useStore((s) => s.fatal);
  const notice = useStore((s) => s.notice);
  const customOpen = useStore((s) => s.customOpen);
  const lessonsOpen = useStore((s) => s.lessonsOpen);
  const lessonId = useStore((s) => s.lesson?.id ?? null);
  const lessonActive = lessonId !== null;
  const bootUrl = useMemo(() => parseUrlState(location.search), []);
  const embed = bootUrl.embed === true;
  const reducedMotion = useReducedMotion();
  const autoplayed = useRef(false);

  // A share link lands on one scenario, one protocol or one lesson, so name it in the tab
  // and in anything reading the rendered title. The static <title> in index.html covers the
  // bare URL; this keeps the rest honest.
  useEffect(() => {
    document.title = pageTitle({ scenarioName, mode, isCustom, lessonId: lessonId ?? undefined });
  }, [scenarioName, mode, isCustom, lessonId]);

  // Boot: load wasm, then hydrate the store from the URL (or defaults).
  useEffect(() => {
    const url = bootUrl;
    void (async () => {
      await ensureWasm();
      const names = listScenarios();
      let scenarioName = names.includes('happy-path') ? 'happy-path' : names[0];
      let scenarioJson = loadScenario(scenarioName) ?? '';
      let isCustom = false;
      let notice: string | null = null;
      if (url.s) {
        try {
          const json = await decompressScenario(url.s);
          const err = validate(json);
          if (err) throw new Error(err);
          scenarioJson = json;
          isCustom = true;
          scenarioName = (JSON.parse(json) as { name?: string }).name ?? 'custom';
        } catch (e) {
          notice = `The scenario in this link could not be loaded (${e instanceof Error ? e.message : String(e)}); showing ${scenarioName} instead.`;
        }
      } else if (url.scenario) {
        if (names.includes(url.scenario)) {
          scenarioName = url.scenario;
          scenarioJson = loadScenario(url.scenario) ?? '';
        } else notice = `Unknown scenario "${url.scenario}" in this link; showing ${scenarioName} instead.`;
      }
      const patch: Partial<LabState> = {
        scenarioNames: names,
        scenarioName,
        scenarioJson,
        isCustom,
        notice,
        wasmReady: true,
        restoreTimeUs: url.tMs !== undefined && !url.lesson ? Math.round(url.tMs * 1000) : null,
        restoreLesson: !embed && url.lesson ? { id: url.lesson, step: url.step ?? -1 } : null,
      };
      if (url.seed !== undefined) patch.seed = url.seed;
      if (url.mode) patch.mode = url.mode;
      if (url.tab) patch.tab = url.tab;
      if (url.speed !== undefined) patch.speed = url.speed;
      if (url.node !== undefined) patch.selectedNode = url.node;
      useStore.getState().set(patch);
    })();
  }, [bootUrl]);

  // The single choke point: any change to mode / scenario / seed rebuilds the workers.
  const scenarioKey = scenarioJson;
  useEffect(() => {
    if (!wasmReady) return;
    void controller.configure(mode, scenarioKey, seed).then(() => {
      const s = useStore.getState();
      if (s.restoreTimeUs !== null) {
        controller.seek(s.restoreTimeUs);
        controller.poll(true);
        s.set({ restoreTimeUs: null });
      }
      if (s.restoreLesson) {
        const r = s.restoreLesson;
        s.set({ restoreLesson: null });
        lessonRunner.open(r.id, r.step);
      }
      if (
        embed &&
        bootUrl.autoplay &&
        !reducedMotion &&
        bootUrl.tMs === undefined &&
        bootUrl.lesson === undefined &&
        !autoplayed.current
      ) {
        autoplayed.current = true;
        controller.play();
      }
    });
  }, [wasmReady, mode, scenarioKey, seed, embed, bootUrl, reducedMotion]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // A focused control owns its own keys: Space on the step button steps an event
      // instead of starting playback, arrows inside a tablist move the selection.
      if (ownsKey(e.target, e.key)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        controller.toggle();
      } else if (e.key === '.') controller.stepEvent();
      else if (e.key === 'ArrowRight') controller.stepSlot();
      else if (e.key === 'ArrowLeft') {
        const slotUs = 400_000;
        controller.seek(controller.time - slotUs);
      } else if (!embed && e.key === 'Enter' && e.target === document.body) {
        // Lesson shortcut: Enter runs the prediction or advances to the next step.
        const prog = useStore.getState().lesson;
        if (!prog) return;
        e.preventDefault();
        if (prog.phase === 'predict') lessonRunner.run();
        else if (prog.phase === 'reveal') lessonRunner.next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [embed]);

  const protocols = protocolsFor(mode);
  return (
    <div className={`app${embed ? ' embed' : ''}`}>
      <TopBar minimal={embed} />
      <main className="main">
        {/* Floats over the canvases rather than taking a grid column; see .lesson-panel. */}
        {!embed && lessonActive && <LessonPanel />}
        <section className={`canvases ${protocols.length > 1 ? 'compare' : ''}`} aria-label="Network animation">
          {fatal && (
            <div className="fatal" role="alert">
              <strong>Scenario failed to load</strong>
              <div>{fatal}</div>
            </div>
          )}
          {!fatal && notice && (
            <div className="fatal notice" role="status">
              <div>{notice}</div>
              <button onClick={() => useStore.getState().set({ notice: null })}>Dismiss</button>
            </div>
          )}
          {protocols.map((p) => <CanvasView key={p} protocol={p} />)}
        </section>
        {!embed && <Inspector />}
      </main>
      <Timeline />
      {!embed && <ComponentTour />}
      <Tooltip />
      {!embed && customOpen && <ScenarioModal />}
      {!embed && lessonsOpen && <LessonPicker />}
    </div>
  );
}
