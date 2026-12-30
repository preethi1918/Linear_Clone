# 🚀 Linear Clone

### ✨ A Modern Project Management & Issue Tracking Platform

A Linear-inspired project management application built using **React, TypeScript, and Firebase**. Designed to simplify project organization, issue tracking, and team collaboration through a clean, intuitive, and responsive interface.

> 🏆 **Hackathon Project | Team TriNex | haX.baby Clone Hackathon**

---

## 🌟 Overview

Linear Clone is a project management platform inspired by Linear that helps teams organize their workflow, manage projects, track issues, and monitor progress from a centralized workspace.

Our goal is to create a seamless project management experience with a minimal interface, efficient workflows, and real-time data synchronization.

## ✨ Key Features

- 🔐 **User Authentication** – Secure sign-up, login, and account management.
- 🏢 **Workspace Management** – Organize projects and collaborate within workspaces.
- 📁 **Project Management** – Create, update, and manage projects.
- 🎯 **Issue Tracking** – Create issues, assign priorities, and track progress.
- 📊 **Kanban Board** – Visualize tasks across different workflow stages.
- 📋 **List View** – Manage issues through a structured list.
- ⚡ **Real-Time Updates** – Synchronize application data using Firebase.
- 🔍 **Search & Filtering** – Quickly find projects and issues.
- 📱 **Responsive Design** – Optimized for desktop, tablet, and mobile devices.
- ⚙️ **User Settings** – Manage application preferences.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| ⚛️ React | Frontend development |
| 📘 TypeScript | Type-safe development |
| ⚡ Vite | Development and build tool |
| 🎨 Tailwind CSS | Styling and responsive UI |
| 🔥 Firebase Authentication | User authentication |
| ☁️ Cloud Firestore | Database and real-time updates |
| 🧭 React Router | Application navigation |
| 🎨 Lucide React | Icons |
| 🐙 Git & GitHub | Version control |

## 📂 Project Structure

```text
linear-clone/
├── 📁 public/
├── 📁 src/
│   ├── 📁 assets/
│   ├── 📁 components/
│   ├── 📁 pages/
│   ├── 📁 layouts/
│   ├── 📁 hooks/
│   ├── 📁 context/
│   ├── 📁 services/
│   ├── 📁 config/
│   ├── 📁 types/
│   ├── 📁 utils/
│   ├── 📄 App.tsx
│   └── 📄 main.tsx
├── 📄 .env.example
├── 📄 package.json
├── 📄 tsconfig.json
└── 📄 README.md
```

## ⚙️ Getting Started

Follow these steps to run the project locally.

### 📌 Prerequisites

- Node.js (LTS version)
- npm
- Git
- Firebase account

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
```

### 2️⃣ Navigate to the Project

```bash
cd YOUR_REPOSITORY
```

### 3️⃣ Install Dependencies

```bash
npm install
```

### 4️⃣ Configure Firebase

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable Firebase Authentication.
3. Configure Cloud Firestore.
4. Register your web application.
5. Add your Firebase configuration to a `.env` file.

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

🔒 **Security Note:** Never commit private credentials or sensitive configuration files to GitHub.

### 5️⃣ Run the Development Server

```bash
npm run dev
```

🌐 Open the local URL displayed in your terminal.

### 6️⃣ Build for Production

```bash
npm run build
```

## 🏗️ Application Architecture

The application follows a modular, component-based architecture.

- 🎨 **UI Layer:** React components and responsive layouts.
- 🧭 **Routing Layer:** React Router for application navigation.
- 🔄 **State Layer:** Shared application state and data synchronization.
- 🔥 **Service Layer:** Firebase authentication and Firestore operations.
- ☁️ **Database Layer:** Cloud Firestore for application data storage.

## 🔐 Security

- 🔑 Firebase Authentication for user identity management.
- 🛡️ Firestore Security Rules for data access control.
- 👥 Workspace-based access management.
- 🔒 Environment variables for application configuration.

## 👥 Team TriNex

| Member | Role | GitHub |
|---|---|---|
| Preethi R | 👩‍💻 Team Lead & Developer | [GitHub](https://github.com/preethi1918) |
| Team Member 2 | 💻 Developer | Add GitHub URL |
| Team Member 3 | 💻 Developer | Add GitHub URL |

## 🏆 Hackathon

Developed as part of the **haX.baby Clone Hackathon**.

💡 This is an independent implementation inspired by Linear. It is not affiliated with or endorsed by Linear.

## 🔮 Future Enhancements

- ⌨️ Advanced keyboard shortcuts
- 🔔 Real-time team notifications
- 📅 Activity timeline
- 🔍 Advanced issue filtering and sorting
- ♿ Improved accessibility
- 📱 Enhanced mobile experience

## 📜 License

This project is developed for educational and hackathon purposes.

---

### 💙 Built with passion by Team TriNex

**Turning ideas into efficient workflows! 🚀**
