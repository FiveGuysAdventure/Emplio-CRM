package fiveguys.empliocrm.service;

import fiveguys.empliocrm.exceptions.CompanyNotFoundException;
import fiveguys.empliocrm.model.Company;
import fiveguys.empliocrm.repository.CompanyRepo;
import org.springframework.stereotype.Service;

@Service
public class CompanyService {

    private final CompanyRepo companyRepo;

    public CompanyService(CompanyRepo companyRepo) {
        this.companyRepo = companyRepo;
    }

    public Company getCompanyByCvr(String cvr) {
        return companyRepo.findByCvr(cvr)
                .orElseThrow(() -> new CompanyNotFoundException(cvr));
    }
}
