/**
 * scripts/build-cpanel.mjs
 * Skrip otomatis untuk build Next.js Standalone, membundel worker.js dan drizzle/seed.js,
 * menyertakan binary Linux x64 (sharp & @napi-rs/canvas) untuk server cPanel,
 * serta mengemas hasil ke arsip-kantor-cpanel.zip di root proyek.
 */
import { execFileSync, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const NEXT_DIR = path.join(ROOT_DIR, ".next");
const STANDALONE_DIR = path.join(NEXT_DIR, "standalone");
const LINUX_CACHE_DIR = path.join(ROOT_DIR, ".cpanel-linux-deps");
const ZIP_NAME = "arsip-kantor-cpanel.zip";
const ZIP_PATH = path.join(ROOT_DIR, ZIP_NAME);

const LINUX_NATIVE_PACKAGES = [
  "@img/sharp-linux-x64@0.35.6",
  "@img/sharp-libvips-linux-x64@1.3.5",
  "@napi-rs/canvas-linux-x64-gnu@0.1.80",
];

function log(step, msg) {
  console.log(`[${step}] ${msg}`);
}

function run(command, desc, extraEnv = {}) {
  log("RUN", `${desc} (${command})`);
  execSync(command, {
    cwd: ROOT_DIR,
    stdio: "inherit",
    env: { ...process.env, ...extraEnv },
  });
}

function copyRecursiveSync(src, dest) {
  if (!fs.existsSync(src)) return;
  const stats = fs.lstatSync(src);
  if (stats.isSymbolicLink()) {
    copyRecursiveSync(fs.realpathSync(src), dest);
    return;
  }
  if (stats.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const child of fs.readdirSync(src)) {
      copyRecursiveSync(path.join(src, child), path.join(dest, child));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

function kumpulkanDependensi(namaPaketAwal) {
  const rootNm = path.join(ROOT_DIR, "node_modules");
  const terkumpul = new Set();

  function telusuri(namaPkg) {
    if (terkumpul.has(namaPkg)) return;
    const pkgDir = path.join(rootNm, namaPkg);
    const pkgJsonPath = path.join(pkgDir, "package.json");
    if (!fs.existsSync(pkgJsonPath)) return;
    terkumpul.add(namaPkg);

    const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, "utf8"));
    const deps = pkg.dependencies || {};
    for (const depName of Object.keys(deps)) {
      telusuri(depName);
    }
  }

  for (const awal of namaPaketAwal) {
    telusuri(awal);
  }
  return [...terkumpul];
}

function salinPaketWorker() {
  const daftarPaket = kumpulkanDependensi([
    "sharp",
    "pdf-parse",
    "tesseract.js",
  ]);
  const srcNm = path.join(ROOT_DIR, "node_modules");
  const destNm = path.join(STANDALONE_DIR, "node_modules");

  for (const pkgName of daftarPaket) {
    const srcPkg = path.join(srcNm, pkgName);
    const destPkg = path.join(destNm, pkgName);
    if (!fs.existsSync(destPkg)) {
      copyRecursiveSync(srcPkg, destPkg);
    }
  }
  log("DEPS", `Memastikan ${daftarPaket.length} paket runtime worker/OCR tersedia di standalone.`);
}

function pasangBinaryLinuxX64() {
  log("LINUX", "Mengunduh dan memasang binary Linux x64 (sharp & @napi-rs/canvas)...");
  fs.rmSync(LINUX_CACHE_DIR, { recursive: true, force: true });
  fs.mkdirSync(LINUX_CACHE_DIR, { recursive: true });

  const destNm = path.join(STANDALONE_DIR, "node_modules");

  const windowsDirs = [
    path.join(destNm, "@img", "sharp-win32-x64"),
    path.join(destNm, "@img", "sharp-libvips-win32-x64"),
    path.join(destNm, "@napi-rs", "canvas-win32-x64-msvc"),
  ];
  for (const dir of windowsDirs) {
    fs.rmSync(dir, { recursive: true, force: true });
  }

  try {
    for (const spec of LINUX_NATIVE_PACKAGES) {
      const output = execSync(
        `npm pack "${spec}" --pack-destination "${LINUX_CACHE_DIR}"`,
        { cwd: ROOT_DIR, encoding: "utf8" },
      );
      const tgzName = output.trim().split(/\r?\n/).pop();

      if (!tgzName) {
        throw new Error(`Gagal mengunduh tarball untuk ${spec}`);
      }

      const tgzPath = path.join(LINUX_CACHE_DIR, tgzName);
      const lastAt = spec.lastIndexOf("@");
      const pkgName = spec.slice(0, lastAt);
      const targetDir = path.join(destNm, ...pkgName.split("/"));

      fs.rmSync(targetDir, { recursive: true, force: true });
      fs.mkdirSync(targetDir, { recursive: true });
      execFileSync("tar", ["-xzf", tgzPath, "-C", targetDir, "--strip-components=1"], {
        stdio: "inherit",
      });
      log("LINUX", `Terpasang ${spec}`);
    }
  } finally {
    fs.rmSync(LINUX_CACHE_DIR, { recursive: true, force: true });
  }
}

function buatBundelNodeJs() {
  const esbuildEntry = path.join(ROOT_DIR, "node_modules", "esbuild", "bin", "esbuild");
  if (!fs.existsSync(esbuildEntry)) {
    throw new Error("esbuild tidak ditemukan di node_modules/esbuild/bin/esbuild");
  }

  log("BUNDLE", "Membundel worker.js (src/worker/index.ts)...");
  execFileSync(
    process.execPath,
    [
      esbuildEntry,
      "src/worker/index.ts",
      "--bundle",
      "--platform=node",
      "--target=node20",
      "--format=cjs",
      "--tsconfig=tsconfig.json",
      "--outfile=.next/standalone/worker.js",
      "--external:sharp",
      "--external:pdf-parse",
      "--external:pdfjs-dist",
      "--external:@napi-rs/canvas",
      "--external:tesseract.js",
    ],
    { cwd: ROOT_DIR, stdio: "inherit" },
  );

  log("BUNDLE", "Membundel drizzle/seed.js (src/db/seed.ts)...");
  execFileSync(
    process.execPath,
    [
      esbuildEntry,
      "src/db/seed.ts",
      "--bundle",
      "--platform=node",
      "--target=node20",
      "--format=cjs",
      "--tsconfig=tsconfig.json",
      "--outfile=.next/standalone/drizzle/seed.js",
    ],
    { cwd: ROOT_DIR, stdio: "inherit" },
  );
}

function siapkanSqlProduksi() {
  const drizzleDest = path.join(STANDALONE_DIR, "drizzle");
  copyRecursiveSync(path.join(ROOT_DIR, "drizzle"), drizzleDest);

  const sqlFiles = fs
    .readdirSync(path.join(ROOT_DIR, "drizzle"))
    .filter((name) => /^\d+_.*\.sql$/.test(name) && name !== "schema-production.sql")
    .sort();

  const potonganSql = sqlFiles.map((file) => {
    const isi = fs.readFileSync(path.join(ROOT_DIR, "drizzle", file), "utf8");
    return isi.replace(/--> statement-breakpoint\r?\n?/g, "").trim();
  });

  const seedUnits = [
    "",
    "-- Unit kerja awal",
    "INSERT IGNORE INTO `unit` (`kode`, `nama`) VALUES",
    "  ('UMUM', 'Bagian Umum'),",
    "  ('KEUANGAN', 'Bagian Keuangan'),",
    "  ('SDM', 'Bagian Sumber Daya Manusia');",
    "",
  ].join("\n");

  const gabungan = `${potonganSql.join("\n\n")}\n${seedUnits}`;
  fs.writeFileSync(path.join(drizzleDest, "schema-production.sql"), gabungan, "utf8");
  log("SQL", "Menyiapkan drizzle/schema-production.sql (8 tabel + FULLTEXT + 3 unit + 7 kriteria).");
}

function suntikkanEnvLoaderServer() {
  const serverJsPath = path.join(STANDALONE_DIR, "server.js");
  if (!fs.existsSync(serverJsPath)) {
    throw new Error("server.js standalone tidak ditemukan.");
  }

  const originalContent = fs.readFileSync(serverJsPath, "utf8");
  if (originalContent.includes("[CPANEL ENV LOADER]")) {
    return;
  }

  const envLoaderCode = `// [CPANEL ENV LOADER] Membaca .env otomatis saat startup Phusion Passenger
try {
  const _fs = require('fs');
  const _path = require('path');
  const _envFile = _path.join(__dirname, '.env');
  if (_fs.existsSync(_envFile)) {
    const _lines = _fs.readFileSync(_envFile, 'utf8').split(/\\r?\\n/);
    for (const _l of _lines) {
      const _t = _l.trim();
      if (_t && !_t.startsWith('#') && _t.includes('=')) {
        const _idx = _t.indexOf('=');
        const _k = _t.slice(0, _idx).trim();
        let _v = _t.slice(_idx + 1).trim();
        if ((_v.startsWith('"') && _v.endsWith('"')) || (_v.startsWith("'") && _v.endsWith("'"))) {
          _v = _v.slice(1, -1);
        }
        if (_k !== 'PORT' && _k !== 'NODE_ENV') {
          process.env[_k] = _v;
        }
      }
    }
  }
} catch (_e) {
  console.warn('Warning: Gagal memuat .env di server.js:', _e.message);
}

`;
  fs.writeFileSync(serverJsPath, envLoaderCode + originalContent, "utf8");
  log("PATCH", "Menambahkan loader .env otomatis ke server.js standalone.");
}

function buatArsipZip() {
  if (fs.existsSync(ZIP_PATH)) {
    fs.unlinkSync(ZIP_PATH);
  }

  log("ZIP", `Mengompresi standalone ke ${ZIP_NAME}...`);
  const entries = fs
    .readdirSync(STANDALONE_DIR)
    .filter((name) => name !== ".env");

  execFileSync("tar", ["-a", "-c", "-f", ZIP_PATH, "-C", STANDALONE_DIR, ...entries], {
    cwd: ROOT_DIR,
    stdio: "inherit",
  });

  const sizeMB = (fs.statSync(ZIP_PATH).size / (1024 * 1024)).toFixed(2);
  log("DONE", `File ZIP berhasil dibuat: ${ZIP_NAME} (${sizeMB} MB)`);
}

function main() {
  const startTime = Date.now();
  console.log("\n=======================================================");
  console.log("   BUILD & PACKAGING CPANEL (ARSIP KANTOR STANDALONE)");
  console.log("=======================================================\n");

  log("1/6", "Membersihkan cache .next sebelumnya dan menjalankan next build...");
  fs.rmSync(NEXT_DIR, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  run("npm run build", "Next.js Build Standalone", { NODE_ENV: "production" });

  if (!fs.existsSync(STANDALONE_DIR)) {
    throw new Error("Folder .next/standalone tidak ditemukan. Pastikan output: 'standalone' aktif.");
  }

  log("2/6", "Menyalin aset statis (.next/static dan public)...");
  copyRecursiveSync(path.join(NEXT_DIR, "static"), path.join(STANDALONE_DIR, ".next", "static"));
  copyRecursiveSync(path.join(ROOT_DIR, "public"), path.join(STANDALONE_DIR, "public"));

  log("3/6", "Menyiapkan worker.js, drizzle/seed.js, dan schema-production.sql...");
  siapkanSqlProduksi();
  buatBundelNodeJs();

  log("4/6", "Menyalin dependensi worker dan binary Linux x64...");
  salinPaketWorker();
  pasangBinaryLinuxX64();

  log("5/6", "Menyiapkan file konfigurasi cPanel dan membersihkan .env lokal...");
  fs.rmSync(path.join(STANDALONE_DIR, ".env"), { force: true });
  fs.copyFileSync(
    path.join(ROOT_DIR, ".env.production.example"),
    path.join(STANDALONE_DIR, ".env.example"),
  );
  fs.copyFileSync(
    path.join(ROOT_DIR, "ecosystem.config.js"),
    path.join(STANDALONE_DIR, "ecosystem.config.js"),
  );
  fs.mkdirSync(path.join(STANDALONE_DIR, "storage-privat"), { recursive: true });
  fs.mkdirSync(path.join(STANDALONE_DIR, "logs"), { recursive: true });
  fs.writeFileSync(path.join(STANDALONE_DIR, "storage-privat", ".gitkeep"), "", "utf8");
  fs.writeFileSync(path.join(STANDALONE_DIR, "logs", ".gitkeep"), "", "utf8");
  suntikkanEnvLoaderServer();

  log("6/6", "Membuat arsip ZIP siap unggah ke cPanel...");
  buatArsipZip();

  const durasi = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\nSelesai dalam ${durasi} detik: ${ZIP_PATH}\n`);
}

main();
