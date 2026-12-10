package fiveguys.empliocrm.model;


import jakarta.persistence.*;

@Entity
@Table(name="company")
public class Company {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "company_id")
    private Long  id;

    @Column(name = "cvr", unique = true, nullable = false)
    private String cvr;

    @Column(name = "company_name")
    private String companyName;

    @Column(name = "employee_count")
    private Integer employeeCount;

    @Column(name = "contact_phone", unique = true, nullable = false)
    private String contactPhone;

    @Column(name = "advertising_protected", nullable = false)
    private Boolean advertisingProtected;

    public Company() {}

    public Company(
            String cvr,
            String companyName,
            int employeeCount,
            String contactPhone,
            Boolean advertisingProtected
    ) {
        this.cvr = cvr;
        this.companyName = companyName;
        this.employeeCount = employeeCount;
        this.contactPhone = contactPhone;
        this.advertisingProtected = advertisingProtected;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCvr() {
        return cvr;
    }

    public void setCvr(String cvr) {
        this.cvr = cvr;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public Integer getEmployeeCount() {
        return employeeCount;
    }

    public void setEmployeeCount(Integer employeeCount) {
        this.employeeCount = employeeCount;
    }

    public String getContactPhone() {
        return contactPhone;
    }

    public void setContactPhone(String contactPhone) {
        this.contactPhone = contactPhone;
    }

    public Boolean getAdvertisingProtected() {
        return advertisingProtected;
    }

    public void setAdvertisingProtected(Boolean advertisingProtected) {
        this.advertisingProtected = advertisingProtected;
    }
}
