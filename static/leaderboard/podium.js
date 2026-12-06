function podiumItem(entry) {
    const rank = Number(entry.id);
    const member = document.createElement("article");
    member.className = `podium-member podium-rank-${rank}`;
    member.setAttribute(
        "aria-label",
        `${rankOrdinal(rank)} place: ${entry.name}, ${entry.score} points`
    );

    const avatarWrap = document.createElement("div");
    avatarWrap.className = "podium-avatar-wrap";
    const avatar = document.createElement("span");
    avatar.className = "podium-avatar";
    avatar.textContent = getInitials(entry.name);
    avatar.setAttribute("aria-hidden", "true");

    const rankBadge = document.createElement("span");
    rankBadge.className = "podium-rank-badge";
    rankBadge.textContent = rank;
    rankBadge.setAttribute("aria-hidden", "true");
    avatarWrap.append(avatar, rankBadge);

    const name = document.createElement("h2");
    name.className = "podium-name";
    name.textContent = entry.name || "Unknown";

    const score = document.createElement("p");
    score.className = "podium-score";
    score.textContent = `${entry.score} pts`;

    member.append(avatarWrap, name, score);
    return member;
}

function getInitials(name) {
    return (name || "U")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join("");
}

function rankOrdinal(rank) {
    if (rank === 1) return "1st";
    if (rank === 2) return "2nd";
    return "3rd";
}

export default podiumItem;
