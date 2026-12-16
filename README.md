# Inventory-app
an app for keeping track of your stocks, records and general inventory flow. 
# ShopHelp Inventory Management

ShopHelp is a responsive inventory management web app for organizing stock, customers, orders, purchases, and business settings.

## Current status

The app includes responsive pages for the dashboard, inventory, orders, purchase orders, reports, support, and account settings.

**Some parts of the app still use mock data.** Some buttons and actions are design placeholders and are not yet connected to database operations. The README should be updated as those features become functional.

## Built with

- Node.js
- Express
- EJS
- PostgreSQL
- Passport for authentication
- Cloudinary and Multer for profile photo uploads
- HTML and CSS

## Getting started

### Requirements

- Node.js and npm
- PostgreSQL
- Google OAuth credentials for Google sign-in
- Cloudinary credentials for profile photo uploads

### Install dependencies

```bash
npm install
```

### Configure environment variables

Create a `.env` file in the project root and provide the values used by the app:

```env
PG_USER=
PG_HOST=
PG_DATABASE=
PG_PASSWORD=
PG_PORT=

SESSION_SECRET=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
BASE_URL=http://localhost:3000

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Keep `.env` private. Do not commit passwords, OAuth secrets, or API keys to GitHub.

Make sure the PostgreSQL database contains the tables and columns expected by the app.

### Run the app

```bash
node index.js
```

Then open [http://localhost:3000](http://localhost:3000).

## Development notes

- The app uses PostgreSQL-backed sessions.
- Some screens currently display sample values while the database and business logic are being built.
- Replace mock data and connect placeholder actions as development continues.
