FROM node:lts-alpine
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
    build-essential \
    autoconf \
    automake \
    zlib1g-dev \
    libpng-dev \
    nasm \
    bash \
    libvips-dev \
    git && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /usr/src/app

COPY package*.json ./
COPY tsconfig.json ./
COPY . .
RUN npm ci
RUN npm run build
CMD ["npm" , "run", "start:prod"]
