import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedItems1700000000001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Проверяем, есть ли уже данные
    const countResult = await queryRunner.query('SELECT COUNT(*) as count FROM items');
    const count = parseInt(countResult[0].count, 10);

    if (count >= 50000) {
      console.log('Items already seeded. Count:', count);
      return;
    }

    console.log('Starting to seed items...');
    const batchSize = 1000;
    const totalRecords = 50000;
    const batches = Math.ceil(totalRecords / batchSize);

    for (let i = 0; i < batches; i++) {
      const startIndex = i * batchSize;
      const endIndex = Math.min(startIndex + batchSize, totalRecords);
      const values: string[] = [];

      for (let j = startIndex; j < endIndex; j++) {
        values.push(`('Item ${j + 1}', CURRENT_TIMESTAMP)`);
      }

      const query = `INSERT INTO items (name, created_at) VALUES ${values.join(', ')}`;
      await queryRunner.query(query);
      console.log(`Inserted batch ${i + 1}/${batches} (${endIndex}/${totalRecords} records)`);
    }

    console.log('Items seeding completed!');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DELETE FROM items');
  }
}

