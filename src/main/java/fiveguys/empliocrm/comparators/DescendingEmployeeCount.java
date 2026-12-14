package fiveguys.empliocrm.comparators;

import fiveguys.empliocrm.model.Company;

import java.util.Comparator;

public class DescendingEmployeeCount implements Comparator<Company> {

    // Descending order
    @Override
    public int compare(Company c1, Company c2) {

        if (c1.getEmployeeCount() == c2.getEmployeeCount())
            return 0;

        else if (c1.getEmployeeCount() < c2.getEmployeeCount())
            return 1;

        else
            return -1;
    }
}