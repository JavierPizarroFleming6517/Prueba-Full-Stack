import { Body, Controller, Delete, Get, Param, Post, ParseIntPipe, Patch} from '@nestjs/common';
import { UsersService } from './users.service.js';
import { get } from 'node:http';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number){
    return this.usersService.findOne(id);
  }

  @Post()
  createUser(@Body() userData: { name: string; email: string }) {
    return this.usersService.createUser(userData);
  }

  @Patch(':id')
  updateUser(@Param('id', ParseIntPipe) id: number, @Body() userData: { name?: string; email?: string }) {
    return this.usersService.updateUser(id, userData); // id y datos por separado
  }
  
  @Delete(':id')
  deleteUser(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.deleteUser(id);
  }

  @Delete()
  deleteAllUsers() {
    return this.usersService.deleteAllUsers();
  }
}
