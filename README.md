# Employee Management System - Backend

This is the backend API for the Employee Management System, built with Node.js, Express, and MongoDB (using Mongoose). It follows the MVC (Model-View-Controller) architecture.

---

## 🚀 Deployment to Render

To deploy this backend as a **Web Service** on Render:

1. **Create Repository**: Initialize a Git repository in this folder, commit all files, and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial backend commit"
   # link and push to your GitHub repo
   ```
2. **Create Render Service**: Go to Render, click **New +**, select **Web Service**, and link your GitHub repository.
3. **Configure Settings**:
   * **Name**: `ems-backend` (or custom name)
   * **Language**: `Node`
   * **Branch**: `main` (or `master`)
   * **Build Command**: `npm install`
   * **Start Command**: `npm start`
4. **Environment Variables**: Click **Advanced** and add:
   * `PORT`: `5001` (or Render will default one)
   * `NODE_ENV`: `production`
   * `MONGODB_URI`: Connect to your **MongoDB Atlas** connection string (e.g., `mongodb+srv://...`).
     * *Note: If `MONGODB_URI` is not provided or fails to connect, the server automatically falls back to an in-memory JSON file mock database to prevent crashes, though data will not persist across service restarts.*

---

## 💻 Local Execution

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create/edit `.env` file:
   ```env
   PORT=5001
   MONGODB_URI=mongodb://127.0.0.1:27017/ems
   NODE_ENV=development
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *The server runs at `http://localhost:5001`.*
