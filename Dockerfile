# Stage 1: Build the static site
# Public URLs are baked into the build (runtimeConfig is inlined at generate time).
ARG NUXT_PUBLIC_APP_URL=http://localhost:3000
ARG NUXT_PUBLIC_ASSET_URL=http://localhost:3000/ias

FROM --platform=linux/amd64 node:20-alpine AS builder

ARG NUXT_PUBLIC_APP_URL
ARG NUXT_PUBLIC_ASSET_URL
ENV NUXT_PUBLIC_APP_URL=$NUXT_PUBLIC_APP_URL
ENV NUXT_PUBLIC_ASSET_URL=$NUXT_PUBLIC_ASSET_URL

WORKDIR /app

# Install dependencies (package versions are pinned in package.json + overrides)
COPY package*.json ./
RUN npm install

# Copy the rest of the application code (content/, public/, etc.)
COPY . .

# Generate the static site into .output/public
RUN npm run generate

# Stage 2: Serve the static output with nginx
FROM --platform=linux/amd64 nginx:alpine

COPY --from=builder /app/.output/public /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
