package com.finance.personalfinancetracker.dto.request;

import com.finance.personalfinancetracker.domain.enums.AccountType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data

@AllArgsConstructor
@NoArgsConstructor
public class AccountRequest {



    @NotBlank(message = "name is required")
    @Size(max = 100, message = "Account name must not exceed 100 characters")
    private String name;

    @NotNull(message = "Acccount type is required")
    private AccountType type;

    private BigDecimal initialBalance = BigDecimal.ZERO;

    @Size(min = 3, max = 3, message = "Currency must be 3 characters (e.g., USD)")
    private String currency = "USD";
}
