# Production Setup Guide

This guide details how to deploy the **Product Verifier** application in a production environment.

## 1. Prerequisites

### Server Requirements

- **OS**: Linux (Ubuntu/AlmaLinux/etc.)
- **Runtime**: [Bun](https://bun.sh/) (v1.0+) or Node.js (v18+)
- **Database**: Network access to your Oracle Database (19c+).

### Oracle Instant Client

Ensure the server has the Oracle Instant Client libraries installed if not using Thin mode.
_Note: The current `node-oracledb` setup works in "Thin" mode by default, which does not require Instant Client for basic connections._

## 2. Environment Configuration

Create a `.env.production` or configure your server's environment variables. The app reads `DB_*` variables.

```bash
# Database Credentials
DB_USER=MY_APP_USER
DB_PASSWORD=SecurePassword123!
DB_CONNECTION_STRING=192.168.1.10:1521/XEPDB1
```

## 3. SSL Certificates (Critical)

For camera access on mobile devices, **HTTPS is required**.

The current `server.js` is configured to read certificates from the `certificates/` directory:

- `certificates/localhost-key.pem`
- `certificates/localhost.pem`

**For Real Production:**

1. Generate valid certificates (e.g., Let's Encrypt or Domain CA).
2. Replace the files in `certificates/` OR update `server.js` paths.
3. _Alternative_: Use a reverse proxy (Nginx/Apache) to handle SSL and forward traffic to `http://localhost:3000`.

## 4. Build & Run

### Step 1: Install Dependencies

```bash
bun install --production
```

### Step 2: Build Application

```bash
bun run build
```

### Step 3: Start Server

To run directly:

```bash
bun run start:prod
```

_Runs on Port 3003 by default._

## 5. Process Management (PM2)

For a robust production deployment, use **PM2** to keep the app alive and restart on failure.

1. **Install PM2**:

    ```bash
    bun add -g pm2
    ```

2. **Start App**:

    ```bash
    # Start the custom secure server
    NODE_ENV=production pm2 start server.js --name "product-verifier"
    ```

3. **Save & Startup**:
    ```bash
    pm2 save
    pm2 startup
    ```

## 6. Troubleshooting

- **EADDRINUSE**: If port 3003 is busy, kill the process: `fuser -k 3003/tcp`
- **Database Connection**: Check firewall rules on port 1521 between the App Server and Oracle DB.
