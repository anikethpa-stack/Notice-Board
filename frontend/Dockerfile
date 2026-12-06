
# ==========================================================
# STAGE 1: BUILD THE REACT APPLICATION
# ==========================================================

# Use Node.js 20 with Alpine Linux for the build environment.
FROM node:20-alpine AS build

# Set the working directory inside the build container.
WORKDIR /app

# Copy package.json and package-lock.json.
# These files contain the frontend dependencies.
COPY package*.json ./

# Install all dependencies required to build the React application.
RUN npm ci

# Copy the remaining frontend source code.
COPY . .

# Build the React application for production.
# Vite generates optimized static files in the dist directory.
RUN npm run build


# ==========================================================
# STAGE 2: SERVE THE APPLICATION USING NGINX
# ==========================================================
# Use the lightweight Nginx Alpine image for production.
FROM nginx:alpine

# Remove the default Nginx website files.
RUN rm -rf /usr/share/nginx/html/*

# Copy the production build generated in Stage 1.
# Only the generated frontend files are copied, not the Node.js environment.
COPY --from=build /app/dist /usr/share/nginx/html

# Copy our custom Nginx configuration.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Document the port used by Nginx.
EXPOSE 80

# Start Nginx in the foreground.
# This keeps the container running.
CMD ["nginx", "-g", "daemon off;"]
