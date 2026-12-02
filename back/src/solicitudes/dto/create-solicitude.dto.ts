import { IsEnum, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { UserRole } from '../../users/enums/rol.enum';

export class CreateSolicitudeDto {
  @IsEnum(UserRole)
  @IsIn([UserRole.PRODUCTOR, UserRole.ORGANIZADOR], {
    message: 'El rol solicitado debe ser PRODUCTOR u ORGANIZADOR',
  })
  rolSolicitado!: UserRole;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  motivo?: string;
}
