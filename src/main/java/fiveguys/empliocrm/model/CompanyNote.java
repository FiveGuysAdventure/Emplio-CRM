package fiveguys.empliocrm.model;


import jakarta.persistence.*;

import java.util.Date;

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

    @Column(name = "note")
    private String note;

    @Column(name = "created_date")
    private Date createdDate;

    public CompanyNote() {}

    public CompanyNote(Company company,
                       String note,
                       Date createdDate) {
        this.company = company;
        this.note = note;
        this.createdDate = createdDate;
    }

    public Long getId() {
        return id; }

    public String getNote() {
        return note; }

    public Date getCreatedDate() {
        return createdDate; }
}
