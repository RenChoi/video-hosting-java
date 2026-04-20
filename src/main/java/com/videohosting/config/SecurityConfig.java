package com.videohosting.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .authorizeHttpRequests(auth -> auth
                        .anyRequest().permitAll()  // РАЗРЕШАЕМ ВСЕ ЗАПРОСЫ
                )
                .csrf(csrf -> csrf.disable())  // ОТКЛЮЧАЕМ CSRF
                .formLogin(form -> form.disable())  // ОТКЛЮЧАЕМ ФОРМУ ЛОГИНА
                .httpBasic(basic -> basic.disable());  // ОТКЛЮЧАЕМ BASIC AUTH

        return http.build();
    }
}