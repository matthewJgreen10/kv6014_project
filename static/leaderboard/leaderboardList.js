import leaderboardListItem from "./leaderboardListItem.js";
import podiumItem from "./podium.js";

function initList(leaderboard, parent) {
    const podiumContainer = document.createElement("section");
    podiumContainer.className = "leaderboard-podium";
    podiumContainer.id = "podium";
    podiumContainer.setAttribute("aria-label", "Top three");

    const podiumOrder = [2, 1, 3];
    podiumOrder.forEach((rank) => {
        const leader = leaderboard.find((entry) => entry.id === rank);
        if (leader) {
            podiumContainer.appendChild(podiumItem(leader));
        }
    });

    const leaderboardList = document.createElement("ol");
    leaderboardList.className = "leaderboard";
    leaderboardList.id = "leaderboard-list";

    leaderboard
        .filter((entry) => entry.id > 3)
        .forEach((entry) => {
            const node = document.createElement("li");
            node.appendChild(leaderboardListItem(entry.id, entry.name, entry.score));
            leaderboardList.appendChild(node);
        });

    parent.append(podiumContainer, leaderboardList);
}

export default initList;
