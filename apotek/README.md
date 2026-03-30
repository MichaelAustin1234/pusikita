# Apotek Service (Pharmacy)

This is the pharmacy service for the Puskita healthcare management system. It allows pharmacists to manage medicines and prescriptions.

## Features

- Manage medicine inventory
- View prescriptions from doctors
- Approve or reject prescriptions
- Update medicine stock automatically when prescriptions are approved
- Authentication system for pharmacists

## Prerequisites

- Node.js 14 or later
- MySQL
- Doctor service running on port 5002

## Getting Started

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Set up the database:

```bash
# Create the database and tables
mysql -u root -p < database.sql
```

4. Run the development server:

```bash
npm run dev
```

5. Open [http://localhost:5003](http://localhost:5003) with your browser.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new pharmacist
- `POST /api/auth/login` - Login a pharmacist
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user info

### Medicines
- `GET /api/medicines` - Get all medicines
- `POST /api/medicines` - Create a new medicine
- `GET /api/medicines/:id` - Get a medicine by ID
- `PUT /api/medicines/:id` - Update a medicine
- `DELETE /api/medicines/:id` - Delete a medicine

### Prescriptions
- `GET /api/prescriptions` - Get all prescriptions
- `GET /api/prescriptions/:id` - Get a prescription by ID
- `GET /api/prescriptions/:id/items` - Get prescription items
- `POST /api/prescriptions/:id/approve` - Approve a prescription
- `POST /api/prescriptions/:id/reject` - Reject a prescription

## Default User

The database is seeded with a default pharmacist user:

- Username: apoteker
- Password: admin123

## Integration with Doctor Service

This pharmacy service integrates with the doctor service to:

1. Fetch prescriptions created by doctors
2. Update prescription status (approved/rejected)
3. Update medicine stocks when prescriptions are approved

## License

[MIT](https://choosealicense.com/licenses/mit/)
