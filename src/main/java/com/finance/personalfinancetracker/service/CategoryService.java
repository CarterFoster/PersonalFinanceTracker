package com.finance.personalfinancetracker.service;
import com.finance.personalfinancetracker.domain.Category;
import com.finance.personalfinancetracker.domain.User;
import com.finance.personalfinancetracker.dto.request.CategoryRequest;
import com.finance.personalfinancetracker.dto.response.CategoryResponse;
import com.finance.personalfinancetracker.exception.ResourceNotFoundException;
import com.finance.personalfinancetracker.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final UserService userService;

    /**
     * Create a new category
     *
     */
    public CategoryResponse createCategory(CategoryRequest request, String username) {

        User user = userService.getUserByUsername(username);

        Category category = new Category();
        category.setName(request.getName());
        category.setType(request.getType());
        category.setColor(request.getColor());
        category.setIcon(request.getIcon());
        category.setUser(user);

        Category savedCategory = categoryRepository.save(category);

        return convertToResponse(savedCategory);






    }

    /**
     * Get all of the categories for a user
     */
    public List<CategoryResponse> getUserCategories(String username) {

        User user = userService.getUserByUsername(username);
        List<Category> categories = categoryRepository.findByUserId(user.getId());

        return categories.stream().map(this::convertToResponse)
                .collect(Collectors.toList());
    }


    /***
     * Get category by ID
     */
    public Category getCategoryById(Long categoryId) {
        return categoryRepository.findById(categoryId).orElseThrow(() -> new ResourceNotFoundException("Category not found"));


    }

    /**
     * Update Category
     */
    public CategoryResponse updateCategory(Long categoryId, CategoryRequest request, String username) {
        Category category = getCategoryById(categoryId);
        User user = userService.getUserByUsername(username);

        //Verify category belongs to a user
        if (!category.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Category not found");
        }

        category.setName(request.getName());
        category.setType(request.getType());
        category.setColor(request.getColor());
        category.setIcon(request.getIcon());

        Category updatedCategory = categoryRepository.save(category);

        return convertToResponse(updatedCategory);

    }

    public void deleteCategory(Long categoryId,  String username) {
        Category category = getCategoryById(categoryId);
        User user = userService.getUserByUsername(username);

        //Verify category belongs to a user
        if (!category.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Category not found");
        }

        categoryRepository.delete(category);
    }

    /** Convert category entity to CategoryResponse DTO
     *
     */
    private CategoryResponse convertToResponse(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getType(),
                category.getColor(),
                category.getIcon()
        );
    }
}
