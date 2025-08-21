import { generateBaseBuffer, getDefaultFilename } from "../file-generators";
import { FileType } from "../types";
import { describe, test, expect } from "@jest/globals";

describe("file-generators", () => {
  describe("generateBaseBuffer", () => {
    test("should generate PDF buffer", () => {
      const buffer = generateBaseBuffer("pdf");
      expect(buffer).toBeInstanceOf(Uint8Array);
      expect(Buffer.from(buffer).toString()).toContain("%PDF-1.4");
      expect(Buffer.from(buffer).toString()).toContain("%%EOF");
    });

    test("should generate PNG buffer", () => {
      const buffer = generateBaseBuffer("png");
      expect(buffer).toBeInstanceOf(Uint8Array);
      expect(buffer[0]).toBe(0x89);
      expect(buffer[1]).toBe(0x50);
      expect(buffer[2]).toBe(0x4e);
      expect(buffer[3]).toBe(0x47);
    });

    test("should generate JPEG buffer", () => {
      const buffer = generateBaseBuffer("jpeg");
      expect(buffer).toBeInstanceOf(Uint8Array);
      expect(buffer[0]).toBe(0xff);
      expect(buffer[1]).toBe(0xd8);
    });

    test("should generate JPG buffer (same as JPEG)", () => {
      const jpegBuffer = generateBaseBuffer("jpeg");
      const jpgBuffer = generateBaseBuffer("jpg");
      expect(jpgBuffer).toEqual(jpegBuffer);
    });

    test("should generate text buffer", () => {
      const buffer = generateBaseBuffer("txt");
      expect(buffer).toBeInstanceOf(Uint8Array);
      expect(Buffer.from(buffer).toString()).toBe(
        "This is a test text file.\n"
      );
    });

    test("should generate JSON buffer", () => {
      const buffer = generateBaseBuffer("json");
      expect(buffer).toBeInstanceOf(Uint8Array);
      const content = Buffer.from(buffer).toString();
      expect(content).toContain('"test": "data"');
      expect(content).toContain('"timestamp"');
      expect(() => JSON.parse(content)).not.toThrow();
    });

    test("should generate XML buffer", () => {
      const buffer = generateBaseBuffer("xml");
      expect(buffer).toBeInstanceOf(Uint8Array);
      const content = Buffer.from(buffer).toString();
      expect(content).toContain('<?xml version="1.0"');
      expect(content).toContain("<root><test>data</test></root>");
    });

    test("should generate HTML buffer", () => {
      const buffer = generateBaseBuffer("html");
      expect(buffer).toBeInstanceOf(Uint8Array);
      const content = Buffer.from(buffer).toString();
      expect(content).toContain("<!DOCTYPE html>");
      expect(content).toContain("<title>Test</title>");
    });

    test("should generate CSS buffer", () => {
      const buffer = generateBaseBuffer("css");
      expect(buffer).toBeInstanceOf(Uint8Array);
      const content = Buffer.from(buffer).toString();
      expect(content).toContain("body { margin: 0; padding: 0; }");
      expect(content).toContain(".test { color: red; }");
    });

    test("should generate JavaScript buffer", () => {
      const buffer = generateBaseBuffer("js");
      expect(buffer).toBeInstanceOf(Uint8Array);
      expect(Buffer.from(buffer).toString()).toContain(
        'console.log("This is a test JavaScript file")'
      );
    });

    test("should generate CSV buffer", () => {
      const buffer = generateBaseBuffer("csv");
      expect(buffer).toBeInstanceOf(Uint8Array);
      const content = Buffer.from(buffer).toString();
      expect(content).toContain("name,age,city");
      expect(content).toContain("John,30,Tokyo");
    });

    test("should generate GIF buffer", () => {
      const buffer = generateBaseBuffer("gif");
      expect(buffer).toBeInstanceOf(Uint8Array);
      expect(buffer[0]).toBe(0x47);
      expect(buffer[1]).toBe(0x49);
      expect(buffer[2]).toBe(0x46);
    });

    test("should generate BMP buffer", () => {
      const buffer = generateBaseBuffer("bmp");
      expect(buffer).toBeInstanceOf(Uint8Array);
      expect(buffer[0]).toBe(0x42);
      expect(buffer[1]).toBe(0x4d);
    });

    test("should generate ZIP buffer", () => {
      const buffer = generateBaseBuffer("zip");
      expect(buffer).toBeInstanceOf(Uint8Array);
      expect(buffer[0]).toBe(0x50);
      expect(buffer[1]).toBe(0x4b);
    });

    test("should throw error for unsupported file type", () => {
      expect(() => {
        generateBaseBuffer("unsupported" as FileType);
      }).toThrow("Unsupported file type: unsupported");
    });
  });

  describe("getDefaultFilename", () => {
    test("should generate filename with timestamp", () => {
      const filename = getDefaultFilename("pdf");
      expect(filename).toMatch(/^test-\d+\.pdf$/);
    });

    test("should handle jpg extension correctly", () => {
      const filename = getDefaultFilename("jpg");
      expect(filename).toMatch(/^test-\d+\.jpg$/);
    });

    test("should handle various file types", () => {
      const types: FileType[] = ["png", "txt", "json", "xml", "html"];

      types.forEach((type) => {
        const filename = getDefaultFilename(type);
        expect(filename).toMatch(new RegExp(`^test-\\d+\\.${type}$`));
      });
    });

    test("should generate unique filenames", async () => {
      const filename1 = getDefaultFilename("pdf");
      // Wait a bit to ensure different timestamp
      await new Promise((resolve) => setTimeout(resolve, 1));
      const filename2 = getDefaultFilename("pdf");

      expect(filename1).not.toBe(filename2);
    });
  });
});
