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

function setUpNavigation () {
    document.getElementById('homeLink').addEventListener('click',(e) => {
        e.preventDefault();
        showHomePage();
        
        

    })
}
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
    function logout() {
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
        ${!authToken ? '<button class="create-post-btn" onclick="showCreatePostModal()"><i class="fas fa-plus"></i> Create New Post</button>' : ""}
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
            }
            if (posts.length === 0) {
                postsList.innerHTML = '<p style="text-align: center; color: #6b7280;">No posts yet. Be the first to create one!</p>';
                return;
            }
            displayPosts(posts);

        }catch(error) {
              console.error('Error loading posts:', error);
            postsList.innerHTML = '<p style="text-align: center; color: #dc2626;">Failed to load posts. Make sure backend is running.</p>';

        }
    }
    function displayPosts(posts) {
        let html = '';
        for (let i = 0; i < posts.length; i++) {
            const post=posts[i];
            html +=`
            <div class="post-card" onclick="viewPost(${post.id}>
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
    }
    function showAuthPage(tab = 'login') {
        
    }
    
}