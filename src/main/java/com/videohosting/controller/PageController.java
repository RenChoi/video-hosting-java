package com.videohosting.controller;

import com.videohosting.service.MockDataService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@Controller
public class PageController {

    @Autowired
    private MockDataService mockDataService;

    // Флаг для переключения между мок-данными и реальными
    @Value("${app.use-mock-data:true}")
    private boolean useMockData;

    @GetMapping("/")
    public String index() {
        return "redirect:/auth";
    }

    @GetMapping("/auth")
    public String authPage() {
        return "auth";
    }

    @GetMapping("/main")
    public String mainPage(Model model) {
        if (useMockData) {
            model.addAttribute("videos", mockDataService.getMockVideos());
        }
        model.addAttribute("userName", "Пользователь");
        return "main";
    }

    @GetMapping("/video/{id}")
    public String videoPage(@PathVariable Long id, Model model) {
        model.addAttribute("videoId", id);
        if (useMockData) {
            model.addAttribute("video", mockDataService.getMockVideos().get(0));
        }
        return "video";
    }

    @GetMapping("/profile")
    public String profilePage(Model model) {
        return "profile";
    }
    @GetMapping("/channel")
    public String channelPage(Model model) {
        if (useMockData) {
            model.addAttribute("channel", mockDataService.getMockChannel());
            model.addAttribute("videos", mockDataService.getMockVideos());
        }
        return "channel";
    }

    @GetMapping("/upload")
    public String uploadPage() {
        return "upload";   // Должен быть файл upload.html
    }
}