import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class ValidarEntradaDto {
  @IsString()
  @IsNotEmpty()
  codigoQR!: string;

  @IsInt()
  @Min(1)
  eventoId!: number;
}
