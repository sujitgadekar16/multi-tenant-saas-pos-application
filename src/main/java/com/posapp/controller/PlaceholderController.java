package com.posapp.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class PlaceholderController {

    @RequestMapping("/pos")
    public String pos() {
        return "POS module coming soon";
    }

    @RequestMapping("/orders")
    public String orders() {
        return "Orders module coming soon";
    }

    @RequestMapping("/invoices")
    public String invoices() {
        return "Invoices module coming soon";
    }
}
