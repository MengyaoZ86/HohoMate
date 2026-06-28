import fs from 'node:fs/promises';
import pdf from 'pdf-parse';

export class Loader {
  async load(file: Express.Multer.File) {
    const buffer = await fs.readFile(file.path);
    if (file.mimetype === 'application/pdf' || file.originalname.endsWith('.pdf')) {
      const parsed = await pdf(buffer);
      return parsed.text;
    }
    return buffer.toString('utf-8');
  }
}
