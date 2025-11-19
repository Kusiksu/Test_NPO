import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIndexes1700000000002 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Примечание: индекс на id не нужен, так как PRIMARY KEY уже автоматически индексируется
    
    // Индекс на created_at для быстрой сортировки по дате
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_items_created_at ON items(created_at);
    `);

    // Составной индекс для оптимизации запросов с пагинацией и сортировкой
    // Помогает при ORDER BY id с LIMIT/OFFSET
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_items_id_created_at ON items(id, created_at);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS idx_items_id_created_at;`);
    await queryRunner.query(`DROP INDEX IF EXISTS idx_items_created_at;`);
  }
}

