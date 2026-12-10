package fiveguys.empliocrm.service;

import fiveguys.empliocrm.repository.CompanyRepo;
import org.springframework.stereotype.Service;

@Service
public class CompanyService {

    private final CompanyRepo companyRepo;

    public CompanyService(CompanyRepo companyRepo) {
        this.companyRepo = companyRepo;
    }
}
