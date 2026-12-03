import { Module } from '@nestjs/common';
import { PermissionsService } from './permissions.service.js';
import { PermissionsController } from './permissions.controller.js';

@Module({
  providers: [PermissionsService],
  controllers: [PermissionsController]
})
export class PermissionsModule {}
