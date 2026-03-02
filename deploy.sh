#!/usr/bin/env bash
#
# deploy.sh — Run this ON a fresh EC2 Ubuntu instance after cloning the repo.
#
# ── SETUP GUIDE ──────────────────────────────────────────────────────────────
#
# 1. EC2 INSTANCE
#    - Launch a t2.micro instance (free tier) with Ubuntu 24.04 LTS AMI
#    - Create or select a key pair for SSH access
#    - Security group: allow inbound TCP 22 (SSH) and TCP 80 (HTTP)
#    - Connect: ssh -i your-key.pem ubuntu@<ec2-public-ip>
#
# 2. MONGODB ATLAS (free tier)
#    - Create a free M0 cluster at https://cloud.mongodb.com
#    - Database Access: add a user with readWrite permissions
#    - Network Access: add your EC2 public IP (or 0.0.0.0/0 for testing)
#    - Get the connection string: mongodb+srv://user:pass@cluster.mongodb.net/dbname
#
# 3. DEPLOY
#    git clone <your-repo-url> app-loan
#    cd app-loan
#    chmod +x deploy.sh
#    ./deploy.sh
#
# 4. ACCESS
#    Open http://<ec2-public-ip> in your browser.
#    nginx proxies port 80 → 3001 where the Express server runs.
#
# ─────────────────────────────────────────────────────────────────────────────

set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")" && pwd)"
SERVER_DIR="$APP_DIR/server"
CLIENT_DIR="$APP_DIR/client"

echo "==> App directory: $APP_DIR"

# ── 1. Install Node.js 20 via nvm ───────────────────────────────────────────

if ! command -v node &>/dev/null || [[ "$(node -v)" != v20.* ]]; then
  echo "==> Installing nvm + Node.js 20..."
  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash

  export NVM_DIR="$HOME/.nvm"
  # shellcheck source=/dev/null
  [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"

  nvm install 20
  nvm use 20
  nvm alias default 20
else
  echo "==> Node.js $(node -v) already installed"
fi

# Ensure nvm is loaded for the rest of the script
export NVM_DIR="$HOME/.nvm"
# shellcheck source=/dev/null
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"

echo "    Node: $(node -v)"
echo "    npm:  $(npm -v)"

# ── 2. Install pm2 ──────────────────────────────────────────────────────────

if ! command -v pm2 &>/dev/null; then
  echo "==> Installing pm2..."
  npm install -g pm2
else
  echo "==> pm2 already installed"
fi

# ── 3. Install dependencies & build client ──────────────────────────────────

echo "==> Installing client dependencies..."
cd "$CLIENT_DIR"
npm install

echo "==> Building client..."
npm run build

echo "==> Installing server dependencies..."
cd "$SERVER_DIR"
npm install

# ── 4. Create server/.env ───────────────────────────────────────────────────

if [ -f "$SERVER_DIR/.env" ]; then
  echo "==> server/.env already exists. Skipping."
  echo "    (Delete it and re-run if you want to regenerate.)"
else
  echo ""
  echo "==> Configure environment variables"
  echo ""

  read -rp "  MongoDB URI: " MONGODB_URI
  read -rp "  JWT Secret (or press Enter to auto-generate): " JWT_SECRET
  read -rp "  JWT Refresh Secret (or press Enter to auto-generate): " JWT_REFRESH_SECRET

  # Auto-generate secrets if left blank
  if [ -z "$JWT_SECRET" ]; then
    JWT_SECRET=$(openssl rand -hex 32)
    echo "    (generated JWT_SECRET)"
  fi
  if [ -z "$JWT_REFRESH_SECRET" ]; then
    JWT_REFRESH_SECRET=$(openssl rand -hex 32)
    echo "    (generated JWT_REFRESH_SECRET)"
  fi

  cat > "$SERVER_DIR/.env" <<EOF
MONGODB_URI=$MONGODB_URI
JWT_SECRET=$JWT_SECRET
JWT_REFRESH_SECRET=$JWT_REFRESH_SECRET
PORT=3001
EOF

  echo "==> Wrote server/.env"
fi

# ── 5. Install & configure nginx ────────────────────────────────────────────

if ! command -v nginx &>/dev/null; then
  echo "==> Installing nginx..."
  sudo apt-get update -y
  sudo apt-get install -y nginx
fi

echo "==> Configuring nginx reverse proxy (port 80 → 3001)..."

sudo tee /etc/nginx/sites-available/app-loan >/dev/null <<'NGINX'
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
}
NGINX

sudo ln -sf /etc/nginx/sites-available/app-loan /etc/nginx/sites-enabled/app-loan
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl enable nginx

echo "==> nginx configured"

# ── 6. Start server with pm2 ────────────────────────────────────────────────

echo "==> Starting server with pm2..."
cd "$SERVER_DIR"

pm2 delete app-loan 2>/dev/null || true
pm2 start npm --name app-loan -- run start
pm2 save

# Set pm2 to start on boot
pm2 startup systemd -u "$USER" --hp "$HOME" | tail -1 | sudo bash

echo ""
echo "==> Deployment complete!"
echo "    Access the app at http://<your-ec2-public-ip>"
echo ""
echo "    Useful commands:"
echo "      pm2 status        — check if app is running"
echo "      pm2 logs app-loan — view server logs"
echo "      pm2 restart app-loan — restart the server"
echo ""
