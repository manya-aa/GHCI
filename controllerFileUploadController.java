controller/FileUploadController.java

package com.intellispend.controller;


import com.intellispend.service.TransactionService;
import com.intellispend.util.CsvParser;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;


import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;


@RestController
@RequestMapping("/api/upload")
public class FileUploadController {


private final TransactionService txService;


public FileUploadController(TransactionService txService) {
this.txService = txService;
}


@PostMapping(value = "/csv", consumes = "multipart/form-data")
public ResponseEntity<?> uploadCsv(@RequestParam("file") MultipartFile file) throws Exception {
List<String[]> rows = CsvParser.parse(file);
// Expect header: date,description,amount
for (int i = 1; i < rows.size(); i++) {
String[] r = rows.get(i);
String dateStr = r.length > 0 ? r[0] : null;
String desc = r.length > 1 ? r[1] : "";
String amtStr = r.length > 2 ? r[2] : "0";
LocalDateTime date = null;
try { date = LocalDateTime.parse(dateStr); } catch (Exception ignored) {}
BigDecimal amount = new BigDecimal(amtStr.replaceAll("[^
0-9.-]", ""));
txService.ingest(desc, date, amount);
}


return ResponseEntity.ok("Uploaded and ingested CSV");
}



}