import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export class OrderItemDto {
  @ApiProperty({
    description: 'ID of the product being ordered'
  })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({
    description: 'Quantity of the product',
    example: 2,
    minimum: 1,
  })
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  quantity: number;

  @ApiProperty({
    example: 49.99
  })
  @IsNumber({
    maxDecimalPlaces: 2
  },
  {message: 'Price must be a valid number (e.g., 49.99)'})
  @Type(() => Number)
  price: number;
}

export class CreateOrderDto {
  @ApiProperty({
    description: 'List of items to include in the order',
    type: [OrderItemDto],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ApiPropertyOptional({
    description: 'Shipping address for the order',
    example: '123 Main St, Apt 4B, New York, NY 10001',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  shippingAddress?: string;
}
