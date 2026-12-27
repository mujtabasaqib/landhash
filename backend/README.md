# Backend

Backend folder containing Express server. Contains API endpoints, JWT authentication functionality and database schema. Serves as the gateway for all requests from frontend and mobile application. The backend also connects to blockchain node and serves as the custodian for wallet management on behalf of users. 

## Usage

```bash
npm run dev
```

## Configuration

Create a `.env` file using variables from `.env.example` file.

## ERD

![ERD](../samples/ERD-diagram.png)

## Folder Structure

```text
backend/
├── src/
  ├── controllers/
  ├── lib/
  ├── middleware/
  ├── routes/
  ├── scripts/
  ├── services/
  ├── types/
  ├── app.ts
  ├── server.ts
├── prisma/
  ├── schema.prisma
├── data/
  ├── sample-fards/
  ├── user-records.csv 
├── tests/
├── package.json
└── README.md
```

## Testing

```bash
npm run test:backend
```