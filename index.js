// Import Express and create app
const express = require('express');
const app = express();
const path = require('path');

// Enable static file serving
app.use(express.static(path.join(__dirname, 'public')));

// Import body-parser
const bodyParser = require('body-parser');

// Configure body-parser for JSON and URL encoding
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

// Import and configure express-session
const session = require('express-session');
app.use(session({
  secret: 'keyboard cat',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // set to true if using https
}));

// Define port
const port = process.env.PORT || 3000;

// Import mongoose
const mongoose = require('mongoose');

// Import passport
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;

// Initialize Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Connect to MongoDB using Mongoose
mongoose.connect('mongodb://localhost/MyDatabase', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('Connected to MongoDB');
}).catch(err => {
  console.log('MongoDB connection error:', err);
});

// Define Schema
const userSchema = new mongoose.Schema({
  username: String,
  password: String
});

// Import passport-local-mongoose
const passportLocalMongoose = require('passport-local-mongoose');

// Plug it into schema
userSchema.plugin(passportLocalMongoose);

// Create model (UserDetails)
const UserDetails = mongoose.model('UserDetails', userSchema);

// Configure Passport strategy
passport.use(new LocalStrategy(UserDetails.authenticate()));

// Configure session handling
passport.serializeUser(UserDetails.serializeUser());
passport.deserializeUser(UserDetails.deserializeUser());

// Import connect-ensure-login
const connectEnsureLogin = require('connect-ensure-login');

// ==================== Authentication Routes ====================

// POST /login - Authenticate user
app.post('/login', passport.authenticate('local', {
  successRedirect: '/',
  failureRedirect: '/login?error=true'
}));

// GET /login - Serve login HTML page
app.get('/login', (req, res) => {
  const error = req.query.error ? 'Invalid credentials' : '';
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Login</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 50px; }
        .container { max-width: 400px; margin: 0 auto; }
        input { display: block; margin: 10px 0; padding: 8px; width: 100%; }
        button { padding: 10px; background-color: #007bff; color: white; border: none; cursor: pointer; width: 100%; }
        button:hover { background-color: #0056b3; }
        .error { color: red; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Login</h1>
        ${error ? `<div class="error">${error}</div>` : ''}
        <form method="post" action="/login">
          <input type="text" name="username" placeholder="Username" required>
          <input type="password" name="password" placeholder="Password" required>
          <button type="submit">Login</button>
        </form>
        <p>Don't have an account? <a href="/register">Register here</a></p>
      </div>
    </body>
    </html>
  `);
});

// GET /register - Serve register HTML page
app.get('/register', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Register</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 50px; }
        .container { max-width: 400px; margin: 0 auto; }
        input { display: block; margin: 10px 0; padding: 8px; width: 100%; }
        button { padding: 10px; background-color: #28a745; color: white; border: none; cursor: pointer; width: 100%; }
        button:hover { background-color: #218838; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Register</h1>
        <form method="post" action="/register">
          <input type="text" name="username" placeholder="Username" required>
          <input type="password" name="password" placeholder="Password" required>
          <button type="submit">Register</button>
        </form>
        <p>Already have an account? <a href="/login">Login here</a></p>
      </div>
    </body>
    </html>
  `);
});

// POST /register - Register new user
app.post('/register', (req, res) => {
  UserDetails.register(new UserDetails({ username: req.body.username }), req.body.password, (err, user) => {
    if (err) {
      return res.send(`Error registering user: ${err.message}. <a href="/register">Try again</a>`);
    }
    passport.authenticate('local')(req, res, () => {
      res.redirect('/');
    });
  });
});

// GET / - Protected route (requires login)
app.get('/', connectEnsureLogin.ensureLoggedIn(), (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Home</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 50px; }
        .container { max-width: 600px; margin: 0 auto; }
        button { padding: 10px 20px; background-color: #dc3545; color: white; border: none; cursor: pointer; }
        button:hover { background-color: #c82333; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Welcome, ${req.user.username}!</h1>
        <p>You are successfully logged in.</p>
        <a href="/private"><button>View Private Page</button></a>
        <a href="/user"><button>View User Data</button></a>
        <a href="/logout"><button>Logout</button></a>
      </div>
    </body>
    </html>
  `);
});

// GET /private - Another protected route
app.get('/private', connectEnsureLogin.ensureLoggedIn(), (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Private</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 50px; }
        .container { max-width: 600px; margin: 0 auto; }
        button { padding: 10px 20px; background-color: #007bff; color: white; border: none; cursor: pointer; }
        button:hover { background-color: #0056b3; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Private Page</h1>
        <p>This page is only accessible to logged-in users.</p>
        <p>Current user: <strong>${req.user.username}</strong></p>
        <a href="/"><button>Back to Home</button></a>
        <a href="/logout"><button>Logout</button></a>
      </div>
    </body>
    </html>
  `);
});

// GET /user - Returns current logged-in user data
app.get('/user', connectEnsureLogin.ensureLoggedIn(), (req, res) => {
  res.json({
    message: 'Current logged-in user',
    user: {
      id: req.user._id,
      username: req.user.username
    }
  });
});

// GET /logout - Logs user out
app.get('/logout', (req, res) => {
  req.logout((err) => {
    if (err) { return next(err); }
    res.redirect('/login');
  });
});

// Start the server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
