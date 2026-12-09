import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowUp, Eye, Plus, Save, Trash2 } from 'lucide-react';
import ActivityArt from '../../components/ActivityArt';
import Button from '../../components/Button';
import Card from '../../components/Card';
import { Input, Select, Textarea } from '../../components/Field';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import { PageSkeleton } from '../../components/Skeleton';
import { CategoryBadge, DifficultyBadge } from '../../components/StatusBadges';
import api from '../../services/api';
import useApi from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ART_OPTIONS, CATEGORY_LABELS } from '../../utils/labels';
import { speak } from '../../utils/speak';

const newStep = (image = 'hands') => ({ title: '', instruction: '', image, audio: '' });

const emptyForm = {
  title: '',
  description: '',
  category: 'daily-living',
  difficulty: 'easy',
  coverImage: 'hands',
  estimatedMinutes: 10,
  steps: [newStep()],
};

export default function ActivityBuilder() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { push } = useToast();
  const { user } = useAuth();
  const { data, loading, error } = useApi(editing ? `/activities/${id}` : null);

  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewStep, setPreviewStep] = useState(0);

  const readOnly =
    editing &&
    data?.activity &&
    user?.role !== 'admin' &&
    String(data.activity.createdBy) !== String(user?._id);

  useEffect(() => {
    if (!data?.activity) return;
    const activity = data.activity;
    setForm({
      title: activity.title,
      description: activity.description,
      category: activity.category,
      difficulty: activity.difficulty,
      coverImage: activity.coverImage,
      estimatedMinutes: activity.estimatedMinutes,
      steps: activity.steps.length
        ? activity.steps.map((step) => ({
            title: step.title,
            instruction: step.instruction,
            image: step.image || 'objects',
            audio: step.audio || '',
          }))
        : [newStep(activity.coverImage)],
    });
  }, [data]);

  const updateStep = (index, patch) => {
    setForm((current) => ({
      ...current,
      steps: current.steps.map((step, stepIndex) =>
        stepIndex === index ? { ...step, ...patch } : step
      ),
    }));
  };

  const moveStep = (index, direction) => {
    setForm((current) => {
      const steps = [...current.steps];
      const target = index + direction;
      if (target < 0 || target >= steps.length) return current;
      [steps[index], steps[target]] = [steps[target], steps[index]];
      return { ...current, steps };
    });
  };

  const addStep = () =>
    setForm((current) => ({
      ...current,
      steps: [...current.steps, newStep(current.coverImage)],
    }));

  const removeStep = (index) =>
    setForm((current) => ({
      ...current,
      steps: current.steps.filter((_, stepIndex) => stepIndex !== index),
    }));

  const submit = async (event) => {
    event.preventDefault();
    if (readOnly) return;
    setFormError('');

    if (!form.title.trim() || !form.description.trim()) {
      setFormError('Add a title and a short description.');
      return;
    }
    if (form.steps.some((step) => !step.title.trim() || !step.instruction.trim())) {
      setFormError('Every step needs a title and an instruction.');
      return;
    }

    setSaving(true);
    try {
      const payload = { ...form, estimatedMinutes: Number(form.estimatedMinutes) || 10 };
      if (editing) await api.put(`/activities/${id}`, payload);
      else await api.post('/activities', payload);
      push(editing ? 'Activity updated.' : 'Activity saved to your library.');
      navigate('/teacher/activities');
    } catch (err) {
      setFormError(err.friendlyMessage);
    } finally {
      setSaving(false);
    }
  };

  if (editing && loading) return <PageSkeleton />;
  if (editing && error) return <Card className="p-6 text-sm text-danger">{error}</Card>;

  const currentPreview = form.steps[previewStep] || form.steps[0];

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate('/teacher/activities')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Activity library
      </button>

      <PageHeader
        eyebrow={readOnly ? 'Platform activity' : editing ? 'Edit activity' : 'New activity'}
        title={readOnly ? 'Preview this platform activity' : editing ? 'Shape this learning sequence' : 'Create a learning activity'}
        description={readOnly ? 'This is a platform activity. Duplicate it from the library to make your own copy.' : 'Clear, single-action steps are easier to follow. Add one image and one short instruction per step.'}
        actions={
          <>
            <Button variant="secondary" onClick={() => { setPreviewStep(0); setPreviewOpen(true); }}>
              <Eye size={16} aria-hidden="true" /> Preview
            </Button>
            {!readOnly && (
              <Button form="activity-form" type="submit" loading={saving}>
                <Save size={16} aria-hidden="true" /> {editing ? 'Save changes' : 'Save activity'}
              </Button>
            )}
          </>
        }
      />

      {readOnly && (
        <Card className="p-4 text-sm text-muted">
          Read-only: platform activities can be assigned, but only the admin can change the original. Use &quot;Duplicate&quot; in the library to customize a copy.
        </Card>
      )}

      <form id="activity-form" onSubmit={submit}>
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <fieldset disabled={readOnly} className="space-y-5 border-0 p-0 m-0 min-w-0">
            <Card className="p-6">
              <h2 className="text-lg font-bold">Activity details</h2>
              <div className="mt-4 space-y-4">
                <Input
                  label="Title"
                  placeholder="e.g. Packing a school bag"
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  required
                />
                <Textarea
                  label="Description"
                  placeholder="A short, reassuring summary of what the learner will practise."
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  required
                />
                <div className="grid gap-4 sm:grid-cols-3">
                  <Select
                    label="Category"
                    value={form.category}
                    onChange={(event) => setForm({ ...form, category: event.target.value })}
                  >
                    {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </Select>
                  <Select
                    label="Difficulty"
                    value={form.difficulty}
                    onChange={(event) => setForm({ ...form, difficulty: event.target.value })}
                  >
                    <option value="easy">Gentle start</option>
                    <option value="medium">Growing</option>
                    <option value="challenging">Stretch</option>
                  </Select>
                  <Input
                    label="Minutes"
                    type="number"
                    min={1}
                    max={120}
                    value={form.estimatedMinutes}
                    onChange={(event) => setForm({ ...form, estimatedMinutes: event.target.value })}
                  />
                </div>

                <div>
                  <p className="text-sm font-semibold">Cover illustration</p>
                  <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {ART_OPTIONS.map((option) => (
                      <button
                        key={option.key}
                        type="button"
                        onClick={() => setForm({ ...form, coverImage: option.key })}
                        className={`overflow-hidden rounded-xl border-2 text-left transition-colors ${
                          form.coverImage === option.key
                            ? 'border-primary ring-2 ring-primary/15'
                            : 'border-line hover:border-secondary'
                        }`}
                        aria-pressed={form.coverImage === option.key}
                        aria-label={option.label}
                      >
                        <ActivityArt art={option.key} className="aspect-[16/10]" />
                        <span className="block truncate bg-surface px-2 py-1.5 text-[11px] font-medium text-muted">
                          {option.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">Steps</h2>
                  <p className="mt-1 text-sm text-muted">One action per step. Reorder them with the arrows.</p>
                </div>
                <Button size="sm" variant="secondary" onClick={addStep}>
                  <Plus size={15} aria-hidden="true" /> Add step
                </Button>
              </div>

              <div className="mt-4 space-y-4">
                {form.steps.map((step, index) => (
                  <div key={index} className="rounded-2xl border border-line bg-canvas/50 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                          {index + 1}
                        </span>
                        <p className="text-sm font-bold">Step {index + 1}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveStep(index, -1)}
                          disabled={index === 0}
                          className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-ink disabled:opacity-30"
                          aria-label={`Move step ${index + 1} up`}
                        >
                          <ArrowUp size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveStep(index, 1)}
                          disabled={index === form.steps.length - 1}
                          className="rounded-lg p-1.5 text-muted hover:bg-surface hover:text-ink disabled:opacity-30"
                          aria-label={`Move step ${index + 1} down`}
                        >
                          <ArrowDown size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeStep(index)}
                          disabled={form.steps.length === 1}
                          className="rounded-lg p-1.5 text-muted hover:bg-danger/10 hover:text-danger disabled:opacity-30"
                          aria-label={`Remove step ${index + 1}`}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <Input
                        label="Step title"
                        placeholder="Find your school bag"
                        value={step.title}
                        onChange={(event) => updateStep(index, { title: event.target.value })}
                        required
                      />
                      <Select
                        label="Step illustration"
                        value={step.image}
                        onChange={(event) => updateStep(index, { image: event.target.value })}
                      >
                        {ART_OPTIONS.map((option) => (
                          <option key={option.key} value={option.key}>{option.label}</option>
                        ))}
                      </Select>
                    </div>
                    <Textarea
                      label="Instruction"
                      wrapperClassName="mt-3"
                      rows={2}
                      placeholder="Say this in one clear sentence, e.g. Open the bag wide and look inside."
                      value={step.instruction}
                      onChange={(event) => updateStep(index, { instruction: event.target.value })}
                      required
                    />
                    <Input
                      label="Audio link (optional)"
                      wrapperClassName="mt-3"
                      placeholder="https://… (leave blank to use spoken instructions)"
                      value={step.audio}
                      onChange={(event) => updateStep(index, { audio: event.target.value })}
                    />
                  </div>
                ))}
              </div>
            </Card>

            {formError && (
              <p className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger" role="alert">
                {formError}
              </p>
            )}
            </fieldset>
          </div>

          <div className="lg:col-span-4">
            <Card className="sticky top-6 overflow-hidden">
              <ActivityArt art={form.coverImage} className="aspect-[16/10] border-b border-line" />
              <div className="p-5">
                <div className="flex flex-wrap gap-1.5">
                  <CategoryBadge value={form.category} />
                  <DifficultyBadge value={form.difficulty} />
                </div>
                <h2 className="mt-3 font-display text-xl font-bold leading-snug">
                  {form.title || 'Your activity title'}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {form.description || 'A short description will appear here.'}
                </p>
                <p className="mt-3 text-xs font-semibold text-muted">
                  {form.steps.length} step{form.steps.length === 1 ? '' : 's'} ·{' '}
                  {form.estimatedMinutes || 10} min
                </p>
                <ol className="mt-4 space-y-2 border-t border-line pt-4">
                  {form.steps.map((step, index) => (
                    <li key={index} className="flex gap-2.5 text-sm">
                      <span className="font-display text-xs font-bold text-primary">{String(index + 1).padStart(2, '0')}</span>
                      <span className={step.title ? 'text-ink' : 'text-muted'}>
                        {step.title || 'Untitled step'}
                      </span>
                    </li>
                  ))}
                </ol>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-5 w-full"
                  onClick={() => { setPreviewStep(0); setPreviewOpen(true); }}
                >
                  <Eye size={15} aria-hidden="true" /> Preview as learner
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </form>

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Learner preview"
        description="This is the calm, one-step-at-a-time view learners will see."
        size="lg"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setPreviewStep((current) => Math.max(0, current - 1))}
              disabled={previewStep === 0}
            >
              Previous
            </Button>
            <Button
              onClick={() => setPreviewStep((current) => Math.min(form.steps.length - 1, current + 1))}
              disabled={previewStep >= form.steps.length - 1}
            >
              Next step
            </Button>
          </>
        }
      >
        {currentPreview && (
          <div className="overflow-hidden rounded-2xl border border-line">
            <ActivityArt art={currentPreview.image} className="aspect-[16/9]" />
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Step {previewStep + 1} of {form.steps.length}
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold">
                {currentPreview.title || 'Untitled step'}
              </h3>
              <p className="mt-2 text-base leading-relaxed text-muted">
                {currentPreview.instruction || 'The instruction will appear here.'}
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-4"
                onClick={() =>
                  speak(`${currentPreview.title}. ${currentPreview.instruction}`)
                }
              >
                Hear instruction
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
