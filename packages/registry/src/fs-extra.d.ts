declare module "fs-extra" {
  import type { Dirent } from "node:fs";

  interface FsExtra {
    readdir(path: string): Promise<string[]>;
    readdir(path: string, options: { withFileTypes: true }): Promise<Dirent[]>;
    readFile(path: string, encoding: BufferEncoding): Promise<string>;
    readJson(path: string): Promise<unknown>;
    readJsonSync(path: string): unknown;
    pathExists(path: string): Promise<boolean>;
    outputFile(file: string, data: string): Promise<void>;
  }

  const fsExtra: FsExtra;
  export default fsExtra;
}
