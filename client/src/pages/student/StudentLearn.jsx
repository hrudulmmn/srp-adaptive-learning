import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Ear,
  HelpCircle,
  LifeBuoy,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import ActivityArt from '../../components/ActivityArt';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Logo from '../../components/Logo';
import Modal from '../../components/Modal';
import ProgressBar from '../../components/ProgressBar';
import { PageSkeleton } from '../../components/Skeleton';
import api from '../../services/api';
import useApi from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { playAudioOrSpeak, speak } from '../../utils/speak';

export default function StudentLearn() {
  const { assignmentId } = useParams();
  const { user } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const { data, loading, error } = useApi(`/assignments/${assignmentId}`);

  const assignment = data?.assignment;
  const activity = assignment?.activityId;
  const steps = activity?.steps || [];

  const [stepIndex, setStepIndex] = useState(0);
  const [results, setResults] = useState({});
  const [showAgain, setShowAgain] = useState(false);
  const [helpShown, setHelpShown] = useState(false);
  const [complete, setComplete] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const startedAt = useRef(Date.now());

  useEffect(() => {
    if (activity) startedAt.current = Date.now();
  }, [activity]);

  const step = steps[stepIndex];
  const resultFor = (order) => results[order] || { completed: false, helpRequests: 0 };
  const doneCount = useMemo(
    () => steps.filter((item) => results[item.order]?.completed).length,
    [steps, results]
  );

  const reset = () => {
    setResults({});
    setStepIndex(0);
    setComplete(false);
    setHelpShown(false);
    setSubmitError('');
    startedAt.current = Date.now();
  };

  const hear = () => {
    if (!step) return;
    playAudioOrSpeak(step.audio, `${step.title}. ${step.instruction}`);
  };

  const askForHelp = () => {
    if (!step) return;
    setResults((currentResults) => ({
      ...currentResults,
      [step.order]: {
        ...resultFor(step.order),
        helpRequests: (resultFor(step.order).helpRequests || 0) + 1,
      },
    }));
    setHelpShown(true);
    speak('That is okay. Take your time. Look at the picture, then try the step again when you are ready.');
  };

  const saveSession = async (finalResults) => {
    setSubmitting(true);
    setSubmitError('');
    try {
      await api.post('/sessions', {
        assignmentId,
        duration: Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)),
        stepResults: steps.map((item) => ({
          stepOrder: item.order,
          completed: Boolean(finalResults[item.order]?.completed),
          helpRequests: finalResults[item.order]?.helpRequests || 0,
          attempts: 1,
        })),
      });
      setComplete(true);
    } catch (err) {
      setSubmitError(err.friendlyMessage);
      push(err.friendlyMessage, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const didIt = () => {
    if (!step) return;
    const updated = {
      ...results,
      [step.order]: { ...resultFor(step.order), completed: true },
    };
    setResults(updated);
    setHelpShown(false);
    if (stepIndex < steps.length - 1) {
      setStepIndex((index) => index + 1);
    } else {
      saveSession(updated);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <PageSkeleton />
      </div>
    );
  }

  if (error || !activity) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Card className="p-8">
          <h1 className="font-display text-2xl font-bold">This activity is not available</h1>
          <p className="mt-2 text-sm text-muted">{error || 'Ask your teacher to assign it again.'}</p>
          <Button to="/student" className="mt-5">Back to my activities</Button>
        </Card>
      </div>
    );
  }

  if (complete) {
    const firstName = user.name.split(' ')[0];
    return (
      <div className="flex min-h-screen flex-col bg-canvas">
        <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-5 sm:px-6">
          <Logo to="/student" compact />
          <Link to="/student" className="text-sm font-semibold text-muted hover:text-ink">
            My activities
          </Link>
        </header>
        <main className="mx-auto flex w-full max-w-2xl flex-1 items-center px-4 py-8 sm:px-6">
          <Card className="w-full overflow-hidden text-center">
            <ActivityArt art="star" className="aspect-[16/9] border-b border-line" />
            <div className="p-7 sm:p-10">
              <p className="eyebrow">Activity complete</p>
              <h1 className="mt-2 font-display text-4xl font-extrabold">Well done, {firstName}!</h1>
              <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted">
                You worked through {steps.length} steps with care. Every step you practised makes the
                routine a little more familiar.
              </p>
              <div className="mx-auto mt-6 flex max-w-xs items-center justify-center gap-3 rounded-2xl bg-highlight/70 p-4">
                <span className="font-display text-3xl font-extrabold text-[#6F5A18]">{steps.length}</span>
                <span className="text-left text-sm font-semibold leading-tight text-[#6F5A18]">
                  steps
                  <br />
                  completed
                </span>
                <Sparkles size={26} className="ml-auto text-[#8B5429]" aria-hidden="true" />
              </div>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Button to="/student" size="lg">
                  Back to my activities
                </Button>
                <Button variant="secondary" size="lg" onClick={reset}>
                  <RotateCcw size={17} aria-hidden="true" /> Practise again
                </Button>
              </div>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <button
            type="button"
            onClick={() => navigate('/student')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
          >
            <ArrowLeft size={17} aria-hidden="true" /> Activities
          </button>
          <span className="rounded-full border border-line bg-canvas px-3 py-1.5 text-xs font-bold text-primary">
            Step {stepIndex + 1} of {steps.length}
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-36 pt-5 sm:px-6 sm:pt-7">
        <ProgressBar
          value={((stepIndex + 1) / steps.length) * 100}
          className="mb-5"
          label={`${activity.title}`}
        />

        <Card className="overflow-hidden">
          <ActivityArt
            art={step.image || activity.coverImage}
            className="aspect-[16/10] w-full sm:aspect-[16/8]"
          />
          <div className="p-5 sm:p-8" aria-live="polite">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
              Step {stepIndex + 1}
            </p>
            <h1 className="mt-2 font-display text-2xl font-extrabold leading-tight sm:text-4xl">
              {step.title}
            </h1>
            <p className="mt-3 text-lg leading-relaxed text-[#3E4A44] sm:text-2xl">{step.instruction}</p>

            {helpShown && (
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-highlight bg-highlight/60 p-4">
                <LifeBuoy size={22} className="mt-0.5 shrink-0 text-[#8B5429]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#5B4A16]">That’s okay. Take your time.</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-[#6F5A18]">
                    Your help request is saved. Look at the picture, hear the instruction again, or
                    ask a grown-up nearby.
                  </p>
                  <Button variant="secondary" size="sm" className="mt-3" onClick={hear}>
                    <Ear size={15} aria-hidden="true" /> Hear it again
                  </Button>
                </div>
              </div>
            )}

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <Button variant="secondary" size="lg" onClick={hear}>
                <Ear size={18} aria-hidden="true" /> Hear instruction
              </Button>
              <Button variant="secondary" size="lg" onClick={() => setShowAgain(true)}>
                <RotateCcw size={18} aria-hidden="true" /> Show again
              </Button>
              <Button variant="highlight" size="lg" onClick={askForHelp}>
                <HelpCircle size={18} aria-hidden="true" /> Need help
              </Button>
            </div>
          </div>
        </Card>
      </main>

      <div className="fixed inset-x-0 bottom-0 border-t border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Button
            variant="secondary"
            size="lg"
            onClick={() => {
              setHelpShown(false);
              setStepIndex((index) => Math.max(0, index - 1));
            }}
            disabled={stepIndex === 0}
          >
            <ArrowLeft size={18} aria-hidden="true" /> Back
          </Button>
          <div className="hidden text-center sm:block">
            <p className="text-xs text-muted">You can take as long as you need.</p>
            <p className="text-xs font-semibold text-primary">
              {doneCount} of {steps.length} steps done
            </p>
          </div>
          <Button size="lg" className="min-w-[9rem] flex-1 sm:flex-none" onClick={didIt} loading={submitting}>
            I did it <Check size={18} aria-hidden="true" />
          </Button>
        </div>
        {submitError && (
          <p className="pb-3 text-center text-xs font-medium text-danger" role="alert">
            {submitError} Tap “I did it” to try saving again.
          </p>
        )}
      </div>

      <Modal
        open={showAgain}
        onClose={() => setShowAgain(false)}
        title={step.title}
        description="Here is the step again, with the instruction." 
        size="lg"
        footer={<Button size="lg" onClick={() => setShowAgain(false)}>I’m ready</Button>}
      >
        <div className="overflow-hidden rounded-2xl border border-line">
          <ActivityArt art={step.image || activity.coverImage} className="aspect-[16/9]" />
          <div className="p-5">
            <p className="text-xl leading-relaxed text-ink">{step.instruction}</p>
            <Button variant="secondary" size="sm" className="mt-4" onClick={hear}>
              <Ear size={15} aria-hidden="true" /> Hear instruction
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
