package com.finance.personalfinancetracker.service;
import com.finance.personalfinancetracker.domain.Account;
import com.finance.personalfinancetracker.domain.Category;
import com.finance.personalfinancetracker.domain.Transaction;
import com.finance.personalfinancetracker.domain.User;
import com.finance.personalfinancetracker.domain.enums.TransactionType;
import com.finance.personalfinancetracker.dto.request.TransactionRequest;
import com.finance.personalfinancetracker.dto.response.TransactionResponse;
import com.finance.personalfinancetracker.exception.BadRequestException;
import com.finance.personalfinancetracker.exception.ResourceNotFoundException;
import com.finance.personalfinancetracker.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final AccountService accountService;
    private final CategoryService categoryService;
    private final UserService userService;

    /**
     * Create a new transaction
     *
     */
    public TransactionResponse createTransaction(TransactionRequest request, String username) {
        User user = userService.getUserByUsername(username);
        Account account = accountService.getAccountById(request.getAccountId());

        //Verify account belongs to user
        if (!account.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Account does not belong to user");
        }

        //Check if withdraw exceeds balance
        if (request.getType() == TransactionType.EXPENSE)
        {
            if (account.getBalance().compareTo(request.getAmount()) < 0)
            {
                throw new BadRequestException("Insufficient funds in account");
            }
        }

        //Get category if provided
        Category category = null;
        if (request.getCategoryId() != null)
        {
            category = categoryService.getCategoryById(request.getCategoryId());


            //Verify category belongs to user
            if (!category.getUser().getId().equals(user.getId()))
            {
                throw new BadRequestException("Category does not belong to user");
            }
        }


        //Create transaction
        Transaction transaction = new Transaction();
        transaction.setAmount(request.getAmount());
        transaction.setDate(request.getDate());
        transaction.setDescription(request.getDescription());
        transaction.setType(request.getType());
        transaction.setAccount(account);
        transaction.setCategory(category);
        transaction.setUser(user);

        Transaction savedTransaction = transactionRepository.save(transaction);

        //Update account balance

        BigDecimal balanceChange = request.getType() == TransactionType.INCOME
                ? request.getAmount()
                : request.getAmount().negate();

        accountService.UpdateBalance(account.getId(), balanceChange);

        return convertToResponse(savedTransaction);






    }

    /**
     * Get all transactions for a year
     */
    public List<TransactionResponse> getAccountTransactions(Long accountId, String username)
    {
        Account account = accountService.getAccountById(accountId);
        User user = userService.getUserByUsername(username);

        if (!account.getUser().getId().equals(user.getId()))
        {
            throw new ResourceNotFoundException("Account does not belong to user");

        }

        List<Transaction> transactions = transactionRepository.findByAccountId(accountId);

        return transactions.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());

    }

    /**
     * Get transaction by ID
     */
    public TransactionResponse getTransactionById(Long transactionId, String username)
    {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        User user = userService.getUserByUsername(username);

        if (!transaction.getUser().getId().equals(user.getId()))
        {
            throw new ResourceNotFoundException("Account does not belong to user");
        }

        return convertToResponse(transaction);
    }

    /**
     * Update transaction
     */
    public TransactionResponse updateTransaction(Long transactionId, TransactionRequest request, String username)
    {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        User user = userService.getUserByUsername(username);

        if (!transaction.getUser().getId().equals(user.getId()))
        {
            throw new ResourceNotFoundException("Account does not belong to user");
        }

        //reverse the old transaction's effect on balance
        BigDecimal oldBalanceChange = transaction.getType() == TransactionType.INCOME
                ? transaction.getAmount().negate()
                : transaction.getAmount();

        accountService.UpdateBalance(transaction.getAccount().getId(), oldBalanceChange);

        //Update transaction fields
        Account newAccount = accountService.getAccountById(request.getAccountId());

        //Verify new account belongs to user
        if (!newAccount.getUser().getId().equals(user.getId()))
        {
            throw new BadRequestException("Account does not belong to user");
        }

        //Get category if provided
        Category category = null;
        if (request.getCategoryId() != null)
        {
            category = categoryService.getCategoryById(request.getCategoryId());

            //Verify category belongs to user
            if (!category.getUser().getId().equals(user.getId()))
            {
                throw new BadRequestException("Category does not belong to user");
            }
        }
        transaction.setAmount(request.getAmount());
        transaction.setDate(request.getDate());
        transaction.setDescription(request.getDescription());
        transaction.setType(request.getType());
        transaction.setAccount(newAccount);
        transaction.setCategory(category);

        Transaction updatedTransaction = transactionRepository.save(transaction);

        // Apply the new transaction's effect on balance
        BigDecimal newBalanceChange = request.getType() == TransactionType.INCOME
                ? request.getAmount()
                : request.getAmount().negate();

        accountService.UpdateBalance(newAccount.getId(), newBalanceChange);

        return convertToResponse(updatedTransaction);

    }

    /**
     * Delete transaction
     */
    public void deleteTransaction(Long transactionId, String username) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found with id: " + transactionId));

        User user = userService.getUserByUsername(username);

        // Verify transaction belongs to user
        if (!transaction.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Transaction not found");
        }

        // Reverse the transaction's effect on balance
        BigDecimal balanceChange = transaction.getType() == TransactionType.INCOME
                ? transaction.getAmount().negate()
                : transaction.getAmount();

        accountService.UpdateBalance(transaction.getAccount().getId(), balanceChange);

        transactionRepository.delete(transaction);
    }

    /**
     * Get all transactions for a user
     */
    public List<TransactionResponse> getUserTransactions(String username) {
        User user = userService.getUserByUsername(username);

        List<Transaction> transactions = transactionRepository.findByUserId(user.getId());

        return transactions.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Convert Transaction entity to TransactionResponse DTO
     */
    private TransactionResponse convertToResponse(Transaction transaction) {
        return new TransactionResponse(
                transaction.getId(),
                transaction.getAmount(),
                transaction.getDate(),
                transaction.getDescription(),
                transaction.getType(),
                transaction.getAccount().getId(),
                transaction.getAccount().getName(),
                transaction.getCategory() != null ? transaction.getCategory().getId() : null,
                transaction.getCategory() != null ? transaction.getCategory().getName() : null,
                transaction.getCreatedAt()
        );
    }






}
