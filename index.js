import env from "dotenv";
import express from "express";
import connectPgSimple from "connect-pg-simple";
import bodyParser from "body-parser";
import { Client, Pool } from "pg";
import bcrypt from "bcrypt";
import passport from "passport";
import { Strategy } from "passport-local";
import session from "express-session";
import GoogleStrategy from "passport-google-oauth2";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";

env.config();
const app = express();
const port = 3000;
const saltRounds = 10;
const pool = new Pool({
  user: process.env.PG_USER,
  host: process.env.PG_HOST,
  database: process.env.PG_DATABASE,
  password: process.env.PG_PASSWORD,
  port: process.env.PG_PORT,
});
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
    rolling: true, //resets timeout session after every click, unless user doesnt click before maxAge reaches
    cookie: { maxAge: 1000 * 60 * 60 * 3 },
  }),
);

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use(passport.initialize());
app.use(passport.session());

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({
  storage: multer.memoryStorage(), // hold in memory, not on disk
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith("image/")),
});

function uploadToCloudinary(buffer) {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: "avatars" }, (err, result) => {
        if (err) reject(err);
        else resolve(result);
      })
      .end(buffer);
  });
}

app.get("/", (req, res) => {
  res.render("landingpage.ejs");
});

app.get("/login", (req, res) => {
  res.render("login.ejs");
});

app.get("/register", (req, res) => {
  res.render("register.ejs");
});

app.get("/dashboard", (req, res) => {
  console.log(req.user);
  if (req.isAuthenticated()) {
    res.render("dashboard.ejs", { user: req.user });
  } else {
    res.redirect("/login");
  }
});

app.get("/profile", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("profile.ejs", { user: req.user });
  } else {
    res.redirect("/login");
  }
});

app.get("/settings", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("settings.ejs");
  } else {
    res.redirect("/login");
  }
});

app.get("/business", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("business.ejs");
  } else {
    res.redirect("/login");
  }
});
app.get("/inventory-defaults", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("inventory-defaults.ejs");
  } else {
    res.redirect("/login");
  }
});

app.get("/categories-suppliers", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("categories.ejs");
  } else {
    res.redirect("/login");
  }
});

app.get("/notifications", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("notifications.ejs");
  } else {
    res.redirect("/login");
  }
});

app.get("/data-backups", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("data-backups.ejs");
  } else {
    res.redirect("/login");
  }
});

app.get("/team-roles", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("team-roles.ejs");
  } else {
    res.redirect("/login");
  }
});

app.get("/security", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("security.ejs");
  } else {
    res.redirect("/login");
  }
});

app.get("/appearance", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("appearance.ejs");
  } else {
    res.redirect("/login");
  }
});

app.get("/new-order", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("new-order.ejs");
  } else {
    res.redirect("/login");
  }
});
app.get("/view-order-detail/:orderId", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("view order detail.ejs", {
      orderId: req.params.orderId,
      status: req.query.status,
      paymentStatus: req.query.payment,
      progressStep: req.query.step,
    });
  } else {
    res.redirect("/login");
  }
});
app.get("/record-payment/:orderId", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("record_payment.ejs", {
      orderId: req.params.orderId,
      customerName: req.query.customer || "Customer D",
      amountDue: req.query.amountDue || "87,000",
      status: req.query.status || "Processing",
      paymentStatus: req.query.payment || "Unpaid",
      progressStep: req.query.step || "1",
    });
  } else {
    res.redirect("/login");
  }
});
app.get("/orders", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("orders.ejs");
  } else {
    res.redirect("/login");
  }
});
app.get("/purchases", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("purchases.ejs");
  } else {
    res.redirect("/login");
  }
});
app.get("/view-purchase-order/:poId", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("view purchase order detail.ejs", {
      poId: req.params.poId,
      status: req.query.status || "Draft",
      paymentStatus: req.query.payment || "Unpaid",
      progressStep: req.query.step || "0",
      supplierName: req.query.supplier || "Supplier A",
      supplierEmail: req.query.email || "suppliera@example.com",
      expectedDate: req.query.expected || "Dec 9, 2026",
      totalAmount: req.query.total || "480,000",
      paidAmount: req.query.paid || "0",
      paymentMethod: req.query.method || "Bank transfer",
    });
  } else {
    res.redirect("/login");
  }
});
app.get("/receive-stock/:poId", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("receive stock.ejs", {
      poId: req.params.poId,
      status: req.query.status || "Draft",
      paymentStatus: req.query.payment || "Unpaid",
      progressStep: req.query.step || "0",
      supplierName: req.query.supplier || "Supplier A",
      supplierEmail: req.query.email || "suppliera@example.com",
      expectedDate: req.query.expected || "Dec 9, 2026",
      totalAmount: req.query.total || "480,000",
      paidAmount: req.query.paid || "0",
      paymentMethod: req.query.method || "Bank transfer",
    });
  } else {
    res.redirect("/login");
  }
});
app.get("/new-purchase-order", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("new-purchase-order.ejs");
  } else {
    res.redirect("/login");
  }
});
app.get("/support", (req, res) => {
  if (req.isAuthenticated()) {
    const supportTabs = ["help", "tickets", "contact"];
    const activeTab = supportTabs.includes(req.query.tab)
      ? req.query.tab
      : "help";
    res.render("support.ejs", { activePage: "support", activeTab });
  } else {
    res.redirect("/login");
  }
});
app.get("/reports", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("reporting.ejs");
  } else {
    res.redirect("/login");
  }
});
app.get("/sales-report", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("sales-report.ejs");
  } else {
    res.redirect("/login");
  }
});
app.get("/stock-report", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("stock-report.ejs");
  } else {
    res.redirect("/login");
  }
});
app.get("/export", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("export.ejs", {
      selectedReport: req.query.report || "overview",
    });
  } else {
    res.redirect("/login");
  }
});
app.get("/inventory", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("inventory.ejs");
  } else {
    res.redirect("/login");
  }
});

app.get("/addItem", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("addItem.ejs");
  } else {
    res.redirect("/login");
  }
});

app.get("/view/:productId", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("view.ejs", { productId: req.params.productId });
  } else {
    res.redirect("/login");
  }
});
app.get("/adjuststock/:productId", (req, res) => {
  if (req.isAuthenticated()) {
    res.render("adjuststock.ejs", { productId: req.params.productId });
  } else {
    res.redirect("/login");
  }
});
app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] }),
);

app.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    successRedirect: "/dashboard",
    failureRedirect: "/login",
  }),
);

app.get("/logout", (req, res) => {
  req.logout((err) => {
    if (err) console.log(err);
    res.redirect("/login");
  });
});

// app.post(
//   "/login",
//   passport.authenticate("local", {
//     successRedirect: "/dashboard",
//     failureRedirect: "/login",
//   }),
// );

app.post("/upload", upload.single("photo"), async (req, res) => {
  if (req.isAuthenticated()) {
    if (req.file) {
      try {
        const result = await uploadToCloudinary(req.file.buffer);
        console.log(result.secure_url);
        const uploadImage_url = await pool.query(
          "UPDATE users SET image_url=$1 WHERE id=$2 RETURNING *",
          [result.secure_url, req.user.id],
        );
        //req.user = uploadImage_url.rows[0];
        res.redirect("/profile");
        console.log(req.user);
      } catch (err) {
        console.error("failed to upload:", err);
        res.status(500).send("upload failed please try again");
      }
    } else {
      res.status(400).send("please choose an image (max 5 MB).");
    }
    const uploadUsername = await pool.query(
      "UPDATE users SET username=$1 WHERE id=$2 RETURNING *",
      [req.body.profileName, req.user.id],
    );
    const uploadEmail = await pool.query(
      "UPDATE users SET new_email=$1 WHERE id=$2 RETURNING *",
      [req.body.profileEmail, req.user.id],
    );
    console.log(req.body.profileName);
  } else {
    res.redirect("/logIn");
  }
});

app.post("/login", (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      return res.render("login.ejs", { error: info.message });
    }
    req.logIn(user, (err) => {
      if (err) return next(res.render("login.ejs", { error: info.message }));
      return res.redirect("/dashboard");
    });
  })(req, res, next);
});

app.post("/register", async (req, res) => {
  const email = req.body.email;
  const password = req.body.password;

  try {
    const checkRegisterInfo = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email],
    );

    if (checkRegisterInfo.rows.length > 0) {
      res.redirect("/login");
    } else {
      bcrypt.hash(password, saltRounds, async (err, hash) => {
        if (err) {
          console.error("Err hashing password", err);
        } else {
          const insertRegisterDetail = await pool.query(
            "INSERT INTO users (email, password) VALUES ($1, $2) RETURNING *",
            [email, hash],
          );
          const user = insertRegisterDetail.rows[0];
          req.login(user, (err) => {
            console.log("success");
            res.redirect("/dashboard");
          });
        }
      });
    }
  } catch (err) {
    console.log(err);
  }
});

passport.use(
  "local",
  new Strategy(async function verify(email, password, cb) {
    try {
      const checkLoginInput = await pool.query(
        "SELECT * FROM users WHERE email=$1",
        [email],
      );
      if (checkLoginInput.rows.length > 0) {
        const user = checkLoginInput.rows[0];
        const storedHashedPassword = user.password;
        bcrypt.compare(password, storedHashedPassword, (err, valid) => {
          if (err) {
            //err with password check
            console.error("Error with password:", err);
            return cb(err);
          } else {
            if (valid) {
              //if pass password check
              return cb(null, user);
            } else {
              //if fail password check
              return cb(null, false, { message: "wrong password!" });
            }
          }
        });
      } else {
        return cb(null, false, { message: "user doesn't exist, try again!" });
      }
    } catch (err) {
      console.log(err);
    }
  }),
);

passport.use(
  "google",
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${process.env.BASE_URL}/auth/google/callback`,
      userprofileURL: "https://www.googleapis.com/oauth2/v1/certs",
    },
    async (accessToken, refreshToken, profile, cb) => {
      console.log(profile);
      try {
        const verifyGoogleUser = await pool.query(
          "SELECT * FROM users WHERE email = $1",
          [profile.email],
        );
        if (verifyGoogleUser.rows.length === 0) {
          const insertGoogleUser = await pool.query(
            "INSERT INTO users (email, password) VALUES ($1, $2) RETURNING *",
            [profile.email, "google"],
          );
          return cb(null, insertGoogleUser.rows[0]);
        } else {
          // Already an old user
          return cb(null, verifyGoogleUser.rows[0]);
          console.log(verifyGoogleUser.rows[0]);
        }
      } catch (err) {
        return cb(err);
      }
    },
  ),
);

passport.serializeUser((user, cb) => {
  cb(null, user.id);
});

passport.deserializeUser(async (id, cb) => {
  try {
    const result = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
    cb(null, result.rows[0]);
  } catch (err) {
    cb(err);
  }
});

app.listen(port, () => {
  console.log(`app is listening at port ${port}`);
});
