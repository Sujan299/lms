# How to Fix Errors and Create Super Admin

## 🔴 Error Analysis (Lines 18-66 from your terminal)

### Error 1: MongoDB Deprecated Warnings (Lines 19-22)
**Issue:** `useNewUrlParser` and `useUnifiedTopology` are deprecated
**Status:** ✅ **FIXED** - Removed from `backend/config/database.js`

### Error 2: Port Already in Use (Line 27)
**Issue:** `EADDRINUSE: address already in use :::5000`
**Meaning:** Another process is using port 5000

**Solutions:**

#### Option 1: Kill the Process (Windows PowerShell)
```powershell
# Find the process ID (PID)
netstat -ano | findstr :5000

# Kill the process (replace <PID> with the number from above)
taskkill /PID <PID> /F
```

#### Option 2: Use Different Port
1. Create `backend/.env` file:
   ```env
   PORT=5001
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key
   ```
2. Restart server

#### Option 3: Find and Close Other Node.js Process
- Check other terminal windows
- Close any running `node` or `nodemon` processes

**Status:** ✅ **FIXED** - Added error handler with helpful messages in `backend/server.js`

---

## 👑 Super Admin Management

### If Super Admin Already Exists (Lines 204-206)

When you see:
```
⚠️  Super admin already exists!
Existing admin email: sujan4321@gmail.com
```

**You have these options:**

#### Option 1: Use Existing Admin ✅ (Recommended)
Just login with the existing credentials:
- URL: http://localhost:5173/superadmin/login
- Email: `sujan4321@gmail.com`
- Password: *(your existing password)*

#### Option 2: Delete Existing Admin
```bash
cd backend
npm run delete-admin sujan4321@gmail.com
```
Then create a new one:
```bash
npm run create-admin
```

#### Option 3: Update Password
```bash
cd backend
npm run update-admin-password sujan4321@gmail.com newPassword123
```

#### Option 4: List All Admins
```bash
cd backend
npm run list-admins
```

#### Option 5: Create with Different Email
```bash
cd backend
npm run create-admin "New Admin" "newemail@example.com" "password123"
```

---

### Creating Super Admin

#### Method 1: Quick Setup (Recommended)
```bash
cd backend
npm run create-admin
```

**Default Credentials:**
- Email: `admin@admin.com`
- Password: `admin123`
- Name: `Super Admin`

⚠️ **IMPORTANT:** Change the password after first login!

#### Method 2: Custom Credentials
```bash
cd backend
npm run create-admin "Admin Name" "admin@example.com" "securepassword123"
```

#### Method 3: Using Environment Variables
1. Create `backend/.env`:
   ```env
   MONGO_URI=mongodb://localhost:27017/leave_management_system
   JWT_SECRET=your_jwt_secret_key_here
   SUPER_ADMIN_NAME=Super Admin
   SUPER_ADMIN_EMAIL=admin@admin.com
   SUPER_ADMIN_PASSWORD=admin123
   ```

2. Run:
   ```bash
   npm run create-admin
   ```

---

### Available Admin Management Commands

| Command | Usage | Description |
|---------|-------|-------------|
| `npm run create-admin` | `npm run create-admin [name] [email] [password]` | Create new super admin |
| `npm run list-admins` | `npm run list-admins` | List all super admins |
| `npm run delete-admin` | `npm run delete-admin <email>` | Delete super admin by email |
| `npm run update-admin-password` | `npm run update-admin-password <email> <newPassword>` | Update admin password |

**Examples:**
```bash
# List all admins
npm run list-admins

# Delete an admin
npm run delete-admin sujan4321@gmail.com

# Update password
npm run update-admin-password sujan4321@gmail.com MyNewPassword123

# Create new admin with custom credentials
npm run create-admin "John Doe" "john@example.com" "SecurePass123"
```

---

## 📋 Complete Setup Steps

1. **Fix Port Issue (if needed):**
   ```powershell
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   ```

2. **Check Existing Admins:**
   ```bash
   cd backend
   npm run list-admins
   ```

3. **Login with Existing Admin:**
   - Go to: http://localhost:5173/superadmin/login
   - Use existing credentials

   **OR Create New Admin:**
   ```bash
   npm run create-admin
   ```

4. **Start Server:**
   ```bash
   npm start
   ```

5. **Login as Super Admin:**
   - URL: http://localhost:5173/superadmin/login
   - Use your admin credentials

---

## ✅ What Was Fixed

1. ✅ Removed deprecated MongoDB options
2. ✅ Added helpful error messages for port conflicts
3. ✅ Created super admin management scripts
4. ✅ Added npm scripts for easy admin management

---

## 🚀 Quick Start Checklist

- [ ] Kill process on port 5000 (if needed)
- [ ] Create `backend/.env` file with MongoDB URI and JWT_SECRET
- [ ] Run `npm run list-admins` to see existing admins
- [ ] **Option A:** Login with existing admin OR
- [ ] **Option B:** Run `npm run create-admin` to create new super admin
- [ ] Start server with `npm start`
- [ ] Login at http://localhost:5173/superadmin/login
- [ ] Change default password after login (if using defaults)
