import { useState, useEffect } from 'react';
import { fetchValidationRules, submitForm } from '../api/mockApi';

function getErrors(email, age, rules) {
  const err = { email: '', age: '' };
  if (!rules) return err;

  if (!email.trim()) err.email = 'Email is required';
  else if (rules.email.minLength && email.length < rules.email.minLength)
    err.email = `Email must be at least ${rules.email.minLength} characters`;
  else if (rules.email.mustEndWith && !email.endsWith(rules.email.mustEndWith))
    err.email = `Email must end with ${rules.email.mustEndWith}`;

  if (age === '') err.age = 'Age is required';
  else {
    const n = Number(age);
    if (isNaN(n) || !Number.isInteger(n)) err.age = 'Age must be a whole number';
    else if (rules.age) {
      if (rules.age.min !== undefined && n < rules.age.min) err.age = `Age must be at least ${rules.age.min}`;
      else if (rules.age.max !== undefined && n > rules.age.max) err.age = `Age must be at most ${rules.age.max}`;
    }
  }

  return err;
}

export default function Form() {
  const [email, setEmail] = useState('');
  const [age, setAge] = useState('');
  const [rules, setRules] = useState(null);
  const [loadingRules, setLoadingRules] = useState(true);
  const [clientErrors, setClientErrors] = useState({ email: '', age: '' });
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const errors = getErrors(email, age, rules);

  useEffect(() => {
    loadRules();
  }, []);

  async function loadRules() {
    setLoadingRules(true);
    setRules(await fetchValidationRules());
    setLoadingRules(false);
    setClientErrors({ email: '', age: '' });
    setServerError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    setClientErrors({ email: '', age: '' });
    setSuccess(null);
    if (errors.email || errors.age) {
      setClientErrors(errors);
      return;
    }

    setSubmitting(true);
    const result = await submitForm(email.trim(), Number(age));
    setSubmitting(false);

    if (result.success) {
      setSuccess(result.data);
      setEmail('');
      setAge('');
    } else {
      setServerError(result.error);
    }
  }

  return (
    <div className="max-w-sm mx-auto p-6 bg-white border rounded-lg">
      <h1 className="text-xl font-semibold mb-1">Validation That Lies</h1>
      <p className="text-gray-600 text-sm mb-4">Rules change. Server may reject valid input.</p>

      {rules && (
        <div className="mb-4 p-3 bg-gray-100 rounded text-sm">
          <p className="font-medium text-gray-700">Current rules:</p>
          <p>Email: min {rules.email.minLength} chars{rules.email.mustEndWith ? `, end with ${rules.email.mustEndWith}` : ''}</p>
          <p>Age: {rules.age.min}–{rules.age.max}</p>
          <button type="button" onClick={loadRules} disabled={loadingRules} className="text-blue-600 underline disabled:opacity-50 mt-1">
            {loadingRules ? 'Loading...' : 'Refresh rules'}
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
          <input
            id="email"
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@example.com"
            disabled={submitting}
            className={`w-full px-3 py-2 border rounded ${clientErrors.email ? 'border-red-500' : 'border-gray-300'}`}
          />
          {clientErrors.email && <p className="mt-1 text-sm text-red-600">{clientErrors.email}</p>}
        </div>

        <div>
          <label htmlFor="age" className="block text-sm font-medium text-gray-700 mb-1">Age *</label>
          <input
            id="age"
            type="text"
            inputMode="numeric"
            value={age}
            onChange={(e) => setAge(e.target.value.replace(/\D/g, ''))}
            placeholder="25"
            disabled={submitting}
            className={`w-full px-3 py-2 border rounded ${clientErrors.age ? 'border-red-500' : 'border-gray-300'}`}
          />
          {clientErrors.age && <p className="mt-1 text-sm text-red-600">{clientErrors.age}</p>}
        </div>

        {serverError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
            <strong>Server error:</strong> {serverError}
          </div>
        )}

        {success && (
          <div className="p-3 bg-green-50 border border-green-200 rounded text-sm text-green-700">
            <strong>Success!</strong>
            <pre className="mt-1 text-xs overflow-x-auto">{JSON.stringify(success, null, 2)}</pre>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || loadingRules || !rules}
          className="w-full py-2 bg-blue-500 text-white rounded font-medium hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {submitting ? 'Submitting...' : 'Submit'}
        </button>
      </form>
    </div>
  );
}
