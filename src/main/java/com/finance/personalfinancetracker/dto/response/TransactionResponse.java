package com.finance.personalfinancetracker.dto.response;
import com.finance.personalfinancetracker.domain.enums.TransactionType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TransactionResponse {

    private Long id;
    private BigDecimal amount;
    private LocalDate date;
    private String description;
    private TransactionType type;
    private Long accountId;
    private String accountName;  // Include account name for convenience
    private Long categoryId;
    private String categoryName;  // Include category name for convenience
    private LocalDateTime createdAt;

}
