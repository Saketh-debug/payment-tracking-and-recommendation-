import { format, differenceInDays } from 'date-fns';

export function formatDate(isoString: string): string {
  return format(new Date(isoString), 'dd MMM yyyy');
}

export function getDaysAgo(isoString: string): number {
  return differenceInDays(new Date(), new Date(isoString));
}

export function getDaysRemaining(endDateIso: string): number {
  return differenceInDays(new Date(endDateIso), new Date());
}
