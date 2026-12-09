import { initializeApp } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";

import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";


// Firebase 설정
const firebaseConfig = {
  apiKey: "AIzaSyCgCi12iFsXI66YxRYX9NVGmVHVWyukYOU",
  authDomain: "wedding-guestbook-aa1a8.firebaseapp.com",
  projectId: "wedding-guestbook-aa1a8",
  storageBucket: "wedding-guestbook-aa1a8.firebasestorage.app",
  messagingSenderId: "134235611501",
  appId: "1:134235611501:web:b670fde5e83e0516a53a64"
};


// Firebase 시작
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();


// 로그인/입력 관련 요소 찾기
const guestLoginBox = document.getElementById("guestLoginBox");
const googleLoginButton = document.getElementById("googleLoginButton");
const guestWriteBox = document.getElementById("guestWriteBox");
const loggedInUserText = document.getElementById("loggedInUserText");
const googleLogoutButton = document.getElementById("googleLogoutButton");

const guestNameInput = document.getElementById("guestName");
const guestMessageInput = document.getElementById("guestMessage");
const guestSubmitButton = document.getElementById("guestSubmitButton");


// 구글 로그인 버튼 클릭
googleLoginButton.addEventListener("click", async function() {
  // 카카오톡 인앱 브라우저인 경우 외부 브라우저(크롬/사파리)의 방명록 위치로 전환
  if (/KAKAOTALK/i.test(navigator.userAgent)) {
    const cleanUrl = location.href.split("#")[0] + "#guestbook";
    location.href = "kakaotalk://web/openExternal?url=" + encodeURIComponent(cleanUrl);
    return;
  }

  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    console.error("구글 로그인 오류:", error);
    if (error.code !== "auth/popup-closed-by-user") {
      alert("로그인 중 오류가 발생했습니다. 기본 브라우저(Chrome/Safari)에서 다시 시도해 주세요.");
    }
  }
});


// 로그아웃 버튼 클릭
googleLogoutButton.addEventListener("click", async function() {
  await signOut(auth);
});


// 로그인 상태 변화 감지
onAuthStateChanged(auth, function(user) {
  if (user) {
    guestLoginBox.style.display = "none";
    guestWriteBox.style.display = "block";

    const displayName = (user.displayName || "").slice(0, 20);
    loggedInUserText.textContent = (displayName || user.email) + "님으로 로그인됨";

    if (guestNameInput.value.trim() === "") {
      guestNameInput.value = displayName;
    }
  } else {
    guestLoginBox.style.display = "block";
    guestWriteBox.style.display = "none";
    guestNameInput.value = "";
    guestMessageInput.value = "";
  }
});


// 마음 남기기 버튼 클릭
guestSubmitButton.addEventListener("click", async function() {
  if (!auth.currentUser) {
    alert("구글 로그인 후 작성할 수 있습니다.");
    return;
  }

  const name = guestNameInput.value.trim();
  const message = guestMessageInput.value.trim();

  if (name === "" || message === "") {
    alert("이름과 축하 메시지를 모두 입력해주세요.");
    return;
  }

  guestSubmitButton.disabled = true;
  guestSubmitButton.textContent = "등록 중...";

  try {
    await addDoc(collection(db, "guestbook"), {
      name: name,
      message: message,
      createdAt: serverTimestamp()
    });

    alert("축하 메시지가 등록되었습니다. 🤍");

    guestMessageInput.value = "";
  } catch (error) {
    console.error("방명록 등록 오류:", error);
    alert("메시지 등록 중 오류가 발생했습니다.");
  } finally {
    guestSubmitButton.disabled = false;
    guestSubmitButton.textContent = "마음 남기기";
  }
});


// 방명록 목록 불러오기
const guestbookList = document.getElementById("guestbookList");
const guestbookPagination = document.getElementById("guestbookPagination");

const ITEMS_PER_PAGE = 4;

let guestbookData = [];
let currentPage = 1;

const guestbookQuery = query(
  collection(db, "guestbook"),
  orderBy("createdAt", "desc")
);


// 한 페이지의 방명록 표시
function renderGuestbook() {
  guestbookList.innerHTML = "";

  if (guestbookData.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.textContent = "첫 축하 메시지를 남겨주세요. 🤍";
    guestbookList.appendChild(emptyMessage);

    guestbookPagination.innerHTML = "";
    return;
  }

  const totalPages = Math.ceil(guestbookData.length / ITEMS_PER_PAGE);

  if (currentPage > totalPages) {
    currentPage = totalPages;
  }

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const pageData = guestbookData.slice(startIndex, endIndex);

  pageData.forEach(function(data) {
    const item = document.createElement("div");
    item.className = "guestbook-item";

    const head = document.createElement("div");
    head.className = "guestbook-item-head";

    const name = document.createElement("p");
    name.className = "guestbook-item-name";
    name.textContent = data.name;

    const date = document.createElement("p");
    date.className = "guestbook-item-date";

    if (data.createdAt) {
      const createdDate = data.createdAt.toDate();
      date.textContent =
        createdDate.getFullYear() + "." +
        String(createdDate.getMonth() + 1).padStart(2, "0") + "." +
        String(createdDate.getDate()).padStart(2, "0");
    } else {
      date.textContent = "방금";
    }

    head.appendChild(name);
    head.appendChild(date);

    const message = document.createElement("p");
    message.className = "guestbook-item-message";
    message.textContent = data.message;

    message.addEventListener("click", function() {
      message.classList.toggle("expanded");
    });

    item.appendChild(head);
    item.appendChild(message);
    guestbookList.appendChild(item);
  });

  renderPagination(totalPages);
}


// 페이지 번호 만들기
function renderPagination(totalPages) {
  guestbookPagination.innerHTML = "";
  if (totalPages <= 1) {
    return;
  }

  const prevButton = document.createElement("button");
  prevButton.textContent = "‹";
  prevButton.disabled = currentPage === 1;
  prevButton.addEventListener("click", function() {
    currentPage--;
    renderGuestbook();
  });
  guestbookPagination.appendChild(prevButton);

  let startPage = Math.max(1, currentPage - 2);
  let endPage = Math.min(totalPages, startPage + 4);

  if (endPage - startPage < 4) {
    startPage = Math.max(1, endPage - 4);
  }

  for (let page = startPage; page <= endPage; page++) {
    const pageButton = document.createElement("button");
    pageButton.textContent = page;
    if (page === currentPage) {
      pageButton.classList.add("active");
    }

    pageButton.addEventListener("click", function() {
      currentPage = page;
      renderGuestbook();
    });

    guestbookPagination.appendChild(pageButton);
  }

  const nextButton = document.createElement("button");
  nextButton.textContent = "›";
  nextButton.disabled = currentPage === totalPages;
  nextButton.addEventListener("click", function() {
    currentPage++;
    renderGuestbook();
  });
  guestbookPagination.appendChild(nextButton);
}


// Firestore가 바뀔 때마다 갱신
onSnapshot(guestbookQuery, function(snapshot) {
  guestbookData = [];
  snapshot.forEach(function(doc) {
    guestbookData.push(doc.data());
  });
  renderGuestbook();
});
