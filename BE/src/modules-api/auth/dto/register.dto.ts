import { IsEmail, IsNotEmpty } from "class-validator";

export class RegisterDto{
    @IsNotEmpty() @IsEmail(undefined, {message: "Email không đúng định dạng"}) email!: string;
    @IsNotEmpty() password!: string;
    fullName!: string;
    age!: number;
    gender!: string;
    address!: string;

}