package fiveguys.empliocrm.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public record FollowUpRequest(LocalDate date, LocalTime time) {
}