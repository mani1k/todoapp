# Blog Manager

Ye project ek full-stack blog manager hai jisme React frontend aur Express + MongoDB backend dono include hain.

## Final URL

- Frontend web app: `http://localhost:5173`
- Backend API: `http://localhost:5001`
- Kombine link (frontend automatically backend se connect karta hai): `http://localhost:5173`

> Note: Frontend proxy ke through backend ko `/api` path par access karta hai, isliye app use karne ke liye sirf `http://localhost:5173` open karo.

## Setup kaise karein

1. Node.js aur npm install karein.
2. MongoDB local machine par chalaayein.
   - macOS par agar Homebrew installed hai, toh ye command chalayein:
     ```bash
     brew services start mongodb/brew/mongodb-community
     ```
   - Agar MongoDB already installed nahi hai, toh pehle usko install karein.
3. Project dependencies install karein:

```bash
npm install
```

4. Agar custom MongoDB URI use karna ho, toh root mein `.env` file banao:

```bash
MONGODB_URI="mongodb+srv://manikgupta10jan_db_user:w6FclDW4LSBc5USu@manik.qlycuzm.mongodb.net/blog-manager?retryWrites=true&w=majority&appName=Manik"
```

> Agar `bad auth` error aaye, toh Atlas mein Database Access se user password fir se reset karo aur current IP address add karo.

5. App start karo:

```bash
npm run start
```

6. Agar pehle se sample blogs add nahi kiye hain, toh ek baar seed script chalayen:

```bash
npm run seed
```

7. Browser mein open karo:

```bash
http://localhost:5173
```

> Agar port `5173` pehle se use ho raha ho, toh Vite automatically next available port par chalega, jaise `5174`. Use browser mein khol sakte ho.

## Available scripts

- `npm install` - dependencies install karega
- `npm run dev` - sirf frontend development server chalata hai
- `npm run server` - backend server chalata hai
- `npm run start` - frontend aur backend dono ek saath chalata hai

## Project files aur unki functionality

### `package.json`
- Dependencies aur run scripts define karta hai.
- `start` script `concurrently` use karke backend (`http://localhost:5000`) aur frontend (`http://localhost:5173`) ek saath chalaata hai.

### `vite.config.js`
- Vite configuration file hai.
- Isme frontend ko proxy ke through backend `/api` requests bhejne ke liye setup kiya gaya hai.

### `index.html`
- React app ka entry HTML file.
- Yaha se `src/main.jsx` load hota hai.

### `src/main.jsx`
- React root component ko browser mein render karta hai.

### `src/App.jsx`
- Poora frontend UI yahi bana hai.
- Features:
  - Blog create karna
  - Blog list dekhna
  - Blog edit karna
  - Blog delete karna
  - Search aur filter functionality
  - Validation aur error handling
  - Responsive design mobile aur desktop ke liye
- Backend se data `axios` ke through `/api/blogs` par fetch aur modify karta hai.

### `src/styles.css`
- Pure responsive styling yahi define hai.
- Grid, buttons, modals, cards aur mobile layout ko clean look deti hai.

### `server/index.js`
- Express backend entry point.
- MongoDB se connect karta hai.
- REST API routes provide karta hai:
  - `GET /api/blogs` - sab blogs laata hai
  - `POST /api/blogs` - naya blog create karta hai
  - `PUT /api/blogs/:id` - blog update karta hai
  - `DELETE /api/blogs/:id` - blog delete karta hai
- Simple validation aur error handling implement ki gayi hai.

### `server/models/Blog.js`
- Mongoose schema model hai.
- Blog fields: `title`, `author`, `summary`, `content`, `tags` aur timestamps.

### `.github/copilot-instructions.md`
- Repository ke liye Copilot specific instructions store karta hai.

### `.gitignore`
- Node modules aur build files ignore karta hai.

## Backend API endpoints

- `GET /api/blogs` - saare blogs return karega
- `POST /api/blogs` - naya blog create karega
- `PUT /api/blogs/:id` - existing blog update karega
- `DELETE /api/blogs/:id` - blog delete karega

## Troubleshooting

- Agar `http://localhost:5173` kaam nahi karta, toh pehle `npm install` aur `npm run start` command chalake dekho.
- Agar `npm` command nahi milti, toh Node.js install karo.
- Agar backend MongoDB se connect nahi ho raha, toh MongoDB service start karo ya `.env` mein sahi `MONGODB_URI` set karo.

## Summary

Ye app React UI aur Express/Mongo backend dono ko combine karta hai. Frontend serve karta hai `http://localhost:5173` par, aur backend API `http://localhost:5000` par available hai. Aapko web app use karne ke liye sirf `http://localhost:5173` open karna hai.
