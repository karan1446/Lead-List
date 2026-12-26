import { Lead } from '@/types/lead';
import { getRelativeLocalDateString } from './dateUtils';

export const seedLeads: Lead[] = [
  {
    id: 'seed-1',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    phone: '+91 98765 43210',
    status: 'New',
    followUpDate: getRelativeLocalDateString(-2), // Overdue
  },
  {
    id: 'seed-2',
    name: 'Priya Sharma',
    email: 'priya.sharma@example.com',
    phone: '',
    status: 'Contacted',
    followUpDate: getRelativeLocalDateString(0), // Today (not overdue)
  },
  {
    id: 'seed-3',
    name: 'Rohan Desai',
    email: '',
    phone: '+91 91234 56789',
    status: 'Contacted',
    followUpDate: getRelativeLocalDateString(3), // Future (not overdue)
  },
  {
    id: 'seed-4',
    name: 'Neha Patel',
    email: 'neha.patel@example.com',
    phone: '+91 99887 76655',
    status: 'Won',
    followUpDate: getRelativeLocalDateString(-5), // Won (never overdue)
  },
  {
    id: 'seed-5',
    name: 'Vikram Joshi',
    email: 'vikram.j@example.com',
    phone: '',
    status: 'New',
    followUpDate: '', // Blank date (not overdue)
  },
];