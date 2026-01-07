package com.finance.personalfinancetracker.dto.response;

import com.finance.personalfinancetracker.domain.enums.CategoryType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CategoryResponse {
    private Long id;
    private String name;
    private CategoryType type;
    private String color;
    private String icon;
}
