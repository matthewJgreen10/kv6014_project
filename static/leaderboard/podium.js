function podiumItem(i){
    const podiumMember = document.createElement("div");
    podiumMember.className = "col";
    const profileImage = document.createElement("img");
    profileImage.src="static/image/placeholder.png"
    profileImage.className = "podiumImage"
    const score = document.createElement("p");
    score.className="podiumText"
    score.textContent = i.score;
    const name = document.createElement("p");
    name.textContent = i.name;
    name.className="podiumText"
    podiumMember.appendChild(profileImage)
    podiumMember.appendChild(score)
    podiumMember.appendChild(name)
    return podiumMember;
};

export default podiumItem