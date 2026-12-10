package fiveguys.empliocrm.dataLoaders;

import fiveguys.empliocrm.dto.CompanyJson;
import fiveguys.empliocrm.model.Company;
import fiveguys.empliocrm.repository.CompanyRepo;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.io.InputStream;

@Component
public class CompanyDataLoader implements CommandLineRunner {

    private final ObjectMapper objectMapper;
    private final CompanyRepo companyRepo;

    public CompanyDataLoader(ObjectMapper objectMapper, CompanyRepo companyRepo) {
        this.objectMapper = objectMapper;
        this.companyRepo = companyRepo;
    }

    @Override
    public void run(String... args) throws Exception {
        try (InputStream in = new ClassPathResource("Companies.json").getInputStream()) {
            CompanyJson[] rows = objectMapper.readValue(in, CompanyJson[].class);

            for (CompanyJson row : rows) {
                Company company = new Company();
                company.setCvr(row.cvrNummer());
                company.setCompanyName(row.navn());
                company.setEmployeeCount(Integer.parseInt(row.antalMedarbejdere()));
                company.setContactPhone(row.telefonnummer());
                company.setAdvertisingProtected(row.reklamebeskyttet());
                companyRepo.save(company);
            }
        }
    }
}
