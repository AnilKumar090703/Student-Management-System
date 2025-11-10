# Campus360 – Quick Start Guide

## 🚀 Launch In 5 Minutes

Follow these steps to run the Campus360 college management stack locally.

### Step 1: Setup MySQL Database (2 minutes)

1. **Start MySQL Server**
   - Windows: Start MySQL from Services or MySQL Workbench
   - Mac: `mysql.server start`
   - Linux: `sudo systemctl start mysql`

2. **Create Database & User**
   ```bash
   # Open MySQL command line
   mysql -u root -p
   
   # Then run these commands:
   CREATE DATABASE IF NOT EXISTS studentdb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER IF NOT EXISTS 'student_app'@'localhost' IDENTIFIED BY 'student_pass';
   GRANT ALL PRIVILEGES ON studentdb.* TO 'student_app'@'localhost';
   FLUSH PRIVILEGES;
   EXIT;
   ```

   Or use the provided script:
   ```bash
   cd backend
   mysql -u root -p < db/init.sql
   ```

3. **Configure Database Connection**
   - Open: `backend/src/main/resources/application.properties`
   - Update these lines if needed:
     ```properties
     spring.datasource.username=root
     spring.datasource.password=YOUR_MYSQL_PASSWORD
     ```

### Step 2: Start Backend Server (Spring Boot) (1 minute)

Open a **new terminal** in the project root:

**Windows (PowerShell):**
```powershell
cd backend
.\mvnw.cmd clean spring-boot:run
```

**Mac/Linux:**
```bash
cd backend
./mvnw clean spring-boot:run
```

Wait for the message: `Started BackendApplication in X seconds`

Backend URL: **http://localhost:8080**

### Step 3: Start Frontend Server (React/Next.js) (1 minute)

Open a **new terminal** in the project root:

```bash
# Install dependencies (first time only)
npm install
# or if using pnpm:
pnpm install

# Start development server
npm run dev
# or if using pnpm:
pnpm dev
```

Frontend URL: **http://localhost:3000**

### Step 4: Load Sample Data (Optional - 30 seconds)

In a **new terminal**:
```bash
mysql -u root -p studentdb < backend/db/sample-data.sql
```

This creates sample users, courses, attendance records, etc.

### Step 5: Test the System (30 seconds)

1. **Open Browser**: http://localhost:3000

2. **Login with Test Credentials**:
   
   **Admin Login:**
   - Username: `admin`
   - Password: `password123`
   
   **Faculty Login:**
   - Username: `dr.kumar`
   - Password: `password123`
   
   **Student Login:**
   - Username: `john.doe`
   - Password: `password123`

3. **Explore Features**:
   - Student: View attendance, grades, submit feedback
   - Faculty: Mark attendance, enter grades
   - Admin: Manage users, create announcements

## ✅ Verification Checklist

- [ ] MySQL is running
- [ ] Database `studentdb` exists
- [ ] Backend running on http://localhost:8080
- [ ] Frontend running on http://localhost:3000
- [ ] Can login with test credentials
- [ ] Dashboard loads successfully

## 🔧 Common Issues & Quick Fixes

### Issue 1: Backend won't start
**Problem**: Port 8080 already in use
**Solution**: Change port in `backend/src/main/resources/application.properties`:
```properties
server.port=8081
```

### Issue 2: Database connection error
**Problem**: Can't connect to MySQL
**Solution**: 
1. Check MySQL is running: `mysql -u root -p`
2. Verify credentials in `application.properties`
3. Ensure database `studentdb` exists

### Issue 3: Frontend can't connect to backend
**Problem**: CORS or 404 errors
**Solution**: 
1. Ensure backend is running on port 8080
2. Check browser console for errors
3. Verify API URL in frontend code

### Issue 4: JWT token errors
**Problem**: 401 Unauthorized errors
**Solution**: 
1. Login again to get fresh token
2. Check token is stored in localStorage
3. Verify JWT secret in `application.properties`

### Issue 5: Maven build fails
**Problem**: Build errors or dependency issues
**Solution**: 
```bash
# Clean and rebuild
cd backend
./mvnw clean install -U

# If that fails, delete target folder and .m2 cache
rm -rf target ~/.m2/repository/com/studentmgmt
./mvnw clean install
```

## 📱 Quick Reference

### URLs
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080/api
- **H2 Console** (if needed): http://localhost:8080/h2-console

### File Locations
- **Backend Config**: `backend/src/main/resources/application.properties`
- **Database Scripts**: `backend/db/`
- **API Service**: `lib/api.ts` (create this for frontend)
- **Components**: `components/`

### Test Data
After loading sample data, you'll have:
- 1 Admin user
- 1 Faculty member
- 2 Student users
- 3 Courses
- Attendance records
- Grade records
- Sample announcements

## 🎯 Next Steps

### For Development:

1. **Create API Service** (if not exists):
   - Create `lib/api.ts` 
   - Copy code from `FRONTEND-BACKEND-INTEGRATION.md`

2. **Update Components**:
   - Update login component to use real API
   - Update dashboards to fetch real data
   - Add loading states and error handling

3. **Test All Features**:
   - Test with different user roles
   - Verify CRUD operations
   - Check data persistence

### For Production:

1. **Security**:
   - Change JWT secret
   - Use strong passwords
   - Enable HTTPS
   - Update CORS settings

2. **Database**:
   - Use production MySQL instance
   - Set up regular backups
   - Enable SSL connection

3. **Deployment**:
   - Build frontend: `npm run build`
   - Build backend: `./mvnw clean package`
   - Deploy to cloud (AWS, Azure, Heroku, etc.)

## 📚 Documentation

For detailed information, check these files:

1. **`PROJECT-DOCUMENTATION.md`** - Complete project overview
2. **`backend/README-SETUP.md`** - Backend setup details
3. **`FRONTEND-BACKEND-INTEGRATION.md`** - Integration guide
4. **`backend/db/sample-data.sql`** - Sample data reference

## 🆘 Need Help?

1. Check the documentation files listed above
2. Review error messages in:
   - Backend console (Spring Boot logs)
   - Browser console (Frontend errors)
   - MySQL error log
3. Verify all prerequisites are installed
4. Try the common fixes above

## 🎉 Success Indicators

You're all set when you can:
- ✅ Login as Student, Faculty, and Admin
- ✅ See real data from database
- ✅ Perform actions (mark attendance, add grades, etc.)
- ✅ Data persists after refresh
- ✅ No console errors

**Congratulations! Campus360 is now running locally!** 🚀

---

**Time to Complete**: ~5 minutes  
**Difficulty**: Beginner-friendly  
**Prerequisites**: MySQL, Java 17+, Node.js 18+
