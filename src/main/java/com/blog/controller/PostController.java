package com.blog.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.blog.entity.Category;
import com.blog.entity.Post;
import com.blog.entity.User;
import com.blog.service.CategoryService;
import com.blog.service.PostService;
import com.blog.service.UserService;

import jakarta.validation.Valid;

@RestController
@CrossOrigin(origins = {"http://127.0.0.1:5500", "http://localhost:5500"})
@RequestMapping("/api/posts")
public class PostController {
    @Autowired
    private PostService postService;
    @Autowired
    private UserService userService;
    @Autowired
    private CategoryService categoryService;

    @PostMapping
     public ResponseEntity<?> createPost(@Valid @RequestBody Post post, 
                                        @RequestHeader("Authorization") String authHeader) {
        try {
            String token = authHeader.substring(7);
            User currentUser = userService.getUserToken(token);
            
            post.setUser(currentUser);
            Post createdPost = postService.createPost(post);
            return new ResponseEntity<>(createdPost, HttpStatus.CREATED);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to create post: " + e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.UNAUTHORIZED);
        }
    }
      
    @GetMapping
    public List<Post> getAllPosts() {
        return postService.getAllPosts();
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Post> getPostById(@PathVariable Long id) {
        try {
            Post post = postService.getPostById(id);
            return new ResponseEntity<>(post, HttpStatus.OK);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
    @GetMapping("/user/{userId}") 
    public ResponseEntity<List<Post>> getAllPostByUserId(@PathVariable Long userId) {
        try {
            List<Post> posts=postService.getPostsByUser(userId);
            return new ResponseEntity<>(posts,HttpStatus.OK);
            
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }

    }
     @GetMapping("/category/{categoryId}")
    public ResponseEntity<List<Post>> getPostsByCategory(@PathVariable Long categoryId) {
        try {
            List<Post> posts = postService.getPostsByCategory(categoryId);
            return new ResponseEntity<>(posts, HttpStatus.OK);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }
     @GetMapping("/search")
    public List<Post> searchPosts(@RequestParam String keyword) {
        return postService.searchPosts(keyword);
    }
    @PutMapping("/{id}")
public ResponseEntity<Post> updatePost(@PathVariable Long id, 
                                        @RequestBody Post post,
                                        @RequestParam(required = false) Long categoryId,
                                        @RequestHeader("Authorization") String authHeader) {
    try {
        String token = authHeader.substring(7);
        User currentUser = userService.getUserToken(token);
        
        Post existingPost = postService.getPostById(id);
        
        if (existingPost.getUser().getId() != currentUser.getId()) {
            return new ResponseEntity<>(HttpStatus.FORBIDDEN);
        }
        
        existingPost.setTitle(post.getTitle());
        existingPost.setContent(post.getContent());
        
        if (categoryId != null) {
            Category category = categoryService.getCategoryById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found"));
            existingPost.setCategory(category);
        }
        
        Post updatedPost = postService.updatePost(existingPost);
        return new ResponseEntity<>(updatedPost, HttpStatus.OK);
    } catch (Exception e) {
        return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
    }
}
@DeleteMapping("/{id}")
public ResponseEntity<Void> deletePost(@PathVariable Long id,
                                        @RequestHeader("Authorization") String authHeader) {
    try {
        String token = authHeader.substring(7);
        User currentUser = userService.getUserToken(token);
        
        Post post = postService.getPostById(id);
        
        if (post.getUser().getId() != currentUser.getId()) {
            return new ResponseEntity<>(HttpStatus.FORBIDDEN);
        }
        
        postService.deletePost(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    } catch (Exception e) {
        return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
    }
}
 

}