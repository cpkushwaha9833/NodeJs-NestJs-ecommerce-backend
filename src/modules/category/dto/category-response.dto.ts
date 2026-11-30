import { ApiProperty } from '@nestjs/swagger';

export class CategoryResponseDto {
  @ApiProperty({
    description: 'Unique identifier of the category (UUID)',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
  })
  id: string;

  @ApiProperty({
    description: 'Name of the category',
    example: 'Electronics'
  })
  name: string;

  @ApiProperty({
    description: 'A brief description of the category',
    example: 'Devices and gadgets including phones, laptops, and accessories',
    nullable: true,
  })
  description: string | null;

  @ApiProperty({
    description: 'URL-friendly slug for the category',
    example: 'electronics',
    nullable: true
  })
  slug: string;

  @ApiProperty({
    description: 'URL of the category image',
    example: 'https://example.com/images/electronics.jpg',
    nullable: true,
  })
  imageUrl: string | null;

  @ApiProperty({
    description: 'Indicates whether the category is active',
    example: true
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Number of products in this category',
    example: 24
  })
  productCount?: number;

  @ApiProperty({
    description: 'Timestamp when the category was created',
    example: '2024-01-15T10:30:00.000Z'
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the category was last updated',
    example: '2024-11-20T08:45:00.000Z'
  })
  updatedAt: Date;
}
