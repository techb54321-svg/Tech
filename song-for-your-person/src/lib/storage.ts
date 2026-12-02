// Song files are saved in data/songs/ on the server's disk.
import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { config } from "./config";

const songsDir = () => path.join(config.dataDir, "songs");

export async function saveSongFile(orderId: string, data: Buffer, ext: string) {
  await fs.mkdir(songsDir(), { recursive: true });
  const fileName = `${orderId}.${ext}`;
  await fs.writeFile(path.join(songsDir(), fileName), data);
  return fileName;
}

export async function readSongFile(fileName: string) {
  // basename() stops anyone sneaking "../" into the path.
  return fs.readFile(path.join(songsDir(), path.basename(fileName)));
}
