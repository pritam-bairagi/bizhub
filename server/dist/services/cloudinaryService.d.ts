/**
 * Uploads an in-memory Buffer directly to Cloudinary via upload_stream.
 * This avoids any disk I/O and works on Vercel's read-only serverless filesystem.
 * @param buffer File buffer from multer memoryStorage
 * @param mimeType MIME type of the file (e.g. 'image/jpeg')
 * @param folder Cloudinary folder name
 */
export declare const uploadImageBuffer: (buffer: Buffer, mimeType: string, folder?: string) => Promise<string>;
/**
 * Uploads a local file path to Cloudinary.
 * Used for compatibility with any legacy code that still passes a file path.
 * @param filePath Path to the temporary local file
 * @param folder Cloudinary folder name
 */
export declare const uploadImage: (filePath: string, folder?: string) => Promise<string>;
//# sourceMappingURL=cloudinaryService.d.ts.map