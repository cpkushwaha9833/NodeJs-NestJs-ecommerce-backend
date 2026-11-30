import { Controller, Get, UseGuards, Req, Param, Body, Patch, HttpCode, HttpStatus, Delete } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
  ApiResponse,
  ApiOkResponse,
  ApiForbiddenResponse,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.gaurd.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { GetUser } from '../../common/decorators/get-user.decorator.js';
import { UsersService } from './users.service.js';
import { UserResponseDto } from './dto/user-profile.dto.js';
import type { RequestWithUser } from '../../common/interfaces/request-with-user.interface.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';

@ApiTags('users')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // ─── Current User ────────────────────────────────────────────────────────────

  @Get('me')
  @ApiOperation({
    summary: 'Get current user profile',
    description:
      'Returns the profile of the currently authenticated user. Requires a valid JWT access token.',
  })
  @ApiResponse({
    status: 200,
    description: 'Current user profile returned successfully.',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async getProfile(@Req() req: RequestWithUser): Promise<UserResponseDto> {
    return await this.usersService.findOne(req.user.id);
  }

  // ─── Admin Routes ─────────────────────────────────────────────────────────────

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Get all users (Admin only)',
    description:
      'Returns a list of all registered users. Accessible only by users with the ADMIN role.',
  })
  @ApiResponse({
    status: 200,
    description: 'List of all users returned successfully.',
    type: [UserResponseDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.'
  })
  async findAll(): Promise<UserResponseDto[]> {
    return await this.usersService.findAll();
  }

  @Get(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Get user by ID (Admin only)',
    description:
      'Returns a single user by their UUID. Accessible only by users with the ADMIN role.',
  })
  @ApiResponse({
    status: 200,
    description: 'User found and returned successfully.',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'User and found.',
  })
  async findById(@Param('id') id: string): Promise<UserResponseDto> {
    return await this.usersService.findById(id);
  }

  //update current user profile
  @Patch('me')
  @ApiOperation({
    summary: 'Update current user profile',
  })
  @ApiBody({
    type: UpdateUserDto
  })
  @ApiResponse({
    status: 200,
    description: 'The updated user profile.',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 409,
    description: 'Email already in use',
  })
  async updateProfile(@GetUser('id') userId: string, @Body() updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
    return await this.usersService.update(userId, updateUserDto);
  }

  // change current user password
  @Patch('me/password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Change current user password',
  })
  @ApiResponse({
    status: 200,
    description: 'Password change successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async changePassword(@GetUser('id') userId: string, @Body() changePasswordDto: ChangePasswordDto): Promise<{message:string}> {
    return await this.usersService.changePassword(userId, changePasswordDto);
  }


  //Delete current user account
  @Delete("me")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Delete current user account',
  })
  @ApiResponse({
    status: 200,
    description: 'User account deleted successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async deleteAccount(@GetUser('id') userId: string): Promise<{message:string}> {
    return await this.usersService.remove(userId);
  }


  //Delete user by id (for admin purposes)
  @Delete(":id")
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Delete user by ID',
  })
  @ApiResponse({
    status: 200,
    description: 'User with the specified ID deleted successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async deleteUser(@Param('id') id: string): Promise<{message:string}> {
    return await this.usersService.remove(id);
  }
}
