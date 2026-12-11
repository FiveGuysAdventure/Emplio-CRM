package fiveguys.empliocrm.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "company_note")
public class CompanyNote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "company_note_id")
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @Column(name = "note", length = 2000, nullable = false)
    private String note;

    @Column(name = "created_date", nullable = false)
    private LocalDateTime createdDate;

    public CompanyNote() {}

    public CompanyNote(Company company, String note, LocalDateTime createdDate) {
        this.company = company;
        this.note = note;
        this.createdDate = createdDate;
    }

    public Long getId() {
        return id;
    }

    public Company getCompany() {
        return company;
    }

    public String getNote() {
        return note;
    }

    public LocalDateTime getCreatedDate() {
        return createdDate;
    }
}