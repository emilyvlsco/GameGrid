
document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("game-search");
    const categoryFilter = document.getElementById("category-filter");

    if (searchInput && categoryFilter) {
        const gameCards = document.querySelectorAll(
            ".card[data-category]"
        );

        function filterGames() {
            const searchText = searchInput.value.toLowerCase();
            const category = categoryFilter.value;

            gameCards.forEach(card => {
                const gameName = card.querySelector("h3")
                    .textContent.toLowerCase();

                const gameCategory = card.dataset.category;

                const matchesSearch = gameName.includes(searchText);
                const matchesCategory =
                    category === "All Categories" ||
                    gameCategory === category;

                card.style.display =
                    matchesSearch && matchesCategory ? "" : "none";
            });
        }

        searchInput.addEventListener("input", filterGames);
        categoryFilter.addEventListener("change", filterGames);
    }

    // CREATE GAME NIGHT
    const eventForm = document.getElementById("event-form");

    if (eventForm) {
        eventForm.addEventListener("submit", event => {
            event.preventDefault();

            const eventName =
                document.getElementById("event-name").value.trim();

            const eventDate =
                document.getElementById("event-date").value;

            const eventTime =
                document.getElementById("event-time").value;

            const location =
                document.getElementById("location").value.trim();

            const players = document.getElementById("players")
                .value.split(/[\n,]+/)
                .map(name => name.trim())
                .filter(name => name !== "");

            const games = Array.from(
                document.querySelectorAll(
                    'input[name="games"]:checked'
                )
            ).map(checkbox => checkbox.value);

            const gameNight = {
                id: Date.now().toString(),
                name: eventName,
                date: eventDate,
                time: eventTime,
                location: location,
                players: players,
                games: games,
                scores: {}
            };

            const savedEvents = JSON.parse(
                localStorage.getItem("gameNights") || "[]"
            );

            savedEvents.push(gameNight);

            localStorage.setItem(
                "gameNights",
                JSON.stringify(savedEvents)
            );

            localStorage.setItem(
                "selectedGameNight",
                gameNight.id
            );

            window.location.href = "game-night-details.html";
        });
    }
 
    // GAME NIGHT DETAILS
    const detailsTitle = document.getElementById("details-title");

    if (detailsTitle) {
        const events = JSON.parse(
            localStorage.getItem("gameNights") || "[]"
        );

        const selectedId =
            localStorage.getItem("selectedGameNight");

        const gameNight = events.find(
            item => item.id === selectedId
        );

        if (!gameNight) {
            detailsTitle.textContent = "No Game Night Selected";
        } else {
            detailsTitle.textContent = gameNight.name;

            const information =
                document.getElementById("event-information");

            function addInfo(label, value) {
                const paragraph = document.createElement("p");
                paragraph.textContent = `${label}: ${value}`;
                information.appendChild(paragraph);
            }

            addInfo("Date", gameNight.date);
            addInfo("Time", gameNight.time);
            addInfo("Location", gameNight.location || "Not specified");

            const playersContainer =
                document.getElementById("event-players");

            gameNight.players.forEach(player => {
                const paragraph = document.createElement("p");
                paragraph.textContent = player;
                playersContainer.appendChild(paragraph);
            });

            const gamesContainer =
                document.getElementById("selected-games");

            gameNight.games.forEach(game => {
                const card = document.createElement("div");
                card.className = "card";

                const heading = document.createElement("h3");
                heading.textContent = game;

                card.appendChild(heading);
                gamesContainer.appendChild(card);
            });

            const scoreboard =
                document.getElementById("scoreboard-body");

            gameNight.players.forEach(player => {
                const row = document.createElement("tr");

                const nameCell = document.createElement("td");
                nameCell.textContent = player;

                const scoreCell = document.createElement("td");
                const scoreInput = document.createElement("input");

                scoreInput.type = "number";
                scoreInput.min = "0";
                scoreInput.value = gameNight.scores[player] ?? 0;

                scoreInput.addEventListener("change", () => {
                    const score = Number(scoreInput.value);

                    if (!Number.isFinite(score) || score < 0) {
                        scoreInput.value =
                            gameNight.scores[player] ?? 0;
                        return;
                    }

                    gameNight.scores[player] = score;

                    localStorage.setItem(
                        "gameNights",
                        JSON.stringify(events)
                    );
                });

                scoreCell.appendChild(scoreInput);
                row.appendChild(nameCell);
                row.appendChild(scoreCell);
                scoreboard.appendChild(row);
            });
        }
    } 

    const upcomingEvents = document.getElementById("upcoming-events");

    if (upcomingEvents) {
        const events = JSON.parse(
            localStorage.getItem("gameNights") || "[]"
        );

        const now = new Date();

        const futureEvents = events
            .filter(event => {
                const eventDate = new Date(
                    `${event.date}T${event.time || "00:00"}`
                );

                return eventDate >= now;
            })
            .sort((a, b) => {
                const first = `${a.date}T${a.time}`;
                const second = `${b.date}T${b.time}`;

                return first.localeCompare(second);
            });

        if (futureEvents.length === 0) {
            const message = document.createElement("p");
            message.textContent =
                "No upcoming game nights. Create one!";
            upcomingEvents.appendChild(message);
        }

        futureEvents.forEach(event => {
            const card = document.createElement("article");
            card.className = "card";

            const heading = document.createElement("h3");
            heading.textContent = event.name;

            const date = document.createElement("p");
            date.textContent = `Date: ${event.date}`;

            const time = document.createElement("p");
            time.textContent = `Time: ${event.time}`;

            const players = document.createElement("p");
            players.textContent =
                `Players: ${event.players.length}`;

            const link = document.createElement("a");
            link.href = "game-night-details.html";
            link.textContent = "View Details";

            link.addEventListener("click", () => {
                localStorage.setItem(
                    "selectedGameNight",
                    event.id
                );
            });

            card.append(heading, date, time, players, link);
            upcomingEvents.appendChild(card);
        });
    }
});
