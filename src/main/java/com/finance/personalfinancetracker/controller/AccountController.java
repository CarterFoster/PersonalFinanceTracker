package com.finance.personalfinancetracker.controller;

import com.finance.personalfinancetracker.dto.request.AccountRequest;
import com.finance.personalfinancetracker.dto.response.AccountResponse;
import com.finance.personalfinancetracker.service.AccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    // Temporary hardcoded username - will be replaced with JWT authentication in Phase 4
    private static final String TEMP_USERNAME = "testuser";

    /**
     * Create a new account
     * POST /api/accounts
     */
    @PostMapping
    public ResponseEntity<AccountResponse> createAccount(@Valid @RequestBody AccountRequest request) {
        AccountResponse response = accountService.createAccount(request, TEMP_USERNAME);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Get all accounts for the current user
     * GET /api/accounts
     */
    @GetMapping
    public ResponseEntity<List<AccountResponse>> getAllAccounts() {
        List<AccountResponse> accounts = accountService.getUserAccounts(TEMP_USERNAME);
        return ResponseEntity.ok(accounts);
    }

    /**
     * Get a specific account by ID
     * GET /api/accounts/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<AccountResponse> getAccountById(@PathVariable Long id) {
        AccountResponse response = accountService.getAccountByIdForUser(id, TEMP_USERNAME);
        return ResponseEntity.ok(response);
    }

    /**
     * Update an account
     * PUT /api/accounts/{id}
     */
    @PutMapping("/{id}")
    public ResponseEntity<AccountResponse> updateAccount(
            @PathVariable Long id,
            @Valid @RequestBody AccountRequest request) {
        AccountResponse response = accountService.updateAccount(id, request, TEMP_USERNAME);
        return ResponseEntity.ok(response);
    }

    /**
     * Delete an account
     * DELETE /api/accounts/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAccount(@PathVariable Long id) {
        accountService.deleteAccount(id, TEMP_USERNAME);
        return ResponseEntity.noContent().build();
    }
}
