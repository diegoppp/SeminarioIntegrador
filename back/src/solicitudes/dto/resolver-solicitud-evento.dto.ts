import { IsEnum, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { EstadoSolicitud } from '../enums/solicitud.enum';

export class ResolverSolicitudEventoDto {
  @IsEnum(EstadoSolicitud)
  @IsIn([EstadoSolicitud.APROBADA, EstadoSolicitud.RECHAZADA])
  estado!: EstadoSolicitud;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  comentarioAdmin?: string;
}
