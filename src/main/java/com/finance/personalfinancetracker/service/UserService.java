package com.finance.personalfinancetracker.service;

import com.finance.personalfinancetracker.domain.User;
import com.finance.personalfinancetracker.dto.request.RegisterRequest;
import com.finance.personalfinancetracker.dto.response.UserResponse;
import com.finance.personalfinancetracker.exception.BadRequestException;
import com.finance.personalfinancetracker.exception.ResourceNotFoundException;
import com.finance.personalfinancetracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class UserService
{
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    /** Register a new user*/

    public UserResponse registerUser(RegisterRequest request)
    {
        //Check if username already exists
        if (userRepository.existsByUsername(request.getUsername()))
        {
            throw new BadRequestException("Username already taken");
        }

        //Check if email already exists
        if (userRepository.existsByEmail(request.getEmail()))
        {
            throw new BadRequestException("Email already registered");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        //Save to database
        User savedUser = userRepository.save(user);

        //Convert response to DTO

        return convertToResponse(savedUser);
    }


    /**
     * Get user by ID
     */
    public UserResponse getUserById(Long userId)
    {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));


        return convertToResponse(user);
    }

    /**
     * Get user by username
     */
    public User getUserByUsername(String username)
    {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with username: " + username));


    }

    /**
     * Convert User entity to UserRepsponse DTO
     */
    private UserResponse convertToResponse(User user)
    {
        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getCreatedAt()
        );



    }

}
