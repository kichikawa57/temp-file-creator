# Temp File Creator

A lightweight TypeScript library for creating temporary test files of various formats. Perfect for testing file operations, uploads, and processing workflows.

## Features

- 🎯 Support for multiple file types (PDF, images, text, JSON, CSV, etc.)
- 📏 Configurable file sizes
- 🧹 Automatic cleanup functionality
- 💼 Batch file creation
- 🏗️ File manager for organized cleanup
- 🔧 TypeScript support with full type definitions

## Installation

```bash
npm install temp-file-creator
```

## Quick Start

```typescript
import { createTempFile } from 'temp-file-creator';

// Create a 1.5MB PDF file
const pdfFile = createTempFile('pdf', 1.5);
console.log('Created:', pdfFile.path);

// Don't forget to cleanup!
pdfFile.cleanup();
```

## Supported File Types

- `pdf` - PDF documents
- `png`, `jpeg`, `jpg`, `gif`, `bmp` - Image files
- `txt` - Text files
- `json` - JSON files
- `xml` - XML files
- `html` - HTML files
- `css` - CSS files
- `js` - JavaScript files
- `csv` - CSV files
- `zip` - ZIP archives

## API

### `createTempFile(type, sizeInMB?)`

Create a temporary file with the specified type and size.

```typescript
const file = createTempFile('png', 2.0); // 2MB PNG file
```

### `createTempFile(options)`

Create a temporary file with advanced options.

```typescript
const file = createTempFile({
  type: 'json',
  sizeInMB: 0.5,
  filename: 'custom-data.json',
  content: JSON.stringify({ message: 'Hello!' })
});
```

### `createTempFiles(configs)`

Create multiple temporary files at once.

```typescript
const files = createTempFiles([
  { type: 'pdf', sizeInMB: 1 },
  { type: 'png', sizeInMB: 0.5 },
  { type: 'txt', content: 'Custom content' }
]);

files.forEach(f => f.cleanup());
```

### `TempFileManager`

Manage multiple temporary files with organized cleanup.

```typescript
import { TempFileManager } from 'temp-file-creator';

const manager = new TempFileManager();

const file1 = manager.create('pdf', 1);
const file2 = manager.create({ type: 'png', sizeInMB: 0.5 });

console.log(`Created ${manager.count} files`);

// Cleanup all files at once
manager.cleanupAll();
```

## Options

```typescript
interface CreateTempFileOptions {
  type: FileType;
  sizeInMB?: number;     // Default: 0.1MB
  content?: string | Buffer; // Custom content
  filename?: string;     // Custom filename
}
```

## Example Use Cases

### Testing File Uploads

```typescript
const uploadFile = createTempFile('pdf', 5); // 5MB PDF
// Test your upload functionality
await testFileUpload(uploadFile.path);
uploadFile.cleanup();
```

### Testing Image Processing

```typescript
const imageFiles = createTempFiles([
  { type: 'png', sizeInMB: 2 },
  { type: 'jpeg', sizeInMB: 1.5 },
  { type: 'gif', sizeInMB: 0.8 }
]);

for (const file of imageFiles) {
  await processImage(file.path);
  file.cleanup();
}
```

### Testing with Custom Content

```typescript
const configFile = createTempFile({
  type: 'json',
  content: JSON.stringify({ 
    database: { host: 'localhost', port: 5432 },
    redis: { host: 'redis-server', port: 6379 }
  }, null, 2),
  filename: 'test-config.json'
});

await testConfigParser(configFile.path);
configFile.cleanup();
```

## Using with Jest for API Testing

Perfect for testing APIs that handle file uploads using multipart/form-data. Here are common patterns:

### Basic API Upload Test

```typescript
import { createTempFile } from 'temp-file-creator';
import request from 'supertest';
import app from '../app'; // Your Express app

describe('File Upload API', () => {
  test('should upload PDF file successfully', async () => {
    const pdfFile = createTempFile('pdf', 2);
    
    try {
      const response = await request(app)
        .post('/api/upload')
        .attach('file', pdfFile.path)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.fileType).toBe('application/pdf');
      expect(response.body.fileSize).toBeGreaterThan(0);
    } finally {
      pdfFile.cleanup();
    }
  });
});
```

### Multiple File Upload Testing

```typescript
import { TempFileManager } from 'temp-file-creator';
import request from 'supertest';
import app from '../app';

describe('Multiple File Upload API', () => {
  let manager: TempFileManager;

  beforeEach(() => {
    manager = new TempFileManager();
  });

  afterEach(() => {
    manager.cleanupAll();
  });

  test('should handle multiple file uploads', async () => {
    const pdfFile = manager.create('pdf', 1);
    const imageFile = manager.create('png', 0.5);
    const textFile = manager.create('txt', 0.1);

    const response = await request(app)
      .post('/api/upload/multiple')
      .attach('documents', pdfFile.path)
      .attach('images', imageFile.path)
      .attach('texts', textFile.path)
      .expect(200);

    expect(response.body.uploadedFiles).toHaveLength(3);
    expect(response.body.totalSize).toBeGreaterThan(0);
  });
});
```

### File Type Validation Testing

```typescript
describe('File Upload Validation', () => {
  test.each([
    ['pdf', 200, 'Valid PDF upload'],
    ['png', 200, 'Valid PNG upload'], 
    ['jpeg', 200, 'Valid JPEG upload'],
    ['txt', 400, 'Text files not allowed']
  ])('should handle %s files correctly', async (fileType, expectedStatus, description) => {
    const testFile = createTempFile(fileType as any, 0.5);
    
    try {
      const response = await request(app)
        .post('/api/upload/images-only')
        .attach('image', testFile.path);

      expect(response.status).toBe(expectedStatus);
      
      if (expectedStatus === 200) {
        expect(response.body.success).toBe(true);
      } else {
        expect(response.body.error).toContain('Invalid file type');
      }
    } finally {
      testFile.cleanup();
    }
  });
});
```

### Custom File Content Testing

```typescript
describe('Document Processing API', () => {
  test('should process CSV data correctly', async () => {
    const csvContent = `name,age,city
John Doe,30,Tokyo
Jane Smith,25,Osaka
Bob Johnson,35,Kyoto`;

    const csvFile = createTempFile({
      type: 'csv',
      content: csvContent,
      filename: 'users.csv'
    });

    try {
      const response = await request(app)
        .post('/api/process/csv')
        .attach('csv', csvFile.path)
        .expect(200);

      expect(response.body.recordsProcessed).toBe(3);
      expect(response.body.data).toHaveLength(3);
      expect(response.body.data[0].name).toBe('John Doe');
    } finally {
      csvFile.cleanup();
    }
  });
});
```

### File Size Limit Testing

```typescript
describe('File Size Validation', () => {
  test('should reject files exceeding size limit', async () => {
    const largePdf = createTempFile('pdf', 10); // 10MB file
    
    try {
      const response = await request(app)
        .post('/api/upload')
        .attach('file', largePdf.path);

      expect(response.status).toBe(413); // Payload Too Large
      expect(response.body.error).toContain('File too large');
    } finally {
      largePdf.cleanup();
    }
  });

  test('should accept files within size limit', async () => {
    const smallPdf = createTempFile('pdf', 1); // 1MB file
    
    try {
      const response = await request(app)
        .post('/api/upload')
        .attach('file', smallPdf.path)
        .expect(200);

      expect(response.body.success).toBe(true);
    } finally {
      smallPdf.cleanup();
    }
  });
});
```

### Form Data with Additional Fields

```typescript
describe('Complete Form Submission', () => {
  test('should handle form with file and metadata', async () => {
    const resumeFile = createTempFile('pdf', 0.5);
    const photoFile = createTempFile('png', 0.3);

    try {
      const response = await request(app)
        .post('/api/job-application')
        .field('name', 'John Doe')
        .field('email', 'john@example.com')
        .field('position', 'Software Engineer')
        .attach('resume', resumeFile.path)
        .attach('photo', photoFile.path)
        .expect(201);

      expect(response.body.applicationId).toBeDefined();
      expect(response.body.attachments).toHaveLength(2);
    } finally {
      resumeFile.cleanup();
      photoFile.cleanup();
    }
  });
});
```

### Batch Testing with Different Scenarios

```typescript
describe('Upload API Edge Cases', () => {
  test('should handle various upload scenarios', async () => {
    const scenarios = [
      { type: 'pdf', size: 0.1, shouldSucceed: true },
      { type: 'png', size: 2, shouldSucceed: true },
      { type: 'zip', size: 0.5, shouldSucceed: false }, // Not allowed
    ];

    for (const scenario of scenarios) {
      const testFile = createTempFile(scenario.type as any, scenario.size);
      
      try {
        const response = await request(app)
          .post('/api/upload')
          .attach('file', testFile.path);

        if (scenario.shouldSucceed) {
          expect(response.status).toBe(200);
          expect(response.body.success).toBe(true);
        } else {
          expect(response.status).toBe(400);
          expect(response.body.success).toBe(false);
        }
      } finally {
        testFile.cleanup();
      }
    }
  });
});
```

## License

MIT