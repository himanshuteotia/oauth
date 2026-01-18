
# Minimal Google OAuth Backend (Node.js)

![How it works](image.png)


This repository contains a **minimal, backend-first Google OAuth implementation** using Node.js.

The goal is simple:

* Use Google only to **verify user identity**
* Issue **your own JWT** after login
* Protect APIs and data using **your internal user ID**

No Passport.js. 

---

## What this project does

* Redirects users to Google for login
* Handles OAuth callback securely on the backend
* Maps Google users to internal users
* Issues a JWT owned by your backend
* Uses JWT to access user-specific APIs

Google is used **once** per login. After that, your backend is fully in control.

---

## Mental model (important)

* Google proves **who the user is**
* Your backend decides **whether to accept that identity**
* Your backend issues **its own token**
* All authorization is based on **your user ID**, not Google’s

If you remember only one thing, remember this.

---

## Tech stack

* Node.js
* Express
* Google OAuth 2.0 (Authorization Code Flow)
* JSON Web Tokens (JWT)
* dotenv

---

## Project structure

```
.
├── .env
├── server.js
├── package.json
└── README.md
```

---

## Environment variables

Create a `.env` file in the project root:

```
PORT=8080

GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxxx
GOOGLE_REDIRECT_URI=http://localhost:8080/auth/google/callback

JWT_SECRET=super-secret-key
```

Important:

* `.env` must be in the root folder
* Restart the server after changes

---

## Google OAuth setup

In Google Cloud Console:

1. Create a project
2. Configure OAuth consent screen (External)
3. Create OAuth Client ID (Web application)
4. Add redirect URI:

```
http://localhost:8080/auth/google/callback
```

You will receive:

* Client ID
* Client Secret

These go into `.env`.

---

## Installation

```
npm install
```

---

## Running the server

```
node server.js
```

Server will start on:

```
http://localhost:8080
```

---

## OAuth flow (step by step)

1. User opens:

   ```
   GET /auth/google
   ```

2. Backend redirects user to Google login

3. Google authenticates user and redirects back:

   ```
   GET /auth/google/callback?code=...
   ```

4. Backend:

   * Exchanges code for Google token
   * Fetches Google user info
   * Creates or finds internal user
   * Issues its own JWT

5. Backend responds with:

```json
{
  "message": "Login successful",
  "token": "<JWT>",
  "user": {
    "id": "internal-user-id",
    "email": "user@email.com",
    "name": "User Name"
  }
}
```

OAuth is now finished.

---

## Authentication vs Authorization

**Authentication**

* Done by Google
* Happens once

**Authorization**

* Done by your backend
* Happens on every request
* Based on JWT verification

Google is never called again after login.

---

## Using the JWT

Send the token in every protected request:

```
Authorization: Bearer <JWT>
```

Example:

```
GET /me
```

Response:

```json
{
  "userId": "internal-user-id",
  "data": "This data belongs to this user"
}
```

---

## User identity model (important)

Do NOT use Google’s ID as your primary key.

Correct model:

```
User
- id            (your internal ID)
- email
- name
- provider      ("google")
- providerId    (Google sub)
```

JWT payload contains:

```
{ userId: <internal user id> }
```

This keeps your system flexible and future-proof.

---

## Common mistakes to avoid

* Trusting `userId` sent from frontend
* Storing Google access tokens
* Calling Google on every request
* Using Google ID as primary user ID
* Skipping JWT verification

---

## Why this design works

* Stateless and scalable
* Provider-independent
* Easy to add GitHub / Apple / SSO later
* Clear trust boundaries
* Production-grade pattern

---

## Next improvements (optional)

* Persist users in a real database
* Store JWT in HTTP-only cookies
* Add refresh tokens
* Add logout and token revocation
* Add multiple OAuth providers

---

## Summary

Google verifies identity.
Your backend owns authentication state.
Your backend controls authorization.

That separation is the foundation of secure systems.
