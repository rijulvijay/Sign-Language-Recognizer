# 🤟 Sign Language Recognizer

An AI-powered real-time Sign Language Recognizer that translates hand gestures into text and speech using a webcam. The application aims to improve communication accessibility for people who use sign language by providing instant gesture recognition, sentence generation, text-to-speech, and multilingual translation.

---

## 🚀 Features

- 🎥 Real-time hand tracking using MediaPipe Hands
- ✋ Recognizes multiple sign language gestures
- 📝 Converts gestures into readable text
- 🔊 Text-to-Speech (TTS) support
- 🌍 Multi-language translation
- 📖 Sentence generation from recognized gestures
- 📚 Gesture history
- 🚨 Emergency gesture detection
- 📱 Responsive and modern UI

---

## 🛠️ Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS

### Backend
- Express.js
- Node.js

### AI & Computer Vision
- MediaPipe Hands

### Other Technologies
- Web Speech API
- MyMemory Translation API
- pnpm Workspaces

---

## 📂 Project Structure

```
.
├── artifacts/
│   ├── sign-language-recognizer/
│   └── api-server/
├── lib/
├── package.json
├── pnpm-workspace.yaml
└── README.md
```

---

## ⚙️ Installation

Clone the repository

```bash
git clone https://github.com/your-username/sign-language-recognizer.git
```

Go to the project directory

```bash
cd sign-language-recognizer
```

Install dependencies

```bash
pnpm install
```

---

## ▶️ Running the Project

Start the frontend

```bash
pnpm --filter @workspace/sign-language-recognizer run dev
```

Start the backend

```bash
pnpm --filter @workspace/api-server run dev
```

---

## 📸 Application Workflow

1. Open the application.
2. Allow camera permissions.
3. The webcam captures hand movements.
4. MediaPipe detects hand landmarks.
5. Gestures are recognized.
6. Recognized gestures are converted into text.
7. Text can be spoken using Text-to-Speech.
8. The generated sentence can also be translated into different languages.

---

## 📈 Future Improvements

- Deep Learning based gesture recognition
- Larger sign language vocabulary
- Continuous sentence prediction
- Mobile application
- Offline recognition support
- User authentication and profiles

---

## 🎯 Applications

- Accessibility for hearing and speech impaired individuals
- Educational institutions
- Public service centers
- Hospitals
- Customer support
- Smart communication systems

---

## 🤝 Contributing

Contributions are welcome.

1. Fork the repository
2. Create your feature branch

```bash
git checkout -b feature-name
```

3. Commit your changes

```bash
git commit -m "Add new feature"
```

4. Push to the branch

```bash
git push origin feature-name
```

5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Rijul Vijay**

B.Tech Artificial Intelligence & Machine Learning  
JECRC University, Jaipur

---

⭐ If you found this project useful, don't forget to **Star** the repository.
