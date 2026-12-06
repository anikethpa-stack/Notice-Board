# Step 1: Select the official Node.js 20 image with Alpine Linux.
# Alpine is a lightweight Linux distribution, which helps reduce image size.
FROM node:20-alpine

# Step 2: Set the working directory inside the Docker container.
# All subsequent commands will execute relative to this directory.
WORKDIR /app

# Step 3: Copy package.json and package-lock.json into the container.
# These files contain the backend dependencies and their exact versions.
COPY package*.json ./

# Step 4: Install production dependencies.
# npm ci installs dependencies using package-lock.json.
# --omit=dev skips development dependencies.
RUN npm ci --omit=dev

# Step 5: Copy the remaining backend application source code.
# This includes controllers, models, routes, middleware and server.js.
# The files are assigned to the non-root node user.
COPY --chown=node:node . .

# Step 6: Create the uploads directory.
# Uploaded notice attachments will be stored in this directory.
# Assign ownership to the node user so the application can write files.
RUN mkdir -p /app/uploads && chown -R node:node /app

# Step 7: Set environment variables inside the container.
# NODE_ENV indicates that the application is running in production mode.
ENV NODE_ENV=production

# PORT specifies the port on which the Express backend listens.
ENV PORT=5000

# Step 8: Document the port used by the backend application.
# This does not automatically publish the port to the host machine.
EXPOSE 5000

# Step 9: Switch from the root user to the non-root node user.
# This improves container security.
USER node

# Step 10: Define the command that starts the backend application.
# This executes the "start" script from backend/package.json.
CMD ["npm", "start"]

