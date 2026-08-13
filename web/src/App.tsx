import { FormEvent, useEffect, useState } from 'react';
import { createIncident, getAssetComponents, getAssets } from './api/operations-api';
import type { AssetComponentOption, AssetSummary, CreateIncidentRequest } from './api/models';

type IncidentFormValue = {
  assetCode: string;
  componentValue: string;
  title: string;
  severity: string;
  description: string;
  startsAt: string;
  endsAt: string;
  plannedEndAt: string;
};

type ValidationErrors = Partial<Record<keyof IncidentFormValue | 'endsBeforeStart' | 'plannedEndBeforeStart', string>>;

function getDefaultStart(): string {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

function App() {
  const [assets, setAssets] = useState<AssetSummary[]>([]);
  const [componentOptions, setComponentOptions] = useState<AssetComponentOption[]>([]);
  const [loadingAssets, setLoadingAssets] = useState(true);
  const [loadingComponents, setLoadingComponents] = useState(false);
  const [componentsError, setComponentsError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [form, setForm] = useState<IncidentFormValue>({
    assetCode: '',
    componentValue: '',
    title: '',
    severity: 'Medium',
    description: '',
    startsAt: getDefaultStart(),
    endsAt: '',
    plannedEndAt: ''
  });

  useEffect(() => {
    void getAssets()
      .then((loadedAssets) => {
        setAssets(loadedAssets);

        if (loadedAssets.length > 0) {
          setForm((current) => ({ ...current, assetCode: loadedAssets[0].assetCode }));
        }
      })
      .finally(() => setLoadingAssets(false));
  }, []);

  useEffect(() => {
    if (!form.assetCode) {
      return;
    }

    setLoadingComponents(true);
    setComponentsError(null);

    void getAssetComponents(form.assetCode)
      .then((components) => {
        setComponentOptions(components);
        setForm((current) =>
          components.some((component) => component.value === current.componentValue)
            ? current
            : { ...current, componentValue: '' }
        );
      })
      .catch(() => {
        setComponentOptions([]);
        setForm((current) => ({ ...current, componentValue: '' }));
        setComponentsError('Could not load component options.');
      })
      .finally(() => setLoadingComponents(false));
  }, [form.assetCode]);

  const validationErrors = hasSubmitted ? validateForm(form) : {};

  function updateField(field: keyof IncidentFormValue, value: string): void {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);
    setHasSubmitted(true);

    if (Object.keys(validateForm(form)).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      await createIncident(buildRequest(form));
      setSubmitSuccess('Incident created successfully.');
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Could not create the incident.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Operations Hub</p>
          <h1>Full-Stack Challenge</h1>
        </div>

        <nav className="nav" aria-label="Primary navigation">
          <a className="active" href="/incidents/new">Create incident</a>
        </nav>
      </header>

      <main className="content">
        <section className="page-header">
          <div>
            <h2>Create incident</h2>
            <p>Small full-stack flow for the current challenge track.</p>
          </div>
        </section>

        {loadingAssets ? (
          <p className="state">Loading assets...</p>
        ) : (
          <form className="form-card" onSubmit={submit} noValidate>
            <label>
              <span>Asset</span>
              <select
                value={form.assetCode}
                onChange={(event) => updateField('assetCode', event.target.value)}
                aria-invalid={Boolean(validationErrors.assetCode)}
              >
                {assets.map((asset) => (
                  <option key={asset.assetCode} value={asset.assetCode}>
                    {asset.assetCode} — {asset.name}
                  </option>
                ))}
              </select>
              {validationErrors.assetCode && <FieldError message={validationErrors.assetCode} />}
            </label>

            <label>
              <span>Component</span>
              <select
                value={form.componentValue}
                onChange={(event) => updateField('componentValue', event.target.value)}
                disabled={loadingComponents || componentOptions.length === 0}
              >
                <option value="">Select a component</option>
                {componentOptions.map((component) => (
                  <option key={component.value} value={component.value}>{component.label}</option>
                ))}
              </select>
            </label>

            {loadingComponents ? (
              <p className="state full-width">Loading component options...</p>
            ) : componentsError ? (
              <p className="state state-error full-width">{componentsError}</p>
            ) : componentOptions.length === 0 ? (
              <p className="state full-width">No component options are available for this asset.</p>
            ) : null}

            <label>
              <span>Title</span>
              <input
                type="text"
                value={form.title}
                onChange={(event) => updateField('title', event.target.value)}
                aria-invalid={Boolean(validationErrors.title)}
              />
              {validationErrors.title && <FieldError message={validationErrors.title} />}
            </label>

            <label>
              <span>Severity</span>
              <select
                value={form.severity}
                onChange={(event) => updateField('severity', event.target.value)}
                aria-invalid={Boolean(validationErrors.severity)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
              {validationErrors.severity && <FieldError message={validationErrors.severity} />}
            </label>

            <label className="full-width">
              <span>Description</span>
              <textarea
                rows={4}
                value={form.description}
                onChange={(event) => updateField('description', event.target.value)}
                aria-invalid={Boolean(validationErrors.description)}
              />
              {validationErrors.description && <FieldError message={validationErrors.description} />}
            </label>

            <label>
              <span>Starts at</span>
              <input
                type="datetime-local"
                value={form.startsAt}
                onChange={(event) => updateField('startsAt', event.target.value)}
                aria-invalid={Boolean(validationErrors.startsAt)}
              />
              {validationErrors.startsAt && <FieldError message={validationErrors.startsAt} />}
            </label>

            <label>
              <span>Ends at</span>
              <input
                type="datetime-local"
                value={form.endsAt}
                onChange={(event) => updateField('endsAt', event.target.value)}
              />
            </label>

            <label>
              <span>Planned end</span>
              <input
                type="datetime-local"
                value={form.plannedEndAt}
                onChange={(event) => updateField('plannedEndAt', event.target.value)}
              />
            </label>

            {validationErrors.endsBeforeStart && (
              <p className="state state-error full-width">{validationErrors.endsBeforeStart}</p>
            )}

            {validationErrors.plannedEndBeforeStart && (
              <p className="state state-error full-width">{validationErrors.plannedEndBeforeStart}</p>
            )}

            {submitError && <p className="state state-error full-width">{submitError}</p>}
            {submitSuccess && <p className="state state-success full-width">{submitSuccess}</p>}

            <div className="actions full-width">
              <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving…' : 'Create incident'}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

function FieldError({ message }: { message: string }) {
  return <span className="field-error">{message}</span>;
}

function validateForm(form: IncidentFormValue): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!form.assetCode) errors.assetCode = 'Asset is required.';
  if (!form.title) errors.title = 'Title is required.';
  if (!form.severity) errors.severity = 'Severity is required.';
  if (!form.description) errors.description = 'Description is required.';
  if (!form.startsAt) errors.startsAt = 'Start date is required.';

  if (form.startsAt && form.endsAt && new Date(form.endsAt).getTime() < new Date(form.startsAt).getTime()) {
    errors.endsBeforeStart = 'End date must not be earlier than the start date.';
  }

  if (form.startsAt && form.plannedEndAt && new Date(form.plannedEndAt).getTime() < new Date(form.startsAt).getTime()) {
    errors.plannedEndBeforeStart = 'Planned end must not be earlier than the start date.';
  }

  return errors;
}

function buildRequest(form: IncidentFormValue): CreateIncidentRequest {
  return {
    assetCode: form.assetCode,
    title: form.title,
    description: form.description,
    severity: form.severity,
    startsAt: new Date(form.startsAt).toISOString(),
    endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : null,
    plannedEndAt: form.plannedEndAt ? new Date(form.plannedEndAt).toISOString() : null
  };
}

export default App;
