// placeholder home page - features not implemented yet
// everything is dimmed/disabled for now

function Home() {
  return (
    <div className="page-container">
      <h1 className="page-title">My Fridge</h1>

      <div className="dimmed">
        <div className="placeholder-card">
          <h3>My Fridge</h3>
          <p>Your food items will show here</p>
        </div>

        <div className="placeholder-card">
          <h3>Add Food</h3>
          <p>Scan barcode or add manually</p>
        </div>

        <div className="placeholder-card">
          <h3>Analytics</h3>
          <p>Track your food waste</p>
        </div>

        <div className="placeholder-card">
          <h3>Leaderboard</h3>
          <p>Compare with others</p>
        </div>

        <div className="placeholder-card">
          <h3>Settings</h3>
          <p>Profile and notifications</p>
        </div>
      </div>
    </div>
  )
}

export default Home
