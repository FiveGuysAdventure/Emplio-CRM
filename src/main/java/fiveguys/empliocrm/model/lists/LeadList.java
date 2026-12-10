package fiveguys.empliocrm.model.lists;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class LeadList {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
}
