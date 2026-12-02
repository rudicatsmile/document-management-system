module.exports = {
  apps: [
    {
      name: "arsip-kantor",
      script: "./server.js",
      cwd: "/home/CPANEL_USERNAME/arsip-kantor",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      error_file: "./logs/app-error.log",
      out_file: "./logs/app-out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss",
    },
    {
      name: "arsip-kantor-worker",
      script: "./worker.js",
      cwd: "/home/CPANEL_USERNAME/arsip-kantor",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
      },
      error_file: "./logs/worker-error.log",
      out_file: "./logs/worker-out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss",
    },
  ],
};
