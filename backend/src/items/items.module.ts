import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ItemsController } from './items.controller';
import { ItemsService } from './items.service';
import { Item } from './entities/item.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Item]),
    // Встроенное кэширование в памяти (без Redis)
    CacheModule.register({
      ttl: 30, // Время жизни кэша в секундах (30 секунд)
      max: 100, // Максимальное количество элементов в кэше
    }),
  ],
  controllers: [ItemsController],
  providers: [ItemsService],
  exports: [ItemsService],
})
export class ItemsModule {}

