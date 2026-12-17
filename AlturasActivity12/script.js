const button = document.getElementById("loadBtn");
const userlist = document.getElementById("userList");

button.addEventListener("click", getUsers);

async function getUsers() {
  userlist.textContent = "Loading users...";

  try {
  const response = await fetch("https://jsonplaceholder.typicode.com/users");
  if (!response.ok) {
    throw new Error("Failed to retrieve users");
  }
  const users = await response.json();

  userlist.innerHTML = "";

  users.forEach(function (user) {
    const card = document.createElement("div");
    card.className = "user-card";

    const name = document.createElement("h3");
    name.textContent = user.name;

    const email = document.createElement("p");
    email.textContent = user.email;

    const city = document.createElement("p");
    city.textContent = user.address.city;

    card.append(name, email, city);
    userlist.appendChild(card);
  });

  console.log(users);
} catch (error) {
  userlist.textContent = "Error" + error.message;
}
  //API request goes here
}


