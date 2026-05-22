import { IsNumber, IsNotEmpty, IsString } from 'class-validator';

export class CreateCommentDto {
  @IsNumber()
  @IsNotEmpty()
  imageId!: number;

  @IsString()
  @IsNotEmpty()
  content!: string;
}
