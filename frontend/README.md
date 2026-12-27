# Frontend

Frontend folder containing Next.js app. It serves as the web portal for all users of the system.

## Usage

```bash
npm run dev
```

## Configuration

Create a `.env` file using variables from `.env.example` file.

## Folder Structure

```text
frontend/
├── src/app/
  ├── (auth)/
  ├── admin/
  ├── change-password/
  ├── components/
  ├── context/
  ├── dashboard/
  ├── history/
  ├── land/
  ├── lib/
  ├── transfers/
  ├── globals.css
  ├── layout.tsx
  ├── page.tsx
├── package.json
└── README.md
```

## Testing

```bash
npm run test:frontend
```