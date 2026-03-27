package com.blog.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.blog.dto.AuthRequest;
import com.blog.dto.AuthResponse;
import com.blog.service.JwtService;
import com.blog.service.UserService;
import com.blog.entity.User;



@RestController
@RequestMapping("/api/auth")
public class AuthController {
      @Autowired
    private UserService userService;
    
    @Autowired
    private JwtService jwtService;
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody AuthRequest authRequest) {
        try {
            User user =userService.authenticate(authRequest.getEmail(),authRequest.getPassword());
            String token =jwtService.generateToken(authRequest.getEmail());
            String message ="Login in succesfully";
            AuthResponse authResponse = new AuthResponse(token,message);
            return new ResponseEntity<>(authResponse,HttpStatus.OK);
            
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }


    }
   
    

}