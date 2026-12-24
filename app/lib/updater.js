'use strict';

// Auto-update through GitHub Releases of the open-source repository.
// The app checks the latest release, compares versions and, when a newer
// one exists, downloads the Windows installer asset and runs it silently;
// the installer relaunches the app afterwards.

const UPDATE_REPO = 'morstq1/yandex-smart-home-pc';
const INSTALLER_ASSET = 'Yandex-Smart-Home-PC-Setup.exe';

function parseVersion(value) {
  const match = String(value || '').trim().replace(/^v/i, '').match(/^(\d+)\.(\d+)\.(\d+)/);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function isNewerVersion(candidate, current) {
  const next = parseVersion(candidate);
  const now = parseVersion(current);
  if (!next || !now) return false;
  for (let i = 0; i < 3; i += 1) {
    if (next[i] !== now[i]) return next[i] > now[i];
  }
  return false;
}

function updateFromRelease(release, currentVersion) {
  if (!release || release.draft || release.prerelease) return null;
  const version = String(release.tag_name || '').replace(/^v/i, '');
  if (!isNewerVersion(version, currentVersion)) return null;
  const asset = (release.assets || []).find((item) => item && item.name === INSTALLER_ASSET);
  if (!asset || !/^https:\/\//.test(asset.browser_download_url || '')) return null;
  return {
    version,
    name: release.name || `Версия ${version}`,
    notes: String(release.body || '').slice(0, 4000),
    url: asset.browser_download_url,
    size: Number(asset.size) || 0,
    pageUrl: release.html_url || `https://github.com/${UPDATE_REPO}/releases`,
  };
}

module.exports = { UPDATE_REPO, INSTALLER_ASSET, parseVersion, isNewerVersion, updateFromRelease };
