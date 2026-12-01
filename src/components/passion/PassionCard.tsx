import { useCallback, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion';
import AgentCodeStream from './AgentCodeStream';
import AnimatedDescription from './AnimatedDescription';
import ScrambleText from './ScrambleText';
import { CODE_ROWS, PASSIONS, type PassionId } from './passionContent';
import './PassionCard.css';

/** Temps d'affichage du code validé avant de passer à l'onglet suivant. */
const HOLD_SECONDS = 2.5;
const HOLD_SECONDS_REDUCED = 8;

const PassionCard = () => {
  const { t } = useTranslation();
  const reducedMotion = usePrefersReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  // La première génération attend que la carte soit à l'écran.
  const seen = useInView(cardRef, { once: true, amount: 0.25 });
  const visible = useInView(cardRef, { amount: 0.2 });

  /** `run` change à chaque affichage : cliquer l'onglet actif relance la séquence. */
  const [view, setView] = useState<{ id: PassionId; run: number }>({ id: 'ai', run: 0 });
  const [completedRun, setCompletedRun] = useState(-1);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);

  const active = PASSIONS.find((passion) => passion.id === view.id) ?? PASSIONS[0];
  const Icon = active.icon;
  const completed = completedRun === view.run;
  const paused = hovered || keyboardFocus || !visible;

  const show = useCallback((id: PassionId) => {
    setView((current) => ({ id, run: current.run + 1 }));
  }, []);

  const showNext = () => {
    const index = PASSIONS.findIndex((passion) => passion.id === view.id);
    show(PASSIONS[(index + 1) % PASSIONS.length].id);
  };

  const handleTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const index = PASSIONS.findIndex((passion) => passion.id === view.id);
    const next = PASSIONS[(index + step + PASSIONS.length) % PASSIONS.length].id;
    show(next);
    document.getElementById(`passion-tab-${next}`)?.focus();
  };

  return (
    <div
      ref={cardRef}
      data-sky-cover
      className="night-sky-card rounded-2xl p-5 sm:p-6 card-glow w-full min-w-0 mx-auto"
      // Pause au survol à la souris ; un appui tactile ne doit pas bloquer la rotation.
      onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => setKeyboardFocus(event.target.matches(':focus-visible'))}
      onBlur={() => setKeyboardFocus(false)}
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="w-11 h-11 rounded-xl bg-[#10B981]/20 flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-[#10B981]" />
        </div>
        <h3 className="text-2xl font-bold text-white">{t('hero.myPassion')}</h3>
      </div>

      <p className="text-gray-300 text-sm leading-relaxed mb-4">
        {t('hero.passionIntro')} <span className="font-semibold text-[#10B981]">{t('hero.passionAI')}</span>
        {t('hero.passionAnd1')} <span className="font-semibold text-[#10B981]">{t('hero.passionDotNet')}</span>{' '}
        {t('hero.passionAnd2')} <span className="font-semibold text-[#10B981]">{t('hero.passionEmbedded')}</span>
        {t('hero.passionDesc')}
      </p>

      <div
        id="passion-panel"
        role="tabpanel"
        aria-labelledby={`passion-tab-${view.id}`}
        className="passion-frame"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${view.id}-${view.run}`}
            className="min-w-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="passion-icon">
                <Icon className="w-5 h-5 text-[#10B981]" />
              </div>
              <h4 className="min-w-0 flex-1 text-lg font-bold text-white">
                <ScrambleText text={t(active.titleKey)} disabled={reducedMotion} />
              </h4>
            </div>

            {/* Toutes les descriptions occupent la même case : la hauteur ne bouge pas. */}
            <div className="grid mb-3 text-sm leading-relaxed text-gray-400">
              {PASSIONS.map((passion) => (
                <p key={passion.id} className="invisible [grid-area:1/1]" aria-hidden="true">
                  <AnimatedDescription text={t(passion.descriptionKey)} animate={false} />
                </p>
              ))}
              <p className="[grid-area:1/1]">
                <AnimatedDescription text={t(active.descriptionKey)} animate={!reducedMotion} />
              </p>
            </div>

            <AgentCodeStream
              file={active.file}
              language={active.language}
              code={active.code}
              rows={CODE_ROWS}
              play={seen}
              reducedMotion={reducedMotion}
              onComplete={() => setCompletedRun(view.run)}
            />
          </motion.div>
        </AnimatePresence>

        {/* Temps restant avant l'onglet suivant */}
        <div className="passion-progress" aria-hidden="true">
          {completed && (
            <span
              key={view.run}
              className="passion-progress__bar"
              style={{
                animationDuration: `${reducedMotion ? HOLD_SECONDS_REDUCED : HOLD_SECONDS}s`,
                animationPlayState: paused ? 'paused' : 'running',
              }}
              onAnimationEnd={showNext}
            />
          )}
        </div>
      </div>

      <div
        role="tablist"
        aria-label={t('hero.myPassion')}
        className="flex flex-wrap gap-2 mt-3"
        onKeyDown={handleTabKey}
      >
        {PASSIONS.map(({ id, icon: TabIcon, titleKey }) => (
          <motion.button
            key={id}
            id={`passion-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={view.id === id}
            aria-controls="passion-panel"
            tabIndex={view.id === id ? 0 : -1}
            onClick={() => show(id)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-300 ${
              view.id === id
                ? 'bg-[#10B981] text-white shadow-lg shadow-[#10B981]/30'
                : 'glass-dark themed-border text-gray-400 hover:text-white hover:border-[#10B981]/50'
            }`}
          >
            <TabIcon className="w-4 h-4" />
            {t(titleKey)}
          </motion.button>
        ))}
      </div>

      {/* Stats rapides */}
      <div className="grid grid-cols-3 gap-4 mt-4 pt-4 themed-border-t">
        {[
          { value: '3+', label: t('hero.yearsLabel') },
          { value: '15+', label: t('hero.projectsLabel') },
          { value: '100%', label: t('hero.satisfactionLabel') },
        ].map((stat) => (
          <div key={stat.label} className="text-center">
            <div className="text-2xl font-bold text-[#10B981]">{stat.value}</div>
            <div className="text-xs text-gray-400">{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PassionCard;
