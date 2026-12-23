// Build unsigned local test PBOs with Node 20+ from any working directory.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const root = path.resolve(__dirname, '..');
const output = path.join(root, '.build');
const read = name => fs.readFileSync(path.join(root, name));

function collect(directories, names) {
  const files = new Map();
  for (const directory of directories) {
    for (const entry of fs.readdirSync(path.join(root, directory), { recursive: true, withFileTypes: true })) {
      if (entry.isFile() && !entry.name.startsWith('.')) {
        names.push(path.relative(root, path.join(entry.parentPath, entry.name)));
      }
    }
  }
  for (const name of names.sort()) {
    files.set(name.replaceAll('/', '\\'), read(name));
  }
  return files;
}

function pack(filename, files, prefix) {
  const headers = [];
  if (prefix) {
    const properties = Buffer.alloc(21);
    properties.write('sreV', 1);
    headers.push(properties, Buffer.from('prefix\0' + prefix + '\0\0'));
  }
  for (const [name, data] of files) {
    const header = Buffer.alloc(20);
    header.writeUInt32LE(Math.floor(Date.now() / 1000), 12);
    header.writeUInt32LE(data.length, 16);
    headers.push(Buffer.from(name + '\0'), header);
  }
  const body = Buffer.concat([...headers, Buffer.alloc(21), ...files.values()]);
  const checksum = createHash('sha1').update(body).digest();
  const target = path.join(output, filename);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, Buffer.concat([body, Buffer.alloc(1), checksum]));
  console.log(target, files.size, 'files');
}

const shared = collect(['compositions', 'dialogs', 'fnc', 'lib'], [
  'arrow-white.paa', 'random.paa', 'rstf-logo.paa', 'scripts.inc',
  'modes.hpp', 'options-menu.hpp', 'supports.hpp', 'compositions.hpp'
]);
const mission = collect(['init'], ['description.ext', 'init.sqf', 'load-banned.sqf', 'logo-new3.paa']);
const missionTitle = 'RIS - Altis (Vote Fix)';
const scenario = read('.templates/Altis.sqm').toString('utf8');
const description = mission.get('description.ext').toString('utf8');
mission.set('mission.sqm', Buffer.from(scenario.replace(/briefingName="[^"]*"/, `briefingName="${missionTitle}"`)));
mission.set('description.ext', Buffer.from(description.replace(/onLoadName = "[^"]*"/, `onLoadName = "${missionTitle}"`)));
pack('RIS-Test.Altis.pbo', new Map([...mission, ...shared]));

// Mirror the module namespace and virtual paths in build-mod.py.
const addon = new Map();
addon.set('config.cpp', read('.scripts/data/mod/RIS_module/config.cpp'));
for (const [name, data] of shared) {
  if (!/\.(sqf|hpp)$/i.test(name)) {
    addon.set(name, data);
    continue;
  }
  let source = data.toString('utf8')
    .replace(/RSTF(GC|UI)?_fnc_/g, 'RSTFM$1_fnc_')
    .replace(/(["'])(arrow-white|rstf-logo)\.paa\1/g, '$1\\RIS\\$2.paa$1');
  if (name.endsWith('.sqf')) {
    source = source.replaceAll('missionConfigFile', 'configFile');
  } else {
    source = source.replace(/^class RSTF(GC|UI)?\s*$/gm, 'class RSTFM$1')
      .replace(/^(\s*file = ")/gm, '$1\\RIS\\');
  }
  addon.set(name, Buffer.from(source));
}
pack('@RIS-Test/Addons/RIS_module.pbo', addon, 'RIS');
fs.copyFileSync(path.join(__dirname, 'data/mod/mod.cpp'), path.join(output, '@RIS-Test/mod.cpp'));
