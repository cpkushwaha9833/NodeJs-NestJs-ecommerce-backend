import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// export class ProductCategoryDto {
//   @ApiProperty({
//     description: 'Unique identifier of the category',
//     example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
//   })
//   id: string;

//   @ApiProperty({
//     description: 'Name of the category',
//     example: 'Electronics',
//   })
//   name: string;

//   @ApiProperty({
//     description: 'URL-friendly slug of the category',
//     example: 'electronics',
//   })
//   slug: string;
// }

export class ProductResponseDto {
  @ApiProperty({
    description: 'Unique identifier of the product (UUID)',
    example: 'b2c3d4e5-f6a7-8901-bcde-f12345678901',
  })
  id: string;

  @ApiProperty({
    description: 'Name of the product',
    example: 'Wireless Bluetooth Headphones',
  })
  name: string;

  @ApiProperty({
    description: 'Detailed description of the product',
    example:
      'High-quality wireless over-ear headphones with active noise cancellation.',
    nullable: true,
  })
  description: string | null;

  @ApiProperty({
    description: 'Price of the product',
    example: 99.99,
  })
  price: number;

  @ApiProperty({
    description: 'Available stock quantity',
    example: 100,
  })
  stock: number;

  @ApiProperty({
    description: 'Unique Stock Keeping Unit (SKU)',
    example: 'WBH-001-BLK',
  })
  sku: string;

  @ApiProperty({
    description: 'URL of the product image',
    example: 'https://example.com/images/headphones.jpg',
    nullable: true,
  })
  imageUrl: string | null;

  @ApiProperty({
    description: 'Indicates whether the product is active',
    example: true,
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Product Category',
    example: 'Electronics',
  })
  category: string | null;

  @ApiProperty({
    description: 'Timestamp when the product was created',
    example: '2026-01-15T10:30:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the product was last updated',
    example: '2026-11-20T08:45:00.000Z',
  })
  updatedAt: Date;
}
