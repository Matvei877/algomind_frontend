FROM node:20-bookworm-slim

ENV CI=1 \
    EXPO_NO_TELEMETRY=1 \
    NODE_OPTIONS=--openssl-legacy-provider

WORKDIR /app

# Native build tools for some npm packages, plus git which Expo CLI sometimes needs
RUN apt-get update && apt-get install -y --no-install-recommends \
        git python3 build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

EXPOSE 8081 19000 19001 19002

# Expo web (Metro) dev server, listening on all interfaces so the host can hit it.
CMD ["npx", "expo", "start", "--web", "--port", "8081", "--host", "lan"]
