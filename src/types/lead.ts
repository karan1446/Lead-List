export type LeadStatus = 'New' | 'Contacted' | 'Won' | 'Lost';

export const LEAD_STATUSES: LeadStatus[] = ['New', 'Contacted', 'Won', 'Lost'];

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: LeadStatus;
  followUpDate: string; // Format: "YYYY-MM-DD" or ""
}