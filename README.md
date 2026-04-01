# 🚀 Chat Bot – Full Stack AI Application

A full-stack chatbot application built using **React (Frontend)** and **FastAPI (Backend)**, integrated with AI capabilities (Groq / LLM).  
This project demonstrates real-time communication between frontend and backend along with scalable API design.

---

## 📌 Features

- 💬 Interactive chatbot interface
- ⚡ FastAPI-based high-performance backend
- ⚛️ Modern React frontend (Vite)
- 🔗 REST API integration
- 🔐 Secure environment variable handling
- 📄 Auto-generated API documentation (Swagger)

---

## 🛠️ Tech Stack

**Frontend**
- React (Vite)
- JavaScript / CSS

**Backend**
- FastAPI
- Python
- Uvicorn

**AI Integration**
- Groq API / LLM (if enabled)

---

## 📁 Project Structure


chat-bot/
├── frontend/ # React application
├── backend/ # FastAPI backend
├── README.md
└── .gitignore


---

## ⚙️ Prerequisites

Ensure you have the following installed:

- Node.js (v16 or higher)
- Python (3.8 or higher)
- pip
- Git

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Santhosh0289/chat-bot.git
cd chat-bot
⚙️ Backend Setup (FastAPI)
cd backend
python -m venv venv
Activate Virtual Environment

Windows

venv\Scripts\activate

Mac/Linux

source venv/bin/activate
Install Dependencies
pip install -r requirements.txt
Configure Environment Variables

Create a .env file inside the backend/ directory:

GROQ_API_KEY=your_api_key_here

⚠️ Do not commit .env files to GitHub.

Run Backend Server
uvicorn main:app --reload
Backend URL: http://127.0.0.1:8000
API Docs: http://127.0.0.1:8000/docs
🎨 Frontend Setup (React)
cd frontend
npm install
npm start
Frontend URL: http://localhost:3000
🔗 API Integration

Ensure frontend API requests point to:

http://127.0.0.1:8000

Example:

axios.get("http://127.0.0.1:8000/api");
📦 Build for Production
cd frontend
npm run build
❗ Best Practices
Never expose API keys publicly
Use .env for sensitive data
Keep dependencies updated
Follow modular code structure
🛠️ Common Issues

Port already in use

npm start -- --port 3001

Missing dependencies

npm install
pip install -r requirements.txt
📄 License

This project is intended for educational and demonstration purposes.

👨‍💻 Author

Santhosh
GitHub: https://github.com/Santhosh0289
