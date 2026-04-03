let authToken =localStorage.getItem('authToken');
let currentUser =null;
let currentView = 'home';
let allCategories = [];
const API_BASE = 'http://localhost:8080/api';
let app=document.getElementById('app');

document.addEventListener('DOMContentLoaded',() => {
    setUpNavigation();

    if (authToken) {
    fetchCurrentUser();
} else {
    showHomePage();
}
} )


async function fetchCurrentUser() {
    try{
        const response= await fetch(`${API_BASE}/users/me`,{
            headers : {
                'Authorization': `Bearer ${authToken}`
            }
          

        })
        if(response.ok) {
            currentUser= await response.json();
            updateUIForLoginState();
        }else{
            showHomePage();

        }

    }catch(error) {
         console.error('Error fetching user:', error);
         logout();

    }
}function logout() {
        authToken = null;
        currentUser = null;
        localStorage.removeItem('authToken')
        updateUIForLoginState();
        showHomePage();
    }
    async function showHomePage() {
        currentView = 'home';
        app.innerHTML=`
        <div class="container">
        <div class="hero">
            <h1>Welcome to BlogSphere</h1>
            <p>Share your thoughts, stories, and ideas with the world</p>
            ${!authToken ? '<div class="hero-btn" onclick="showAuthPage(\'login\')">Get Started</div>' : ''}
        </div>
        <div class="posts-header">
        <h1>Latest Posts</h1>
        ${authToken ? '<button class="create-post-btn" onclick="showCreatePostModal()"><i class="fas fa-plus"></i> Create New Post</button>' : ""}
        </div>
           <div id="postsList" class="posts-grid">
            <div class="loading"><div class="spinner"></div>Loading posts...</div>,
            
        </div>
        
        </div>


        `
        loadPosts();
    }
async function loadPosts() {
        const postsList = document.getElementById('postsList');
        postsList.innerHTML = '<div class="loading"><div class="spinner"></div>Loading posts...</div>';
        try{
           const response = await fetch(`${API_BASE}/posts`);
          if (response.ok) {
            const posts = await response.json();
            if (posts.length === 0) {
                postsList.innerHTML = '<p style="text-align: center; color: #6b7280;">No posts yet. Be the first to create one!</p>';
                return;
            }
            displayPosts(posts);
          }
            

        }catch(error) {
            console.error('Error loading posts:', error);
            postsList.innerHTML = '<p style="text-align: center; color: #dc2626;">Failed to load posts. Make sure backend is running.</p>';

        }
    }
function displayPosts(posts) {
    const postsList = document.getElementById('postsList');  
        let html = '';
        for (let i = 0; i < posts.length; i++) {
            const post=posts[i];
            html +=`
            <div class="post-card" onclick="viewPost(${post.id})">
            <div class="post-card-content">
            <h3>${post.title}</h3>
            <div class="post-meta">
              <span><i class="fas fa-user"></i> ${post.user?.name || 'Unknown'}
              </span>
              <span><i class="fas fa-calendar"></i> ${new Date(post.createdAt).toLocaleDateString()}
              </span>
            </div>
             <p class="post-excerpt">${post.content.substring(0, 150)}${post.content.length > 150 ? '...' : ''}
             </p>
             ${post.category ? '<span class="post-category">' + post.category.name + '</span>' : ''}
            </div>
            </div>
            `
        }
        postsList.innerHTML=html;
    }
function showAuthPage(tab = 'login') {
        app.innerHTML=`
         <div class="auth-section">
            <div class="auth-container">
               <div class="auth-card">
                    <div class="auth-header">
                        <i class="fas fa-user-circle"></i>
                        <h2>Welcome Back</h2>
                        <p>Login to continue your journey</p>
                    </div>
                    <div class="auth-tabs">
                            <button class="tab-btn ${tab === 'login' ? 'active' : ''}" onclick="switchTab('login')">Login</button>
                            <button class="tab-btn ${tab === 'register' ? 'active' : ''}" onclick="switchTab('register')">Register</button>
                    </div>
                    <form id="loginForm" class="auth-form ${tab === 'login' ? 'active' : ''}"   onsubmit="handleLogin(event)">
                          <div class="input-group">
                            <i class="fas fa-envelope"></i>
                            <input type="email" id="loginEmail" placeholder="Email address" required>
                          </div>
                         <div class="input-group">
                            <i class="fas fa-lock"></i>
                            <input type="password" id="loginPassword" placeholder="Password" required>
                         </div>
                         <button type="submit" class="auth-btn">Login</button>
                    </form>
                         <form id="registerForm" class="auth-form ${tab === 'register' ? 'active' : ''}" onsubmit="handleRegister(event)">
                            <div class="input-group">
                                <i class="fas fa-user"></i>
                                <input type="text" id="regName" placeholder="Full name" required>
                            </div>
                            <div class="input-group">
                                <i class="fas fa-envelope"></i>
                                <input type="email" id="regEmail" placeholder="Email address" required>
                            </div>
                            <div class="input-group">
                                <i class="fas fa-lock"></i>
                                <input type="password" id="regPassword" placeholder="Password (min 8 characters)" required>
                            </div>
                            <button type="submit" class="auth-btn">Create Account</button>
                    </form>
                         <div id="authMessage" style="display: none;"></div>   
                    
                    
         
                </div>

         
            </div>

         
        </div>
        `;

    }
function switchTab(tab) {
        const tabs = document.querySelectorAll('.tab-btn');
        tabs.forEach(btn => btn.classList.remove('active'));

        if(tab=='login') {
            tabs[0].classList.add('active');
            document.getElementById('loginForm').classList.add('active');
            document.getElementById('registerForm').classList.remove('active');
        } else {
        tabs[1].classList.add('active');
        document.getElementById('registerForm').classList.add('active');
        document.getElementById('loginForm').classList.remove('active');
       }
    }
    async function handleLogin(event) {
    event.preventDefault();
        const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
    const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
    });
    if (response.ok) {
    const data = await response.json();
    authToken = data.token;
    localStorage.setItem('authToken', authToken);
    showMessage('Login successful! Redirecting...', 'success');
    await fetchCurrentUser();
    setTimeout(() => {
        showHomePage();

    },1000)
    }else {

    }
    }catch(error) {
        showMessage('Invalid email or password', 'error');

    }

   }
function showMessage(message, type) {
        const messageDiv = document.getElementById('authMessage');
        messageDiv.textContent = message;
        messageDiv.className =type==='error'? 'error-message' : 'success-message';
        messageDiv.style.display = 'block';

        setTimeout(() => {
        messageDiv.style.display = 'none';
        }, 3000);
   }
   function updateUIForLoginState() {
    const navAuth = document.getElementById('navAuth');
    const navUser = document.getElementById('navUser');
    const userGreeting = document.getElementById('userGreeting');

    if (authToken && currentUser) {
    navAuth.style.display = 'none';
    navUser.style.display = 'flex';
    userGreeting.textContent = `Hi, ${currentUser.name}`;
} else {
    navAuth.style.display = 'flex';
    navUser.style.display = 'none';
}

   }
   function setUpNavigation() {
        document.getElementById('homeLink').addEventListener('click', (e) => {
        e.preventDefault();
        showHomePage();
    });
        document.getElementById('categoriesLink').addEventListener('click', (e) => {
        e.preventDefault();
        showCategoriesPage();
    });
        document.getElementById('loginNavBtn').addEventListener('click', (e) => {
        e.preventDefault();
        showAuthPage('login');
    });
        document.getElementById('registerNavBtn').addEventListener('click', (e) => {
        e.preventDefault();
        showAuthPage('register');
    });
        document.getElementById('logoutNavBtn').addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });
    document.getElementById('myPostsLink').addEventListener('click', (e) => {
    e.preventDefault();
    showMyPostsPage();
});
   }
   function showCategoriesPage() {
    currentView = 'categories';
    app.innerHTML = `
        <div class="container">
            <div class="posts-header">
                <h1>Categories</h1>
            </div>
            <div id="categoriesList" class="categories-grid">
                <div class="loading"><div class="spinner"></div>Loading categories...</div>
            </div>
        </div>
    `;
    loadCategories();
}
async function loadCategories() {
    const categoriesList = document.getElementById('categoriesList');
    
    try {
        const response = await fetch(`${API_BASE}/categories`);
        
        if (response.ok) {
            const categories = await response.json();
            
            if (categories.length === 0) {
                categoriesList.innerHTML = '<p style="text-align: center; color: #6b7280;">No categories yet.</p>';
                return;
            }
            
            let html = '';
            for (let i = 0; i < categories.length; i++) {
                html += `
                    <div class="category-card" onclick="filterByCategory(${categories[i].id})">
                        <i class="fas fa-folder"></i>
                        <h3>${categories[i].name}</h3>
                        <p>${categories[i].description || 'Explore posts in this category'}</p>
                    </div>
                `;
            }
            categoriesList.innerHTML = html;
        }
    } catch (error) {
        console.error('Error loading categories:', error);
        categoriesList.innerHTML = '<p style="text-align: center; color: #dc2626;">Failed to load categories</p>';
    }
}
function showMyPostsPage() {
    if(!authToken) {
        showAuthPage('login');
        return
    }
        currentView = 'myposts';
    app.innerHTML = `
        <div class="container">
            <div class="posts-header">
                <h1>My Posts</h1>
                <button class="create-post-btn" onclick="showCreatePostModal()">
                    <i class="fas fa-plus"></i> Create New Post
                </button>
            </div>
            <div id="postsList" class="posts-grid">
                <div class="loading"><div class="spinner"></div>Loading your posts...</div>
            </div>
        </div>
    `;
    loadMyPosts();
}
async function loadMyPosts() {
    const postsList = document.getElementById('postsList');
    
    try {
        const response = await fetch(`${API_BASE}/posts/user/${currentUser.id}`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.ok) {
            const posts = await response.json();
            
            if (posts.length === 0) {
                postsList.innerHTML = '<p style="text-align: center; color: #6b7280;">You haven\'t created any posts yet.</p>';
                return;
            }
            
            displayPosts(posts);
        }
    } catch (error) {
        console.error('Error loading my posts:', error);
        postsList.innerHTML = '<p style="text-align: center; color: #dc2626;">Failed to load your posts</p>';
    }
}
async function handleRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    
    if (password.length < 8) {
        showMessage('Password must be at least 8 characters', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password })
        });
        
        if (response.status === 201) {
            showMessage('Registration successful! Please login.', 'success');
            document.getElementById('regName').value = '';
            document.getElementById('regEmail').value = '';
            document.getElementById('regPassword').value = '';
            
            setTimeout(() => {
                switchTab('login');
            }, 2000);
        } else {
            showMessage('Registration failed. Email may already exist.', 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showMessage('Cannot connect to server. Make sure backend is running.', 'error');
    }
}
async function viewPost(postId) {
    app.innerHTML = `
        <div class="container">
            <div class="loading"><div class="spinner"></div>Loading post...</div>
        </div>
    `;
    
    try {
        const response = await fetch(`${API_BASE}/posts/${postId}`);
        
        if (response.ok) {
            const post = await response.json();
            displaySinglePost(post,postId);
            
        } else {
            app.innerHTML = `
                <div class="container">
                    <p style="text-align: center; color: #dc2626;">Post not found</p>
                    <div style="text-align: center; margin-top: 1rem;">
                        <button class="hero-btn" onclick="showHomePage()">Back to Home</button>
                    </div>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading post:', error);
        app.innerHTML = `
            <div class="container">
                <p style="text-align: center; color: #dc2626;">Failed to load post</p>
                <div style="text-align: center; margin-top: 1rem;">
                    <button class="hero-btn" onclick="showHomePage()">Back to Home</button>
                </div>
            </div>
        `;
    }
}
function displaySinglePost(post,postId) {
    app.innerHTML = `
        <div class="container">
            <div class="post-full">
                <button class="hero-btn" onclick="showHomePage()" style="margin-bottom: 1rem; background: #6b7280;">
                    ← Back to Home
                </button>
                <div class="post-card" style="margin-bottom: 2rem;">
                    <div class="post-card-content">
                        <h1 style="font-size: 2rem; margin-bottom: 1rem;">${post.title}</h1>
                        <div class="post-meta" style="margin-bottom: 1.5rem;">
                            <span><i class="fas fa-user"></i> ${post.user?.name || 'Unknown'}</span>
                            <span><i class="fas fa-calendar"></i> ${new Date(post.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div class="post-full-content" style="font-size: 1.1rem; line-height: 1.8; color: #374151;">
                            ${post.content}
                        </div>
                        ${post.category ? '<div style="margin-top: 1rem;"><span class="post-category">' + post.category.name + '</span></div>' : ''}
                    </div>
                </div>
                <div id="commentsSection">
                    <h3 style="margin-bottom: 1rem;">Comments</h3>
                    <div id="commentsList" class="comments-list">
                        <div class="loading"><div class="spinner"></div>Loading comments...</div>
                    </div>
                    ${authToken ? `
                        <div class="add-comment" style="margin-top: 2rem;">
                            <h4>Add a Comment</h4>
                            <textarea id="commentContent" rows="3" style="width: 100%; padding: 0.75rem; border: 2px solid #e5e7eb; border-radius: 0.75rem; margin: 0.5rem 0;" placeholder="Write your comment..."></textarea>
                            <button class="auth-btn" onclick="addComment(${post.id})" style="width: auto; padding: 0.5rem 1.5rem;">Post Comment</button>
                        </div>
                    ` : '<p style="margin-top: 2rem;"><a href="#" onclick="showAuthPage(\'login\')" style="color: #3b82f6;">Login to leave a comment</a></p>'}
                </div>
            </div>
        </div>
    `;
    loadComments(postId);
}
function showCreatePostModal() {
    console.log('Create post modal - will implement next');
}
function filterByCategory(categoryId) {
    showHomePage();
    setTimeout(async () => {
        const postsList = document.getElementById('postsList');
        postsList.innerHTML = '<div class="loading"><div class="spinner"></div>Loading posts...</div>';
        
        try {
            const response = await fetch(`${API_BASE}/posts/category/${categoryId}`);
            
            if (response.ok) {
                const posts = await response.json();
                if (posts.length === 0) {
                    postsList.innerHTML = '<p style="text-align: center; color: #6b7280;">No posts in this category.</p>';
                    return;
                }
                displayPosts(posts);
            }
        } catch (error) {
            console.error('Error loading posts by category:', error);
            postsList.innerHTML = '<p style="text-align: center; color: #dc2626;">Failed to load posts</p>';
        }
    }, 100);
}
async function loadComments(postId) {
    const commentsList = document.getElementById('commentsList');
    
    try {
        const response = await fetch(`${API_BASE}/comments/post/${postId}`);
        
        if (response.ok) {
            const comments = await response.json();
            
            if (comments.length === 0) {
                commentsList.innerHTML = '<p style="color: #6b7280;">No comments yet. Be the first to comment!</p>';
                return;
            }
            
            let html = '';
            for (let i = 0; i < comments.length; i++) {
                const comment = comments[i];
                html += `
                    <div class="comment-card" style="background: #f9fafb; padding: 1rem; border-radius: 0.75rem; margin-bottom: 1rem;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                            <strong style="color: #3b82f6;">${comment.user?.name || 'Anonymous'}</strong>
                            <small style="color: #6b7280;">${new Date(comment.createdAt).toLocaleDateString()}</small>
                        </div>
                        <p style="color: #374151;">${comment.content}</p>
                    </div>
                `;
            }
            commentsList.innerHTML = html;
        } else {
            commentsList.innerHTML = '<p style="color: #dc2626;">Failed to load comments</p>';
        }
    } catch (error) {
        console.error('Error loading comments:', error);
        commentsList.innerHTML = '<p style="color: #dc2626;">Failed to load comments</p>';
    }
}
async function addComment(postId) {
    const content = document.getElementById('commentContent').value;
    
    if (!content.trim()) {
        showMessage('Please enter a comment', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/comments?userId=${currentUser.id}&postId=${postId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ content: content })
        });
        
        if (response.status === 201) {
            document.getElementById('commentContent').value = '';
            loadComments(postId);
            showMessage('Comment added successfully!', 'success');
        } else {
            showMessage('Failed to add comment', 'error');
        }
    } catch (error) {
        console.error('Error adding comment:', error);
        showMessage('Cannot connect to server', 'error');
    }
}