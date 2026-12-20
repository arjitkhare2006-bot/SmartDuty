import { CalendarDays, Check, Clock3, Sparkles } from 'lucide-react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function AuthShell({ variant, children }) {
  const reducedMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateX = useSpring(pointerX, { stiffness: 180, damping: 22, mass: 0.6 });
  const rotateY = useSpring(pointerY, { stiffness: 180, damping: 22, mass: 0.6 });
  const isRegister = variant === 'register';

  function tiltCard(event) {
    if (reducedMotion || event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientY - bounds.top) / bounds.height - 0.5) * -5);
    pointerY.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 7);
  }

  function resetTilt() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <div className={`auth-experience ${isRegister ? 'auth-experience-register' : ''}`}>
      <div className="auth-atmosphere" aria-hidden="true">
        <span className="auth-orb auth-orb-blue" />
        <span className="auth-orb auth-orb-purple" />
        <span className="auth-orb auth-orb-cyan" />
        <span className="auth-starfield" />
      </div>

      <aside className="auth-showcase">
        <Link className="auth-logo" to="/login" aria-label="SmartDuty home">
          <span className="auth-logo-mark">S</span>
          <span>smart<span>duty</span></span>
        </Link>

        <motion.div
          className="auth-story"
          initial={reducedMotion ? false : { opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="auth-kicker"><Sparkles size={14} /> SMARTER DAYS START HERE</div>
          <h1>{isRegister ? <>Bring your team<br />into <span>focus.</span></> : <>Make every<br />shift <span>count.</span></>}</h1>
          <p>One calm, clear space for your people, schedules, and the work that keeps everything moving.</p>

          <div className="auth-illustration" aria-label="A preview of the SmartDuty team schedule">
            <div className="auth-illustration-glow" />
            <div className="auth-preview-window">
              <div className="auth-preview-top">
                <div className="auth-preview-brand"><span>S</span> smartduty</div>
                <span className="auth-preview-live"><i /> PRODUCT PREVIEW</span>
              </div>
              <div className="auth-preview-content">
                <div className="auth-preview-heading"><div><span>TEAM OVERVIEW</span><strong>Your week, in rhythm</strong></div><CalendarDays size={17} /></div>
                <div className="auth-preview-days"><span>MON<strong>16</strong></span><span className="auth-preview-selected">TUE<strong>17</strong></span><span>WED<strong>18</strong></span><span>THU<strong>19</strong></span><span>FRI<strong>20</strong></span></div>
                <div className="auth-preview-shift auth-preview-shift-blue"><i /><span><strong>Morning shift</strong><small>08:00 — 16:00 · Team A</small></span><Check size={14} /></div>
                <div className="auth-preview-shift auth-preview-shift-violet"><i /><span><strong>Evening coverage</strong><small>16:00 — 22:00 · Team B</small></span><Clock3 size={14} /></div>
              </div>
            </div>
            <motion.div
              className="auth-float-note"
              animate={reducedMotion ? undefined : { y: [0, -7, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <span><Check size={13} /></span><div><strong>All in sync</strong><small>Your team is right on track</small></div>
            </motion.div>
            <span className="auth-illustration-ring auth-illustration-ring-one" />
            <span className="auth-illustration-ring auth-illustration-ring-two" />
          </div>
          <div className="auth-story-footer"><span className="auth-footer-line" />Designed for the people who make every day work.</div>
        </motion.div>

        <div className="auth-showcase-foot">© {new Date().getFullYear()} SmartDuty <span>·</span> Work, in a better rhythm.</div>
      </aside>

      <main className="auth-stage">
        <Link className="auth-logo auth-logo-mobile" to="/login" aria-label="SmartDuty home">
          <span className="auth-logo-mark">S</span>
          <span>smart<span>duty</span></span>
        </Link>
        <motion.div
          className="auth-card-wrap"
          style={{ rotateX, rotateY, transformPerspective: 1100 }}
          onPointerMove={tiltCard}
          onPointerLeave={resetTilt}
          initial={reducedMotion ? false : { opacity: 0, y: 22, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="auth-card-halo" aria-hidden="true" />
          <section className="auth-card">
            <div className="auth-card-topline"><span className="auth-card-signal" /><span>SECURE WORKSPACE ACCESS</span><span className="auth-card-lock">TOKEN AUTHENTICATION</span></div>
            {children}
            <div className="auth-card-foot"><span><span className="auth-secure-check"><Check size={10} /></span> Your information stays protected</span><span>SMARTDUTY <i>•</i> 2026</span></div>
          </section>
        </motion.div>
        <div className="auth-stage-foot">By continuing, you agree to use SmartDuty responsibly for your workspace.</div>
      </main>
    </div>
  );
}
