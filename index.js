import env from "dotenv";
import express from "express";
import connectPgSimple from "connect-pg-simple";
import bodyParser from "body-parser";
import { Client, Pool } from "pg";
import bcrypt from "bcrypt";
import passport from "passport";
import { Strategy } from "passport-google-oauth2";
import session from "express-session";
import GoogleStrategy from "passport-google-oauth2";

env.config();
const app = express();
const port = 4000;
const saltRounds = 10;
const PgSession = connectPgSimple(session);

app.use(
  session({
    store: new PgSession({
      pool,
      createTableIfMissing: true, // creates the "session" table for you
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 10 },
  }),
);

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use(passport.initialize());
app.use(passport.session());

const pool = new Pool({
  user: process.env.PG_USER,
  host: process.env.PG_HOST,
  database: process.env.PG_DATABASE,
  password: process.env.PG_PASSWORD,
  port: process.env.PG_PORT,
});

app.get("/", (req, res) => {
  res.render("landingpage.ejs");
});

app.get("/login", (req, res) => {
  res.render("login.ejs");
});

app.get("/register", (req, res) => {
  res.render("register.ejs");
});

app.post("/dashboard", (req, res) => {
  res.render("dashboard.ejs");
});

app.listen(port, () => {
  console.log(`app is listening at port ${port}`);
});
