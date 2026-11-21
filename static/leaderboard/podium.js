function podiumItem(i){
    const podiumMember = document.createElement("div");
    podiumMember.className = "col";
    const score = document.createElement("p");
    score.textContent = i.score;
    const name = document.createElement("p");
    name.textContent = i.name;
    podiumMember.appendChild(score)
    podiumMember.appendChild(name)
    return podiumMember;
};

export default podiumItem