import { Controller, Get, Query } from '@nestjs/common';
import { ItemsService } from './items.service';
import { GetItemsQueryDto } from './dto/get-items-query.dto';
import { ItemResponseDto } from './dto/item-response.dto';

@Controller('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Get()
  async findAll(@Query() query: GetItemsQueryDto): Promise<ItemResponseDto[]> {
    return this.itemsService.findAll(query);
  }
}

