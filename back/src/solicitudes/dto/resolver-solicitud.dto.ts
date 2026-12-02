import { IsEnum, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { EstadoSolicitud } from '../enums/solicitud.enum';

export class ResolverSolicitudDto {
  @IsEnum(EstadoSolicitud)
  @IsIn([EstadoSolicitud.APROBADA, EstadoSolicitud.RECHAZADA], {
    message: 'El estado debe ser APROBADA o RECHAZADA',
  })
  estado!: EstadoSolicitud;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  comentarioAdmin?: string;
}
