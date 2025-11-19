import { AppDataSource } from '../../config/typeorm.config';
import { seedItems } from './seed-items';

async function runSeeds() {
  try {
    await AppDataSource.initialize();
    console.log('Database connection initialized');

    await seedItems(AppDataSource);

    await AppDataSource.destroy();
    console.log('Seeding completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  }
}

runSeeds();

