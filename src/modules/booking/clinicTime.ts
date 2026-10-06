const CLINIC_TZ = 'Africa/Cairo';

const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: CLINIC_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

export interface ClinicNow {
  date: string; // YYYY-MM-DD
  time: string; // HH:mm:ss
}

export function clinicNow(now: Date = new Date()): ClinicNow {
  const p: Record<string, string> = {};
  for (const part of formatter.formatToParts(now)) p[part.type] = part.value;
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}:${p.second}` };
}

export function hasStarted(date: string, startTime: string, now: ClinicNow = clinicNow()): boolean {
  return date < now.date || (date === now.date && startTime <= now.time);
}