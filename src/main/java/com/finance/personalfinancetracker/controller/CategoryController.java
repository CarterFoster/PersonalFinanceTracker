package com.finance.personalfinancetracker.controller;

import com.finance.personalfinancetracker.dto.request.CategoryRequest;
import com.finance.personalfinancetracker.dto.response.CategoryResponse;
import com.finance.personalfinancetracker.service.CategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    // Temporary hardcoded username - will be replaced with JWT authentication in Phase 4
    private static final String TEMP_USERNAME = "testuser";

    /**
     * Create a new category
     * POST /api/categories
     */
    @PostMapping
    public ResponseEntity<CategoryResponse> createCategory(@Valid @RequestBody CategoryRequest request) {
        CategoryResponse response = categoryService.createCategory(request, TEMP_USERNAME);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Get all categories for the current user
     * GET /api/categories
     */
    @GetMapping
    public ResponseEntity<List<CategoryResponse>> getAllCategories() {
        List<CategoryResponse> categories = categoryService.getUserCategories(TEMP_USERNAME);
        return ResponseEntity.ok(categories);
    }

    /**
     * Update a category
     * PUT /api/categories/{id}
     */
    @PutMapping("/{id}")
    public ResponseEntity<CategoryResponse> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request) {
        CategoryResponse response = categoryService.updateCategory(id, request, TEMP_USERNAME);
        return ResponseEntity.ok(response);
    }

    /**
     * Delete a category
     * DELETE /api/categories/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        categoryService.deleteCategory(id, TEMP_USERNAME);
        return ResponseEntity.noContent().build();
    }
}
