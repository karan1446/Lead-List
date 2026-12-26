'use client';

import { useEffect, useState } from 'react';
import LeadForm from '@/components/LeadForm';
import LeadList from '@/components/LeadList';
import { isLeadOverdue } from '@/lib/dateUtils';
import { seedLeads } from '@/lib/seedData';
import { LEAD_STATUSES, Lead, LeadStatus } from '@/types/lead';

const STORAGE_KEY = 'truevalue_mini_lead_tracker_v1';
const THEME_KEY = 'truevalue_theme_v1';

export default function HomePage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | LeadStatus>('All');
  const [editingLead, setEditingLead] = useState<Lead | null>(null);

  // Load leads and theme from localStorage on mount
  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        setLeads(JSON.parse(raw));
      } catch {
        setLeads(seedLeads);
      }
    } else {
      setLeads(seedLeads);
    }

    const savedTheme = localStorage.getItem(THEME_KEY);
    const darkEnabled = savedTheme === 'dark';
    setIsDark(darkEnabled);
    document.documentElement.classList.toggle('dark', darkEnabled);

    setIsLoaded(true);
  }, []);

  // Save leads whenever they change (after initial load)
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
    }
  }, [leads, isLoaded]);

  function toggleTheme() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
  }

  function handleSaveLead(leadData: Omit<Lead, 'id'>, existingId?: string) {
    if (existingId) {
      setLeads((prev) =>
        prev.map((lead) =>
          lead.id === existingId ? { ...leadData, id: existingId } : lead
        )
      );
      setEditingLead(null);
    } else {
      const newLead: Lead = {
        ...leadData,
        id: crypto.randomUUID(),
      };
      setLeads((prev) => [newLead, ...prev]);
    }
  }

  function handleDeleteLead(id: string) {
    const confirmed = window.confirm('Are you sure you want to delete this lead?');
    if (!confirmed) return;

    setLeads((prev) => prev.filter((lead) => lead.id !== id));
    if (editingLead?.id === id) {
      setEditingLead(null);
    }
  }

  // Search (startsWith prefix match) and status filter working together
  const filteredLeads = leads.filter((lead) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesName =
      query === '' || lead.name.toLowerCase().startsWith(query);
    const matchesStatus =
      statusFilter === 'All' || lead.status === statusFilter;
    return matchesName && matchesStatus;
  });

  const overdueCount = leads.filter(isLeadOverdue).length;

  if (!isLoaded) {
    return (
      <main className="min-h-screen bg-slate-50 p-6 dark:bg-slate-950">
        <div className="mx-auto max-w-5xl text-sm text-slate-500 dark:text-slate-400">
          Loading leads...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 transition-colors sm:px-6 lg:px-8 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Mini Lead Follow-Up Tracker
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Capture leads, filter by status, and spot overdue follow-ups.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              Total: {leads.length}
            </span>
            <span className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 font-medium text-red-700 dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-300">
              Overdue: {overdueCount}
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {isDark ? '☀️ Light' : '🌙 Dark'}
            </button>
          </div>
        </header>

        {/* Add / Edit Form */}
        <LeadForm
          existingLeads={leads}
          editingLead={editingLead}
          onSave={handleSaveLead}
          onCancelEdit={() => setEditingLead(null)}
        />

        {/* Search + Status Filter Bar */}
        <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-900">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search leads by first letter..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:max-w-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400"
          />

          <div className="flex flex-wrap gap-2">
            {(['All', ...LEAD_STATUSES] as const).map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-blue-600'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </section>

        {/* Lead List */}
        <LeadList
          leads={filteredLeads}
          onEdit={setEditingLead}
          onDelete={handleDeleteLead}
        />
      </div>
    </main>
  );
}