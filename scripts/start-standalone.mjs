import { spawn } from "node:child_process";
import { cp, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const standaloneDirectory = path.join(projectDirectory, ".next", "standalone");
const assets = [
  [path.join(projectDirectory, "public"), path.join(standaloneDirectory, "public")],
  [path.join(projectDirectory, ".next", "static"), path.join(standaloneDirectory, ".next", "static")],
];

for (const [source, destination] of assets) {
  await mkdir(destination, { recursive: true });
  await cp(source, destination, { recursive: true, force: true });
}

const child = spawn(process.execPath, ["server.js"], {
  cwd: standaloneDirectory,
  env: {
    ...process.env,
    HOSTNAME: process.env.HOSTNAME || "0.0.0.0",
  },
  stdio: "inherit",
});

child.on("error", (error) => {
  console.error(`Could not start the standalone server: ${error.message}`);
  process.exitCode = 1;
});

child.on("exit", (code, signal) => {
  process.exitCode = code ?? (signal === "SIGINT" ? 130 : signal === "SIGTERM" ? 143 : 1);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => child.kill(signal));
}
