package com.finance.personalfinancetracker.service;
import com.finance.personalfinancetracker.domain.Account;
import com.finance.personalfinancetracker.domain.User;
import com.finance.personalfinancetracker.dto.request.AccountRequest;
import com.finance.personalfinancetracker.dto.response.AccountResponse;
import com.finance.personalfinancetracker.exception.ResourceNotFoundException;
import com.finance.personalfinancetracker.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class AccountService {

    private final AccountRepository accountRepository;
    private final UserService userService;

    /**
     * Create a new account
     */
    public AccountResponse createAccount(AccountRequest accountRequest, String username) {
        User user = userService.getUserByUsername(username);

        Account account = new Account();
        account.setName(accountRequest.getName());
        account.setType(accountRequest.getType());
        account.setBalance(accountRequest.getInitialBalance() != null ? accountRequest.getInitialBalance() : BigDecimal.ZERO);
        account.setCurrency(accountRequest.getCurrency() != null ? accountRequest.getCurrency() : "USD");
        account.setUser(user);

        Account savedAccount = accountRepository.save(account);

        return convertToResponse(savedAccount);
    }

    /**
     * Get all accounts for a year
     */
    public List<AccountResponse> getUserAccounts(String username) {
        User user = userService.getUserByUsername(username);

        List<Account> accounts = accountRepository.findByUserId(user.getId());

        return accounts.stream().map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get account by ID
     */
    public Account getAccountById(Long accountId) {
        return accountRepository.findById(accountId).orElseThrow(() -> new ResourceNotFoundException("Account not found"));
    }

    /**
     * Get account by id with ownership verification
     */
    public AccountResponse getAccountByIdForUser(Long accountId, String Username)
    {
        Account account = getAccountById(accountId);
        User user = userService.getUserByUsername(Username);

        //Verify account belongs to user
        if (!account.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Account not found");

        }

        return convertToResponse(account);
    }

    public AccountResponse updateAccount(Long accountId, AccountRequest accountRequest, String username) {
        Account account = getAccountById(accountId);
        User user = userService.getUserByUsername(username);

        //Verify account belongs to user
        if (!account.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Account not found");
        }

        account.setName(accountRequest.getName());
        account.setType(accountRequest.getType());
        account.setCurrency(accountRequest.getCurrency());

        Account updatedAccount = accountRepository.save(account);

        return convertToResponse(updatedAccount);
    }

    /**
     *
     * @param accountId
     * @param username
     * Delete account
     */
    public void deleteAccount(Long accountId, String username)
    {
        Account account = getAccountById(accountId);
        User user = userService.getUserByUsername(username);

        //Verify account belongs to the user
        if (!account.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Account not found");
        }

        accountRepository.delete(account);
    }

    /**
     * Update account balance
     * @param accountId
     * @param amount
     */
    public void UpdateBalance(Long accountId, BigDecimal amount)
    {
        Account account = getAccountById(accountId);
        account.setBalance(account.getBalance().add(amount));
        accountRepository.save(account);

    }

    /**
     * Convert account entity to AccountResponse DTO
     * @param account
     * @return
     */
    private AccountResponse convertToResponse(Account account) {
        return new AccountResponse(
                account.getId(),
                account.getName(),
                account.getType(),
                account.getBalance(),
                account.getCurrency(),
                account.getCreatedAt()
        );
    }



}

