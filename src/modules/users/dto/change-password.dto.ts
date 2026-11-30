import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({
    description: 'New password for the user',
    example: 'NewP@ssw0rd!',
  })
  @IsString()
  @IsNotEmpty({message: 'New password must not be empty'})
  currentPassword: string;

  @ApiProperty({
    description: 'New password for the user',
    example: 'NewP@ssw0rd!',
    minLength: 8
  })
  @IsString()
  @IsNotEmpty({message: 'New password must not be empty'})
  @MinLength(8, {message: 'New password must be at least 8 char long'})
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%?&])[A-Za-z\d@$!%*?&]/, {
      message:"Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
    })
  newPassword: string;
}
