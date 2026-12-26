import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { rimraf } from 'rimraf';
import _cpr from 'cpr';

const cpr = promisify(_cpr);

async function move(src, dest, options = {}, callback) {
  if (typeof options === 'function') {
    callback = options;
    options = {};
  }

  try {
    let {
      overwrite,
      merge,
      purge,
      filter = () => true,
    } = options;

    if (!await Promise.resolve(filter(src, dest))) {
      return;
    }

    let destStats;

    try {
      destStats = await fs.lstat(dest);
    } catch {}

    if (destStats && !overwrite && !merge) {
      throw new Error('Destination directory already exists');
    }

    let srcStats = await fs.lstat(src);

    let areBothDirs = destStats && srcStats.isDirectory() && destStats.isDirectory();

    // pre

    if (overwrite && (!areBothDirs || !merge)) {
      await rimraf(dest);

      destStats = null;
    }

    // during

    if (!destStats) {
      try {
        await fs.rename(src, dest);
      } catch (err) {
        if (err.code === 'EXDEV') {
          await cpr(src, dest);

          await rimraf(src);
        }
      }
    }

    if (merge && areBothDirs) {
      for (let file of await fs.readdir(src)) {
        await move(
          path.join(src, file),
          path.join(dest, file),
          options,
        );
      }
    }

    // post

    if (purge) {
      await rimraf(src);
    } else {
      try {
        await fs.rmdir(src);
      } catch {}
    }

    if (callback) {
      callback(null);
    }
  } catch (err) {
    if (!callback) {
      throw err;
    }

    callback(err);
  }
}

export default move;
