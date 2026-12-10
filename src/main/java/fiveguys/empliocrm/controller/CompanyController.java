package fiveguys.empliocrm.controller;

import fiveguys.empliocrm.dto.CompanyLeadDto;
import fiveguys.empliocrm.service.CompanyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("company")
public class CompanyController {

    @Autowired
    private CompanyService companyService;

    @GetMapping("leads")
    public ResponseEntity<List<CompanyLeadDto>> leadList() {
        return ResponseEntity.ok(companyService.showAllLeads());
    }
}
