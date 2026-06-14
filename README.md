# AuthApp - Node.js Authentication System

A complete authentication system built with Express, MongoDB, and Passport.js.

## Project Setup Complete ✓

### Dependencies Installed:
- **express** - Web framework
- **body-parser** - Middleware for parsing JSON/form data
- **express-session** - Session management
- **passport** - Authentication middleware
- **mongoose** - MongoDB object modeling
- **passport-local-mongoose** - Plugin for user authentication
- **connect-ensure-login** - Route protection middleware

### Files Created:
- `index.js` - Main server file with all configuration
- `public/` - Static files directory

## Running the Application

### Step 1: Start MongoDB
Open a terminal and run:
```bash
mongod
```

In another terminal, connect to MongoDB:
```bash
mongo
```

Create the database:
```bash
use MyDatabase
```

### Step 2: Run the Server
From the project root:
```bash
node index.js
```

You should see: `Server is running on http://localhost:3000`

### Step 3: Open in Browser
Navigate to: `http://localhost:3000`

## Features

### Authentication Flow:
1. **Register** - Create a new account at `/register`
2. **Login** - Authenticate at `/login`
3. **Home** - Protected route showing welcome message
4. **Private** - Another protected route
5. **User Data** - JSON endpoint returning logged-in user info
6. **Logout** - Clear session and redirect to login

### Routes:
- `GET /login` - Login page
- `POST /login` - Authenticate user
- `GET /register` - Registration page
- `POST /register` - Create new user
- `GET /` - Home (protected)
- `GET /private` - Private page (protected)
- `GET /user` - User data JSON (protected)
- `GET /logout` - Logout and redirect to login

### Security Features:
- Password hashing with passport-local-mongoose
- Session-based authentication
- CSRF protection via passport
- Protected routes with connect-ensure-login
- Secure cookie storage

## Database Schema

**Users Collection:**
- `username` - String
- `password` - String (hashed by passport-local-mongoose)
- Automatic `_id` and timestamps

## Configuration

Default settings in `index.js`:
- **Port:** 3000 (or process.env.PORT)
- **Database:** `mongodb://localhost/MyDatabase`
- **Session Secret:** 'keyboard cat' (change in production)

## Next Steps

1. Start MongoDB with `mongod`
2. Run `node index.js`
3. Visit `http://localhost:3000`
4. Register a new account
5. Login and explore protected routes

## Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running with `mongod`
- Check the database URL is correct

**Passport Authentication Issues:**
- Clear browser cookies and try again
- Check username/password are correct in database

**Port Already in Use:**
- Run on different port: `PORT=5000 node index.js`

## Development Notes

- The app uses local authentication strategy
- Sessions are stored in-memory (use connect-mongo for production)
- Static files should be placed in the `public/` directory
- For production, use HTTPS and change session secret

---

Built with Express.js, MongoDB, and Passport.js
