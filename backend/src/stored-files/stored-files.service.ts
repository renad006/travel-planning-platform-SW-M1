import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { StoredFile } from './stored-file.schema';

@Injectable()
export class StoredFilesService {
  constructor(
    @InjectModel(StoredFile.name) private readonly model: Model<StoredFile>,
  ) {}

  async save(folder: string, filename: string, data: Buffer): Promise<void> {
    const contentType = filename.toLowerCase().endsWith('.png')
      ? 'image/png'
      : 'image/jpeg';
    await this.model.updateOne(
      { folder, filename },
      { $set: { contentType, data } },
      { upsert: true },
    );
  }

  find(folder: string, filename: string) {
    return this.model.findOne({ folder, filename }).exec();
  }

  async remove(folder: string, filename: string): Promise<void> {
    await this.model.deleteOne({ folder, filename }).exec();
  }
}