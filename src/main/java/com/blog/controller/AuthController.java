package com.blog.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.blog.dto.AuthRequest;
import com.blog.dto.AuthResponse;
import com.blog.entity.User;
import com.blog.service.JwtService;
import com.blog.service.UserService;



@RestController
@CrossOrigin(origins = {"http://127.0.0.1:5500", "http://localhost:5500"})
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
            String token=jwtService.generateToken(authRequest.getEmail());
            String message ="Login in succesfully";
            AuthResponse authResponse = new AuthResponse(token,message);
            return new ResponseEntity<>(authResponse,HttpStatus.OK);
            
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
        }


    }
   
    

}