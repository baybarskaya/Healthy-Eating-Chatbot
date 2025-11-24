🍎 Healthy Eating Chatbot

This is a Django-based chatbot that chats with users about healthy eating. It evaluates responses and gives scores across five main categories. Powered by OpenAI’s LLM, it offers natural, role-playing style conversations.

✨ Features
* Natural Conversations: The chatbot uses OpenAI GPT to chat with users in a role-playing style.
* Smart Scoring: User responses are scored from 0-100 across five different categories.
* Live Chat Interface: Modern, responsive design focused on smooth user experience.
* Data Tracking: All chat sessions and messages are safely stored in PostgreSQL.
* Category-Based Analysis: Tracks user responses in these areas:
    - Fruits & Vegetables
    - Hydration
    - Balanced Meals
    - Processed Foods
    - Meal Timing
Professional UI: Clean, Bootstrap-based design for easy navigation.
Session Management: Each chat has a unique ID to track conversations easily.

🛠️ Technologies
* Backend: Django 5.0.3
* API: Django REST Framework
* Database: PostgreSQL
* AI: OpenAI API
* Frontend: Bootstrap 5, HTML5, CSS3, JavaScript
* Python: 3.12+

📋 Prerequisites
Make sure you have the following installed before running the project:
* Python 3.12 or higher
* PostgreSQL 12 or higher
* pip (Python package manager)
* Git

## 🚀 Installation & Setup

### Step 1: Clone the Repository
### Step 2: Create Virtual Environment
### Step 3: Install requirements.txt
### Step 4: Set Up PostgreSQL Database
1. **Create PostgreSQL Database**:
```bash
CREATE DATABASE healthy_chatbot;
```
2. **Note your PostgreSQL credentials**:
   - Database name: `healthy_chatbot` (or your choice)
   - Username: `postgres` (or your PostgreSQL username)
   - Password: Your PostgreSQL password
   - Host: `localhost` (usually)
   - Port: `5432` (default)

### Step 5: Configure Environment Variables

1. **Create `.env` file** in the project root:

2. **Add the following content to `.env`**:

```env
# Django Settings
SECRET_KEY=your-secret-key-here-change-in-production
DEBUG=True

# PostgreSQL Database Configuration
DB_NAME=healthy_chatbot
DB_USER=postgres
DB_PASSWORD=your-postgres-password((`get_random_secret_key()`))
DB_HOST=localhost
DB_PORT=5432
# OpenAI API Key
OPENAI_API_KEY=your-openai-api-key-here
```
### Step 6: Run Database Migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### Step 7: Collect Static Files

```bash
python manage.py collectstatic --noinput
```

## 🎮 Running the Application

### Start the Development Server

```bash
python manage.py runserver
```

The application will be available at: **http://127.0.0.1:8000/**

### Access Points

- **Chat Interface**: http://127.0.0.1:8000/
- **Admin Panel**: http://127.0.0.1:8000/admin/
- **API Endpoints**: 
  - Create Session: `POST /api/ai/session/create/`
  - Send Message: `POST /api/ai/chat/`
  - Get Score: `GET /api/ai/score/<session_id>/`

## 📁 Project Structure

```
healthy_chatbot/
├── ai/                          # Main application
│   ├── models.py               # Database models (ChatSession, Message)
│   ├── views.py                # API and frontend views
│   ├── urls.py                 # URL routing
│   ├── serializers.py          # DRF serializers
│   ├── admin.py                # Admin panel configuration
│   ├── services/               # Business logic
│   │   ├── chat_manager.py    # Chat session management
│   │   ├── llm_service.py     # OpenAI integration
│   │   └── score_service.py   # Scoring algorithm
│   └── utils/
│       └── keywords.py         # Keyword definitions
├── chatbot/                    # Django project settings
│   ├── settings.py            # Main settings
│   ├── urls.py                # Root URL configuration
│   └── wsgi.py                # WSGI configuration
├── templates/                  # HTML templates
│   └── ai/
│       ├── layouts/
│       │   ├── app.html       # Base layout
│       │   └── partials/
│       │       ├── _footer.html
│       │       └── _preloader.html
│       └── views/
│           └── chat.html      # Chat interface
├── static/                     # Static files (CSS, JS, images)
│   └── ai/
│       ├── css/
│       │   └── chat.css      # Chat-specific styles
│       └── js/
│           └── chat.js       # Chat functionality
├── manage.py                   # Django management script
├── requirements.txt            # Python dependencies
├── .env                        # Environment variables (create this)
└── README.md                   # This file
```

### Database Configuration

The project uses PostgreSQL. Make sure your `.env` file has the correct database credentials:

```env
DB_NAME=healthy_chatbot
DB_USER=postgres
DB_PASSWORD=your-password
DB_HOST=localhost
DB_PORT=5432
```


## 📝 API Documentation

### Create Session
- **Endpoint**: `POST /api/ai/session/create/`
- **Response**: `{"id": "<uuid>", "created_at": "...", "finished": false}`

### Send Message
- **Endpoint**: `POST /api/ai/chat/`
- **Body**: `{"message": "text", "session_id": "<uuid>"}` (session_id optional)
- **Response**: `{"session_id": "<uuid>", "reply": "text", "finished": false}`

### Get Score
- **Endpoint**: `GET /api/ai/score/<session_id>/`
- **Response**: `{"session_id": "<uuid>", "score": 43, "per_category": {...}, "raw_hits": {...}}`

## 🎯 Scoring System

The chatbot evaluates responses based on keyword detection:

- **Fruits & Vegetables**: Detects mentions of fruits, vegetables, variety, colors
- **Hydration**: Tracks water intake, hydration habits
- **Balanced Meals**: Identifies protein, carbs, fats, balanced meal discussions
- **Processed Foods**: Monitors awareness of processed foods, additives
- **Meal Timing**: Tracks breakfast, lunch, dinner, regular eating patterns

Each category contributes equally to the final score (0-100).

## 👨‍💻 Developer
Designed & Developed by [Erkan Kaya](http://www.linkedin.com/in/erkankayasoft) - 2025

