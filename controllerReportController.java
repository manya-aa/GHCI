controller/ReportController.java

package com.intellispend.controller;


import com.intellispend.model.Category;
import com.intellispend.model.Transaction;
import com.intellispend.repository.TransactionRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;


import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;


@RestController
@RequestMapping("/api/reports")
public class ReportController {


private final TransactionRepository repo;


public ReportController(TransactionRepository repo) {
this.repo = repo;
}


@GetMapping("/monthly-summary")
public Map<String, Object> monthlySummary() {
List<Transaction> all = repo.findAll();
Map<Category, BigDecimal> totals = new EnumMap<>(Category.class);
for (Transaction t : all) {
totals.put(t.getCategory(), totals.getOrDefault(t.getCategory(), BigDecimal.ZERO).add(t.getAmount()));
}


Map<String, Object> out = new HashMap<>();
out.put("totalsByCategory", totals);
out.put("totalTransactions", all.size());
return out;
}
}