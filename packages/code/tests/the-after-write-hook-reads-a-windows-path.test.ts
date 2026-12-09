/**
 * THE AFTER-A-WRITE HOOK READS A WINDOWS PATH: THE FILTER IN FRONT OF THE VERB TESTS FORWARD SLASHES.
 *
 * `plugin/hooks/after-a-write.mjs` ends, before it starts `mnema`, for every path that cannot be a
 * note of the host's memory or a file of decisions. Its patterns and its "inside the project" guard
 * are written with `/`, and a Windows host hands `C:\p\x.md` and `C:\p`: the guard was dead (a
 * `.md` inside the project reached the verb) and `.claude\rules\x` never matched. The path and the
 * project are read with `\` as `/` for the checks, and the payload still goes to the verb byte for
 * byte. A fake `mnema` stands where the product would and keeps what it was handed.
 *
 * THE CASES RUN ON EVERY PLATFORM. On Windows the project is a real temporary folder, whose path
 * already has a drive letter and backslashes, and the payload paths are built in its native form;
 * the fake is a `mnema.cmd` that starts a Node script, the way npm's shim is started. Elsewhere a
 * folder named `C:\p` stands for the project, which only a POSIX file system allows.
 */

import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const HOOK = join(
  fileURLToPath(new URL('../../../', import.meta.url)),
  'plugin',
  'hooks',
  'after-a-write.mjs',
);

const onWindows = process.platform === 'win32';

describe('the after-a-write hook with a Windows-shaped path', () => {
  let directory = '';
  let handed = '';
  let fake = '';
  /** The project as the host names it, and the same with the drive letter in the other case. */
  let project = '';
  let projectOtherCase = '';
  /** A path under the project, in the form the platform's host hands it. */
  let inProject: (...parts: string[]) => string;
  beforeAll(() => {
    directory = mkdtempSync(join(tmpdir(), 'mnema-after-write-'));
    handed = join(directory, 'handed.txt');
    if (onWindows) {
      const script = join(directory, 'fake-mnema.mjs');
      writeFileSync(
        script,
        [
          "import { writeFileSync } from 'node:fs';",
          "if (process.argv.includes('--identify')) {",
          "  process.stdout.write('@mnema/code 999.0.0\\n');",
          '  process.exit(0);',
          '}',
          'const chunks = [];',
          'for await (const chunk of process.stdin) chunks.push(chunk);',
          `writeFileSync(${JSON.stringify(handed)}, Buffer.concat(chunks));`,
          '',
        ].join('\n'),
      );
      fake = join(directory, 'mnema.cmd');
      writeFileSync(fake, `@echo off\r\n"${process.execPath}" "${script}" %*\r\n`);
      project = join(directory, 'p');
      mkdirSync(project);
      const letter = project[0] ?? '';
      projectOtherCase =
        (letter === letter.toLowerCase() ? letter.toUpperCase() : letter.toLowerCase()) +
        project.slice(1);
      inProject = (...parts) => join(project, ...parts);
    } else {
      fake = join(directory, 'mnema');
      writeFileSync(
        fake,
        `#!/bin/sh\ncase "$1" in --identify) echo "@mnema/code 999.0.0"; exit 0;; esac\n/bin/cat > "${handed}"\n`,
      );
      chmodSync(fake, 0o755);
      project = 'C:\\p';
      projectOtherCase = 'c:\\p';
      // The host's working folder is the project: one folder for each case of the drive letter.
      mkdirSync(join(directory, project));
      mkdirSync(join(directory, projectOtherCase));
      mkdirSync(join(directory, 'p'));
      inProject = (...parts) => [project, ...parts].join('\\');
    }
  });
  afterAll(() => rmSync(directory, { recursive: true, force: true }));

  /** The payload the verb was handed for a write to `file` in `projectDir`, or null when it was not run. */
  function handedFor(file: string, projectDir: string): string | null {
    rmSync(handed, { force: true });
    const payload = JSON.stringify({
      hook_event_name: 'PostToolUse',
      tool_name: 'Write',
      tool_input: { file_path: file, content: 'x' },
    });
    spawnSync(process.execPath, [HOOK], {
      cwd: directory,
      input: payload,
      encoding: 'utf-8',
      env: {
        PATH: process.env.PATH ?? '',
        HOME: directory,
        // A Windows process needs its system folder and shell to start a `.cmd`.
        ...(onWindows
          ? {
              USERPROFILE: directory,
              SystemRoot: process.env.SystemRoot ?? '',
              ComSpec: process.env.ComSpec ?? '',
              PATHEXT: process.env.PATHEXT ?? '',
            }
          : {}),
        CLAUDE_PROJECT_DIR: projectDir,
        CLAUDE_PLUGIN_OPTION_MNEMA_PATH: fake,
      },
    });
    if (!existsSync(handed)) return null;
    expect(readFileSync(handed, 'utf-8')).toBe(payload);
    return payload;
  }

  it('reaches the verb for a rules file without an extension, with backslashes', () => {
    expect(handedFor(inProject('.claude', 'rules', 'x'), project)).not.toBeNull();
    expect(handedFor(inProject('docs', 'adr', '0001.md'), project)).not.toBeNull();
  });

  it('does not reach the verb for a .md file inside the project that is no decision file', () => {
    const file = inProject('notes', 'x.md');
    expect(handedFor(file, project)).toBeNull();
    expect(handedFor(projectOtherCase + file.slice(project.length), project)).toBeNull();
    expect(handedFor(file, projectOtherCase)).toBeNull();
  });

  it('reaches the verb for a .md file outside the project, as a moved memory directory', () => {
    expect(handedFor('D:\\memory-elsewhere\\x.md', project)).not.toBeNull();
  });

  it('does not count a folder that only starts with the project name as inside it', () => {
    // `C:\p2\x.md` is outside `C:\p`: the guard compares the project with its separator.
    expect(handedFor(`${project}2\\x.md`, project)).not.toBeNull();
  });

  it('reads the project the same with a separator at its end', () => {
    expect(handedFor(inProject('notes', 'x.md'), `${project}\\`)).toBeNull();
    expect(handedFor(inProject('notes', 'x.md'), `${project}/`)).toBeNull();
  });

  it('still reads a POSIX path as it always did', () => {
    // On Windows a host may hand forward slashes too; elsewhere this is a real POSIX project.
    const root = onWindows ? project.replaceAll('\\', '/') : join(directory, 'p');
    const projectDir = onWindows ? project : root;
    expect(handedFor(`${root}/.claude/rules/x`, projectDir)).not.toBeNull();
    expect(handedFor(`${root}/notes/x.md`, projectDir)).toBeNull();
  });
});
