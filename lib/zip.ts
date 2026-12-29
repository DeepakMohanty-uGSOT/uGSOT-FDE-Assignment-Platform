import type { SourceFile } from "./types";

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let bit = 0; bit < 8; bit++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n;
});

function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Builds an uncompressed zip. A handful of small text files does not justify
 * a zip dependency.
 */
export function createZip(files: SourceFile[], now = new Date()): Uint8Array<ArrayBuffer> {
  const encoder = new TextEncoder();
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const parts: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let offset = 0;

  const record = (size: number, fields: [at: number, bytes: 2 | 4, value: number][]) => {
    const view = new DataView(new ArrayBuffer(size));
    for (const [at, bytes, value] of fields) {
      if (bytes === 2) view.setUint16(at, value, true);
      else view.setUint32(at, value, true);
    }
    return new Uint8Array(view.buffer);
  };

  for (const file of files) {
    const name = encoder.encode(file.name);
    const data = encoder.encode(file.code);
    const crc = crc32(data);
    const UTF8_NAMES = 0x0800;
    parts.push(
      record(30, [
        [0, 4, 0x04034b50], [4, 2, 20], [6, 2, UTF8_NAMES], [10, 2, time], [12, 2, date],
        [14, 4, crc], [18, 4, data.length], [22, 4, data.length], [26, 2, name.length],
      ]),
      name,
      data,
    );
    directory.push(
      record(46, [
        [0, 4, 0x02014b50], [4, 2, 20], [6, 2, 20], [8, 2, UTF8_NAMES], [12, 2, time], [14, 2, date],
        [16, 4, crc], [20, 4, data.length], [24, 4, data.length], [28, 2, name.length], [42, 4, offset],
      ]),
      name,
    );
    offset += 30 + name.length + data.length;
  }

  const directorySize = directory.reduce((sum, part) => sum + part.length, 0);
  const end = record(22, [
    [0, 4, 0x06054b50], [8, 2, files.length], [10, 2, files.length],
    [12, 4, directorySize], [16, 4, offset],
  ]);

  const all = [...parts, ...directory, end];
  const zip = new Uint8Array(all.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of all) {
    zip.set(part, at);
    at += part.length;
  }
  return zip;
}
