package com.blog.dto;

import com.blog.entity.User;

public class LoginResponse {
    private Long id;
    private String name;
    private String email;
    private String message;
    
    public LoginResponse(User user, String message) {
        this.id = user.getId();
        this.name = user.getName();
        this.email = user.getEmail();
        this.message = message;
    }
    
    public Long getId() {
        return id;
    }
    
    public String getName() {
        return name;
    }
    
    public String getEmail() {
        return email;
    }
    
    public String getMessage() {
        return message;
    }
}