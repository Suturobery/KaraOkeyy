import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const env = { ...process.env };
const windows = process.platform === 'win32';
if (windows && !env.ANDROID_HOME && !env.ANDROID_SDK_ROOT && env.LOCALAPPDATA) {
    const sdk = join(env.LOCALAPPDATA, 'Android', 'Sdk');
    if (existsSync(sdk)) env.ANDROID_HOME = sdk;
}

const cwd = fileURLToPath(new URL('../android/', import.meta.url));
const command = windows ? 'cmd.exe' : './gradlew';
const args = windows ? ['/d', '/c', '.\\gradlew.bat', ':app:assembleDebug'] : [':app:assembleDebug'];
const result = spawnSync(command, args, { cwd, env, stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
