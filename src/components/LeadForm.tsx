'use client';

import { useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import { LEAD_STATUSES, Lead, LeadStatus } from '@/types/lead';

interface LeadFormProps {
  existingLeads: Lead[];
  editingLead: Lead | null;
  onSave: (leadData: Omit<Lead, 'id'>, existingId?: string) => void;
  onCancelEdit: () => void;
}

const ALLOWED_EMAIL_DOMAINS = [
  'gmail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'icloud.com',
];

function normalizePhone(value: string): string {
  return value.replace(/\D/g, '');
}

export default function LeadForm({
  existingLeads,
  editingLead,
  onSave,
  onCancelEdit,
}: LeadFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<LeadStatus>('New');
  const [followUpDate, setFollowUpDate] = useState('');
  const [showError, setShowError] = useState(false);
  const [submitState, setSubmitState] = useState<'idle' | 'submitting' | 'success'>('idle');

  useEffect(() => {
    if (editingLead) {
      setName(editingLead.name);
      setEmail(editingLead.email);
      setPhone(editingLead.phone);
      setStatus(editingLead.status);
      setFollowUpDate(editingLead.followUpDate);
      setShowError(false);
    } else {
      resetFields();
    }
  }, [editingLead]);

  function resetFields() {
    setName('');
    setEmail('');
    setPhone('');
    setStatus('New');
    setFollowUpDate('');
    setShowError(false);
  }

  function handlePhoneChange(value: string) {
    const digitsOnly = value.replace(/\D/g, '').slice(0, 10);
    setPhone(digitsOnly);
  }

  // Validates all fields — checked on submit and used to style the button
  const validationError = useMemo(() => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      return 'Lead name is required.';
    }

    if (!trimmedEmail) {
      return 'Email address is required.';
    }

    // 1. Check basic email format
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return 'Please enter a valid email address.';
    }

    // 2. Strictly check exact lowercase domain from the allowed list
    const emailDomain = trimmedEmail.split('@')[1];
    if (!ALLOWED_EMAIL_DOMAINS.includes(emailDomain)) {
      return 'Email domain must be lowercase and from an allowed provider (e.g. @gmail.com, @yahoo.com).';
    }

    if (!trimmedPhone) {
      return 'Mobile number is required.';
    }

    const normalizedInputPhone = normalizePhone(trimmedPhone);
    if (normalizedInputPhone.length !== 10) {
      return 'Mobile number must be exactly 10 digits.';
    }

    if (!followUpDate) {
      return 'Follow-up date is required.';
    }

    const otherLeads = existingLeads.filter((lead) => lead.id !== editingLead?.id);

    const emailExists = otherLeads.some(
      (lead) => lead.email.trim().toLowerCase() === trimmedEmail.toLowerCase()
    );
    if (emailExists) {
      return 'A lead with this email address already exists.';
    }

    const phoneExists = otherLeads.some(
      (lead) =>
        lead.phone.trim() !== '' &&
        normalizePhone(lead.phone) === normalizedInputPhone
    );
    if (phoneExists) {
      return 'A lead with this mobile number already exists.';
    }

    return '';
  }, [name, email, phone, followUpDate, existingLeads, editingLead]);

  const isFormValid = validationError === '';

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitState === 'submitting') return;

    // Only reveal validation message when the user actually clicks Submit
    if (!isFormValid) {
      setShowError(true);
      return;
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    setShowError(false);
    setSubmitState('submitting');

    setTimeout(() => {
      onSave(
        {
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          status,
          followUpDate,
        },
        editingLead?.id
      );

      if (!editingLead) {
        resetFields();
      }

      setSubmitState('success');

      const isDark = document.documentElement.classList.contains('dark');
      Swal.fire({
        icon: 'success',
        title: editingLead ? 'Lead Updated!' : 'Your data is submitted!',
        text: `${trimmedName} has been saved successfully.`,
        confirmButtonText: 'Great!',
        confirmButtonColor: isDark ? '#2563eb' : '#0f172a',
        background: isDark ? '#0f172a' : '#ffffff',
        color: isDark ? '#f1f5f9' : '#0f172a',
        timer: 2500,
        timerProgressBar: true,
      });

      setTimeout(() => {
        setSubmitState('idle');
      }, 1500);
    }, 350);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-colors dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {editingLead ? 'Edit Lead' : 'Add New Lead'}
        </h2>
        {editingLead && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            Cancel
          </button>
        )}
      </div>

      {/* Only displays after user clicks Add Lead / Save Changes with incomplete data */}
      {showError && validationError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-300">
          {validationError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Amit Verma"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Email *
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="amit@gmail.com"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Phone *
          </label>
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={phone}
            onChange={(e) => handlePhoneChange(e.target.value)}
            placeholder="9876543210"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Status *
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as LeadStatus)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
            Follow-up Date *
          </label>
          <input
            type="date"
            value={followUpDate}
            onChange={(e) => setFollowUpDate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="mt-4 flex justify-end gap-2">
        <button
          type="submit"
          aria-disabled={!isFormValid}
          disabled={submitState === 'submitting'}
          className={`inline-flex min-w-[130px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-all duration-200 ${
            submitState === 'success'
              ? 'scale-105 bg-emerald-600'
              : !isFormValid
              ? 'cursor-not-allowed bg-slate-400 hover:bg-slate-400 dark:bg-slate-700 dark:text-slate-400'
              : 'bg-slate-900 hover:bg-slate-800 active:scale-95 dark:bg-blue-600 dark:hover:bg-blue-500'
          }`}
        >
          {submitState === 'submitting' && (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Saving...
            </>
          )}
          {submitState === 'success' && (
            <>
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Saved!
            </>
          )}
          {submitState === 'idle' && (editingLead ? 'Save Changes' : 'Add Lead')}
        </button>
      </div>
    </form>
  );
}