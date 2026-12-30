import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany();
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if(!user) {
      throw new NotFoundException('No existe el usuario con id ${id}');
    }

    return user;
  }

  createUser(userData: { name: string; email: string }) {
    return this.prisma.user.create({
      data: userData,
    });
  }

  updateUser(id: number, userData: { name?: string; email?: string }) {
    return this.prisma.user.update({
      where: { id }, // cuál usuario
      data: userData, // qué campos cambiar
    });
  }

  deleteUser(id: number) {
    return this.prisma.user.delete({
      where: { id },
    });
  }

  deleteAllUsers() {
    return this.prisma.user.deleteMany();
  }
}
