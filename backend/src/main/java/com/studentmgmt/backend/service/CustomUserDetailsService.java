package com.studentmgmt.backend.service;

import com.studentmgmt.backend.model.User;
import com.studentmgmt.backend.repository.UserRepository;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.List;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        // Try to find by username first, then by email if not found
        User u = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
        return new org.springframework.security.core.userdetails.User(u.getUsername(), u.getPassword(),
                authoritiesFor(u));
    }

    private Collection<? extends GrantedAuthority> authoritiesFor(User u) {
        String role = (u.getRole() == null) ? "USER" : u.getRole().name();
        return List.of(new SimpleGrantedAuthority("ROLE_" + role));
    }
}
