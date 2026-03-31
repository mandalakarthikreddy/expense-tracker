package com.example.demo.service;

import com.example.demo.dto.BudgetDto;
import com.example.demo.dto.ExpenseDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AiInsightService {

    @Autowired
    private ExpenseService expenseService;

    @Autowired
    private BudgetService budgetService;

    public String generateInsight(Long userId, int year, int month) {
        List<ExpenseDto> expenses = expenseService.getMonthlyExpenses(userId, year, month);
        BudgetDto budget = budgetService.getBudgetByMonthAndYear(userId, month, year);

        double totalExpenses = expenses.stream().mapToDouble(ExpenseDto::getAmount).sum();
        double budgetAmount = budget != null ? budget.getAmount() : 0.0;

        StringBuilder insight = new StringBuilder();
        insight.append("🤖 **AI Financial Insight for ").append(month).append("/").append(year).append("**\n\n");

        if (budgetAmount > 0) {
            double percentage = (totalExpenses / budgetAmount) * 100;
            insight.append(String.format("You have spent **$%.2f** out of your **$%.2f** budget (%.1f%%). ", 
                    totalExpenses, budgetAmount, percentage));

            if (percentage > 100) {
                insight.append("🚨 **Warning:** You have exceeded your budget! Try to cut down on non-essential spending for the rest of the month.\n");
            } else if (percentage > 80) {
                insight.append("⚠️ **Caution:** You are nearing your budget limit. Keep an eye on your expenses.\n");
            } else {
                insight.append("✅ **Great job!** You are well within your budget.\n");
            }
        } else {
            insight.append("You have spent **$").append(String.format("%.2f", totalExpenses)).append("** this month, but haven't set a budget yet. Try setting a budget to track better!\n");
        }

        // Categorize
        if (!expenses.isEmpty()) {
            Map<String, Double> categoryTotals = expenses.stream()
                    .collect(Collectors.groupingBy(ExpenseDto::getCategory, Collectors.summingDouble(ExpenseDto::getAmount)));
            
            String topCategory = categoryTotals.entrySet().stream()
                    .max(Map.Entry.comparingByValue())
                    .get().getKey();
            
            insight.append("\n📊 **Spending Habits:**\n");
            insight.append("- Your highest spending category is **").append(topCategory).append("** with **$")
                   .append(String.format("%.2f", categoryTotals.get(topCategory))).append("**.\n");
            
            if (topCategory.equalsIgnoreCase("Food") || topCategory.equalsIgnoreCase("Dining")) {
                insight.append("- 💡 *Tip:* Consider cooking at home more often to save on dining expenses.");
            } else if (topCategory.equalsIgnoreCase("Entertainment")) {
                insight.append("- 💡 *Tip:* Look for free local events to reduce entertainment costs.");
            } else {
                insight.append("- 💡 *Tip:* Review your ").append(topCategory).append(" subscriptions to see if you can cut costs.");
            }
        }

        return insight.toString();
    }
}
