import { DataSource } from 'typeorm';
import { Item } from '../../items/entities/item.entity';

export async function seedItems(dataSource: DataSource): Promise<void> {
  const repository = dataSource.getRepository(Item);

  // Проверяем, есть ли уже данные
  const count = await repository.count();
  if (count >= 50000) {
    console.log('Items already seeded. Count:', count);
    return;
  }

  console.log('Starting to seed items...');
  const batchSize = 1000;
  const totalRecords = 50000;
  const batches = Math.ceil(totalRecords / batchSize);

  for (let i = 0; i < batches; i++) {
    const items: Partial<Item>[] = [];
    const startIndex = i * batchSize;
    const endIndex = Math.min(startIndex + batchSize, totalRecords);

    for (let j = startIndex; j < endIndex; j++) {
      items.push({
        name: `Item ${j + 1}`,
      });
    }

    await repository.insert(items);
    console.log(`Inserted batch ${i + 1}/${batches} (${endIndex}/${totalRecords} records)`);
  }

  console.log('Items seeding completed!');
}

