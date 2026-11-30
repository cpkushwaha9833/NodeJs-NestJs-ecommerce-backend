import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class UserResponseDto {
  @ApiProperty({
    description: 'Unique identifier of the user (UUID)',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    required: true,
  })
  id: string;

  @ApiProperty({
    description: 'Email address of the user',
    example: 'john.doe@example.com',
    required: true,
  })
  email: string;

  @ApiProperty({
    description: 'First name of the user',
    example: 'John',
    required: false,
    nullable: true,
  })
  firstName: string | null;

  @ApiProperty({
    description: 'Last name of the user',
    example: 'Doe',
    required: false,
    nullable: true,
  })
  lastName: string | null;

  @ApiProperty({
    description: 'Role assigned to the user',
    example: Role.USER,
    enum: Role,
    required: true,
  })
  role: Role;

  @ApiProperty({
    description: 'Timestamp when the user account was created',
    example: '2024-01-15T10:30:00.000Z',
    required: true,
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the user account was last updated',
    example: '2024-11-20T08:45:00.000Z',
    required: true,
  })
  updatedAt: Date;
}
