# Expense Tracker — Backend Setup (MySQL)

## 1. MySQL database banayein
```sql
CREATE DATABASE ExpenseTracker;
```

## 2. `.env` file update karein
`backend/.env` mein apna MySQL username/password daalein:
```
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost/ExpenseTracker
```

## 3. Dependencies install karein
```
cd backend
pip install -r requirements.txt
```

## 4. Server chalayein
```
uvicorn app:app --reload
```
Pehli baar chalane par saare tables (users, transactions, budgets, goals, categories) khud-ba-khud ban jayenge.

Server `http://127.0.0.1:8000` par chalega. Docs yahan milenge: `http://127.0.0.1:8000/docs`

## 5. Frontend
`login.htm`, `register.html`, ya koi bhi `.html`/`.htm` file browser mein kholein (ya Live Server use karein). Sabhi API calls `http://127.0.0.1:8000` par jaati hain — ye `auth.js` file mein `API_BASE_URL` variable se set hota hai, chahein to badal sakte hain.

## Kaise kaam karta hai
- **Register/Login** → `POST /auth/register`, `POST /auth/login`. Login response mein JWT token milta hai jo browser ke `localStorage` mein save hota hai.
- **Remember me** → checkbox check karne par token 30 din ke liye valid banta hai (warna 60 minute). Token khud expire hone par `auth.js` use hata deta hai — user ko phir se login karna padega.
- **Data persistence** → transactions, budgets, goals, aur categories sab MySQL mein save hote hain, user ke `user_id` se linked. Jab bhi user login kare (chahe kisi bhi device se, agar same account ho), uska poora data wapas dikhega.
- Har protected page (`home.htm`, `budget.html`, `goals.html`, etc.) load hote hi `requireAuth()` check karta hai — agar signed in nahi hai to `login.htm` par bhej deta hai.
