import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { UserResponseDto } from './dto/user-profile.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import * as bcrypt from 'bcrypt'

const USER_SAFE_SELECT = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  role: true,
  createdAt: true,
  updatedAt: true,
  password: false
} as const;

@Injectable()
export class UsersService {
  private readonly SALT_ROUND=10;

  constructor(private readonly prisma: PrismaService) {}

  async findOne(userId: string): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: USER_SAFE_SELECT,
    });

    if (!user) {
      throw new NotFoundException(`User with id "${userId}" not found.`);
    }

    return user;
  }

  async findAll(): Promise<UserResponseDto[]> {
    return this.prisma.user.findMany({
      select: USER_SAFE_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(userId: string): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: USER_SAFE_SELECT,
    });

    if (!user) {
      throw new NotFoundException(`User with id "${userId}" not found.`);
    }

    return user;
  }

  async update(userId: string, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
    const existingUser = await this.prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser) {
      throw new NotFoundException(`User with id "${userId}" not found.`);
    }

    if(updateUserDto.email && updateUserDto.email !== existingUser.email){
      const emailTaken = await this.prisma.user.findUnique({
        where: {email:updateUserDto.email}
      })
      if(emailTaken){
        throw new NotFoundException('Email is already taken')
      }
    }

    const updateUser = await this.prisma.user.update({
      where: {id: userId},
      data: updateUserDto,
      select: USER_SAFE_SELECT
    })

    return updateUser;
  }

  async changePassword(userId: string, changePassword: ChangePasswordDto): Promise<{message:string}> {
    const {currentPassword, newPassword} = changePassword
    const user = await this.prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      throw new NotFoundException(`User with id "${userId}" not found.`);
    }

    const isPassValid = await bcrypt.compare(currentPassword, user.password);

    if (!isPassValid) {
      throw new NotFoundException(`Current password is incorrect.`);
    }

    const hashNewPassword = await bcrypt.hash(newPassword, this.SALT_ROUND);

    await this.prisma.user.update({
      where:{id: userId},
      data: {password: hashNewPassword}
    })

    return {message: 'Password change successfully.'}
  }

  async remove(userId: string): Promise<{message:string}> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      throw new NotFoundException(`User with id "${userId}" not found.`);
    }


    await this.prisma.user.delete({
      where:{id: userId}
    })

    return {message: 'User account deleted successfully.'}
  }
}
