import { Transform } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateResenaDto {
  @IsInt({ message: 'La puntuación debe ser un número entero.' })
  @Min(1, { message: 'Elegí entre 1 y 5 estrellas.' })
  @Max(5, { message: 'Elegí entre 1 y 5 estrellas.' })
  puntuacion!: number;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @MaxLength(500, {
    message: 'El comentario puede tener hasta 500 caracteres.',
  })
  @IsNotEmpty({ message: 'Escribí un comentario.' })
  @IsString({ message: 'El comentario debe ser un texto.' })
  comentario!: string;
}
