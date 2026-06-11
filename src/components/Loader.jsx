import "../styles/dashboard.css";

export default function Loader({ fullScreen = false }) {
  return (
    <div className={fullScreen ? "loader-overlay fixed" : "loader-overlay"}>
      <div className="super-loader">
        <span></span>
        <span></span>
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  );
}
