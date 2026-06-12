export default function Toast({ msg, type }) {
  if (!msg) return null;
  return <div className={`toast${type ? ` ${type}` : ""}`}>{msg}</div>;
}
