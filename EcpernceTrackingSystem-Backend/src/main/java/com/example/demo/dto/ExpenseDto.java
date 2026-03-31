package com.example.demo.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ExpenseDto {
    private Long id;
    private String title;
    private Double amount;
    private LocalDate date;
    private String category;
    private Long userId;
}
