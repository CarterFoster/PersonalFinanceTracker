package com.finance.personalfinancetracker.controller;

import com.finance.personalfinancetracker.dto.request.TransactionRequest;
import com.finance.personalfinancetracker.dto.response.TransactionResponse;
import com.finance.personalfinancetracker.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    // Temporary hardcoded username - will be replaced with JWT authentication in Phase 4
    private static final String TEMP_USERNAME = "testuser";

    /**
     * Create a new transaction
     * POST /api/transactions
     */
    @PostMapping
    public ResponseEntity<TransactionResponse> createTransaction(@Valid @RequestBody TransactionRequest request) {
        TransactionResponse response = transactionService.createTransaction(request, TEMP_USERNAME);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Get all transactions for the current user
     * GET /api/transactions
     */
    @GetMapping
    public ResponseEntity<List<TransactionResponse>> getAllTransactions() {
        List<TransactionResponse> transactions = transactionService.getUserTransactions(TEMP_USERNAME);
        return ResponseEntity.ok(transactions);
    }

    /**
     * Get transactions for a specific account
     * GET /api/transactions/account/{accountId}
     */
    @GetMapping("/account/{accountId}")
    public ResponseEntity<List<TransactionResponse>> getAccountTransactions(@PathVariable Long accountId) {
        List<TransactionResponse> transactions = transactionService.getAccountTransactions(accountId, TEMP_USERNAME);
        return ResponseEntity.ok(transactions);
    }

    /**
     * Get a specific transaction by ID
     * GET /api/transactions/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<TransactionResponse> getTransactionById(@PathVariable Long id) {
        TransactionResponse response = transactionService.getTransactionById(id, TEMP_USERNAME);
        return ResponseEntity.ok(response);
    }

    /**
     * Update a transaction
     * PUT /api/transactions/{id}
     */
    @PutMapping("/{id}")
    public ResponseEntity<TransactionResponse> updateTransaction(
            @PathVariable Long id,
            @Valid @RequestBody TransactionRequest request) {
        TransactionResponse response = transactionService.updateTransaction(id, request, TEMP_USERNAME);
        return ResponseEntity.ok(response);
    }

    /**
     * Delete a transaction
     * DELETE /api/transactions/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTransaction(@PathVariable Long id) {
        transactionService.deleteTransaction(id, TEMP_USERNAME);
        return ResponseEntity.noContent().build();
    }
}
