package com.finance.personalfinancetracker.controller;
import com.finance.personalfinancetracker.dto.request.LoginRequest;
import com.finance.personalfinancetracker.dto.request.RegisterRequest;
import com.finance.personalfinancetracker.dto.response.AuthResponse;
import com.finance.personalfinancetracker.dto.response.UserResponse;
import com.finance.personalfinancetracker.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;

    /**
     * Register a new user
     * POST /api/auth/register
     */
    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody RegisterRequest request) {
        UserResponse response = userService.registerUser(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);

    }

    /**
     * Login (placeholder)
     * POST /api/auth/login
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request)
    {
        //For now just a placeholder response

        AuthResponse response = new AuthResponse(
                "temporary-token-placeholder",
                request.getUsername(),
                "email@example.com",
                "Login successful (placeholder)"
        );

        return ResponseEntity.ok(response);
    }


}
