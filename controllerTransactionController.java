controller/TransactionController.java

package com.intellispend.controller;


import com.intellispend.model.Category;
import com.intellispend.model.Transaction;
import com.intellispend.service.TransactionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;


@RestController
@RequestMapping("/api/transactions")
public class TransactionController {


private final TransactionService txService;


public TransactionController(TransactionService txService) {
this.txService = txService;
}


@PostMapping
public ResponseEntity<Transaction> create(@RequestBody Transaction incoming) {
Transaction saved = txService.ingest(incoming.getRawText(), incoming.getTxnDate(), incoming.getAmount());
return ResponseEntity.ok(saved);
}


@GetMapping
public ResponseEntity<List<Transaction>> listAll() {
return ResponseEntity.ok(txService.listAll());
}


@PutMapping("/{id}/category")
public ResponseEntity<Transaction> correctCategory(@PathVariable Long id, @RequestParam("category") Category category) {
Transaction updated = txService.updateCategory(id, category);
return ResponseEntity.ok(updated);
}
}