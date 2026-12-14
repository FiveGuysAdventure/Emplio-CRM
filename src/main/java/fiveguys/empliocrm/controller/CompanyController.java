package fiveguys.empliocrm.controller;

import fiveguys.empliocrm.dto.CompanyLeadDto;
import fiveguys.empliocrm.exceptions.CompanyNotFoundException;
import fiveguys.empliocrm.model.Company;
import fiveguys.empliocrm.service.CompanyService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import fiveguys.empliocrm.exceptions.NoLeadsFoundException;

import java.util.List;

@RestController
@RequestMapping("/companies")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    @GetMapping("/leads")
    public ResponseEntity<List<CompanyLeadDto>> leadList() {
        return ResponseEntity.ok(companyService.showAllLeads());
    }

    @GetMapping("/{cvr}")
    public ResponseEntity<?> getCompany(@PathVariable String cvr) {
        try {
            Company company = companyService.getCompanyByCvr(cvr);
            return ResponseEntity.ok(company);
        } catch (CompanyNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @GetMapping("/search")
    public ResponseEntity<List<CompanyLeadDto>> searchCompanies(@RequestParam String query) {
        return ResponseEntity.ok(companyService.searchCompanies(query));
    }
    @GetMapping("/active-leads")
    public ResponseEntity<List<CompanyLeadDto>> activeLeads() {
        return ResponseEntity.ok(companyService.showActiveLeads());
    }

    @PutMapping("/{cvr}/active-lead")
    public ResponseEntity<?> activateLead(@PathVariable String cvr) {
        try {
            companyService.activateLead(cvr);
            return ResponseEntity.noContent().build();
        } catch (CompanyNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        }
    }

    @ExceptionHandler(NoLeadsFoundException.class)
    public ResponseEntity<List<CompanyLeadDto>> emptyLeadList() {
        return ResponseEntity.ok(List.of());
    }
    @PutMapping("/{cvr}/not-interested")
    public ResponseEntity<?> markNotInterested(@PathVariable String cvr) {
        try {
            companyService.markNotInterested(cvr);
            return ResponseEntity.noContent().build();
        } catch (CompanyNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @GetMapping("/contact-history")
    public ResponseEntity<List<CompanyLeadDto>> contactHistory() {
        return ResponseEntity.ok(companyService.showContactHistory());
    }
    @PutMapping("/{cvr}/customer")
    public ResponseEntity<?> markAsCustomer(@PathVariable String cvr) {
        try {
            companyService.markAsCustomer(cvr);
            return ResponseEntity.noContent().build();
        } catch (CompanyNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        }
    }

    @GetMapping("/customer-history")
    public ResponseEntity<List<CompanyLeadDto>> customerHistory() {
        return ResponseEntity.ok(companyService.showCustomerHistory());
    }
}

