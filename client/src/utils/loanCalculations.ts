import type { EMIScheduleEntry } from '@/types';

export function calculateEMISchedule(
  principal: number,
  annualRate: number,
  tenureMonths: number
): EMIScheduleEntry[] {
  if (principal <= 0 || tenureMonths <= 0) return [];

  const monthlyRate = annualRate / 100 / 12;
  let emi: number;

  if (monthlyRate === 0) {
    emi = principal / tenureMonths;
  } else {
    const factor = Math.pow(1 + monthlyRate, tenureMonths);
    emi = (principal * monthlyRate * factor) / (factor - 1);
  }

  const schedule: EMIScheduleEntry[] = [];
  let balance = principal;

  for (let month = 1; month <= tenureMonths; month++) {
    const interest = balance * monthlyRate;
    const principalPart = emi - interest;
    balance = Math.max(0, balance - principalPart);

    schedule.push({
      month,
      emi: Math.round(emi * 100) / 100,
      principal: Math.round(principalPart * 100) / 100,
      interest: Math.round(interest * 100) / 100,
      balance: Math.round(balance * 100) / 100,
    });
  }

  return schedule;
}
