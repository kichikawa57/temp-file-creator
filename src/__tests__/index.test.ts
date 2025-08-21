import * as fs from "fs";
import * as path from "path";
import { createTempFile, createTempFiles, TempFileManager } from "../index";
import { describe, test, expect, beforeEach, afterEach } from "@jest/globals";

describe("temp-file-creator", () => {
  describe("createTempFile", () => {
    test("should create temp file with basic signature", () => {
      const tempFile = createTempFile("pdf", 0.1);

      expect(fs.existsSync(tempFile.path)).toBe(true);
      expect(tempFile.path).toMatch(/\.pdf$/);
      expect(tempFile.cleanup).toBeInstanceOf(Function);

      const stats = fs.statSync(tempFile.path);
      expect(stats.size).toBeGreaterThan(0);

      tempFile.cleanup();
      expect(fs.existsSync(tempFile.path)).toBe(false);
    });

    test("should create temp file with options object", () => {
      const tempFile = createTempFile({
        type: "txt",
        sizeInMB: 0.1,
        filename: "custom.txt",
      });

      expect(fs.existsSync(tempFile.path)).toBe(true);
      expect(path.basename(tempFile.path)).toBe("custom.txt");

      tempFile.cleanup();
    });

    test("should create file with custom content", () => {
      const customContent = "Hello, World!";
      const tempFile = createTempFile({
        type: "txt",
        content: customContent,
      });

      expect(fs.existsSync(tempFile.path)).toBe(true);
      const content = fs.readFileSync(tempFile.path, "utf8");
      expect(content).toBe(customContent);

      tempFile.cleanup();
    });

    test("should create file with buffer content", () => {
      const customBuffer = Buffer.from("Test buffer content");
      const tempFile = createTempFile({
        type: "txt",
        content: customBuffer,
      });

      expect(fs.existsSync(tempFile.path)).toBe(true);
      const content = fs.readFileSync(tempFile.path);
      expect(content).toEqual(customBuffer);

      tempFile.cleanup();
    });

    test("should respect specified file size", () => {
      const sizeInMB = 0.5;
      const tempFile = createTempFile("pdf", sizeInMB);

      const stats = fs.statSync(tempFile.path);
      const expectedSize = sizeInMB * 1024 * 1024;
      expect(stats.size).toBeCloseTo(expectedSize, -3); // Within 1KB

      tempFile.cleanup();
    });

    test("should handle different file types", () => {
      const types = ["pdf", "png", "txt", "json", "csv"] as const;

      types.forEach((type) => {
        const tempFile = createTempFile(type, 0.1);

        expect(fs.existsSync(tempFile.path)).toBe(true);
        expect(tempFile.path).toMatch(new RegExp(`\\.${type}$`));

        tempFile.cleanup();
      });
    });

    test("should cleanup safely when file already removed", () => {
      const tempFile = createTempFile("txt", 0.1);

      // Manually remove the file
      fs.rmSync(tempFile.path);

      // Cleanup should not throw
      expect(() => tempFile.cleanup()).not.toThrow();
    });

    test("should create files in different temp directories", () => {
      const file1 = createTempFile("txt", 0.1);
      const file2 = createTempFile("txt", 0.1);

      const dir1 = path.dirname(file1.path);
      const dir2 = path.dirname(file2.path);

      expect(dir1).not.toBe(dir2);

      file1.cleanup();
      file2.cleanup();
    });
  });

  describe("createTempFiles", () => {
    test("should create multiple files", () => {
      const configs = [
        { type: "pdf" as const, sizeInMB: 0.1 },
        { type: "png" as const, sizeInMB: 0.2 },
        { type: "txt" as const, content: "test content" },
      ];

      const files = createTempFiles(configs);

      expect(files).toHaveLength(3);
      files.forEach((file) => {
        expect(fs.existsSync(file.path)).toBe(true);
      });

      files.forEach((file) => file.cleanup());
    });

    test("should handle empty array", () => {
      const files = createTempFiles([]);
      expect(files).toHaveLength(0);
    });
  });

  describe("TempFileManager", () => {
    let manager: TempFileManager;

    beforeEach(() => {
      manager = new TempFileManager();
    });

    afterEach(() => {
      manager.cleanupAll();
    });

    test("should create and track files", () => {
      const file1 = manager.create("pdf", 0.1);
      const file2 = manager.create({ type: "txt", content: "test" });

      expect(manager.count).toBe(2);
      expect(fs.existsSync(file1.path)).toBe(true);
      expect(fs.existsSync(file2.path)).toBe(true);
    });

    test("should cleanup all files", () => {
      const file1 = manager.create("pdf", 0.1);
      const file2 = manager.create("txt", 0.1);

      expect(manager.count).toBe(2);

      manager.cleanupAll();

      expect(manager.count).toBe(0);
      expect(fs.existsSync(file1.path)).toBe(false);
      expect(fs.existsSync(file2.path)).toBe(false);
    });

    test("should handle both creation signatures", () => {
      const file1 = manager.create("pdf", 0.1);
      const file2 = manager.create({
        type: "png",
        sizeInMB: 0.2,
        filename: "custom.png",
      });

      expect(manager.count).toBe(2);
      expect(file1.path).toMatch(/\.pdf$/);
      expect(path.basename(file2.path)).toBe("custom.png");
    });

    test("should reset count after cleanup", () => {
      manager.create("txt", 0.1);
      manager.create("pdf", 0.1);

      expect(manager.count).toBe(2);

      manager.cleanupAll();

      expect(manager.count).toBe(0);

      // Should be able to create new files after cleanup
      manager.create("png", 0.1);
      expect(manager.count).toBe(1);
    });
  });

  describe("error handling", () => {
    test("should handle invalid file type gracefully", () => {
      expect(() => {
        createTempFile("invalid" as any, 0.1);
      }).toThrow("Unsupported file type");
    });

    test("should handle zero size", () => {
      const tempFile = createTempFile("txt", 0);

      expect(fs.existsSync(tempFile.path)).toBe(true);
      const stats = fs.statSync(tempFile.path);
      expect(stats.size).toBeGreaterThan(0); // Should still have base content

      tempFile.cleanup();
    });
  });
});
