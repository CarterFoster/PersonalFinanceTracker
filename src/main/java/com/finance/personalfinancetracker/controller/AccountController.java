package com.finance.personalfinancetracker.controller;

import com.finance.personalfinancetracker.dto.request.AccountRequest;
import com.finance.personalfinancetracker.dto.response.AccountResponse;
import com.finance.personalfinancetracker.service.AccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @PostMapping
    public ResponseEntity<AccountResponse> createAccount(
            @Valid @RequestBody AccountRequest request,
            @AuthenticationPrincipal UserDetails user) {
        return new ResponseEntity<>(accountService.createAccount(request, user.getUsername()), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<AccountResponse>> getAllAccounts(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(accountService.getUserAccounts(user.getUsername()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AccountResponse> getAccountById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(accountService.getAccountByIdForUser(id, user.getUsername()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AccountResponse> updateAccount(
            @PathVariable Long id,
            @Valid @RequestBody AccountRequest request,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(accountService.updateAccount(id, request, user.getUsername()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAccount(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails user) {
        accountService.deleteAccount(id, user.getUsername());
        return ResponseEntity.noContent().build();
    }
}
