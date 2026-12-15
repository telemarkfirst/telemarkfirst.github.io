const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

/**
 * DriveForge is a separate site whose address has changed before. These checks
 * keep the address in one file, keep every lesson callout honest about what a
 * simulator cannot show, and keep claims out that Telemark cannot stand behind.
 */

const root = path.resolve(__dirname, '..');
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');

function walk(directory) {
  return fs.readdirSync(directory, {withFileTypes: true}).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

const constantsFile = 'src/telemark/driveforge.ts';
const originMatch = read(constantsFile).match(/DRIVEFORGE_ORIGIN = '(https:\/\/[^']+)'/);
assert.ok(originMatch, `${constantsFile} must export DRIVEFORGE_ORIGIN as an https address`);
const origin = originMatch[1];
const host = new URL(origin).host;
assert.equal(origin, `https://${host}`, 'DRIVEFORGE_ORIGIN is an origin only: no path and no trailing slash');

const sourceFiles = ['src', 'docs', 'mechanical', 'blocks']
  .flatMap((directory) => walk(path.join(root, directory)))
  .filter((file) => /\.(mdx?|tsx?|css)$/.test(file))
  .concat(path.join(root, 'docusaurus.config.ts'));

const filesNamingTheHost = sourceFiles
  .filter((file) => fs.readFileSync(file, 'utf8').includes(host))
  .map((file) => path.relative(root, file));
assert.deepEqual(
  filesNamingTheHost,
  [constantsFile],
  `The DriveForge address belongs in ${constantsFile} only, found in: ${filesNamingTheHost.join(', ')}`,
);

assert.match(
  read('src/theme/MDXComponents.tsx'),
  /TryInDriveForge,/,
  'TryInDriveForge must be registered in MDXComponents so lessons can use it without an import',
);

// Every callout states a limit, and none makes a claim the course has not verified.
const unverifiedClaims = [/\bfree\b/i, /road ?runner/i, /pedro/i, /\bteams (already )?use\b/i];
const lessonFiles = sourceFiles.filter((file) => file.endsWith('.mdx'));
let callouts = 0;

for (const file of lessonFiles) {
  const source = fs.readFileSync(file, 'utf8');
  const blocks = source.match(/<TryInDriveForge[\s\S]*?<\/TryInDriveForge>/g) || [];
  const opened = (source.match(/<TryInDriveForge/g) || []).length;
  const relative = path.relative(root, file);
  assert.equal(blocks.length, opened, `${relative} has a TryInDriveForge callout that is not closed`);

  for (const block of blocks) {
    callouts += 1;
    const limit = block.match(/limit="([^"]+)"/);
    assert.ok(limit, `${relative} has a TryInDriveForge callout with no limit`);
    assert.ok(limit[1].length >= 60, `${relative} has a TryInDriveForge limit too short to say anything`);
    const open = block.match(/open="([^"]+)"/);
    assert.ok(!open || ['home', 'code', 'play'].includes(open[1]), `${relative} opens an unknown DriveForge destination`);
    for (const claim of unverifiedClaims) {
      assert.doesNotMatch(block, claim, `${relative} makes an unverified claim about DriveForge (${claim})`);
    }
  }
}

assert.ok(callouts >= 10, `expected at least 10 TryInDriveForge callouts, found ${callouts}`);

const panel = read('src/components/DriveForgePanel.tsx');
for (const claim of unverifiedClaims) {
  assert.doesNotMatch(panel, claim, `DriveForgePanel makes an unverified claim (${claim})`);
}
assert.match(panel, /sign in with Google/i, 'DriveForgePanel must say that DriveForge asks for a Google sign-in');

console.log(`DriveForge link checks passed for ${callouts} lesson callouts, address held in ${constantsFile}`);
