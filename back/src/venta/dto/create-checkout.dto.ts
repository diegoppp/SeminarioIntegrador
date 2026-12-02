import { Type } from 'class-transformer';
import { IsArray, IsInt, IsNotEmpty, Max, Min, ValidateNested } from 'class-validator';

export class ItemCheckoutDto {
  @IsInt()
  tarifaEntradaId!: number;

  @IsInt()
  @Min(1)
  @Max(20)
  cantidad!: number;
}

export class CreateCheckoutDto {
  @IsArray()
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => ItemCheckoutDto)
  items!: ItemCheckoutDto[];
}
