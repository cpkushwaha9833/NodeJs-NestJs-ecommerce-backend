import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { IsEmail, IsOptional, IsString } from 'class-validator';

export class UpdateUserDto {
  @ApiProperty({
    description: 'Email address of the user',
    example: 'john.doe@example.com',
    required: true,
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({
    description: 'First name of the user',
    example: 'John',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  firstName?: string | null;

  @ApiProperty({
    description: 'Last name of the user',
    example: 'Doe',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  lastName?: string | null;
}
