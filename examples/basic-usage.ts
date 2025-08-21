import { createTempFile, createTempFiles, TempFileManager } from "../src/index";

// Basic usage
const pdfFile = createTempFile("pdf", 1.5);
console.log("Created PDF:", pdfFile.path);
pdfFile.cleanup();

// Using options object
const customFile = createTempFile({
  type: "json",
  sizeInMB: 0.5,
  filename: "custom-data.json",
  content: JSON.stringify({ message: "Hello World!" }, null, 2)
});
console.log("Created custom JSON:", customFile.path);
customFile.cleanup();

// Create multiple files
const files = createTempFiles([
  { type: "png", sizeInMB: 2 },
  { type: "txt", content: "Custom text content" },
  { type: "csv", sizeInMB: 1 }
]);

console.log("Created files:", files.map(f => f.path));
files.forEach(f => f.cleanup());

// Using TempFileManager
const manager = new TempFileManager();

const file1 = manager.create("pdf", 1);
const file2 = manager.create({ type: "png", sizeInMB: 0.5 });
const file3 = manager.create({ type: "txt", content: "Test content" });

console.log(`Manager has ${manager.count} files`);
console.log("Files:", [file1.path, file2.path, file3.path]);

// Cleanup all at once
manager.cleanupAll();