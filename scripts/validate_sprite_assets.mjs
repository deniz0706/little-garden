#!/usr/bin/env node
/**
 * Validate manifest-driven local sprite assets before CI deployment.
 * Supports PNG dimensions/transparency and WebP container/frame dimensions.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = path.join(root, "assets", "asset-manifest.json");
const fail = (message) => { throw new Error(message); };
const finitePair = (value) => Array.isArray(value) && value.length === 2 && value.every((n) => Number.isFinite(n) && n > 0);

function pngInfo(buffer, label) {
  const signature = Buffer.from([137,80,78,71,13,10,26,10]);
  if (buffer.length < 33 || !buffer.subarray(0, 8).equals(signature)) fail(`PNG signature invalid: ${label}`);
  if (buffer.toString("ascii", 12, 16) !== "IHDR") fail(`PNG IHDR missing: ${label}`);
  const width = buffer.readUInt32BE(16), height = buffer.readUInt32BE(20);
  const colorType = buffer[25];
  let hasTransparency = colorType === 4 || colorType === 6;
  for (let offset = 8; offset + 12 <= buffer.length;) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString("ascii", offset + 4, offset + 8);
    if (type === "tRNS") hasTransparency = true;
    if (type === "IDAT" || type === "IEND") break;
    offset += 12 + length;
  }
  if (!width || !height) fail(`PNG dimensions invalid: ${label}`);
  if (!hasTransparency) fail(`PNG must support transparency (RGBA, grayscale-alpha or tRNS): ${label}`);
  return { width, height, hasTransparency: true, format: "PNG" };
}

function webpInfo(buffer, label) {
  if (buffer.length < 30 || buffer.toString("ascii", 0, 4) !== "RIFF" || buffer.toString("ascii", 8, 12) !== "WEBP") {
    fail(`WebP container invalid: ${label}`);
  }
  let offset = 12, dimensions = null, hasAlpha = false;
  while (offset + 8 <= buffer.length) {
    const type = buffer.toString("ascii", offset, offset + 4);
    const length = buffer.readUInt32LE(offset + 4);
    const start = offset + 8, end = start + length;
    if (end > buffer.length) fail(`WebP chunk exceeds file size: ${label}`);
    if (type === "VP8X" && length >= 10) {
      const p = buffer.subarray(start, end);
      dimensions = { width: 1 + p[4] + (p[5] << 8) + (p[6] << 16), height: 1 + p[7] + (p[8] << 8) + (p[9] << 16) };
      hasAlpha = (p[0] & 0x10) !== 0;
    } else if (type === "VP8 " && length >= 10 && buffer[start + 3] === 0x9d && buffer[start + 4] === 0x01 && buffer[start + 5] === 0x2a) {
      dimensions = { width: buffer.readUInt16LE(start + 6) & 0x3fff, height: buffer.readUInt16LE(start + 8) & 0x3fff };
    } else if (type === "VP8L" && length >= 5 && buffer[start] === 0x2f) {
      const b1 = buffer[start + 1], b2 = buffer[start + 2], b3 = buffer[start + 3], b4 = buffer[start + 4];
      dimensions = { width: 1 + b1 + ((b2 & 0x3f) << 8), height: 1 + (b2 >> 6) + (b3 << 2) + ((b4 & 0x0f) << 10) };
      hasAlpha = ((b4 >> 4) & 1) === 1;
    }
    offset = end + (length & 1);
  }
  if (!dimensions || !dimensions.width || !dimensions.height) fail(`WebP dimensions could not be read: ${label}`);
  return { ...dimensions, hasTransparency: hasAlpha, format: "WebP" };
}

function validate() {
  if (!fs.existsSync(manifestPath)) fail("assets/asset-manifest.json is missing");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  if (!manifest || manifest.schemaVersion !== 1 || !Array.isArray(manifest.assets)) fail("Sprite manifest schema must be version 1 with an assets array");
  const ids = new Set();
  for (const asset of manifest.assets) {
    if (!asset || typeof asset.id !== "string" || !/^[a-z0-9][a-z0-9_-]*$/.test(asset.id) || ids.has(asset.id)) {
      fail(`Invalid or duplicate sprite ID: ${asset?.id}`);
    }
    ids.add(asset.id);
    if (typeof asset.src !== "string" || !asset.src.startsWith("assets/") || asset.src.includes("\\") || asset.src.split("/").includes("..") || !/\.(png|webp)$/i.test(asset.src)) {
      fail(`Unsafe or unsupported sprite path for ${asset.id}: ${asset.src}`);
    }
    const absolute = path.resolve(root, asset.src);
    if (!absolute.startsWith(path.join(root, "assets") + path.sep)) fail(`Sprite path escapes assets/: ${asset.src}`);
    if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) fail(`Sprite file missing: ${asset.src}`);
    const frame = asset.frame;
    if (!frame || !Number.isInteger(frame.width) || frame.width < 1 || !Number.isInteger(frame.height) || frame.height < 1 || !Number.isInteger(frame.count) || frame.count < 1) {
      fail(`Invalid frame metadata: ${asset.id}`);
    }
    const hasAtlasPosition = frame.x !== undefined || frame.y !== undefined;
    if (hasAtlasPosition && (!Number.isInteger(frame.x) || frame.x < 0 || !Number.isInteger(frame.y) || frame.y < 0 || frame.count !== 1)) {
      fail(`Invalid atlas rectangle metadata: ${asset.id}`);
    }
    if (!finitePair(asset.size)) fail(`Invalid logical display size: ${asset.id}`);
    if (!Array.isArray(asset.anchor) || asset.anchor.length !== 2 || !asset.anchor.every(Number.isFinite) || asset.anchor[0] < 0 || asset.anchor[0] > asset.size[0] || asset.anchor[1] < 0 || asset.anchor[1] > asset.size[1]) {
      fail(`Invalid ground anchor: ${asset.id}`);
    }
    if (asset.fps !== undefined && (!Number.isFinite(asset.fps) || asset.fps < 0)) fail(`Invalid animation FPS: ${asset.id}`);
    const bytes = fs.readFileSync(absolute);
    const info = /\\.png$/i.test(asset.src) ? pngInfo(bytes, asset.src) : webpInfo(bytes, asset.src);
    if (hasAtlasPosition) {
      if (frame.x + frame.width > info.width || frame.y + frame.height > info.height) {
        fail(`Atlas rectangle exceeds image bounds ${info.width}x${info.height}: ${asset.id}`);
      }
    } else {
      if (info.width % frame.width !== 0 || info.height % frame.height !== 0) {
        fail(`Image dimensions ${info.width}x${info.height} do not form a complete ${frame.width}x${frame.height} frame grid: ${asset.id}`);
      }
      const capacity = (info.width / frame.width) * (info.height / frame.height);
      if (capacity < frame.count) fail(`Declared ${frame.count} frames exceed image capacity ${capacity}: ${asset.id}`);
    }
    if (/\.png$/i.test(asset.src) && !info.hasTransparency) fail(`PNG transparency channel missing: ${asset.id}`);
    console.log(`✓ ${asset.id}: ${info.width}x${info.height} ${info.format}, ${frame.count} frame(s)`);
  }
  console.log(`Validated ${manifest.assets.length} sprite asset(s).`);
}

try { validate(); } catch (error) { console.error(`Sprite validation failed: ${error.message}`); process.exitCode = 1; }
