'use strict';

const fs = require('node:fs');
const path = require('node:path');

(async () => {
  let resedit;
  try {
    resedit = await import('resedit');
  } catch {
    resedit = await import('../../geoo-exe-build/tools/node_modules/resedit/dist/index.js');
  }
  const { NtExecutable, NtExecutableResource, Resource, Data } = resedit;
  const root = path.resolve(__dirname, '..');
  const exePath = path.join(root, 'build', 'YandexHomePC-win32-x64', 'YandexHomePC.exe');
  const icoPath = path.join(root, 'app', 'assets', 'icon.ico');

  const exe = NtExecutable.from(fs.readFileSync(exePath));
  const res = NtExecutableResource.from(exe);
  const iconFile = Data.IconFile.from(fs.readFileSync(icoPath));
  const groups = Resource.IconGroupEntry.fromEntries(res.entries);
  if (!groups.length) throw new Error('No icon groups found in Electron executable');
  const iconItems = iconFile.icons.map((icon) => icon.data || icon);
  for (const group of groups) {
    Resource.IconGroupEntry.replaceIconsForResource(res.entries, group.id, group.lang, iconItems);
  }

  const versionInfos = Resource.VersionInfo.fromEntries(res.entries);
  for (const info of versionInfos) {
    for (const lang of info.getAvailableLanguages()) {
      info.setStringValues(lang, {
        ProductName: 'Дом с Алисой для ПК',
        FileDescription: 'Умный дом Яндекса на компьютере',
        InternalName: 'YandexHomePC',
        OriginalFilename: 'YandexHomePC.exe',
        CompanyName: 'morstq',
        LegalCopyright: 'Copyright © morstq',
        FileVersion: '1.1.2',
        ProductVersion: '1.1.2',
      });
    }
    info.outputToResourceEntries(res.entries);
  }
  res.outputResource(exe);
  fs.writeFileSync(exePath, Buffer.from(exe.generate()));
  console.log(`patched ${exePath} (${fs.statSync(exePath).size} bytes, ${groups.length} icon group(s))`);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
