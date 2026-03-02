# 🔗 BITESPEED IDENTITY RECONCILIATION API

This project implements the **Bitespeed Backend Task: Identity Reconciliation**, which focuses on linking customer identities across multiple purchases using shared email addresses and phone numbers.

The goal is to design a backend service that intelligently merges and tracks contacts while maintaining a primary-secondary relationship structure.

---

## 📌 Project Overview

The objective of this project is to:

- Identify customers using either **email** or **phoneNumber**
- Link multiple contact records belonging to the same person
- Maintain a single **primary contact**
- Convert newer primaries into **secondary contacts** when needed
- Consolidate and return all linked contact information
- Deploy the service publicly for API access

---

## 🌍 Live Deployment

🚀 **Live API Endpoint:**

```
https://bitespeed-identity-hbkk.onrender.com/identify
```

⚠️ Method: `POST`  
⚠️ Content-Type: `application/json`

---

## 🛠 Tools & Technologies

- 🟢 **Node.js** (Runtime)
- 🌐 **Express.js** (Backend Framework)
- 🐘 **PostgreSQL (Neon Cloud)** (Database)
- 🗄 **Sequelize ORM** (Database Management)
- 🔐 **dotenv** (Environment Variables)
- ☁️ **Render** (Deployment)

---

## 🔍 API Specification

### Endpoint

```
POST /identify
```

### Request Body

```json
{
  "email": "string (optional)",
  "phoneNumber": "string (optional)"
}
```

At least one of `email` or `phoneNumber` must be provided.

---

### Sample Request

```json
{
  "email": "george@hillvalley.edu",
  "phoneNumber": "919191"
}
```

---

### Sample Response

```json
{
  "contact": {
    "primaryContatctId": 1,
    "emails": [
      "george@hillvalley.edu",
      "biffsucks@hillvalley.edu"
    ],
    "phoneNumbers": [
      "919191",
      "717171"
    ],
    "secondaryContactIds": [27]
  }
}
```

---

## 🔗 Identity Linking Logic

The system follows these rules:

- 🟢 If no existing contact is found → Create a **new primary contact**
- 🔵 If email or phone matches an existing contact → Link as **secondary**
- 🔁 If multiple primary contacts get connected → Convert newer primary to **secondary**
- 📌 The oldest contact always remains the **primary**

---

## 🧠 Core Design Decisions

- 🕒 **Oldest record is primary** — Ensures deterministic merging
- 🔗 **Email OR phone matching** — Flexible identity linking
- 🗄 **Cloud PostgreSQL (Neon)** — Required for production deployment
- 🔐 **Environment Variables for secrets** — No credentials exposed in repository
- ☁️ **Render deployment** — Public API endpoint for testing

---

## 🗂 Project Structure

```
bitespeed-identity/
│
├── src/
│   ├── config/
│   │   └── database.js
│   ├── models/
│   │   └── Contact.js
│   ├── controllers/
│   │   └── identifyController.js
│   ├── routes/
│   │   └── identifyRoutes.js
│   └── server.js
│
├── .env
├── .gitignore
└── package.json
```

---

## 🔐 Environment Variables

The following envionment variables are required:

```
DATABASE_URL= my_neon_postgresql_connection_string
PORT=10000
```

---

## 🧪 Testing

### Using Postman

1. Method: `POST`
2. URL:

```
https://bitespeed-identity-hbkk.onrender.com/identify
```

3. Body → raw → JSON

```json
{
  "email": "test@hillvalley.edu",
  "phoneNumber": "123456"
}
```

---

## 🚀 Deployment Details

- Hosted on: **Render**
- Database: **Neon PostgreSQL**
- SSL Enabled for secure DB connection
- Uses environment variables for production safety

---

## ⏳ Trade-offs

Due to scope limitations:

- ❌ No authentication
- ❌ No soft delete logic implemented
- ❌ No automated unit tests
- ❌ No rate limiting
- ❌ No caching layer

Focus was kept on:

- ✔ Correct identity reconciliation
- ✔ Accurate primary-secondary merging
- ✔ Production-safe deployment
- ✔ Clean and maintainable structure

---

## 🎯 Prioritized Goals

- ✔ Correct linking logic
- ✔ Deterministic primary selection
- ✔ Secure cloud deployment
- ✔ Clear and minimal API contract
- ✔ Real-world production setup

---

## 📌 Conclusion

This project demonstrates a **production-ready backend service** capable of:

- Linking multiple identities
- Managing relational data safely
- Handling real-world merge cases
- Running on a live public endpoint

The system can be easily extended in the future with:

- Authentication
- Soft delete handling
- Unit testing
- Rate limiting
- Logging & monitoring
- Frontend integration

---

## 👨‍💻 Author

Ravi Tiwari  
Full Stack Developer

---
