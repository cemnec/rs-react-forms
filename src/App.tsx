import './App.css';

import { useEffect, useRef, useState } from 'react';

import { Modal } from './components/Modal/Modal';
import { SubmissionCard } from './components/SubmissionCard/SubmissionCard';
import { HookForm } from './forms/HookForm/HookForm';
import { UncontrolledForm } from './forms/UncontrolledForm/UncontrolledForm';
import { useFormStore } from './store/formStore';

const HIGHLIGHT_DURATION_MS = 3000;

function App() {
  const submissions = useFormStore((state) => state.submissions);

  const [isUncontrolledFormOpen, setIsUncontrolledFormOpen] = useState(false);
  const [isHookFormOpen, setIsHookFormOpen] = useState(false);
  const [highlightedSubmissionId, setHighlightedSubmissionId] = useState<
    string | null
  >(null);

  const latestSubmissionId = submissions[0]?.id;
  const previousLatestSubmissionIdRef = useRef(latestSubmissionId);

  useEffect(() => {
    if (
      !latestSubmissionId ||
      latestSubmissionId === previousLatestSubmissionIdRef.current
    ) {
      return;
    }

    previousLatestSubmissionIdRef.current = latestSubmissionId;
    setHighlightedSubmissionId(latestSubmissionId);

    const timeoutId = window.setTimeout(() => {
      setHighlightedSubmissionId(null);
    }, HIGHLIGHT_DURATION_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [latestSubmissionId]);

  const closeUncontrolledForm = () => {
    setIsUncontrolledFormOpen(false);
  };

  const closeHookForm = () => {
    setIsHookFormOpen(false);
  };

  return (
    <main className="app">
      <div className="app__container">
        <section className="app__hero">
          <p className="app__eyebrow">RS School React</p>

          <h1 className="app__title">React Forms</h1>

          <p className="app__description">
            Practice project for uncontrolled forms, React Hook Form, schema
            validation, file uploads, portals, and state management.
          </p>

          <div className="app__actions">
            <button
              className="button button--primary"
              type="button"
              onClick={() => setIsUncontrolledFormOpen(true)}
            >
              Open uncontrolled form
            </button>

            <button
              className="button button--primary"
              type="button"
              onClick={() => setIsHookFormOpen(true)}
            >
              Open React Hook Form
            </button>
          </div>
        </section>

        <section
          aria-labelledby="submissions-title"
          className="submissions-section"
        >
          <div className="submissions-section__header">
            <div>
              <p className="app__eyebrow">Submission history</p>

              <h2 className="submissions-section__title" id="submissions-title">
                Submitted forms
              </h2>
            </div>

            <span className="submissions-section__count">
              {submissions.length}
            </span>
          </div>

          {submissions.length === 0 ? (
            <div className="submissions-empty">
              <h3>No submissions yet</h3>
              <p>Complete one of the forms to create the first card.</p>
            </div>
          ) : (
            <div className="submissions-grid" aria-live="polite">
              {submissions.map((submission) => (
                <SubmissionCard
                  isHighlighted={submission.id === highlightedSubmissionId}
                  key={submission.id}
                  submission={submission}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <Modal
        isOpen={isUncontrolledFormOpen}
        title="Uncontrolled form"
        onClose={closeUncontrolledForm}
      >
        <UncontrolledForm onSuccess={closeUncontrolledForm} />
      </Modal>

      <Modal
        isOpen={isHookFormOpen}
        title="React Hook Form"
        onClose={closeHookForm}
      >
        <HookForm onSuccess={closeHookForm} />
      </Modal>
    </main>
  );
}

export default App;
