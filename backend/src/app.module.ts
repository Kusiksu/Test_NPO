import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ItemsModule } from './items/items.module';
import { Item } from './items/entities/item.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USERNAME', 'postgres'),
        password: configService.get<string>('DB_PASSWORD', 'postgres'),
        database: configService.get<string>('DB_DATABASE', 'test_task_db'),
        entities: [Item],
        synchronize: false,
        migrations: ['dist/database/migrations/*.js'],
        migrationsRun: false,
        // Connection pool настройки для оптимизации
        extra: {
          max: 20, // Максимальное количество соединений в пуле
          min: 5, // Минимальное количество соединений
          idleTimeoutMillis: 30000, // Таймаут для неактивных соединений
          connectionTimeoutMillis: 2000, // Таймаут для установки соединения
        },
      }),
      inject: [ConfigService],
    }),
    ItemsModule,
  ],
})
export class AppModule {}

