(function () {
  const searchBar = document.querySelector(".search input");
  const searchIcon = document.querySelector(".search button");
  const usersList = document.querySelector(".users-list");

  if (searchIcon && searchBar) {
    searchIcon.onclick = () => {
      searchBar.classList.toggle("show");
      searchIcon.classList.toggle("active");
      searchBar.focus();
      if (searchBar.classList.contains("active")) {
        searchBar.value = "";
        searchBar.classList.remove("active");
      }
    };

    searchBar.onkeyup = () => {
      const searchTerm = searchBar.value;
      if (searchTerm !== "") {
        searchBar.classList.add("active");
      } else {
        searchBar.classList.remove("active");
      }

      fetch("/api/searchusers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ searchTerm }),
      })
        .then((res) => res.text())
        .then((data) => {
          usersList.innerHTML = data;
        })
        .catch((err) => console.error("Search failed:", err));
    };
  }

  window.upusers = function () {
    if (!usersList) return;

    fetch("/api/usersad")
      .then((res) => res.text())
      .then((data) => {
        if (!searchBar.classList.contains("active")) {
          usersList.innerHTML = data;
        }
      })
      .catch((err) => console.error("Fetch users failed:", err));
  };
})();


