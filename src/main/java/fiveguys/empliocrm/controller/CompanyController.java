package fiveguys.empliocrm.controller;

import fiveguys.empliocrm.dto.CompanyLeadDto;
import fiveguys.empliocrm.exceptions.CompanyNotFoundException;
import fiveguys.empliocrm.model.Company;
import fiveguys.empliocrm.service.CompanyService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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
    public ResponseEntity<List<CompanyLeadDto>> searchCompanies(@RequestParam String query){
        return ResponseEntity.ok(companyService.searchCompanies(query));
    }
}

