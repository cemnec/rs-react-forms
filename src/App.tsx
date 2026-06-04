import './App.css';

import { useState } from 'react';

import { Modal } from './components/Modal/Modal';
import { UncontrolledForm } from './forms/UncontrolledForm/UncontrolledForm';

function App() {
  const [isUncontrolledFormOpen, setIsUncontrolledFormOpen] = useState(false);

  const closeUncontrolledForm = () => {
    setIsUncontrolledFormOpen(false);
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
          </div>
        </section>
      </div>

      <Modal
        isOpen={isUncontrolledFormOpen}
        title="Uncontrolled form"
        onClose={closeUncontrolledForm}
      >
        <UncontrolledForm onSuccess={closeUncontrolledForm} />
      </Modal>
    </main>
  );
}

export default App;
