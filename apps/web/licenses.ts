import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { normalizePath, type Plugin } from 'vite';

interface PackageJson {
  readonly name: string;
  readonly version: string;
  readonly license: string;
}

const PACKAGE_FOLDER = /^.*\/node_modules\/(?:@[^/]+\/)?[^/]+/;
const LICENSE_FILE = /^licen[cs]e/i;
const INTRODUCTION = `ObjectVerse contains the following libraries and fonts.
Each of them keeps its own license.`;
const SEPARATOR = `\n\n${'='.repeat(80)}\n\n`;

/**
 * Writes `licenses.txt`, because the licenses of libraries and fonts must be part of every copy.
 * The option `build.license` of Vite does the same for libraries, but leaves out the fonts.
 */
export function licensesPlugin(): Plugin {
  return {
    name: 'objectverse:licenses',
    generateBundle(_, bundle) {
      const { root } = this.environment.config;
      const sources = Object.values(bundle).flatMap((file) =>
        file.type === 'chunk' ? file.moduleIds : file.originalFileNames,
      );
      const folders = sources.flatMap(
        (source) => PACKAGE_FOLDER.exec(normalizePath(resolve(root, source))) ?? [],
      );
      const entries = [...new Set(folders)].map(describe).sort();
      this.emitFile({
        type: 'asset',
        fileName: 'licenses.txt',
        source: `${[INTRODUCTION, ...entries].join(SEPARATOR)}\n`,
      });
    },
  };
}

function describe(folder: string): string {
  const { name, version, license } = JSON.parse(
    readFileSync(`${folder}/package.json`, 'utf8'),
  ) as PackageJson;
  const file = readdirSync(folder).find((entry) => LICENSE_FILE.test(entry));
  if (!file) throw new Error(`${name} has no license file, so it cannot be published`);
  return `${name} ${version} (${license})\n\n${readFileSync(`${folder}/${file}`, 'utf8').trim()}`;
}
