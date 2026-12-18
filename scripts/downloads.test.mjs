import test from "node:test";
import assert from "node:assert/strict";
import { assetNames, directLinks, parseRelease, snapshots } from "../src/portal/releases.ts";

function fixture(track, tag = snapshots[track]) {
  return {
    tag_name: tag, draft: false, prerelease: track === "mobile-dev",
    assets: Object.values(assetNames(track, tag)).map((name) => ({ name, state: "uploaded", size: 1024 })),
  };
}

test("use only the expected files on a published release of the right channel", () => {
  const stable = fixture("mobile");
  const dev = fixture("mobile-dev");
  assert.equal(parseRelease("mobile-dev", [stable, dev]), "v0.5.8-dev");
  assert.equal(parseRelease("mobile", stable), "v0.5.2");
  assert.equal(parseRelease("mobile", dev), undefined);
  assert.equal(parseRelease("mobile-dev", [stable]), undefined);
  assert.equal(parseRelease("desktop", { ...fixture("desktop"), draft: true }), undefined);
  assert.equal(parseRelease("desktop", fixture("desktop", "v0.108.0")), "v0.108.0");
  assert.equal(parseRelease("desktop", { ...fixture("desktop"), assets: [] }), undefined);
  assert.equal(parseRelease("mobile", { ...stable, tag_name: "../latest" }), undefined);
  assert.equal(parseRelease("mobile-dev", [{ ...dev, assets: [{ name: "uichat-mira-mobile-dev.apk" }] }]), undefined);
  assert.equal(parseRelease("mobile", { ...stable, assets: [null, "apk", {}] }), undefined);
  assert.equal(parseRelease("mobile-dev", { message: "rate limited" }), undefined);
});

test("do not announce an unfinished release or label the preceding build as latest", () => {
  const newer = fixture("mobile-dev", "v0.5.9-dev");
  newer.assets[1].state = "starter";
  assert.equal(parseRelease("mobile-dev", [newer, fixture("mobile-dev")]), undefined);
  newer.assets[1].state = "uploaded";
  newer.assets[1].size = 0;
  assert.equal(parseRelease("mobile-dev", [newer]), undefined);
  newer.assets[1].size = 20;
  assert.equal(parseRelease("mobile-dev", [newer]), "v0.5.9-dev");
});

test("retain the Windows and both macOS file conventions across two mirrors", () => {
  const desktop = directLinks("desktop", snapshots.desktop);
  assert.equal(desktop.windows.mirror, "https://assets.tomz.io/mira/latest/electron_UIChat_Mira_Setup_0.107.1.exe");
  assert.match(desktop.arm.github, /\/v0\.107\.1\/macos-arm64_UIChat\.Mira-0\.107\.1-arm64\.dmg$/);
  assert.match(desktop.arm.mirror, /\/macos-arm64\/latest\/macos-arm64_UIChat%20Mira-0\.107\.1-arm64\.dmg$/);
  assert.match(desktop.intel.mirror, /\/macos-intel\/latest\/macos-intel_UIChat%20Mira-0\.107\.1\.dmg$/);
});

test("do not silently turn preview packages into stable downloads", () => {
  const stable = directLinks("mobile", snapshots.mobile);
  const dev = directLinks("mobile-dev", snapshots["mobile-dev"]);
  assert.deepEqual(Object.keys(stable), ["android"]);
  assert.match(stable.android.mirror, /mobile\/prod\/latest\/uichat-mira-mobile-release\.apk$/);
  assert.match(dev.android.github, /\/v0\.5\.8-dev\/uichat-mira-mobile-release\.apk$/);
  assert.match(dev.ios.mirror, /mobile\/dev\/latest\/uichat-mira-mobile-ios-unsigned-device\.ipa$/);
  assert.match(dev.ios.github, /\/v0\.5\.8-dev\/.+unsigned-device\.ipa$/);
});
