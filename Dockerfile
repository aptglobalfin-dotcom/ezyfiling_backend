FROM node:lts-alpine
WORKDIR /usr/src/app
COPY package*.json ./
COPY tsconfig.json ./
COPY . .
RUN npm ci
RUN npm run build
CMD ["npm" , "run", "start:prod"]
