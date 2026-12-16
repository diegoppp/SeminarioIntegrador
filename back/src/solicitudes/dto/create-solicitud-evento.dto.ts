import {
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { TipoSolicitudEvento } from '../enums/tipo-solicitud-evento.enum';

export class CreateSolicitudEventoDto {
  @IsInt()
  @Min(1)
  eventoId!: number;

  @IsEnum(TipoSolicitudEvento)
  tipo!: TipoSolicitudEvento;

  @IsString()
  @MinLength(10)
  @MaxLength(500)
  motivo!: string;

  @IsOptional()
  @IsObject()
  cambios?: Record<string, unknown>;
}
