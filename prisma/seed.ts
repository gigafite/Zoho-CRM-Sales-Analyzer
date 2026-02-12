import { PrismaClient } from '@prisma/client';
import { addDays, isWeekend, startOfYear, endOfYear, getMonth, getYear, getDate } from 'date-fns';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding working days...');

  const startDate = startOfYear(new Date(new Date().getFullYear() - 5)); // 5 years back
  const endDate = endOfYear(new Date(new Date().getFullYear() + 5)); // 5 years forward

  let current = startDate;
  const daysToCreate = [];

  while (current <= endDate) {
    const isSatSun = isWeekend(current);
    // In a real app, you would also check against a holidays array
    const isWorking = !isSatSun;

    daysToCreate.push({
      date: current,
      isWorkingDay: isWorking,
      dayOfMonth: getDate(current),
      month: getMonth(current) + 1,
      year: getYear(current),
    });

    current = addDays(current, 1);
  }

  // Batch insert
  await prisma.workingDaysCalendar.createMany({
    data: daysToCreate,
    skipDuplicates: true,
  });

  console.log(`Seeded ${daysToCreate.length} days.`);
}

main()
  .catch((e) => {
    console.error(e);
    (process as any).exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });