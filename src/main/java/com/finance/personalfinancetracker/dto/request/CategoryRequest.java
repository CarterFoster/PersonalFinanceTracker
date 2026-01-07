package com.finance.personalfinancetracker.dto.request;
import com.finance.personalfinancetracker.domain.enums.CategoryType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CategoryRequest {

    @NotNull(message = "Category name is required")
    @Size(max = 100, message = "Category name must not exceed 100 characters")
    private String name;

    @NotNull(message = "Category type is required")
    private CategoryType type;

    @Size(max = 7, message = "Color must be a valid hex code (e.g., #FF5733")
    private String color;

    @Size(max = 50, message = "Icon name must not exceed 50 characters")
    private String icon;

}
