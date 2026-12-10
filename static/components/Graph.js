async function requestGraph(options={}) {
    const token = localStorage.getItem("token");
        if (!token) {
            window.location.href = "/login";
            throw new Error("Please log in to access your inventory");
        }

        const headers = {
            ...options.headers,
            "Authorization": "Bearer " + token
        };
        if (options.body) {
        headers["Content-Type"] = "application/json";
        }
        const response = await fetch('/generateWeeklyGraphHome', { ...options, headers });
        const data = await response.json();
    }

;
async function addGraph() {
    await requestGraph()
    const imageContainer = document.createElement("div")
    const plot= document.createElement("img")
    plot.src = "static/image/plot.png"
    plot.className = "plotImage"
    imageContainer.appendChild(plot)
    document.body.appendChild(imageContainer);
}
export default  addGraph
