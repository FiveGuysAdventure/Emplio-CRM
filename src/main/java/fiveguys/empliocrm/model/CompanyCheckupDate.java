package fiveguys.empliocrm.model;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Date;

@Entity
@Table(name = "company_checkup_date")
public class CompanyCheckupDate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @Column(name = "checkup_date", nullable = false)
    private LocalDate checkupDate;

    @Column(name = "checkup_time")
    private LocalTime checkupTime;

    @Column(name = "status", nullable = false)
    private String status;

    public CompanyCheckupDate() {}

    public CompanyCheckupDate(Company company,
                              LocalDate checkupDate,
                              LocalTime checkupTime,
                              String status) {
        this.company = company;
        this.checkupDate = checkupDate;
        this.status = status;
        this.checkupTime = checkupTime;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Company getCompany() {
        return company;
    }

    public void setCompany(Company company) {
        this.company = company;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDate getCheckupDate() {
        return checkupDate;
    }

    public void setCheckupDate(LocalDate checkupDate) {
        this.checkupDate = checkupDate;
    }

    public LocalTime getCheckupTime() {
        return checkupTime;
    }
}
