# Database setup (MySQL)

This note explains how to create a local MySQL database for the backend and how to run the included init script.

Default backend properties (see `src/main/resources/application.properties`):

- JDBC URL: jdbc:mysql://localhost:3306/studentdb?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
- Username/default: root (or set via SPRING_DATASOURCE_USERNAME)
- Password/default: root (or set via SPRING_DATASOURCE_PASSWORD)

1) Quick & safe way: run the SQL script in `backend/db/init.sql` (creates `studentdb` and a helper user `student_app`)

PowerShell (run from project `backend` folder):

```powershell
# Run the script with the mysql CLI (adjust user/password if needed)
mysql -u root -p < .\db\init.sql
```

You'll be prompted for the root password. If successful, `studentdb` and user `student_app` will be created.

2) If you don't have mysql client on your PATH, you can run the SQL from MySQL Workbench or phpMyAdmin by pasting the contents of `db/init.sql`.

3) To connect the backend to the new helper user, set environment variables before starting the Spring Boot app (PowerShell example):

```powershell
 # $Env:SPRING_DATASOURCE_URL = 'jdbc:mysql://localhost:3306/studentdb?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
 # $Env:SPRING_DATASOURCE_USERNAME = 'student_app'
 # $Env:SPRING_DATASOURCE_PASSWORD = 'student_pass'
 # $Env:APP_CORS_ALLOWED_ORIGINS = 'http://localhost:3000'
 # .\mvnw.cmd spring-boot:run
```

4) Verify with a quick request (once the backend is running):

```powershell
# list students (empty initially)
Invoke-RestMethod -Method Get -Uri http://localhost:8080/api/students
```

Notes and security
- `student_pass` is a development password. Use stronger secrets in production and manage them via environment variables or secret stores.
- In production prefer using migrations (Flyway/Liquibase) rather than `spring.jpa.hibernate.ddl-auto=update`.
