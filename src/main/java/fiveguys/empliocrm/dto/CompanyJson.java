package fiveguys.empliocrm.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record CompanyJson(
        String cvrEnhedsId,
        String cvrNummer,
        String navn,
        @JsonProperty("AntalMedarbejdere") String antalMedarbejdere,
        String telefonnummer,
        boolean reklamebeskyttet) {
}