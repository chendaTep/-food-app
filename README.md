# Food Ordering Website

A food ordering web system for our course assignment. Customers browse restaurants, view menus, add food to a cart, place an order, and pay (mock payment).

| Layer | Tool |
|---|---|
| Frontend | React (Vite) |
| Backend | FastAPI (Python) |
| Database | MySQL |

## The 8 modules

1. Authentication
2. User Profile
3. Restaurant Management
4. Menu / Food Items
5. Search & Filter
6. Shopping Cart
7. Order Management
8. Payment (mock)

Read the Team Guide document first if you have not yet. It explains how the pieces fit together.

---

## 1. Install these first (once per computer)

- Git
- Python 3.10 or newer
- Node.js 20 or newer (includes npm)
- MySQL Server and MySQL Workbench
- VS Code (recommended)

Check your versions:

```
git --version
python --version
node --version
npm --version
```

On Mac or Linux, use `python3` if `python` does not work.

---

## 2. Clone the project

```
git clone <REPO_URL>
cd food-app
```

Replace `<REPO_URL>` with the GitHub link from the project lead.

---

## 3. Set up the database

1. Open MySQL Workbench and connect to your local server.
2. Run this to create an empty database:

```sql
CREATE DATABASE food_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Everyone uses the same database name (`food_app`). Each person has their own copy on their own computer.

---

## 4. Set up and run the backend

Open a terminal in the `food-app` folder.

```
cd backend
```

Create and activate a virtual environment:

```
# Windows
python -m venv venv
venv\Scripts\activate

# Mac / Linux
python3 -m venv venv
source venv/bin/activate
```

You should see `(venv)` at the start of your terminal line. Then install the packages:

```
pip install -r requirements.txt
```

Create your own `.env` file by copying the example:

```
# Windows
copy .env.example .env

# Mac / Linux
cp .env.example .env
```

Open `.env` and put in your own MySQL username and password:

```
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/food_app
SECRET_KEY=change-this-to-a-long-random-string
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
FRONTEND_URL=http://localhost:5173
```

Never push `.env` to GitHub. It is already listed in `.gitignore`.

Start the backend (always from inside the `backend` folder):

```
uvicorn app.main:app --reload
```

Check that it works by opening http://localhost:8000/docs in your browser. You should see the API test page.

---

## 5. Set up and run the frontend

Open a second terminal (keep the backend running in the first one).

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

You need both terminals running at the same time: backend on port 8000, frontend on port 5173.

---

## 6. Project structure

```
food-app/
  backend/
    app/
      main.py          starts the app, adds routers, CORS
      database.py      MySQL connection
      core/            config, security (hash, JWT), dependencies
      models/          database tables as Python classes
      schemas/         shape of JSON going in and out
      routers/         endpoints, one file per module
    requirements.txt
    .env.example
  frontend/
    src/
      api/             functions that call the backend
      context/         login and cart state shared across pages
      components/      shared pieces (Navbar, ProtectedRoute...)
      features/        one folder per module (auth, cart, menu...)
      App.jsx          page routes
```

One module equals one router file in the backend and one feature folder in the frontend.

---

## 7. Daily Git workflow

Never work directly on `main`.

```
git checkout main
git pull
git checkout -b feature/your-task-name
```

Work, then save your changes:

```
git add .
git commit -m "Short clear message about what you did"
git push -u origin feature/your-task-name
```

Then open a Pull Request on GitHub. The project lead reviews and merges it.

Rules:

1. Pull the latest `main` before starting new work.
2. One branch per task, named like `feature/cart` or `fix/login-bug`.
3. Commit small and often.
4. Do not edit another person's module without telling them.
5. If you add a new package, update `requirements.txt` (backend) with `pip freeze > requirements.txt`, or just run `npm install package-name` (frontend, it updates `package.json` by itself), and tell the team to reinstall.

---

## 8. Who does what

| Person | Modules owned |
|---|---|
| Chenda (lead) | Foundation, 1 Authentication |
| Sathya | 3 Restaurant Management, 5 Search & Filter |
| Chetra | 4 Menu / Food Items,  |
| Manut | 6 Shopping Cart, 8 Payment |
| Pheng | 7 Order Management |
| Lymeng| 2 User Profile|

---

## 9. Common problems

| Problem | Fix |
|---|---|
| `uvicorn` is not recognized | Your virtual environment is not active. Activate it again (step 4). |
| `ModuleNotFoundError: No module named 'app'` | You are not inside the `backend` folder. Run `uvicorn` from `backend`. |
| Cannot connect to MySQL | Check MySQL is running, and that the username, password, and database name in `.env` are correct. |
| CORS error in the browser console | The backend must allow `http://localhost:5173`. Check the CORS settings in `main.py`. |
| Port already in use | Another program is using it. Close it, or start with `--port 8001`. |
| Frontend shows a blank page | Open the browser console (F12) and read the red error. Most are a wrong import or a typo. |
| After `git pull` something breaks | Run `pip install -r requirements.txt` and `npm install` again, in case someone added a package. |