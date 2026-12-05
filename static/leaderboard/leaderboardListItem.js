function leaderboardListItem(rank, itemName, score) {
    const container = document.createElement("div");
    container.className = "leaderboard-list-item";

    const rankLabel = document.createElement("span");
    rankLabel.className = "leaderboard-rank";
    rankLabel.textContent = rank;

    const avatar = document.createElement("span");
    avatar.className = "leaderboard-avatar";
    avatar.textContent = getInitials(itemName);
    avatar.setAttribute("aria-hidden", "true");

    const name = document.createElement("span");
    name.className = "leaderboard-name";
    name.textContent = itemName || "Unknown";

    const points = document.createElement("span");
    points.className = "leaderboard-score";
    points.textContent = `${score} pts`;

    container.append(rankLabel, avatar, name, points);
    return container;
}

function getInitials(name) {
    return (name || "U")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("");
}

export default leaderboardListItem;
