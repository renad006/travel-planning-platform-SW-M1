import { Module } from '@nestjs/common';
import { UploadsService } from './uploads.service';
import { StoredFilesModule } from '../stored-files/stored-files.module';

@Module({
  imports: [StoredFilesModule],
  providers: [UploadsService],
  exports: [UploadsService], // Export so other modules can use it
})
export class UploadsModule {}