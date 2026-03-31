package com.example.demo.service;

import com.example.demo.dto.BudgetDto;
import com.example.demo.model.Budget;
import com.example.demo.model.User;
import com.example.demo.repository.BudgetRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class BudgetService {

    @Autowired
    private BudgetRepository budgetRepository;

    @Autowired
    private UserRepository userRepository;

    public BudgetDto setBudget(BudgetDto budgetDto) {
        User user = userRepository.findById(budgetDto.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Optional<Budget> existingBudget = budgetRepository.findByUserIdAndMonthAndYear(
                budgetDto.getUserId(), budgetDto.getMonth(), budgetDto.getYear());

        Budget budget = existingBudget.orElse(new Budget());
        budget.setUser(user);
        budget.setMonth(budgetDto.getMonth());
        budget.setYear(budgetDto.getYear());
        budget.setAmount(budgetDto.getAmount());

        Budget savedBudget = budgetRepository.save(budget);
        return mapToDto(savedBudget);
    }

    public List<BudgetDto> getBudgetsByUserId(Long userId) {
        return budgetRepository.findByUserId(userId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }
    
    public BudgetDto getBudgetByMonthAndYear(Long userId, int month, int year) {
        return budgetRepository.findByUserIdAndMonthAndYear(userId, month, year)
            .map(this::mapToDto)
            .orElse(null);
    }

    private BudgetDto mapToDto(Budget budget) {
        BudgetDto dto = new BudgetDto();
        dto.setId(budget.getId());
        dto.setMonth(budget.getMonth());
        dto.setYear(budget.getYear());
        dto.setAmount(budget.getAmount());
        dto.setUserId(budget.getUser().getId());
        return dto;
    }
}
