import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

// Uploaded images are also kept in MongoDB so every machine sharing the
// database can show them (local disk files are not in git).
@Schema({ timestamps: true })
export class StoredFile {
  @Prop({ type: String, required: true })
  folder: string;

  @Prop({ type: String, required: true })
  filename: string;

  @Prop({ type: String, required: true })
  contentType: string;

  @Prop({ type: Buffer, required: true })
  data: Buffer;
}

export const StoredFileSchema = SchemaFactory.createForClass(StoredFile);
StoredFileSchema.index({ folder: 1, filename: 1 }, { unique: true });