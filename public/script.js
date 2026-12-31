
const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = document.getElementById("registerUsername").value;
    const email = document.getElementById("registerEmail").value;
    const password = document.getElementById("registerPassword").value;

    try {
        // Create account
        const registerResponse = await fetch("/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username,
                email,
                password
            })
        });

        const registerData = await registerResponse.json();

        if (!registerResponse.ok) {
            alert(registerData.message);
            return;
        }

        // Automatically log in
        const loginResponse = await fetch("/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const loginData = await loginResponse.json();

        alert(registerData.message);

        if (loginResponse.ok) {
            registerForm.reset();
            checkLoginStatus();
        } else {
            alert(loginData.message);
        }

    } catch (error) {
        console.error("Registration error:", error);
        alert("Could not connect to the server.");
    }
});




const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
        const response = await fetch("/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        alert(data.message);

    

        if (response.ok) {
            checkLoginStatus();
        }

    } catch (error) {
        console.error("Login error:", error);
        alert("Could not connect to the server.");
    }
});



async function checkLoginStatus() {
    const authSection = document.getElementById("authSection");
    const feedSection = document.getElementById("feedSection");

    try {
        const response = await fetch("/auth/me");

        if (!response.ok) {
            authSection.style.display = "block";
            feedSection.style.display = "none";
            document.getElementById("loggedInUsername").textContent = data.user.username;
            loadPosts();
            return;
        }

        const data = await response.json();

        authSection.style.display = "none";
        feedSection.style.display = "block";

        console.log("Logged in as:", data.user.username);

    } catch (error) {
        console.error("Login status error:", error);
    }
}

checkLoginStatus();



const feedLogoutButton = document.getElementById("feedLogoutButton");

feedLogoutButton.addEventListener("click", async () => {
    try {
        const response = await fetch("/auth/logout", {
            method: "POST"
        });

        const data = await response.json();

        alert(data.message);

        if (response.ok) {
            checkLoginStatus();
        }

    } catch (error) {
        console.error("Logout error:", error);
        alert("Could not connect to the server.");
    }
});


async function loadPosts() {
    try {

        const userResponse = await fetch("/auth/me");
        const userData = await userResponse.json();

        const currentUserId = userData.user._id;
        const response = await fetch("/posts");

        const posts = await response.json();

        const postsContainer = document.getElementById("postsContainer");

postsContainer.innerHTML = "";

posts.forEach((post) => {
    const postElement = document.createElement("div");

    postElement.classList.add("post-card");

    const username = document.createElement("h3");
    username.textContent = post.author.username;

    const content = document.createElement("p");
    content.textContent = post.content;

 postElement.appendChild(username);
 // Delete button - only show for the post owner
const deleteButton = document.createElement("button");

if (post.author._id === currentUserId) {
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", async () => {
        const confirmed = confirm("Are you sure you want to delete this post?");

        if (!confirmed) return;

        try {
            const response = await fetch(`/posts/${post._id}`, {
                method: "DELETE"
            });

            const data = await response.json();

            alert(data.message);

            if (response.ok) {
                loadPosts();
            }

        } catch (error) {
            console.error("Delete post error:", error);
        }
    });


}
postElement.appendChild(content);

// Like button
const likeButton = document.createElement("button");

likeButton.textContent = `❤️ Like (${post.likes.length})`;

likeButton.addEventListener("click", async () => {
    try {
        const response = await fetch(`/posts/${post._id}/like`, {
            method: "POST"
        });

        const data = await response.json();

        if (response.ok) {
            loadPosts();
        } else {
            alert(data.message);
        }

    } catch (error) {
        console.error("Like error:", error);
    }
});

postElement.appendChild(likeButton);

// Display existing comments
const commentsContainer = document.createElement("div");

post.comments.forEach((comment) => {
    const commentElement = document.createElement("p");

    commentElement.textContent = comment.text;

    commentsContainer.appendChild(commentElement);
});

postElement.appendChild(commentsContainer);

// Comment form
const commentForm = document.createElement("form");

const commentInput = document.createElement("input");
commentInput.type = "text";
commentInput.placeholder = "Write a comment...";
commentInput.required = true;

const commentButton = document.createElement("button");
commentButton.type = "submit";
commentButton.textContent = "Comment";

commentForm.appendChild(commentInput);
commentForm.appendChild(commentButton);

commentForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
        const response = await fetch(`/posts/${post._id}/comment`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: commentInput.value
            })
        });

        const data = await response.json();

        if (response.ok) {
            loadPosts();
        } else {
            alert(data.message);
        }

    } catch (error) {
        console.error("Comment error:", error);
    }
});

postElement.appendChild(commentForm);
if (post.author._id === currentUserId) {
    postElement.appendChild(deleteButton);
}

// Display post image if one exists
if (post.image) {
    const image = document.createElement("img");

    image.src = post.image;
    image.alt = "Post image";

    image.classList.add("post-image");

    postElement.appendChild(image);
}

postsContainer.appendChild(postElement);
});

    } catch (error) {
        console.error("Loading posts error:", error);
    }
}

const postForm = document.getElementById("postForm");

postForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const content = document.getElementById("postContent").value;
    const image = document.getElementById("postImage").value;

    try {
        const response = await fetch("/posts", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ content, image })
        });

        const data = await response.json();

        alert(data.message);
        if (response.ok) {
            postForm.reset();
            loadPosts();
        }

    } catch (error) {
        console.error("Post creation error:", error);
    }
});

