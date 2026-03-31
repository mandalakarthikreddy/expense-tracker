package com.example.demo.dto;

import lombok.Data;

@Data
public class BudgetDto {
    private Long id;
    private int month;
    private int year;
    private Double amount;
    private Long userId;
}
