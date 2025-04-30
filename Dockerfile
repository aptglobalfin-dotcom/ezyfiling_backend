FROM node:lts-alpine

# Install Chrome and its dependencies
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    freetype-dev \
    harfbuzz \
    ca-certificates \
    ttf-freefont \
    nodejs \
    yarn

# Tell Puppeteer to skip installing Chrome and use the installed package
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Install build dependencies
RUN apk add --no-cache --virtual .build-deps \
    build-base \
    python3 \
    autoconf \
    automake \
    zlib-dev \
    libpng-dev \
    nasm \
    bash \
    vips-dev \
    git

# Create a non-root user
RUN addgroup -S pptruser && adduser -S -G pptruser pptruser \
    && mkdir -p /home/pptruser/Downloads \
    && chown -R pptruser:pptruser /home/pptruser

WORKDIR /usr/src/app

# Copy package files and install dependencies
COPY package*.json ./
COPY tsconfig.json ./
RUN npm ci

# Copy the rest of the application files
COPY . .

# Build the application
RUN npm run build

# Remove build dependencies to reduce image size
RUN apk del .build-deps

# Set ownership of the app directory to the non-root user
RUN chown -R pptruser:pptruser /usr/src/app

# Switch to non-root user
USER pptruser

# Expose application port
EXPOSE 5000

# Run the app
CMD ["npm", "run", "start:prod"]







# FROM node:lts-alpine

# # Install Chrome and its dependencies
# RUN apk add --no-cache \
#     chromium \
#     nss \
#     freetype \
#     freetype-dev \
#     harfbuzz \
#     ca-certificates \
#     ttf-freefont \
#     nodejs \
#     yarn

# # Tell Puppeteer to skip installing Chrome and use the installed package
# ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
#     PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# # Install build dependencies
# RUN apk add --no-cache --virtual .build-deps \
#     build-base \
#     python3 \
#     autoconf \
#     automake \
#     zlib-dev \
#     libpng-dev \
#     nasm \
#     bash \
#     vips-dev \
#     git

# # Create a non-root user
# RUN addgroup -S pptruser && adduser -S -G pptruser pptruser \
#     && mkdir -p /home/pptruser/Downloads \
#     && chown -R pptruser:pptruser /home/pptruser

# WORKDIR /usr/src/app

# COPY package*.json ./
# COPY tsconfig.json ./
# COPY . .
# RUN npm ci
# RUN npm run build

# # Remove build dependencies to reduce image size
# RUN apk del .build-deps

# # Set ownership of the app directory to the non-root user
# RUN chown -R pptruser:pptruser /usr/src/app

# # Switch to non-root user
# USER pptruser

# CMD ["npm", "run", "start:prod"]
