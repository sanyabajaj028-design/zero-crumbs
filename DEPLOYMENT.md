# Zero Crumbs: Deployment Guide & Checklist 🚀

Getting your **Food Waste Reduction Platform** live on the internet requires three main steps: configuring taking your database to the cloud, hosting the Node.js backend, and serving your React frontend.

Follow this checklist precisely to deploy your application.

## 1. 🗄️ Database: MongoDB Atlas Setup

Since your local MongoDB won't be accessible by a cloud server, you need a hosted cluster.

- [ ] Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free account.
- [ ] Deploy a **Free Tier (M0) Cluster** (AWS/GCP/Azure region closest to your users).
- [ ] Under **Database Access**, create a new database user:
  - Username: `zerocrumbs_admin`
  - Password: (Auto-generate a secure one and copy it!)
- [ ] Under **Network Access**, add an IP Address: `0.0.0.0/0` (This allows your backend host to connect).
- [ ] Click **Connect > Connect your application** and copy the Connection String URI.

*Your URI should look like: `mongodb+srv://zerocrumbs_admin:<password>@cluster0...`*

---

## 2. ⚙️ Backend: Render (or Railway) Deployment

We recommend [Render.com](https://render.com) for hosting Node.js + Socket.io apps easily for free.

- [ ] Push your entire `backend` and `frontend` codebase to a **GitHub Repository**.
- [ ] Create an account on Render and click **New > Web Service**.
- [ ] Connect your GitHub account and select your `zero crumbs` repository.
- [ ] **Configure the Build:**
  - Build Command: `cd backend && npm install`
  - Start Command: `cd backend && node server.js`
- [ ] **Environment Variables:** Add the following securely into the Render Dashboard:
  - `MONGO_URI` = *(Paste the Atlas Connection URI you copied, replacing `<password>`)*
  - `JWT_SECRET` = *(Generate a random long string, e.g. `z3r0_CrUmbS_sEcReT_99!`)*
  - `NODE_ENV` = `production`
- [ ] Click **Deploy**. Render will allocate a URL (e.g. `https://zero-crumbs-backend.onrender.com`).
- [ ] **Verify:** Go to that URL in your browser. You should see `"Food Waste Reduction API is running"`.

---

## 3. 📱 Frontend: Vercel Deployment

Vercel is the fastest and most optimized hosting for Vite React applications.

- [ ] Create a free account on [Vercel](https://vercel.com).
- [ ] Click **Add New > Project** and import the same GitHub repository.
- [ ] **Configure the Build:**
  - Framework Preset: `Vite`
  - Root Directory: `frontend`
- [ ] **Environment Variables:**
  - `VITE_API_URL` = *(Paste your newly deployed Render Backend URL)*
  - `VITE_GOOGLE_MAPS_API_KEY` = *(Optional: Paste your Google Cloud Maps API key here)*
- [ ] Click **Deploy**. Vercel will build your `dist` folder and launch the site.

---

## 4. 🔗 Final Wire-up

By default, your frontend Axios/Fetch requests might be hardcoded to `http://localhost:5000`. You must ensure your frontend uses your dynamic environment variable to hit the cloud server!

**How to fix:** At the top of your `axios` or Socket io setup, define the base URL using Vite's env standard:

```javascript
// Example API Config
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Example Socket.io Connection
import { io } from 'socket.io-client';
const socket = io(API_URL);
```

## Deployment Complete! 🎉
Once these steps are complete, your platform is officially capable of capturing, routing, and mitigating real-world college food waste globally!
