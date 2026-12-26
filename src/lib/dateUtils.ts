import { Lead } from '@/types/lead';

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getRelativeLocalDateString(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return getLocalDateString(date);
}

export function isLeadOverdue(lead: Lead): boolean {
  // Won and Lost leads are never overdue
  if (lead.status === 'Won' || lead.status === 'Lost') {
    return false;
  }
  // Blank follow-up date is not overdue
  if (!lead.followUpDate) {
    return false;
  }
  // Only dates strictly before today in local time are overdue
  return lead.followUpDate < getLocalDateString();
}