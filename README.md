# RoadEye Camera App

A React-based mobile camera streaming application designed to work with the Accident Prediction system.

## ✨ Features
- **Mobile Camera Access**: Uses `getUserMedia` with auto-focus on the rear camera.
- **Real-time Streaming**: Sends frames as JPEG blobs to a configurable backend.
- **Latency & FPS Tracking**: Live statistics built-in.
- **Dark Mode UI**: Premium aesthetic designed for mobile screens.

## 🚀 How to Run Locally
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the dev server:
   ```bash
   npm run dev
   ```

## 🌍 How to Deploy to Netlify
1. Initialize a Git repository:
   ```bash
   git init
   ```
2. Create a new repo on GitHub and push the code:
   ```bash
   git add .
   git commit -m "feat: initial camera app"
   git remote add origin YOUR_REPO_URL
   git push -u origin main
   ```
3. Connect your GitHub repo to **Netlify**:
   - Build Command: `npm run build`
   - Publish directory: `dist`

## 🔗 Connecting to Backend
Once deployed, open the app on your phone and enter your **ngrok** or **localtunnel** URL in the "Backend URL" field (e.g., `https://your-tunnel.loca.lt`).
