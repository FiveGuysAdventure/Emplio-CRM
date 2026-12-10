package fiveguys.empliocrm.service;

import fiveguys.empliocrm.dto.CompanyLeadDto;
import fiveguys.empliocrm.exceptions.NoLeadsFoundException;
import fiveguys.empliocrm.exceptions.CompanyNotFoundException;
import fiveguys.empliocrm.model.Company;
import fiveguys.empliocrm.repository.CompanyRepo;
import fiveguys.empliocrm.repository.LeadListRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CompanyService {

    @Autowired
    private final LeadListRepo leadListRepo;

    @Autowired
    private final CompanyRepo companyRepo;


    public CompanyService(LeadListRepo leadListRep, CompanyRepo companyRepo) {
        this.leadListRepo = leadListRep;
        this.companyRepo = companyRepo;
    }

    private CompanyLeadDto leadDto(Company company) {
        return new CompanyLeadDto(
                company.getCvr(),
                company.getCompanyName(),
                company.getEmployeeCount()
        );
    }

    public List<CompanyLeadDto> showAllLeads() {
       List<CompanyLeadDto> leads = companyRepo.findAll()
               .stream()
               .filter(c -> !c.getAdvertisingProtected())
               .map(this::leadDto)
               .toList();

       if (leads.isEmpty()) {
           throw new NoLeadsFoundException("Ingen virksomheder fundet");
       }
       return leads;
    }


    public Company getCompanyByCvr(String cvr) {
        return companyRepo.findByCvr(cvr)
                .orElseThrow(() -> new CompanyNotFoundException(cvr));
    }
}
