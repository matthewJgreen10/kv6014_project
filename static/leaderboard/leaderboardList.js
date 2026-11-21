import leaderboardListItem from "./leaderboardListItem.js";
import podiumItem from "./podium.js";

function initList(leaderboard){
    const podiumContainer = document.createElement("div");
    podiumContainer.className = "row";
    podiumContainer.id = "podium";
    document.body.appendChild(podiumContainer)
    //creates the list of inventory items
    const leaderboardList = document.createElement("ul");
    leaderboardList.className = "leaderboard";
    leaderboardList.id = "leaderboard List";
    document.body.appendChild(leaderboardList);
    //iterates through each item in the inventory and creates a inventory item that it then ad
    // ds to the list
    leaderboard.map(
        function(y){
            if (y.id < 4){
                console.log(y.id)
                podiumContainer.appendChild(podiumItem(y))
            }
            else {
            const node = document.createElement("li");
            node.id = y.id
            node.appendChild(leaderboardListItem( y.id,y.name,y.score));
            document.getElementById("leaderboard List").appendChild(node);
            }
        }
    )
};

export default initList