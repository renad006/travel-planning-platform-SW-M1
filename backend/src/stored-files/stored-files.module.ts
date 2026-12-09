import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StoredFile, StoredFileSchema } from './stored-file.schema';
import { StoredFilesService } from './stored-files.service';

@Global()
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: StoredFile.name, schema: StoredFileSchema },
    ]),
  ],
  providers: [StoredFilesService],
  exports: [StoredFilesService],
})
export class StoredFilesModule {}