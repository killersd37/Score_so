import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { PdfService } from '../common/pdf.service';

@Module({
    controllers: [UserController],
    providers: [UserService, PdfService],
    exports: [UserService],
})
export class UserModule { }
