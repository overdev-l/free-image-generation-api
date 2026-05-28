# ✨ Free AI Image Generation API for New API ⚡

<div align="center">

![GitHub stars](https://img.shields.io/github/stars/saurav-z/free-image-generation-api?style=social)
![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers-orange.svg)
![AI](https://img.shields.io/badge/AI-Stable%20Diffusion-purple.svg)

**🚀 Deploy your own OpenAI-compatible Cloudflare Workers AI image API in minutes!**

</div>

This project lets you deploy your own **OpenAI-compatible image generation API** using Cloudflare Workers AI. It works with New API and other clients that call `/v1/images/generations`.

## ✨ Features
- 🆓 Uses the Cloudflare Workers AI free daily Neurons allocation
- ⚡ **Lightning-fast** image generation from text prompts
- 🛠️ **Easy to deploy** - no coding experience required
- 🔒 **Secure** with API key authentication
- 🎯 OpenAI-compatible `/v1/images/generations` endpoint

---

## 🚀 How It Works
- 📤 You deploy a Cloudflare Worker using the provided `worker.js` file
- 🌐 The Worker exposes an OpenAI-compatible image generation endpoint
- 🔐 You authenticate using your own API key
- 🤖 The Worker uses Cloudflare Workers AI to generate images

---

## 📋 Setup Instructions

### 1. 🌟 Get a Cloudflare Account
- Sign up at [Cloudflare](https://dash.cloudflare.com/sign-up) if you don't have one

### 2. ⚡ Create a New Worker
- Go to the [Cloudflare Workers dashboard](https://dash.cloudflare.com/workers)
- Click **"Create application"** 🎯
- Choose **"Create Worker"** 
- Give it a name like `free-image-generation-api` 📝
- Click **"Deploy"** to create a Hello World worker 🚀

### 3. 🔧 Replace the Worker Code
- In the worker editor, replace the default Hello World code with the `worker.js` code from this repo 📄
- Click **"Save and Deploy"** ✅

### 4. 🔑 Set Up Environment Variables
- In your worker dashboard, go to **"Settings"** > **"Variables"** ⚙️
- Under **"Environment Variables"**, click **"Add variable"** ➕
- Name: `API_KEY` 🏷️
- Value: `your-secret-api-key` (replace with a strong secret key) 🔒
- Click **"Save and Deploy"** 💾

Optional:
- Name: `MODEL`
- Value: `@cf/black-forest-labs/flux-1-schnell`

If `MODEL` is not set, the Worker uses `@cf/black-forest-labs/flux-1-schnell`.

### 5. 🤖 Enable Workers AI
- In the Cloudflare dashboard, go to **"Workers & Pages"** > **"AI"** 🧠
- Enable Workers AI for your account (free tier is enough) 🆓

### 6. 🔗 Add AI Binding to Your Worker
- Go back to your worker's dashboard
- Click on **"Settings"** > **"Variables"** ⚙️
- Scroll down to **"Service bindings"** section
- Click **"Add binding"** ➕
- Variable name: `AI` 🏷️
- Service: Select **"Workers AI"** from dropdown 🤖
- Click **"Save and Deploy"** ✅

> ⚠️ **Important:** Without this AI binding, your worker won't be able to access Cloudflare's AI models!

### 7. 🌐 Get Your Worker URL
- Your worker will be available at: `https://<your-worker-name>.<your-subdomain>.workers.dev` 🔗
- You can find the exact URL in your worker's dashboard 📍

---

## 🎯 Usage

### 🖥️ OpenAI-Compatible cURL Example
```bash
curl -X POST https://<your-worker-name>.<your-subdomain>.workers.dev/v1/images/generations \
  -H "Authorization: Bearer your-secret-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "@cf/black-forest-labs/flux-1-schnell",
    "prompt": "A cute robot cooking breakfast",
    "response_format": "b64_json"
  }'
```

### 🔁 New API Setup

Add a channel in New API:
- Type: `OpenAI` / OpenAI-compatible
- Base URL: `https://<your-worker-name>.<your-subdomain>.workers.dev`
- API Key: `your-secret-api-key`
- Model: `@cf/black-forest-labs/flux-1-schnell`

New API will call:

```text
POST https://<your-worker-name>.<your-subdomain>.workers.dev/v1/images/generations
```

### 🖼️ Raw Image cURL Example
```bash
curl -X POST https://<your-worker-name>.<your-subdomain>.workers.dev \
  -H "Authorization: Bearer your-secret-api-key" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "A cute robot cooking breakfast"}' \
  --output image.jpg
```

### 🌐 JavaScript Example
```js
const res = await fetch("https://<your-worker-name>.<your-subdomain>.workers.dev", {
  method: "POST",
  headers: {
    "Authorization": "Bearer your-secret-api-key",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ prompt: "A futuristic city in the clouds" }),
});
const blob = await res.blob();
const img = document.createElement("img");
img.src = URL.createObjectURL(blob);
img.style.height = "500px";
document.body.appendChild(img);
```

---

## 📝 Notes
- 🆓 **Free Tier:** Cloudflare Workers AI includes a daily free Neurons allocation. See [Cloudflare pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) for details.
- 🎨 **Models:** You can set `MODEL` or pass `model` in the request body. The default is `@cf/black-forest-labs/flux-1-schnell`. Other Cloudflare text-to-image models can work too when their Workers AI binding accepts the forwarded image parameters and returns image data.
- 📦 **Response format:** The OpenAI-compatible endpoint returns `b64_json` by default. If `response_format` is `url`, it returns a data URL.
- 🔒 **Security:** Keep your API key secret. Rotate it if needed.

---

## 📄 License
MIT License ⭐

---

<div align="center">

**⭐ Star this repo if it helped you! ⭐**

</div>
