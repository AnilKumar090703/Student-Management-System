package com.studentmgmt.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.studentmgmt.backend.model.User;
import com.studentmgmt.backend.repository.UserRepository;
import com.studentmgmt.backend.model.Student;
import com.studentmgmt.backend.repository.StudentRepository;
import java.time.LocalDate;

@SpringBootApplication
public class BackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(BackendApplication.class, args);
	}

	// create an initial admin user if none exists
	@Bean
	public CommandLineRunner seedAdmin(UserRepository userRepository, PasswordEncoder passwordEncoder) {
		return args -> {
			if (userRepository.count() == 0) {
				User admin = new User();
				admin.setUsername("admin");
				admin.setPassword(passwordEncoder.encode("admin")); // hashed password for admin
				admin.setRole(User.Role.ADMIN);
				userRepository.save(admin);
				System.out.println("Created default admin user: admin/admin");
			}
		};
	}

	// seed a sample student for development/testing if none exists
	@Bean
	public CommandLineRunner seedStudent(StudentRepository studentRepository) {
		return args -> {
			if (studentRepository.count() == 0) {
				Student s = new Student();
				// fixed test roll number - change if you already have similar
				s.setRollNumber("25090001");
				s.setFirstName("Test");
				s.setLastName("Student");
				s.setEmail("test@student.example.com");
				s.setCourse("Computer Science");
				s.setEnrollmentDate(LocalDate.now());
				studentRepository.save(s);
				System.out.println("Created test student with rollNumber=25090001");
			}
		};
	}

}
