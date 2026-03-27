package com.blog.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.blog.entity.User;
import com.blog.repository.UserRepository;
import com.blog.util.PasswordEncoder;

import java.util.List;
import java.util.Optional;



@Service
public class UserService {
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
   private JwtService jwtService;

   public User getUserToken(String token) {
    String email=jwtService.extractUsername(token);
    return getUserByEmail(email)
    .orElseThrow(() -> new RuntimeException("Email not found"));
    
   }

    public User createUser(User user) {
        if(userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already exists: " + user.getEmail());
        }
        String hashedPassword=passwordEncoder.encode(user.getPassword());
        user.setPassword(hashedPassword);
        return userRepository.save(user);

    }
    public List<User> getAllUsers() {
        return userRepository.findAll();

    }
    public Optional<User> getById(Long id) {
        return userRepository.findById(id);

    }
     public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }
    public User updateUser(Long id,User userDetails) {
       User user = userRepository.findById(id)
       .orElseThrow(()-> new RuntimeException("User not found with id: " + id));

        user.setName(userDetails.getName());
        user.setEmail(userDetails.getEmail());
        user.setPassword(userDetails.getPassword());

        return userRepository.save(user);

    }
    public void deleteUser(Long id) {
        if(!userRepository.existsById(id)) {
            throw  new RuntimeException("This id does not exist");
        }
        userRepository.deleteById(id);
    }
    public User authenticate(String email,String rawPassword){
        User user=userRepository.findByEmail(email)
        .orElseThrow(()-> new RuntimeException("User not found"));

        if(!passwordEncoder.matches(rawPassword, user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }
        return user;

    }

}