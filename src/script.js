import postTemplate from "./templates/post.hbs";
import commentsTemplate from "./templates/comment.hbs";
const API = "https://6aaed490606bd915d1111337.mockapi.io/api";

const refs = {
  postList: document.querySelector("#postsList"),
  loadingMessage: document.querySelector("#loadingMessage"),
  errorMessage: document.querySelector("#errorMessage"),
  retryButton: document.querySelector("#retryButton"),
  emptyState: document.querySelector("#emptyState"),
  postForm: document.getElementById("createPostForm"),
  commentForm: document.getElementById("createCommentForm"),
};

const state = {
  posts: [],
  comments: [],
};

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("HTTP error");
  }
  return response.json();
}

function renderPosts(data) {
  refs.postList.innerHTML = "";
  if (data.length === 0) {
    refs.emptyState.hidden = false;
    return;
  }
  refs.emptyState.hidden = true;
  data.forEach((el) => {
    const markup = postTemplate(el);
    refs.postList.insertAdjacentHTML("beforeend", markup);
    const card = refs.postList.lastElementChild;
    const commentsCount = state.comments.filter((comment) => {
      return Number(comment.postId) === Number(el.id);
    }).length;
    const countEl = card.querySelector("[data-comment-count]");
    countEl.textContent = commentsCount;
  });
}

async function loadApp() {
  refs.loadingMessage.hidden = false;
  refs.errorMessage.hidden = true;
  refs.emptyState.hidden = true;
  try {
    const [postResponse, commentsResponse] = await Promise.all([
      fetchJson(`${API}/posts`),
      fetchJson(`${API}/comments`),
    ]);
    state.posts = postResponse;
    state.comments = commentsResponse;
    renderPosts(postResponse);
  } catch (error) {
    refs.postList.innerHTML = "";
    console.error(error);
    refs.errorMessage.hidden = false;
  } finally {
    refs.loadingMessage.hidden = true;
  }
}

refs.postList.addEventListener("click", onPostListClick);

function onPostListClick(e) {
  const toggleBtn = e.target.closest("[data-action='toggle-comments']");
  if (!toggleBtn) return;
  const postCard = toggleBtn.closest(".post-card");
  const commentsPanel = postCard.querySelector("[data-comments-panel]");
  const postId = postCard.dataset.postId;
  const isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
  commentsPanel.hidden = isExpanded;
  toggleBtn.setAttribute("aria-expanded", String(!isExpanded));
  if (!isExpanded) renderComments(postId, postCard);
}

function renderComments(id, card) {
  const commenstList = card.querySelector("[data-comments-list]");
  const postComents = state.comments.filter((comment) => {
    return Number(comment.postId) === Number(id);
  });
  commenstList.innerHTML = "";
  postComents.forEach((comment) => {
    const markup = commentsTemplate(comment);
    commenstList.insertAdjacentHTML("beforeend", markup);
  });
}

refs.postForm.addEventListener("submit", async (e) => {
  try {
    e.preventDefault();
    
    const formData = new FormData(refs.postForm);
    const data = Object.fromEntries(formData);
    await fetch(`${API}/posts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    refs.postForm.reset();
    await loadApp();
  } catch (error) {
    console.log(error);
  }
});

refs.postList.addEventListener("click", (e) => {
  const btn = e.target.closest(".submit-comment-form");
  if (!btn) return
  e.preventDefault();
  const form = btn.closest("#createCommentForm"); ;
  const postId = form.dataset.postId;
  postComment(form, postId);
  console.log(form)
  if (e.target.classList.contains("submit-comment-form")) ;
})
async function postComment(form, postId){
  try {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData); 
    data.postId = postId
    await fetch(`${API}/comments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    loadApp();
  } catch (error) {
    console.log(error);
  }
};
loadApp();
