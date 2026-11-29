import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
  ForbiddenException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from './enums/rol.enum';
import { UserEntity } from './entities/user.entity';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  private sanitize(user: UserEntity) {
    const {
      passwordHash,
      tokenVerificacionEmail,
      tokenRecuperacionPassword,
      tokenRecuperacionExpiracion,
      ...safe
    } = user as any;
    return safe;
  }

  private isAdmin(role?: string) {
    return role === UserRole.ADMIN || role === UserRole.SUPERADMIN;
  }

  @Post()
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createUserDto: CreateUserDto) {
    const user = await this.usersService.create(createUserDto);
    return this.sanitize(user);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  async findAll() {
    const users = await this.usersService.findAll();
    return users.map((u) => this.sanitize(u));
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    if (req.user?.id !== id && !this.isAdmin(req.user?.role)) {
      throw new ForbiddenException('No tenés permisos para ver este usuario');
    }
    const user = await this.usersService.findOne(id);
    return this.sanitize(user);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
    @Req() req: any,
  ) {
    const isAdmin = this.isAdmin(req.user?.role);
    if (req.user?.id !== id && !isAdmin) {
      throw new ForbiddenException('No tenés permisos para editar este usuario');
    }

    if (!isAdmin) {
      delete (updateUserDto as any).rol;
      delete (updateUserDto as any).email;
      delete (updateUserDto as any).dni;
    }

    const user = await this.usersService.update(id, updateUserDto);
    return this.sanitize(user);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.remove(id);
  }
}
