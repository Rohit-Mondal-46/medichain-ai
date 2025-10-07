# MediChain AI 🏥

MediChain AI is a decentralized healthcare platform that combines blockchain technology with artificial intelligence to create a secure, efficient, and intelligent healthcare management system.

---

## Features 🌟

- **Multi-Role Authentication System**
  - Patient authentication via blockchain
  - Doctor registration and authentication with MongoDB
  - Admin management through smart contracts

- **AI-Powered Features**
  - **Intelligent Chatbot for Medical Assistance**  
    Provides instant, AI-driven medical guidance and answers to patient queries, reducing wait times and improving accessibility.
  - **Sentiment Analysis for Patient Interactions**  
    Analyzes patient conversations to detect emotional tone (e.g., stress, anxiety, positivity) and provide empathetic, context-aware responses.
  - **Real-Time Medical Data Processing**  
    Processes health data from wearables, IoT devices, or manual inputs to generate live insights, predictive alerts, and personalized recommendations.
  - **Real-Time Symptom Checker**  
    Enables patients to input symptoms and receive AI-driven preliminary assessments, helping in faster triage and better self-care awareness.

- **Blockchain Integration**
  - **Secure Patient Data Storage**  
    Ensures that sensitive medical records are stored securely, encrypted, and only accessible with patient consent.
  - **Immutable Medical Records**  
    Guarantees data integrity by preventing tampering or unauthorized modifications of healthcare records.
  - **Insurance Provide**  
    Integrates blockchain-based insurance services, enabling transparent policy management, claim processing, and fraud prevention.
  - **Smart Contract-Based Access Control**  
    Uses Ethereum smart contracts to manage permissions, ensuring doctors, patients, and admins interact with data in a transparent and auditable way.

---

## Demo 🎥

### 📺 YouTube Walkthrough  
[![MediChain AI Demo](https://img.youtube.com/vi/Pr536BiB9_s/0.jpg)](https://www.youtube.com/watch?v=Pr536BiB9_s)

---

### 🔗 Inline Embed (for GitHub Pages/Docs/Other Markdown Renderers)

<iframe width="560" height="315" src="https://www.youtube.com/embed/Pr536BiB9_s" 
title="MediChain AI Demo" frameborder="0" 
allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
allowfullscreen></iframe>

---

## Tech Stack 💻

### Frontend
- React.js
- Vite
- TailwindCSS
- Framer Motion
- TensorFlow.js
- Web3.js

### Backend
- Node.js
- Express.js
- MongoDB
- Smart Contracts (Solidity)
- Hugging Face API
- Twilio API
- Nodemailer

---

## Getting Started 🚀

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- MetaMask wallet
- Ethereum development environment (Hardhat/Truffle)

### Installation

1. Clone the repository
```bash
git clone https://github.com/Assistance26/Medichain-AI.git
cd medichain-ai
cd Frontend
npm install
cd ../Backend
npm install

```

# Backend/.env
MONGODB_URI=
HUGGINGFACE_API_KEY=
TWILIO_ACCOUNT_SID=
TWILIO_API_KEY=
TWILIO_API_SECRET=
EMAIL_USER=
EMAIL_PASS=

# Frontend/.env
VITE_BACKEND_URL=http://localhost:5000


```bash
# Terminal 1 - Frontend
cd Frontend
npm run dev

# Terminal 2 - Backend
cd Backend
npm run dev
```

Project Structure 📁 

```markdown
Medichain/
├── Frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
├── Backend/
│   ├── Connectivity/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── server.js
│   └── package.json
├── package-lock.json
├── .gitignore
└── README.md
