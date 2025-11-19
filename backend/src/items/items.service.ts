import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cache } from 'cache-manager';
import { Item } from './entities/item.entity';
import { GetItemsQueryDto } from './dto/get-items-query.dto';
import { ItemResponseDto } from './dto/item-response.dto';

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Item)
    private readonly itemsRepository: Repository<Item>,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async findAll(query: GetItemsQueryDto): Promise<ItemResponseDto[]> {
    const { limit = 10, offset = 0 } = query;

    // Создаем ключ кэша на основе параметров запроса
    const cacheKey = `items:${limit}:${offset}`;

    // Пытаемся получить данные из кэша
    const cachedData = await this.cacheManager.get<ItemResponseDto[]>(cacheKey);
    if (cachedData) {
      return cachedData;
    }

    // Оптимизированный запрос с использованием индексов
    // Используем queryBuilder для более эффективного запроса
    // getRawMany() быстрее, но требует ручного маппинга
    // getMany() удобнее и достаточно быстрый с индексами
    const items = await this.itemsRepository
      .createQueryBuilder('item')
      .select(['item.id', 'item.name', 'item.created_at'])
      .orderBy('item.id', 'ASC')
      .limit(limit)
      .offset(offset)
      .getMany();

    // Маппинг в DTO формат
    const result: ItemResponseDto[] = items.map((item) => ({
      id: item.id,
      name: item.name,
      created_at: item.created_at,
    }));

    // Сохраняем в кэш на 30 секунд
    await this.cacheManager.set(cacheKey, result, 30);

    return result;
  }
}

