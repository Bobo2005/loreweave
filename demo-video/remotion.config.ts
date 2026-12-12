import { Config } from "@remotion/cli/config";
import fs from "fs";
import path from "path";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);

const localBrowser = path.resolve(
  process.cwd(),
  "../.remotion/chrome-headless-shell/158.0.8127.2-remotion-v3/win64/chrome-headless-shell-win64/chrome-headless-shell.exe"
);
if (fs.existsSync(localBrowser)) {
  Config.setBrowserExecutable(localBrowser);
}
