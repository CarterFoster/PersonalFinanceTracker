package com.finance.personalfinancetracker.controller;

import com.finance.personalfinancetracker.dto.request.TransactionRequest;
import com.finance.personalfinancetracker.dto.response.TransactionResponse;
import com.finance.personalfinancetracker.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @PostMapping
    public ResponseEntity<TransactionResponse> createTransaction(
            @Valid @RequestBody TransactionRequest request,
            @AuthenticationPrincipal UserDetails user) {
        return new ResponseEntity<>(transactionService.createTransaction(request, user.getUsername()), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<TransactionResponse>> getAllTransactions(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(transactionService.getUserTransactions(user.getUsername()));
    }

    @GetMapping("/account/{accountId}")
    public ResponseEntity<List<TransactionResponse>> getAccountTransactions(
            @PathVariable Long accountId,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(transactionService.getAccountTransactions(accountId, user.getUsername()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransactionResponse> getTransactionById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(transactionService.getTransactionById(id, user.getUsername()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TransactionResponse> updateTransaction(
            @PathVariable Long id,
            @Valid @RequestBody TransactionRequest request,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(transactionService.updateTransaction(id, request, user.getUsername()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTransaction(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails user) {
        transactionService.deleteTransaction(id, user.getUsername());
        return ResponseEntity.noContent().build();
    }
}
