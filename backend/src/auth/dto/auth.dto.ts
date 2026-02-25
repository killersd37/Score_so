import { IsPhoneNumber, IsString, MinLength, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
    @ApiProperty({ example: '+2250102030405' })
    @IsPhoneNumber()
    phoneNumber: string;

    @ApiProperty({ example: 'password123' })
    @IsString()
    @MinLength(8)
    password: string;

    @ApiProperty({ example: 'John Doe', required: false })
    @IsString()
    @IsOptional()
    fullName?: string;
}

export class LoginDto {
    @ApiProperty({ example: '+2250102030405' })
    @IsPhoneNumber()
    phoneNumber: string;

    @ApiProperty({ example: 'password123' })
    @IsString()
    password: string;
}
