package fiveguys.empliocrm.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
@Controller
public class FrontendController {

    @GetMapping({
            "/leads",
            "/leads/{cvr}",
            "/active-leads",
            "/contact-history",
            "/customer-history",
            "/follow-ups",
    })
    public String forward() {
        return "forward:/index.html";
    }
}