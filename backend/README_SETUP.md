# Backend Setup Instructions

## Error Fixes

### 1. Port Already in Use (EADDRINUSE)

If you get the error: `Error: listen EADDRINUSE: address already in use :::5000`

**Solutions:**

**Option 1: Kill the process using port 5000 (Windows)**
```bash
# Find the process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace <PID> with the number from above)
taskkill /PID <PID> /F
```

**Option 2: Use a different port**
- Create or edit `.env` file in the backend folder
- Add: `PORT=5001`
- Restart the server

**Option 3: Find and close the other Node.js terminal/process**
- Check other terminal windows
- Close any running Node.js servers

### 2. MongoDB Deprecated Warnings

Fixed! The deprecated warnings for `useNewUrlParser` and `useUnifiedTopology` have been removed from the database configuration.

## Creating the First Super Admin

### Method 1: Using npm script (Recommended)
```bash
cd backend
npm run create-admin
```

This will create a super admin with default credentials:
- **Email**: admin@admin.com
- **Password**: admin123
- **Name**: Super Admin

### Method 2: Using command line arguments
```bash
cd backend
node scripts/createSuperAdmin.js "Admin Name" "admin@example.com" "securepassword123"
```

### Method 3: Using environment variables
Create a `.env` file in the `backend` folder with:
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000
SUPER_ADMIN_NAME=Super Admin
SUPER_ADMIN_EMAIL=admin@admin.com
SUPER_ADMIN_PASSWORD=admin123
```

Then run:
```bash
npm run create-admin
```

## Important Notes

1. **Change the default password** after first login!
2. The super admin email must be unique
3. If a super admin already exists, the script will notify you
4. Make sure MongoDB is running before creating the admin

## Server Start

After fixing the port issue:
```bash
cd backend
npm start
```

The server should start on `http://localhost:5000`

