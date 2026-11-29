import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UserEntity } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { USERS_REPOSITORY } from './repositories/users.repository';
import type { UsersRepository } from './repositories/users.repository';
import { UserRole } from './enums/rol.enum';

@Injectable()
export class UsersService {
  constructor(
    @Inject(USERS_REPOSITORY)
    private readonly usersRepository: UsersRepository,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserEntity> {
    const email = createUserDto.email.trim().toLowerCase();

    const userWithEmail = await this.usersRepository.findByEmail(email);
    if (userWithEmail) {
      throw new ConflictException('El correo electrónico ya está registrado');
    }

    const userWithDni = await this.usersRepository.findByDni(createUserDto.dni);
    if (userWithDni) {
      throw new ConflictException('El DNI ya se encuentra registrado');
    }

    const totalUsuarios = await this.usersRepository.count();
    const rolDefinitivo =
      totalUsuarios === 0 ? UserRole.ADMIN : createUserDto.rol || UserRole.CLIENTE;

    const rounds = Number(process.env.BCRYPT_COST ?? '12');
    const passwordHash = await bcrypt.hash(createUserDto.password, rounds);

    const savedUser = await this.usersRepository.create({
      nombre: createUserDto.nombre,
      apellido: createUserDto.apellido,
      email,
      dni: createUserDto.dni,
      passwordHash,
      rol: rolDefinitivo,
      ...(createUserDto.fechaNacimiento
        ? { fechaNacimiento: new Date(createUserDto.fechaNacimiento) }
        : {}),
      ...(createUserDto.provincia ? { provincia: createUserDto.provincia } : {}),
      ...(createUserDto.telefono ? { telefono: createUserDto.telefono } : {}),
    });

    return savedUser;
  }

  // 2. Obtener todos los usuarios
  async findAll(): Promise<UserEntity[]> {
    return await this.usersRepository.findAll();
  }

  // 3. Buscar usuario por ID
  async findOne(id: string): Promise<UserEntity> {
    const user = await this.usersRepository.findOne(id);
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    return user;
  }

  // 4. Buscar usuario por Email (incluyendo password para el Login)
  async findByEmailWithPassword(email: string): Promise<UserEntity | null> {
    return await this.usersRepository.findByEmailWithPassword(email);
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<UserEntity> {
    const user = await this.findOne(id);
    const { password, fechaNacimiento, email, dni, ...restData } = updateUserDto;

    if (email && email.trim().toLowerCase() !== user.email) {
      const normalizedEmail = email.trim().toLowerCase();
      const existing = await this.usersRepository.findByEmail(normalizedEmail);
      if (existing && existing.id !== id) {
        throw new ConflictException('El correo electrónico ya está registrado');
      }
      user.email = normalizedEmail;
    }

    if (dni && dni !== user.dni) {
      const existingDni = await this.usersRepository.findByDni(dni);
      if (existingDni && existingDni.id !== id) {
        throw new ConflictException('El DNI ya se encuentra registrado');
      }
      user.dni = dni;
    }

    if (fechaNacimiento) {
      user.fechaNacimiento = new Date(fechaNacimiento);
    }

    if (password) {
      const rounds = Number(process.env.BCRYPT_COST ?? '12');
      user.passwordHash = await bcrypt.hash(password, rounds);
    }

    const allowed: (keyof UserEntity)[] = [
      'nombre',
      'apellido',
      'provincia',
      'telefono',
      'rol',
    ];
    for (const key of allowed) {
      const value = (restData as any)[key];
      if (value !== undefined) {
        (user as any)[key] = value;
      }
    }

    return this.usersRepository.save(user);
  }

  // 6. Eliminar usuario
  async remove(id: string): Promise<{ message: string }> {
    const user = await this.findOne(id);
    await this.usersRepository.remove(user);
    return { message: `Usuario con ID ${id} eliminado correctamente` };
  }
}
