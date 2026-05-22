# Banking API

A Node.js banking REST API with JWT authentication, MongoDB, and ledger-based transactions.

## Features
- User registration and login
- Account creation
- Fund initiation (system to user)
- User to user transfers
- Account balance

## Tech Stack
- Node.js, Express
- MongoDB, Mongoose
- JWT Authentication
- Nodemailer

## Setup
1. Clone the repo
2. Run `npm install`
3. Create `.env` file with your config
4. Run `npm run dev`

## Environment Variables
```
PORT=3000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
```